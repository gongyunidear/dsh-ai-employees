#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""macOS Accessibility 桌面驱动：接收宿主发来的单个动作 JSON（stdin），返回结果 JSON（stdout）。
仅供 AI 数字员工「桌面客户端（C/S）模拟操作」使用；需要系统「辅助功能」授权。
动作：probe / launch / focusWindow / waitForWindow / click / type / select / menu / keyPress / readControl / screenshot。
"""
import json
import os
import subprocess
import sys
import time

try:
    import AppKit
    import ApplicationServices as AS
    import Quartz
except Exception as e:  # pragma: no cover
    print(json.dumps({"ok": False, "available": False, "error": f"pyobjc 不可用：{e}"}, ensure_ascii=False))
    sys.exit(0)


def out(obj):
    print(json.dumps(obj, ensure_ascii=False))
    sys.exit(0)


def trusted():
    try:
        return bool(AS.AXIsProcessTrusted())
    except Exception:
        return False


def get_attr(el, name):
    try:
        err, val = AS.AXUIElementCopyAttributeValue(el, name, None)
        return val if err == 0 else None
    except Exception:
        return None


def set_attr(el, name, val):
    try:
        return AS.AXUIElementSetAttributeValue(el, name, val) == 0
    except Exception:
        return False


def children(el):
    c = get_attr(el, "AXChildren")
    return list(c) if c else []


def walk(el, depth=0, max_depth=6, limit=400, acc=None):
    if acc is None:
        acc = []
    if depth > max_depth or len(acc) >= limit:
        return acc
    acc.append(el)
    for ch in children(el):
        walk(ch, depth + 1, max_depth, limit, acc)
    return acc


def attr_text(el, name):
    v = get_attr(el, name)
    if v is None:
        return ""
    if isinstance(v, str):
        return v
    try:
        return str(v)
    except Exception:
        return ""


def match_seg(el, seg):
    name = seg.get("name") or ""
    aid = seg.get("automationId") or ""
    typ = seg.get("type") or ""
    if typ and attr_text(el, "AXRole") != typ and attr_text(el, "AXSubrole") != typ:
        return False
    if aid:
        if attr_text(el, "AXIdentifier") == aid or attr_text(el, "AXTitle") == aid or attr_text(el, "AXDescription") == aid:
            return True
        return False
    if name:
        for k in ("AXTitle", "AXDescription", "AXValue", "AXPlaceholderValue", "AXIdentifier"):
            if attr_text(el, k) == name:
                return True
        return False
    return True


def find_segment(scope, seg, limit=800):
    nodes = walk(scope, 0, 8, limit)
    # 先精确匹配，再包含匹配
    for el in nodes:
        if match_seg(el, seg):
            return el
    nm = (seg.get("name") or "").strip()
    if nm:
        for el in nodes:
            for k in ("AXTitle", "AXDescription", "AXValue", "AXPlaceholderValue"):
                if nm in attr_text(el, k):
                    return el
    return None


def app_windows(app):
    wins = get_attr(app, "AXWindows")
    return list(wins) if wins else []


def find_window(app, title):
    wins = app_windows(app)
    if not title:
        return wins[0] if wins else None
    for w in wins:
        if attr_text(w, "AXTitle") == title:
            return w
    for w in wins:
        if title in attr_text(w, "AXTitle"):
            return w
    return None


def target_app(system):
    """按系统配置的客户端程序路径找应用；找不到就报错，不猜测任意进程。"""
    path = (system or {}).get("programPath") or ""
    if not path:
        return None, "系统账号未填写客户端程序路径（programPath）"
    for app in AppKit.NSWorkspace.sharedWorkspace().runningApplications():
        try:
            exe = str(app.executableURL().path()) if app.executableURL() else ""
            bpath = str(app.bundleURL().path()) if app.bundleURL() else ""
        except Exception:
            continue
        if path == exe or path in exe or (bpath and path.startswith(bpath)):
            return app, ""
    return None, f"找不到正在运行的客户端进程：{path}（请先启动客户端）"


def activate(app):
    try:
        app.activateWithOptions_(AppKit.NSApplicationActivateIgnoringOtherApps)
    except Exception:
        pass


def screen_point(el):
    pos = get_attr(el, "AXPosition")
    size = get_attr(el, "AXSize")
    if not pos or not size:
        return None
    try:
        x, y = pos.x, pos.y
        w, h = size.width, size.height
        return (x + w / 2.0, y + h / 2.0)
    except Exception:
        return None


def send_click(point, button="left", count=1):
    x, y = point
    for _ in range(count):
        for down, up in ((Quartz.kCGEventLeftMouseDown, Quartz.kCGEventLeftMouseUp),):
            ev_down = Quartz.CGEventCreateMouseEvent(None, down, (x, y), button)
            ev_up = Quartz.CGEventCreateMouseEvent(None, up, (x, y), button)
            Quartz.CGEventPost(Quartz.kCGHIDEventTap, ev_down)
            time.sleep(0.03)
            Quartz.CGEventPost(Quartz.kCGHIDEventTap, ev_up)
        time.sleep(0.08)


def post_key(keycode, flags=0):
    for down in (True, False):
        ev = Quartz.CGEventCreateKeyboardEvent(None, keycode, down)
        if flags:
            Quartz.CGEventSetFlags(ev, flags)
        Quartz.CGEventPost(Quartz.kCGHIDEventTap, ev)
        time.sleep(0.03)


KEYCODES = {
    "enter": 36, "return": 36, "tab": 48, "space": 49, "delete": 51, "esc": 53, "escape": 53,
    "left": 123, "right": 124, "down": 125, "up": 126, "home": 115, "end": 119,
    "f1": 122, "f2": 120, "f3": 99, "f4": 118, "f5": 96,
}


def post_text(text):
    for ch in str(text):
        try:
            ev_d = Quartz.CGEventCreateKeyboardEvent(None, 0, True)
            ev_u = Quartz.CGEventCreateKeyboardEvent(None, 0, False)
            for ev in (ev_d, ev_u):
                Quartz.CGEventKeyboardSetUnicodeString(ev, len(ch), ch)
                Quartz.CGEventPost(Quartz.kCGHIDEventTap, ev)
            time.sleep(0.02)
        except Exception:
            return False
    return True


def main():
    raw = sys.stdin.read()
    try:
        p = json.loads(raw) if raw.strip() else {}
    except Exception as e:
        out({"ok": False, "error": f"动作 JSON 无法解析：{e}"})
    action = p.get("action") or ""
    system = p.get("system") or {}
    opts = p.get("options") or {}

    if action == "probe":
        out({"ok": True, "available": trusted(), "driver": "mac-ax",
             "reason": "" if trusted() else "未授予「辅助功能」权限：请在 系统设置 → 隐私与安全性 → 辅助功能 中允许终端/Python 控制电脑"})

    if not trusted():
        out({"ok": False, "error": "未授予「辅助功能」权限（系统设置 → 隐私与安全性 → 辅助功能）"})

    if action == "launch":
        path = p.get("target") or system.get("programPath") or ""
        if not path:
            out({"ok": False, "error": "launch 缺少客户端程序路径"})
        if not os.path.exists(path):
            out({"ok": False, "error": f"客户端程序不存在：{path}"})
        try:
            subprocess.Popen([path], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        except Exception as e:
            out({"ok": False, "error": f"启动失败：{e}"})
        time.sleep(float(opts.get("waitMs", 1500)) / 1000.0)
        out({"ok": True, "driver": "mac-ax", "note": f"已启动 {path}"})

    app, err = target_app(system)
    if err:
        out({"ok": False, "error": err})
    activate(app)

    if action == "focusWindow":
        w = find_window(app, p.get("target") or "")
        if not w:
            out({"ok": False, "error": f"找不到窗口：{p.get('target')}"})
        set_attr(w, "AXMain", True)
        out({"ok": True, "driver": "mac-ax"})

    if action == "waitForWindow":
        deadline = time.time() + float(opts.get("timeoutMs", 8000)) / 1000.0
        while time.time() < deadline:
            if find_window(app, p.get("target") or ""):
                out({"ok": True, "driver": "mac-ax"})
            time.sleep(0.25)
        out({"ok": False, "error": f"等待窗口超时：{p.get('target')}"})

    window = find_window(app, p.get("window") or "")
    if not window:
        out({"ok": False, "error": f"找不到窗口：{p.get('window') or '(未指定)'}"})

    if action == "keyPress":
        key = str(p.get("value") or "").lower()
        if key in KEYCODES:
            post_key(KEYCODES[key])
        else:
            out({"ok": False, "error": f"不支持的按键：{p.get('value')}"})
        out({"ok": True, "driver": "mac-ax"})

    if action == "screenshot":
        # 只截应用窗口区域（尽力而为），避免全屏抓取无关内容
        try:
            rect = get_attr(window, "AXPosition"), get_attr(window, "AXSize")
            if rect[0] and rect[1]:
                x, y = int(rect[0].x), int(rect[0].y)
                w, h = int(rect[1].width), int(rect[1].height)
                tmp = f"/tmp/aie-shot-{int(time.time() * 1000)}.png"
                subprocess.run(["screencapture", "-x", "-R", f"{x},{y},{w},{h}", tmp], check=False, timeout=10)
                out({"ok": os.path.exists(tmp), "driver": "mac-ax", "shot": tmp if os.path.exists(tmp) else None})
        except Exception as e:
            out({"ok": False, "error": f"截图失败：{e}"})
        out({"ok": False, "error": "截图失败"})

    segs = p.get("path") or []
    if not segs:
        out({"ok": False, "error": f"动作 {action} 需要控件路径（窗口 › 控件）"})
    el = window
    for seg in segs:
        el = find_segment(el, seg)
        if el is None:
            out({"ok": False, "error": f"找不到控件：{seg.get('automationId') or seg.get('name') or seg}"})
    if action == "readControl":
        val = attr_text(el, "AXValue") or attr_text(el, "AXTitle") or attr_text(el, "AXDescription")
        out({"ok": True, "driver": "mac-ax", "value": val})
    if action == "click":
        pt = screen_point(el)
        if not pt:
            # 没有坐标时尝试 AXPress
            if AS.AXUIElementPerformAction(el, "AXPress") == 0:
                out({"ok": True, "driver": "mac-ax"})
            out({"ok": False, "error": "控件没有可点击坐标，AXPress 也失败"})
        send_click(pt, count=int(opts.get("clickCount", 1)))
        out({"ok": True, "driver": "mac-ax", "point": pt})
    if action in ("type", "select", "menu"):
        set_attr(el, "AXFocused", True)
        if action == "select":
            ok = False
            try:
                ok = AS.AXUIElementSetAttributeValue(el, "AXValue", str(p.get("value") or "")) == 0
            except Exception:
                ok = False
            if ok:
                out({"ok": True, "driver": "mac-ax"})
        post_text(str(p.get("value") or ""))
        if action == "menu":
            post_key(KEYCODES["enter"])
        out({"ok": True, "driver": "mac-ax"})
    out({"ok": False, "error": f"不支持的桌面动作：{action}"})


if __name__ == "__main__":
    main()
