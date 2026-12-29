# 桌面客户端（C/S）模拟操作驱动 — Windows UI Automation
# 用法：宿主把单个动作 JSON 从 stdin 传入，脚本输出一行 JSON 结果到 stdout。
# 动作：probe / launch / focusWindow / waitForWindow / click / type / select / menu / keyPress / readControl / screenshot
# 目标格式：窗口标题 › 控件名[ControlType] › #AutomationId[Edit]
param()
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class AieNative {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint dwData, UIntPtr dwExtraInfo);
}
"@

function Out-Result($obj) {
  Write-Output ($obj | ConvertTo-Json -Depth 6 -Compress)
  exit 0
}

$raw = [Console]::In.ReadToEnd()
if (-not $raw -or -not $raw.Trim()) { Out-Result @{ ok = $false; error = '没有收到动作 JSON' } }
try { $p = $raw | ConvertFrom-Json } catch { Out-Result @{ ok = $false; error = "动作 JSON 无法解析：$_" } }
$action = [string]$p.action
$system = $p.system
$opts = $p.options
if (-not $opts) { $opts = @{} }

$AE = [System.Windows.Automation.AutomationElement]
$TS = [System.Windows.Automation.TreeScope]
$CT = [System.Windows.Automation.ControlType]

function Get-Root {
  return $AE::RootElement
}

function Find-Window([string]$title) {
  $root = Get-Root
  $cond = [System.Windows.Automation.Condition]::TrueCondition
  $wins = $root.FindAll($TS::Children, $cond)
  $partial = $null
  foreach ($w in $wins) {
    $n = ''
    try { $n = [string]$w.Current.Name } catch {}
    if (-not $title) { return $w }
    if ($n -eq $title) { return $w }
    if ($title -and $n -and $n.Contains($title) -and -not $partial) { $partial = $w }
  }
  return $partial
}

function Get-ProcessWindow([string]$title) {
  if ($system -and $system.programPath) {
    $procName = [System.IO.Path]::GetFileNameWithoutExtension([string]$system.programPath)
    $procs = Get-Process -Name $procName -ErrorAction SilentlyContinue
    if ($procs) {
      $ids = @($procs | ForEach-Object { $_.Id })
      $root = Get-Root
      $wins = $root.FindAll($TS::Children, [System.Windows.Automation.Condition]::TrueCondition)
      foreach ($w in $wins) {
        try {
          if ($ids -contains $w.Current.ProcessId) {
            $n = [string]$w.Current.Name
            if (-not $title -or $n -eq $title -or $n.Contains($title)) { return $w }
          }
        } catch {}
      }
    }
  }
  return Find-Window $title
}

function Find-Segment($scope, $seg) {
  $name = [string]$seg.name
  $aid = [string]$seg.automationId
  $type = [string]$seg.type
  $conds = New-Object System.Collections.ArrayList
  if ($aid) { [void]$conds.Add((New-Object System.Windows.Automation.PropertyCondition($AE::AutomationIdProperty, $aid))) }
  elseif ($name) { [void]$conds.Add((New-Object System.Windows.Automation.PropertyCondition($AE::NameProperty, $name))) }
  if ($type) {
    $ct = $null
    try { $ct = $CT::$type } catch {}
    if ($ct) { [void]$conds.Add((New-Object System.Windows.Automation.PropertyCondition($AE::ControlTypeProperty, $ct))) }
  }
  $cond = if ($conds.Count -eq 0) { [System.Windows.Automation.Condition]::TrueCondition }
    elseif ($conds.Count -eq 1) { $conds[0] }
    else { New-Object System.Windows.Automation.AndCondition([System.Windows.Automation.Condition[]]$conds.ToArray()) }
  $el = $scope.FindFirst($TS::Descendants, $cond)
  if ($el) { return $el }
  # 退化：按名称包含匹配
  if ($name) {
    $all = $scope.FindAll($TS::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
    foreach ($e in $all) {
      try { if (([string]$e.Current.Name).Contains($name)) { return $e } } catch {}
    }
  }
  return $null
}

function Invoke-Click($el, [int]$count) {
  $rect = $el.Current.BoundingRectangle
  $x = [int]($rect.X + $rect.Width / 2)
  $y = [int]($rect.Y + $rect.Height / 2)
  if ($rect.Width -le 0 -or $rect.Height -le 0) {
    try { $el.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke(); return $true } catch { return $false }
  }
  [void][AieNative]::SetCursorPos($x, $y)
  Start-Sleep -Milliseconds 60
  for ($i = 0; $i -lt $count; $i++) {
    [AieNative]::mouse_event(0x0002, 0, 0, 0, [UIntPtr]::Zero)
    [AieNative]::mouse_event(0x0004, 0, 0, 0, [UIntPtr]::Zero)
    Start-Sleep -Milliseconds 80
  }
  return $true
}

function Send-Keys([string]$text) {
  if (-not $text) { return }
  # 对特殊字符做转义，避免 SendKeys 误解析
  $escaped = $text -replace '([+^%~(){}])', '{$1}'
  [System.Windows.Forms.SendKeys]::SendWait($escaped)
  Start-Sleep -Milliseconds 80
}

if ($action -eq 'probe') {
  Out-Result @{ ok = $true; available = $true; driver = 'win-uia'; reason = '' }
}

if ($action -eq 'launch') {
  $path = [string]$p.target
  if (-not $path) { $path = [string]$system.programPath }
  if (-not $path -or -not (Test-Path -LiteralPath $path)) { Out-Result @{ ok = $false; error = "客户端程序不存在：$path" } }
  Start-Process -FilePath $path | Out-Null
  $wait = 1500; if ($opts.waitMs) { $wait = [int]$opts.waitMs }
  Start-Sleep -Milliseconds $wait
  Out-Result @{ ok = $true; driver = 'win-uia'; note = "已启动 $path" }
}

$winTitle = [string]$p.window
if ($action -eq 'focusWindow' -or $action -eq 'waitForWindow') {
  $title = [string]$p.target
  $deadline = (Get-Date).AddMilliseconds($(if ($opts.timeoutMs) { [int]$opts.timeoutMs } else { 8000 }))
  $w = $null
  do {
    $w = Get-ProcessWindow $title
    if ($w) { break }
    Start-Sleep -Milliseconds 250
  } while ((Get-Date) -lt $deadline)
  if (-not $w) { Out-Result @{ ok = $false; error = "找不到窗口：$title" } }
  try {
    [void][AieNative]::ShowWindow([IntPtr]$w.Current.NativeWindowHandle, 9)
    [void][AieNative]::SetForegroundWindow([IntPtr]$w.Current.NativeWindowHandle)
  } catch {}
  Out-Result @{ ok = $true; driver = 'win-uia' }
}

$window = Get-ProcessWindow $winTitle
if (-not $window) { Out-Result @{ ok = $false; error = "找不到窗口：$winTitle" } }

if ($action -eq 'screenshot') {
  try {
    $r = $window.Current.BoundingRectangle
    $bmp = New-Object System.Drawing.Bitmap([int]$r.Width, [int]$r.Height)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.CopyFromScreen([int]$r.X, [int]$r.Y, 0, 0, $bmp.Size)
    $tmp = Join-Path $env:TEMP ("aie-shot-" + [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() + ".png")
    $bmp.Save($tmp, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
    Out-Result @{ ok = $true; driver = 'win-uia'; shot = $tmp }
  } catch { Out-Result @{ ok = $false; error = "截图失败：$_" } }
}

if ($action -eq 'keyPress') {
  $k = ([string]$p.value).ToLower()
  $map = @{ enter = '{ENTER}'; return = '{ENTER}'; tab = '{TAB}'; esc = '{ESC}'; escape = '{ESC}'; space = ' '; delete = '{DEL}'; up = '{UP}'; down = '{DOWN}'; left = '{LEFT}'; right = '{RIGHT}'; home = '{HOME}'; end = '{END}'; f1 = '{F1}'; f2 = '{F2}'; f3 = '{F3}'; f4 = '{F4}'; f5 = '{F5}' }
  if (-not $map.ContainsKey($k)) { Out-Result @{ ok = $false; error = "不支持的按键：$k" } }
  [System.Windows.Forms.SendKeys]::SendWait($map[$k])
  Out-Result @{ ok = $true; driver = 'win-uia' }
}

$segs = @($p.path)
if ($segs.Count -eq 0) { Out-Result @{ ok = $false; error = "动作 $action 需要控件路径（窗口 › 控件）" } }
$el = $window
foreach ($seg in $segs) {
  $el = Find-Segment $el $seg
  if (-not $el) { Out-Result @{ ok = $false; error = "找不到控件：$($seg.automationId)$($seg.name)" } }
}

if ($action -eq 'readControl') {
  $val = ''
  try { $val = [string]$el.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern).Current.Value } catch {
    try { $val = [string]$el.Current.Name } catch {}
  }
  Out-Result @{ ok = $true; driver = 'win-uia'; value = $val }
}

if ($action -eq 'click') {
  $count = 1; if ($opts.clickCount) { $count = [int]$opts.clickCount }
  $ok = Invoke-Click $el $count
  if (-not $ok) { Out-Result @{ ok = $false; error = '点击失败：控件不可点击' } }
  Out-Result @{ ok = $true; driver = 'win-uia' }
}

if ($action -eq 'type' -or $action -eq 'select' -or $action -eq 'menu') {
  try {
    if ($action -eq 'select') {
      $el.GetCurrentPattern([System.Windows.Automation.SelectionItemPattern]::Pattern).Select()
    } elseif ($action -eq 'menu') {
      try { $el.GetCurrentPattern([System.Windows.Automation.ExpandCollapsePattern]::Pattern).Expand() } catch {}
      Start-Sleep -Milliseconds 300
      try { $el.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke() } catch {}
    } else {
      $el.SetFocus()
      Start-Sleep -Milliseconds 80
      # 先清空已有内容，再输入
      [System.Windows.Forms.SendKeys]::SendWait('^a')
      [System.Windows.Forms.SendKeys]::SendWait('{DEL}')
      Send-Keys ([string]$p.value)
    }
    Out-Result @{ ok = $true; driver = 'win-uia' }
  } catch {
    # 退化：点一下控件再键入
    if ($action -eq 'type') {
      [void](Invoke-Click $el 1)
      Send-Keys ([string]$p.value)
      Out-Result @{ ok = $true; driver = 'win-uia'; note = '通过点击 + 键入完成' }
    }
    Out-Result @{ ok = $false; error = "动作 $action 失败：$_" }
  }
}

Out-Result @{ ok = $false; error = "不支持的桌面动作：$action" }
