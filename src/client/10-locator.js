// ============================================================
// 10-locator.js — 界面定位：鼠标指到哪，按 ⌘⇧D 就把「那块界面」告诉会话里的 AI
//   1) 鼠标悬停在 AI数字员工 界面上 → 按 ⌘⇧D（Windows/Linux：Ctrl+Shift+D）
//      → 锁定鼠标下的元素，画出高亮框，并显示它在大厅 / 员工 / 页签 / 卡片里的位置
//   2) 可以补充一句「这里的问题 / 想怎么改」（可留空）
//   3) 「填入会话输入框」→ 把结构化定位块放进当前会话输入框（不直接发送），
//      切回会话；你补一句问题后回车发送即可
//   另有「复制」「重新拾取」「取消」；Esc 随时取消。
// ============================================================

const AIE_LOCATOR_HEADER = '【界面定位】';
let aieLocatorPointer = null;   // 最近一次鼠标位置（viewport 坐标）
let aieLocatorLastEl = null;    // 当前锁定的 DOM 元素（滚动时重算高亮框用）

function aieLocatorTrim(value, max) {
  const s = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const m = max || 60;
  return s.length > m ? s.slice(0, m - 1) + '…' : s;
}

function aieLocatorOwn(node) {
  try { return !!(node && node.closest && node.closest('[data-aie-locator]')); } catch (e) { return false; }
}

// 元素在界面上「叫什么」：优先显式标签 / aria-label / 字段名 / 可见文案
function aieLocatorElementLabel(el) {
  if (!el || !el.getAttribute) return '';
  const own = el.getAttribute('data-aie-label');
  if (own) return aieLocatorTrim(own, 80);
  const aria = el.getAttribute('aria-label');
  if (aria) return aieLocatorTrim(aria, 80);
  const tag = String(el.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    const field = el.closest ? el.closest('.aie-field') : null;
    const labelNode = field ? field.querySelector('.aie-field-label') : null;
    const fieldLabel = labelNode ? aieLocatorTrim(labelNode.textContent, 40) : '';
    const placeholder = el.getAttribute('placeholder') || '';
    if (fieldLabel) return fieldLabel + (placeholder ? '（' + aieLocatorTrim(placeholder, 30) + '）' : '');
    if (placeholder) return aieLocatorTrim(placeholder, 60);
    return '';
  }
  const text = aieLocatorTrim(el.innerText || el.textContent || '', 80);
  if (text) return text;
  const title = el.getAttribute('title');
  if (title) return aieLocatorTrim(title, 80);
  return '';
}

// 鼠标下最上层的「非定位器自己」的元素
function aieLocatorPickAt(x, y) {
  if (typeof document === 'undefined') return null;
  let stack = [];
  try { stack = document.elementsFromPoint(x, y) || []; } catch (e) { stack = []; }
  for (const el of stack) {
    if (el && el.nodeType === 1 && !aieLocatorOwn(el)) return el;
  }
  return null;
}

// 把 DOM 元素描述成可传递的定位快照（trail：从外到内的锚点路径）
function aieLocatorDescribe(el, x, y) {
  if (!el || !el.closest) return null;
  const rootEl = el.closest('.aie-root');
  if (!rootEl) return null;
  const chain = [];
  for (let n = el; n && n !== rootEl.parentElement; n = n.parentElement) chain.push(n);
  chain.reverse();
  const trail = [];
  for (const n of chain) {
    const anchor = n.getAttribute && n.getAttribute('data-aie-anchor');
    if (anchor) trail.push({ anchor, label: n.getAttribute('data-aie-label') || anchor });
  }
  const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
  const round = (v) => Math.round(Number(v) || 0);
  const ownAnchor = el.getAttribute ? (el.getAttribute('data-aie-anchor') || '') : '';
  // 指到按钮里的图标/文字时元素自己没有锚点，就沿用最近一层带锚点的祖先，AI 才拿得到稳定标识
  let anchorNode = ownAnchor ? el : null;
  if (!anchorNode) for (let i = chain.length - 1; i >= 0; i--) { if (chain[i].getAttribute && chain[i].getAttribute('data-aie-anchor')) { anchorNode = chain[i]; break; } }
  const lastTrail = trail.length ? trail[trail.length - 1] : null;
  return {
    at: new Date().toISOString(),
    trail,
    target: {
      tag: String(el.tagName || '').toLowerCase(),
      role: el.getAttribute ? (el.getAttribute('role') || '') : '',
      anchor: ownAnchor || (lastTrail ? lastTrail.anchor : ''),
      label: aieLocatorElementLabel(el),
      desc: (el.getAttribute && el.getAttribute('data-aie-desc')) || (anchorNode && anchorNode.getAttribute ? (anchorNode.getAttribute('data-aie-desc') || '') : ''),
    },
    rect: { x: round(rect.left), y: round(rect.top), width: round(rect.width), height: round(rect.height) },
    point: { x: round(x), y: round(y) },
  };
}

// 面包屑标题：外→内；目标自己没锚点时把它的名字补在末尾
function aieLocatorTitle(snap) {
  if (!snap || !snap.target) return '';
  const trail = Array.isArray(snap.trail) ? snap.trail : [];
  const t = snap.target;
  const names = trail.map((s) => s && (s.label || s.anchor)).filter(Boolean);
  const targetName = t.label || '';
  let title = names.join(' › ');
  const last = trail.length ? trail[trail.length - 1] : null;
  const lastName = last ? (last.label || last.anchor) : '';
  // 目标自己带锚点、或名字和最内层锚点相同（如按钮里的文字），不再重复一遍
  if (targetName && (!last || (last.anchor !== t.anchor && lastName !== targetName))) title += (title ? ' › ' : '') + targetName;
  return title || 'AI数字员工';
}

// 纯函数：把定位快照 + 用户补充说明，格式化成一段发给会话的文本
function aieLocatorFormatMessage(snap, note) {
  if (!snap || !snap.target) return '';
  const trail = Array.isArray(snap.trail) ? snap.trail : [];
  const t = snap.target;
  const title = aieLocatorTitle(snap);
  const lines = [AIE_LOCATOR_HEADER + title];
  const bits = [];
  if (t.tag) bits.push(t.tag);
  if (t.role) bits.push('role=' + t.role);
  if (t.label) bits.push('「' + t.label + '」');
  if (t.anchor) bits.push('锚点 ' + t.anchor);
  if (bits.length) lines.push('- 指向：' + bits.join(' · '));
  if (trail.length) lines.push('- 所在：' + trail.map((s) => s.label || s.anchor).filter(Boolean).join(' › '));
  if (t.desc) lines.push('- 功能：' + t.desc);
  const p = snap.point || {};
  const r = snap.rect || {};
  lines.push('- 位置：屏幕 (' + (p.x || 0) + ', ' + (p.y || 0) + ') · 元素框 ' + (r.width || 0) + '×' + (r.height || 0) + ' @ (' + (r.x || 0) + ', ' + (r.y || 0) + ')');
  const noteText = String(note == null ? '' : note).trim();
  if (noteText) lines.push('- 我的说明：' + noteText.replace(/\r\n?/g, '\n').replace(/\n/g, '\n  '));
  lines.push('');
  lines.push('（这是我在 AI数字员工 界面上指的位置，请结合它理解我下面要说的问题。）');
  return lines.join('\n');
}

// ---------- 小 store：把定位状态暴露给 shell.overlay 里的 React 组件 ----------
const aieLocatorStore = (() => {
  let state = { active: false, picking: false, snapshot: null, note: '', status: '', error: '' };
  const listeners = new Set();
  return {
    get() { return state; },
    set(patch) {
      state = Object.assign({}, state, patch);
      for (const fn of Array.from(listeners)) { try { fn(state); } catch (e) {} }
      return state;
    },
    subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
  };
})();

function aieLocatorGet() { return aieLocatorStore.get(); }
function aieLocatorSet(patch) { return aieLocatorStore.set(patch); }
function aieLocatorSubscribe(fn) { return aieLocatorStore.subscribe(fn); }

function aieLocatorClose() {
  aieLocatorLastEl = null;
  aieLocatorStore.set({ active: false, picking: false, snapshot: null, note: '', status: '', error: '' });
}

// 当前主面板是不是 AI数字员工（在别的地方按快捷键不抢）
function aieLocatorPanelActive() {
  try {
    const info = aieLayout && aieLayout.panelInfo && typeof aieLayout.panelInfo.getSnapshot === 'function' ? aieLayout.panelInfo.getSnapshot() : null;
    if (info && typeof info.activePanelId !== 'undefined') return info.activePanelId === AIE_PANEL_ID;
  } catch (e) {}
  try { return typeof document !== 'undefined' && !!document.querySelector('.aie-root'); } catch (e) { return false; }
}

// 按快捷键 / 从别处调用：抓取鼠标当前所指的元素；抓不到且已经打开 → 进入重新拾取
function aieLocatorStart() {
  if (typeof document === 'undefined') return false;
  const p = aieLocatorPointer;
  const current = aieLocatorStore.get();
  if (p) {
    let top = null;
    try { top = document.elementFromPoint(p.x, p.y); } catch (e) {}
    if (top && aieLocatorOwn(top)) {
      // 鼠标正压在我们的定位面板上：转成重新拾取，别把面板自己抓了
      aieLocatorStore.set({ active: true, picking: true, error: '', status: '' });
      return true;
    }
    const el = aieLocatorPickAt(p.x, p.y);
    const snap = el ? aieLocatorDescribe(el, p.x, p.y) : null;
    if (snap) {
      aieLocatorLastEl = el;
      aieLocatorStore.set({ active: true, picking: false, snapshot: snap, error: '', status: '' });
      return true;
    }
  }
  if (current.active) { aieLocatorStore.set({ picking: true, error: '', status: '' }); return true; }
  return false;
}

// 点「界面定位」按钮：进入拾取模式（鼠标移上去、点一下锁定）
function aieLocatorPick() {
  aieLocatorStore.set({ active: true, picking: true, error: '', status: '' });
}

async function aieLocatorCopy() {
  const st = aieLocatorStore.get();
  const text = aieLocatorFormatMessage(st.snapshot, st.note);
  if (!text) return false;
  const ok = await aieCopy(text);
  aieLocatorStore.set({ status: ok ? '已复制定位信息到剪贴板' : '', error: ok ? '' : '复制没有成功，请手动选中文本复制' });
  return ok;
}

// 把定位块放进当前会话输入框（不发送），再切回会话；失败则退回复制
async function aieLocatorSend() {
  const st = aieLocatorStore.get();
  if (!st.snapshot || st.picking) return false;
  const text = aieLocatorFormatMessage(st.snapshot, st.note);
  if (!text) return false;
  aieLocatorStore.set({ status: '正在填入会话输入框…', error: '' });
  try {
    if (!aieBridge.available()) throw new Error('会话服务还没有就绪');
    const session = aieBridge.currentSessionId();
    if (!session) throw new Error('没有找到当前会话');
    // 先把界面切回会话（输入框挂载后才会显示草稿），等一帧再写入，最后再持久化一次
    aieBridge.open(session);
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    await wait(120);
    let info = null;
    for (let i = 0; i < 4; i++) {
      try { info = await aieBridge.draft(session, text); break; } catch (e) { if (i === 3) throw e; await wait(80); }
    }
    await wait(60);
    try { await aieBridge.persistDraft(session); } catch (e) {}
    aieLocatorClose();
    return true;
  } catch (e) {
    const msg = e && e.message ? e.message : String(e);
    const ok = await aieCopy(text);
    aieLocatorStore.set({
      status: '',
      error: '没能填入会话输入框：' + msg + (ok ? '。已复制到剪贴板，可以粘贴到会话里。' : '。可以点「复制」再粘贴到会话里。'),
    });
    return false;
  }
}

// ---------- 浮层组件（注册在 shell.overlay） ----------
function AieLocatorOverlay() {
  const [st, setSt] = useState(aieLocatorGet);
  const noteRef = useRef(null);
  const rafRef = useRef(0);
  const lastMoveRef = useRef(null);

  useEffect(() => aieLocatorSubscribe(setSt), []);

  // 面板被切走（比如点了左侧别的会话）时自动关闭，免得高亮框留在别人的界面上
  useEffect(() => {
    if (!st.active) return undefined;
    if (!aieLayout || !aieLayout.panelInfo || typeof aieLayout.panelInfo.subscribe !== 'function') return undefined;
    let dispose = null;
    try {
      dispose = aieLayout.panelInfo.subscribe(() => {
        try { if (aieLocatorPanelActive()) return; } catch (e) { return; }
        aieLocatorClose();
      });
    } catch (e) {}
    return () => { if (typeof dispose === 'function') { try { dispose(); } catch (e) {} } };
  }, [st.active]);

  // 拾取模式：鼠标移到哪，高亮框就跟到哪
  const onShieldMove = useCallback((e) => {
    lastMoveRef.current = { x: e.clientX, y: e.clientY };
    if (rafRef.current) return;
    const schedule = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 30);
    rafRef.current = schedule(() => {
      rafRef.current = 0;
      const p = lastMoveRef.current;
      if (!p) return;
      const el = aieLocatorPickAt(p.x, p.y);
      const snap = el ? aieLocatorDescribe(el, p.x, p.y) : null;
      if (snap) { aieLocatorLastEl = el; aieLocatorSet({ snapshot: snap, status: '', error: '' }); }
    });
  }, []);

  const onShieldDown = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (aieLocatorGet().snapshot) aieLocatorSet({ picking: false });
  }, []);

  // 键盘：Esc 关闭 / 取消拾取
  useEffect(() => {
    if (!st.active) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      if (aieLocatorGet().picking) aieLocatorSet({ picking: false });
      else aieLocatorClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [st.active]);

  // 锁定后自动把光标放进「我的说明」，直接打字即可
  const hasSnap = !!st.snapshot;
  useEffect(() => {
    if (st.active && !st.picking && hasSnap && noteRef.current) {
      const t = setTimeout(() => { try { if (noteRef.current) noteRef.current.focus(); } catch (e) {} }, 30);
      return () => clearTimeout(t);
    }
  }, [st.active, st.picking, hasSnap]);

  // 滚动 / 窗口尺寸变化时，重算高亮框位置
  useEffect(() => {
    if (!st.active || st.picking) return undefined;
    const reflow = () => {
      const cur = aieLocatorGet();
      const el = aieLocatorLastEl;
      if (!cur.snapshot || !el || !el.isConnected) return;
      const r = el.getBoundingClientRect();
      const round = (v) => Math.round(Number(v) || 0);
      aieLocatorSet({ snapshot: Object.assign({}, cur.snapshot, { rect: { x: round(r.left), y: round(r.top), width: round(r.width), height: round(r.height) } }) });
    };
    window.addEventListener('scroll', reflow, true);
    window.addEventListener('resize', reflow);
    return () => { window.removeEventListener('scroll', reflow, true); window.removeEventListener('resize', reflow); };
  }, [st.active, st.picking]);

  if (!st.active) return null;

  const snap = st.snapshot;
  const rect = snap && snap.rect ? snap.rect : null;
  const trail = snap && Array.isArray(snap.trail) ? snap.trail : [];
  const t = snap && snap.target ? snap.target : {};
  const pad = 4;
  const boxStyle = rect ? {
    left: Math.max(0, rect.x - pad), top: Math.max(0, rect.y - pad),
    width: Math.max(2, rect.width + pad * 2), height: Math.max(2, rect.height + pad * 2),
  } : null;
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const tagText = aieLocatorTrim(trail.length ? (trail[trail.length - 1].label || '') : (t.label || ''), 40) || t.label || '界面元素';
  const tagStyle = rect ? { left: Math.max(8, Math.min(rect.x, viewportW - 320)), top: rect.y > 36 ? rect.y - 30 : rect.y + 6 } : null;

  return h('div', { className: 'aie-loc-root', 'data-aie-locator': 'root' },
    st.picking ? h('div', { className: 'aie-loc-shield', onPointerMove: onShieldMove, onPointerDown: onShieldDown, onContextMenu: (e) => e.preventDefault() }) : null,
    boxStyle ? h('div', { className: 'aie-loc-box', style: boxStyle }) : null,
    boxStyle && snap ? h('div', { className: 'aie-loc-tag', style: tagStyle }, tagText) : null,
    h('div', { className: 'aie-loc-panel', role: 'dialog', 'aria-label': '界面定位' },
      h('div', { className: 'aie-between' },
        h('div', { className: 'aie-loc-kicker' }, st.picking ? '界面定位 · 拾取中' : '界面定位 · 已锁定'),
        h('span', { className: 'aie-dim aie-small' }, '⌘⇧D 重新指 · Esc 取消')),
      snap
        ? h('div', { className: 'aie-col', style: { gap: 3 } },
            h('div', { className: 'aie-loc-title' }, aieLocatorTitle(snap)),
            h('div', { className: 'aie-loc-meta' }, (t.tag || '元素') + (t.role ? ' · role=' + t.role : '') + (t.anchor ? ' · 锚点 ' + t.anchor : '')),
            h('div', { className: 'aie-loc-meta' }, '屏幕 (' + ((snap.point && snap.point.x) || 0) + ', ' + ((snap.point && snap.point.y) || 0) + ') · 元素框 ' + ((rect && rect.width) || 0) + '×' + ((rect && rect.height) || 0) + ' @ (' + ((rect && rect.x) || 0) + ', ' + ((rect && rect.y) || 0) + ')'))
        : h('div', { className: 'aie-muted aie-small' }, st.picking ? '把鼠标移到界面上任意位置，点一下锁定它。' : '把鼠标移到 AI数字员工 界面上的某个位置，再按 ⌘⇧D。'),
      h('textarea', {
        ref: noteRef, className: 'aie-textarea aie-loc-note', rows: 2, value: st.note,
        placeholder: st.picking ? '先点一下要指的位置，再写说明（可留空）' : '这里哪里不对 / 想怎么改（可留空，Enter 填入会话）',
        onChange: (e) => aieLocatorSet({ note: e.target.value }),
        onKeyDown: (e) => {
          if (e.key === 'Enter' && !e.shiftKey && !(e.nativeEvent && e.nativeEvent.isComposing)) {
            e.preventDefault();
            const cur = aieLocatorGet();
            if (cur.snapshot && !cur.picking) aieLocatorSend();
          }
        },
      }),
      st.error ? h('div', { className: 'aie-note aie-note-err' }, st.error) : null,
      st.status ? h('div', { className: 'aie-dim aie-small' }, st.status) : null,
      h('div', { className: 'aie-wrap-row' },
        h(AieBtn, { kind: 'primary', icon: 'send', anchor: 'locator/send', label: '界面定位 · 填入会话输入框', disabled: !snap || st.picking, onClick: () => aieLocatorSend() }, '填入会话输入框'),
        h(AieBtn, { icon: 'copy', anchor: 'locator/copy', label: '界面定位 · 复制定位信息', disabled: !snap, onClick: () => aieLocatorCopy() }, '复制'),
        h(AieBtn, { icon: 'target', anchor: 'locator/repick', label: '界面定位 · 重新拾取', onClick: () => aieLocatorPick() }, '重新拾取'),
        h(AieBtn, { kind: 'ghost', anchor: 'locator/cancel', label: '界面定位 · 取消', onClick: () => aieLocatorClose() }, '取消')),
      h('div', { className: 'aie-dim aie-small' }, '填入后只放进输入框、不会直接发送：补一句问题再回车即可。')));
}
