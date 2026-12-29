// 桌面客户端（C/S）模拟操作驱动。
// 思路：C/S 软件（如用友 U8+）没有网页地址，只能靠「录制 + 编排」得到动作序列，
// 再由本模块把动作交给操作系统级驱动去模拟操作（Windows UI Automation / macOS Accessibility）。
//
// 安全闸门：
//   - 默认 dryRun（只生成执行计划，不触碰界面）；
//   - 真实模拟必须 confirm === true（界面上需要人工确认）；
//   - 每一步执行前后写日志，任一步失败即中止；驱动进程可被 stop 终止。
//
// 动作目标格式：`窗口标题 › 控件路径 › ...`，控件段支持：
//   `编码输入框`、`编码输入框[Edit]`、`#automationId`、`#automationId[Edit]`；分隔符 `›` 或 `>`。

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const WIN_DRIVER = path.join(ROOT, 'scripts', 'win-uia-driver.ps1');
const MAC_DRIVER = path.join(ROOT, 'scripts', 'mac-ax-driver.py');

const DESKTOP_ACTIONS = ['launch', 'focusWindow', 'click', 'type', 'select', 'menu', 'keyPress', 'waitForWindow', 'readControl', 'screenshot'];

export function isDesktopAction(kind) {
  return DESKTOP_ACTIONS.includes(kind);
}

// 把 `主窗口 › 客户档案[Window] › 编码输入框[Edit]` 拆成窗口 + 控件路径。
export function parseDesktopTarget(target) {
  const raw = String(target ?? '').trim();
  const segs = raw.split(/\s*(?:›|>)\s*/u).map((s) => s.trim()).filter(Boolean);
  if (!segs.length) return { window: '', path: [], raw };
  const parseSeg = (seg) => {
    let s = seg;
    let type = '';
    const tm = s.match(/\[([A-Za-z]+)\]\s*$/);
    if (tm) { type = tm[1]; s = s.slice(0, tm.index).trim(); }
    const automationId = s.startsWith('#') ? s.slice(1).trim() : '';
    return { name: automationId ? '' : s, automationId, type };
  };
  return { window: segs[0], windowType: parseSeg(segs[0]).type, path: segs.slice(1).map(parseSeg), raw };
}

// 模板变量解析：`{{fields.金额}}`、`{{source.流水号}}`、`{{vars.本次日期}}`、`{{system.accountSet}}`。
// 找不到的变量保留原样（执行时按字面值输入），并返回 missing 供预演提示。
export function resolveTemplate(value, context = {}) {
  const missing = [];
  const text = String(value ?? '');
  const out = text.replace(/\{\{\s*([\w\u4e00-\u9fa5.-]+)\s*\}\}/gu, (m, key) => {
    const parts = key.split('.');
    let cur = context;
    for (const p of parts) {
      if (cur && typeof cur === 'object' && p in cur) cur = cur[p];
      else { cur = undefined; break; }
    }
    if (cur === undefined || cur === null) { missing.push(key); return m; }
    return String(cur);
  });
  return { value: out, missing };
}

export function validateDesktopAction(action) {
  if (!action || typeof action !== 'object') return { ok: false, error: '动作不能为空' };
  const kind = action.kind || 'click';
  if (!DESKTOP_ACTIONS.includes(kind)) return { ok: false, error: `桌面驱动不支持动作「${kind}」` };
  const target = String(action.target ?? '').trim();
  if (['launch', 'focusWindow', 'waitForWindow', 'click', 'type', 'select', 'menu', 'readControl'].includes(kind) && !target) {
    return { ok: false, error: `动作「${kind}」缺少 target` };
  }
  if (kind === 'launch' && !/[\\/]/.test(target) && !/\.exe$/i.test(target) && !/^[A-Za-z]:/.test(target) && !/^\/|^~/.test(target)) {
    return { ok: false, error: 'launch 的 target 应为客户端程序路径（例如 C:\\U8SOFT\\U8Login.exe）' };
  }
  if (['type', 'select', 'keyPress', 'menu'].includes(kind) && action.value === undefined && kind !== 'menu') {
    return { ok: false, error: `动作「${kind}」缺少 value` };
  }
  return { ok: true };
}

// 生成执行计划：解析变量、补默认等待，不触碰任何界面。
export function buildExecutionPlan(actions = [], system = {}, context = {}) {
  const fullCtx = { fields: context.fields || {}, source: context.source || {}, vars: context.vars || {}, system: system || {} };
  const plan = [];
  for (let i = 0; i < actions.length; i += 1) {
    const a = actions[i] || {};
    const kind = a.kind || 'click';
    const v = validateDesktopAction({ ...a, kind });
    const resolvedValue = resolveTemplate(a.value ?? '', fullCtx);
    const resolvedTarget = resolveTemplate(a.target ?? '', fullCtx);
    const parsed = kind === 'launch' ? { window: '', path: [] } : parseDesktopTarget(resolvedTarget.value);
    plan.push({
      index: i + 1,
      id: a.id || `st-${i + 1}`,
      kind,
      target: resolvedTarget.value,
      value: resolvedValue.value,
      options: a.options && typeof a.options === 'object' ? a.options : {},
      window: parsed.window,
      path: parsed.path,
      title: a.title || '',
      valid: v.ok,
      error: v.ok ? undefined : v.error,
      missing: [...new Set([...resolvedTarget.missing, ...resolvedValue.missing])],
    });
  }
  return plan;
}

export function platformInfo() {
  const platform = process.platform;
  if (platform === 'win32') return { platform, supported: true, driver: 'win-uia', script: WIN_DRIVER };
  if (platform === 'darwin') return { platform, supported: true, driver: 'mac-ax', script: MAC_DRIVER };
  return { platform, supported: false, driver: null, script: null, reason: `当前平台 ${platform} 没有桌面驱动（支持 Windows / macOS）` };
}

// 真实子进程驱动：每次动作启动一次驱动脚本，stdin 传入 JSON，stdout 返回 JSON。
export class ProcessDriver {
  constructor({ system = {}, platform = platformInfo() } = {}) {
    this.system = system;
    this.platform = platform;
    this.kind = platform.driver || 'none';
    this.running = null;
  }

  async probe() {
    const p = this.platform;
    if (!p.supported) return { ok: false, available: false, driver: null, platform: p.platform, reason: p.reason };
    if (!fs.existsSync(p.script)) return { ok: false, available: false, driver: p.driver, platform: p.platform, reason: `驱动脚本缺失：${path.basename(p.script)}` };
    const r = await this.invoke({ action: 'probe', system: this.system });
    return { ok: r.ok, available: !!r.available, driver: p.driver, platform: p.platform, reason: r.reason || (r.ok ? '' : r.error || '驱动不可用'), detail: r.detail || null };
  }

  // 发送一个动作给驱动脚本。返回 {ok, error?, ...}。
  invoke(payload, timeoutMs = 30_000) {
    const p = this.platform;
    if (!p.supported) return Promise.resolve({ ok: false, error: p.reason });
    return new Promise((resolve) => {
      const isWin = p.platform === 'win32';
      const cmd = isWin ? 'powershell.exe' : 'python3';
      const args = isWin
        ? ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', p.script]
        : [p.script];
      let child;
      try { child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }); }
      catch (e) { resolve({ ok: false, error: `无法启动驱动：${e?.message || e}` }); return; }
      this.running = child;
      let out = '';
      let err = '';
      let done = false;
      const finish = (r) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (this.running === child) this.running = null;
        try { child.kill(); } catch {}
        resolve(r);
      };
      const timer = setTimeout(() => finish({ ok: false, error: `驱动超时（${timeoutMs}ms）` }), timeoutMs);
      child.stdout.on('data', (d) => { out += d.toString(); });
      child.stderr.on('data', (d) => { err += d.toString(); });
      child.on('error', (e) => finish({ ok: false, error: `驱动启动失败：${e?.message || e}` }));
      child.on('close', () => {
        const line = out.trim().split(/\r?\n/).filter(Boolean).pop() || '';
        try {
          const parsed = JSON.parse(line);
          finish(parsed);
        } catch {
          finish({ ok: false, error: `驱动返回无法解析：${(line || err || '空输出').slice(0, 400)}` });
        }
      });
      try { child.stdin.end(JSON.stringify(payload)); } catch {}
    });
  }

  async execute(planStep) {
    const payload = { action: planStep.kind, target: planStep.target, value: planStep.value, options: planStep.options || {}, window: planStep.window, path: planStep.path, system: this.system };
    const r = await this.invoke(payload);
    return r;
  }

  stop() {
    try { this.running?.kill(); } catch {}
  }
}

// 沙盘/测试用驱动：不触碰真实界面，记录收到的动作。
export class MockDriver {
  constructor({ failAt = -1 } = {}) { this.kind = 'mock'; this.failAt = failAt; this.calls = []; }
  async probe() { return { ok: true, available: true, driver: 'mock', platform: process.platform, reason: '' }; }
  async execute(step) {
    this.calls.push(step);
    if (this.failAt > 0 && this.calls.length === this.failAt) return { ok: false, error: '模拟失败：控件未找到' };
    return { ok: true, driver: 'mock', note: '沙盘驱动：未触碰真实界面' };
  }
  stop() {}
}

export function createDesktopDriver(system = {}, opts = {}) {
  if (opts.driver) return opts.driver;
  return new ProcessDriver({ system, platform: opts.platform || platformInfo() });
}

// 执行一个技能（桌面动作序列）：
//   dryRun=true（默认）：只返回执行计划；
//   dryRun=false：必须 confirm===true 才真正调用驱动逐步模拟。
// 返回 {ok, dryRun, confirmed, plan, executed, total, log, aborted, error?}。
export async function runDesktopSkill({ actions = [], system = {}, context = {}, driver, dryRun = true, confirm = false, onProgress, timeoutMs = 30_000 } = {}) {
  const plan = buildExecutionPlan(actions, system, context);
  const invalid = plan.filter((p) => !p.valid);
  const base = { ok: invalid.length === 0, dryRun: !!dryRun, confirmed: !!confirm, plan, total: plan.length, executed: 0, log: [], aborted: false };
  if (invalid.length) return { ...base, error: `执行计划有 ${invalid.length} 个无效动作：${invalid.map((p) => `第${p.index}步 ${p.error}`).join('；')}` };
  if (dryRun) return { ...base, note: '预演：只生成执行计划，未触碰界面' };
  if (!confirm) return { ...base, ok: false, error: '真实模拟操作必须人工确认（confirm=true）' };
  if (!driver) return { ...base, ok: false, error: '没有可用的桌面驱动' };
  const probe = await driver.probe();
  if (!probe.ok || !probe.available) return { ...base, ok: false, error: `桌面驱动不可用：${probe.reason || '未知原因'}` };

  const log = [];
  let executed = 0;
  for (const step of plan) {
    const startedAt = Date.now();
    let r;
    try { r = await driver.execute(step); } catch (e) { r = { ok: false, error: e?.message || String(e) }; }
    const entry = { index: step.index, kind: step.kind, target: step.target, ok: !!(r && r.ok), error: r && r.ok ? undefined : (r && r.error) || '执行失败', ms: Date.now() - startedAt, note: r && r.note };
    log.push(entry);
    executed += 1;
    if (typeof onProgress === 'function') { try { onProgress(entry); } catch {} }
    if (!entry.ok) {
      return { ...base, ok: false, confirmed: true, executed, log, aborted: true, error: `第 ${step.index} 步失败：${entry.error}` };
    }
  }
  return { ...base, ok: true, confirmed: true, executed, log, aborted: false };
}

export { DESKTOP_ACTIONS };
