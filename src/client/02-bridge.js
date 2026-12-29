// ============================================================
// 02-bridge.js — 宿主 HTTP API 调用、会话桥（新建会话并发送上岗说明书）、apply()
// ============================================================

const AIE_API_BASE = '/ai-employees-api';

let aieAuthListener = null;
function aieOnUnauthorized(fn) { aieAuthListener = fn; }

async function aieFetchJson(url, init) {
  const opts = Object.assign({ credentials: 'same-origin' }, init || {});
  const token = aieGetToken();
  const headers = Object.assign({}, opts.headers || {});
  if (token) headers.Authorization = 'Bearer ' + token;
  opts.headers = headers;
  const r = await fetch(url, opts);
  let data = null;
  try { data = await r.json(); } catch (e) {
    if (!r.ok) throw new Error('请求失败（HTTP ' + r.status + '）');
    throw new Error('服务返回的不是合法 JSON');
  }
  if (r.status === 401 && data && data.code === 'unauthorized') {
    aieSetToken('');
    if (aieAuthListener) { try { aieAuthListener(); } catch (e) {} }
  }
  if (!r.ok && data && data.ok !== false) throw new Error('请求失败（HTTP ' + r.status + '）');
  return data;
}

function aieApiGet(action, params) {
  const qs = new URLSearchParams(Object.assign({}, params || {}));
  const tail = qs.toString() ? '?' + qs.toString() : '';
  return aieFetchJson(AIE_API_BASE + '/' + encodeURIComponent(action) + tail, { method: 'GET' });
}

function aieApiPost(action, body) {
  return aieFetchJson(AIE_API_BASE + '/' + encodeURIComponent(action), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
}

// ---------- 会话桥：借宿主 sessions / conversation / workspaces / uiWorkspace ----------
// 与 dsh-workflow-lite 的做法一致：新建会话 → 用标准输入框流程发送上岗说明书 → 跳到会话。
function aieCreateBridge() {
  let services = null;
  let workspaces = null;
  let navigation = null;
  const bridge = {
    attach(sessions, conversation) { services = { sessions, conversation }; },
    detach() { services = null; },
    attachWorkspaces(w, ui) { workspaces = w || null; navigation = ui || null; },
    available() { return services !== null; },
    canCreate() { return services !== null; },
    async create(from, cwd) {
      const current = services;
      if (current === null) throw new Error('会话服务还没有就绪');
      const items = (workspaces && workspaces.list.getSnapshot().items) || [];
      const same = (a, b) => { if (!a || !b) return false; const n = (v) => String(v).replace(/[\\/]+$/u, '').replace(/\\/gu, '/').toLowerCase(); return n(a) === n(b); };
      const ws = (from ? items.find((it) => Array.isArray(it.sessionIds) && it.sessionIds.includes(from)) : null) || items.find((it) => same(it.path, cwd));
      if (ws) return current.sessions.create({ workspaceId: ws.workspaceId });
      if (!cwd) throw new Error('不知道当前会话在哪个工作区，没法新建会话');
      return current.sessions.create({ cwd });
    },
    open(session) {
      if (!navigation) return false;
      try { navigation.openSession(session); return true; } catch (e) { return false; }
    },
    currentSessionId() {
      if (services === null) return null;
      try {
        const list = services.sessions.list.getSnapshot();
        for (const id of list.ids) {
          const row = list.byId[id];
          if (row && row.retainedBy && row.retainedBy.mainView > 0) return id;
        }
        // 回退：取最近更新过的、不是子代理的主会话
        let best = null;
        for (const id of list.ids) {
          const row = list.byId[id];
          if (!row || row.subagent || row.blank) continue;
          if (!best || (row.updatedAt || 0) > (best.updatedAt || 0)) best = row;
        }
        return best ? best.id : null;
      } catch (e) {}
      return null;
    },
    // 上岗新建会话时要知道「本会话在哪个工作区」：会话 id 优先，其次会话行上的 cwd
    currentPlace() {
      const id = this.currentSessionId();
      let cwd = null;
      try {
        const row = id && services ? services.sessions.list.getSnapshot().byId[id] : null;
        cwd = (row && row.cwd) || null;
      } catch (e) {}
      return { sessionId: id || undefined, cwd: cwd || undefined };
    },
    // 把一段文字放进某个会话的输入框（不发送）。默认追加在已有草稿后面，避免冲掉用户正在写的内容。
    async draft(session, text, options) {
      const current = services;
      if (current === null) throw new Error('会话服务还没有就绪');
      const opts = options || {};
      let info = null;
      await current.sessions.using(session, { source: 'aiEmployees' }, async (ref) => {
        const input = current.conversation.input.for(ref.binding.ctx);
        const state = input.state;
        const snap = state.getSnapshot();
        if (snap.phase !== 'plain') throw new Error('会话输入框正在发送别的消息，请稍后再试');
        const existing = String(snap.draft || '');
        const next = (opts.append !== false && existing.trim() !== '')
          ? existing.replace(/\s+$/u, '') + '\n\n' + text
          : text;
        input.setDraft(next);
        try { if (input.actions && typeof input.actions.persistDraft === 'function') input.actions.persistDraft(); } catch (e) {}
        info = { text: next, appended: next !== text };
      });
      return info;
    },
    // 会话界面挂载后把草稿写回宿主存储（离开再回来时草稿还在）
    async persistDraft(session) {
      const current = services;
      if (current === null) return false;
      let ok = false;
      try {
        await current.sessions.using(session, { source: 'aiEmployees' }, async (ref) => {
          const input = current.conversation.input.for(ref.binding.ctx);
          try { if (input.actions && typeof input.actions.persistDraft === 'function') { input.actions.persistDraft(); ok = true; } } catch (e) {}
        });
      } catch (e) {}
      return ok;
    },
    async deliver(session, text) {
      const current = services;
      if (current === null) throw new Error('会话服务还没有就绪');
      const list = current.sessions.list;
      const stamp = () => { const r = list.getSnapshot().byId[session]; return r ? (r.updatedAt || 0) : 0; };
      const before = stamp();
      await current.sessions.using(session, { source: 'aiEmployees' }, async (ref) => {
        const input = current.conversation.input.for(ref.binding.ctx);
        const state = input.state;
        const until = (ok, ms) => new Promise((resolve) => {
          if (ok(state.getSnapshot())) return resolve(true);
          let off = () => {};
          const timer = setTimeout(() => { off(); resolve(false); }, ms);
          off = state.subscribe(() => { if (ok(state.getSnapshot())) { clearTimeout(timer); off(); resolve(true); } });
        });
        const snap = state.getSnapshot();
        if (snap.phase !== 'plain') throw new Error('会话输入框正在发送别的消息，请稍后再试');
        const kept = snap.draft;
        const restore = () => { if (kept && kept.trim() !== '') { try { input.setDraft(kept); } catch (e) {} } };
        input.setDraft(text);
        if (!(await until((s) => s.draft === text, 3000))) { restore(); throw new Error('上岗说明书没能放进会话输入框'); }
        input.submit();
        const sent = (await until((s) => s.phase !== 'plain' || s.draft !== text, 5000))
          && (await until((s) => s.phase === 'plain', 15000))
          && state.getSnapshot().draft !== text;
        if (!sent && state.getSnapshot().draft === text) { try { input.setDraft(''); } catch (e) {} }
        restore();
        if (!sent) throw new Error('上岗说明书没能发出去（输入框没有接收）');
        const reacted = await new Promise((resolve) => {
          if ((list.getSnapshot().byId[session] || {}).running === true || stamp() > before) return resolve(true);
          let off = () => {};
          const timer = setTimeout(() => { off(); resolve(false); }, 15000);
          off = list.subscribe(() => { const r = list.getSnapshot().byId[session]; if (r && (r.running === true || stamp() > before)) { clearTimeout(timer); off(); resolve(true); } });
        });
        if (!reacted) throw new Error('上岗说明书已发送，但会话还没有开始响应');
      });
    },
  };
  return bridge;
}

const aieBridge = aieCreateBridge();
let aieLayout = null;
function aieBackToConversation() {
  try { if (aieLayout && typeof aieLayout.selectPanel === 'function') { aieLayout.selectPanel(null); return true; } } catch (e) {}
  return false;
}

// ---------- 侧栏入口图标 ----------
function AieSidebarIcon(props) {
  const size = (props && props.size) || 16;
  return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, style: { flexShrink: 0, display: 'block' } },
    h('rect', { x: 3, y: 6.5, width: 14, height: 10.5, rx: 3 }),
    h('path', { d: 'M10 3.2v3.3' }),
    h('circle', { cx: 10, cy: 2.6, r: 1.1 }),
    h('path', { d: 'M7 11.2v1.6M13 11.2v1.6M6.5 14.6h7' }),
    h('path', { d: 'M1.8 10.2v3M18.2 10.2v3' }));
}

// ---------- 插件入口 ----------
const aieInject = ['slots', 'locale', 'connection'];

function aieApply(ctx) {
  try { aieLayout = ctx.get('layout'); } catch (e) { aieLayout = null; }
  ctx.inject(['sessions', 'conversation'], (sub) => {
    try { aieBridge.attach(sub.get('sessions'), sub.get('conversation')); } catch (e) {}
    sub.effect(() => () => aieBridge.detach(), 'ai-employees: session bridge');
  });
  ctx.inject(['workspaces', 'uiWorkspace'], (sub) => {
    try { aieBridge.attachWorkspaces(sub.get('workspaces'), sub.get('uiWorkspace')); } catch (e) {}
    sub.effect(() => () => aieBridge.attachWorkspaces(null, null), 'ai-employees: workspace bridge');
  });
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: AIE_PANEL_ID,
    order: 6,
    label: () => { try { const l = ctx.locale && ctx.locale.getLocale ? ctx.locale.getLocale() : null; if (l && l.active && String(l.active).startsWith('en')) return 'AI Digital Employees'; } catch (e) {} return 'AI数字员工'; },
    locale: 'dsh-ai-employees',
  }, AieSidebarIcon));
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: AIE_PANEL_ID,
    locale: 'dsh-ai-employees',
  }, AieApp));

  // ---------- 界面定位（⌘⇧D / Ctrl+Shift+D）----------
  // 记下鼠标在页面上的位置：快捷键触发时就用它去取鼠标下的元素。
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', (e) => { aieLocatorPointer = { x: e.clientX, y: e.clientY }; }, true);
  }
  // 浮层：高亮框 + 定位面板（挂在整个 shell 之上，主面板之外也能显示）
  try {
    ctx.slots.inject('shell.overlay', () => ctx.slots.register({
      name: 'shell.overlay',
      id: 'ai-employees-locator',
    }, AieLocatorOverlay));
  } catch (e) {}
  // 快捷键注册到 DSH 的快捷键目录：设置里可改键位，也会检查冲突
  try {
    ctx.inject(['shortcuts'], (sub) => {
      try {
        const shortcuts = sub.get('shortcuts');
        if (!shortcuts || typeof shortcuts.register !== 'function') return;
        sub.effect(() => shortcuts.register({
          id: 'ai-employees.locate',
          label: () => '界面定位：把鼠标所指的位置告诉 AI',
          aliases: ['界面定位', 'locate', 'point at UI', 'ai employees locator'],
          defaults: {
            'desktop:macos': { code: 'KeyD', modifiers: ['primary', 'shift'] },
            'desktop:windows': { code: 'KeyD', modifiers: ['primary', 'shift'] },
            'desktop:linux': { code: 'KeyD', modifiers: ['primary', 'shift'] },
            'web:macos': { code: 'KeyD', modifiers: ['primary', 'shift'] },
            'web:windows': { code: 'KeyD', modifiers: ['primary', 'shift'] },
            'web:linux': { code: 'KeyD', modifiers: ['primary', 'shift'] },
          },
          regions: ['page', 'editable', 'terminal'],
          modals: ['other'],
          resolve: () => {
            try {
              if (!aieLocatorPanelActive()) return { status: 'pass' };
              const handled = aieLocatorStart();
              if (handled) return { status: 'handled', run: () => {} };
              return { status: 'pass' };
            } catch (e) { return { status: 'pass' }; }
          },
        }), 'ai-employees: locator shortcut');
      } catch (e) {}
    });
  } catch (e) {}
}
