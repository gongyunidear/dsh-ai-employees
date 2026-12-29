// ============================================================
// 03-app.js — 应用外壳：加载状态、路由（大厅 / 员工工作台）、全局提示
// ============================================================

const AIE_TABS = [
  { id: 'sop', label: '作业指导书', icon: 'book' },
  { id: 'systems', label: '系统账号', icon: 'plug' },
  { id: 'skills', label: '技能', icon: 'sparkles' },
  { id: 'desktop', label: '桌面模拟', icon: 'plug' },
  { id: 'training', label: '培训演练', icon: 'target' },
  { id: 'autonomy', label: '自主工作', icon: 'bolt' },
  { id: 'drafts', label: '待确认草稿', icon: 'file' },
  { id: 'history', label: '动态', icon: 'history' },
];

function aieLoadView() {
  try {
    const raw = localStorage.getItem(AIE_VIEW_KEY);
    if (raw) {
      const v = JSON.parse(raw);
      if (v && typeof v === 'object') return { empId: v.empId || null, tab: v.tab || 'sop' };
    }
  } catch (e) {}
  return { empId: null, tab: 'sop' };
}

function aieSaveView(v) {
  try { localStorage.setItem(AIE_VIEW_KEY, JSON.stringify(v)); } catch (e) {}
}

function AieApp() {
  const [state, setState] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [authStatus, setAuthStatus] = useState(null);
  const [user, setUser] = useState(null);
  const [view, setViewRaw] = useState(aieLoadView);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const mounted = useRef(true);
  const busyRef = useRef(false);

  useEffect(() => {
    aieEnsureStyles();
    mounted.current = true;
    return () => { mounted.current = false; if (toastTimer.current) clearTimeout(toastTimer.current); };
  }, []);

  const notify = useCallback((text, isError) => {
    setToast({ text: String(text || ''), error: !!isError, at: Date.now() });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => { if (mounted.current) setToast(null); }, isError ? 5200 : 2800);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const r = await aieApiGet('state');
      if (!r || !r.ok) throw new Error((r && r.error) || '加载失败');
      if (!mounted.current) return null;
      setState(r.state); setMeta(r.meta || null); setLoadError(null);
      return r;
    } catch (e) {
      if (!mounted.current) return null;
      setLoadError(e && e.message ? e.message : String(e));
      return null;
    }
  }, []);

  const loadAuthStatus = useCallback(async () => {
    try {
      const s = await aieApiGet('auth/status');
      if (!mounted.current) return null;
      setAuthStatus(s);
      setUser((s && s.user) || null);
      return s;
    } catch (e) {
      if (mounted.current) setAuthStatus({ ok: false, dbConfigured: false, dbError: e && e.message ? e.message : String(e) });
      return null;
    }
  }, []);

  useEffect(() => {
    aieOnUnauthorized(() => { if (mounted.current) { setUser(null); setState(null); } });
    (async () => {
      const s = await loadAuthStatus();
      if (s && s.dbConfigured && s.user) await refresh();
      if (mounted.current) setLoading(false);
    })();
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (busyRef.current) return;
      if (!aieGetToken()) return;
      refresh();
    }, 15000);
    return () => clearInterval(timer);
  }, [refresh, loadAuthStatus]);

  const onAuthed = useCallback(async (u) => {
    setUser(u);
    setLoading(true);
    await loadAuthStatus();
    await refresh();
    if (mounted.current) setLoading(false);
  }, [refresh, loadAuthStatus]);

  const logout = useCallback(async () => {
    try { await aieApiPost('auth/logout', {}); } catch (e) {}
    aieSetToken('');
    setUser(null);
    setState(null);
    setAuthStatus((s) => s ? Object.assign({}, s, { user: null, needsSetup: false }) : s);
    aieSaveView({ empId: null, tab: 'sop' });
  }, []);

  const call = useCallback(async (action, body) => {
    busyRef.current = true;
    try {
      const r = await aieApiPost(action, body);
      if (!r || !r.ok) {
        const msg = (r && r.error) || '操作没有成功';
        notify(msg, true);
        // 即便失败也刷新一次：服务端可能已部分改动（例如评分未通过时记录了动态）
        if (r && r.grade) await refresh();
        return r || { ok: false, error: msg };
      }
      await refresh();
      return r;
    } catch (e) {
      const msg = e && e.message ? e.message : String(e);
      notify('操作失败：' + msg, true);
      return { ok: false, error: msg };
    } finally { busyRef.current = false; }
  }, [refresh, notify]);

  const setView = useCallback((next) => {
    setViewRaw(next);
    aieSaveView(next);
  }, []);

  const openEmployee = useCallback((empId, tab) => {
    setView({ empId, tab: tab || 'sop' });
  }, [setView]);

  const goLobby = useCallback(() => {
    setView({ empId: null, tab: 'sop' });
  }, [setView]);

  const setTab = useCallback((tab) => {
    setViewRaw((v) => { const n = { empId: v.empId, tab }; aieSaveView(n); return n; });
  }, []);

  const ctxValue = useMemo(() => ({
    state, meta, loading, loadError, refresh, call, notify, view, openEmployee, goLobby, setTab,
    bridge: aieBridge, user, logout,
  }), [state, meta, loading, loadError, refresh, call, notify, view, openEmployee, goLobby, setTab, user, logout]);

  let body;
  if (loading) {
    body = h('div', { className: 'aie-wrap' }, h('div', { className: 'aie-empty' }, '正在加载 AI 数字员工…'));
  } else if (authStatus && !authStatus.dbConfigured) {
    body = h(AieDbSetup, { status: authStatus, onDone: async () => { setLoading(true); await loadAuthStatus(); if (mounted.current) setLoading(false); } });
  } else if (!user) {
    body = h(AieLogin, { status: authStatus || {}, onDone: onAuthed });
  } else if (!state) {
    body = h('div', { className: 'aie-wrap' },
      h('div', { className: 'aie-note aie-note-err', style: { marginBottom: 12 } },
        h(AieIcon, { name: 'alert', size: 15 }),
        h('div', null, 'AI 数字员工的数据没能加载：', loadError || '未知错误')),
      h('div', { className: 'aie-row', style: { gap: 8 } },
        h(AieBtn, { kind: 'primary', icon: 'refresh', onClick: () => { setLoading(true); refresh().then(() => mounted.current && setLoading(false)); } }, '重试'),
        h(AieBtn, { icon: 'back', onClick: aieBackToConversation }, '返回会话')));
  } else {
    const emp = view.empId ? state.employees.find((e) => e.id === view.empId) : null;
    body = emp ? h(AieEmployeePage, { key: emp.id, empId: emp.id }) : h(AieLobby, null);
  }

  return h(AieCtx.Provider, { value: ctxValue },
    h('div', { className: 'aie-root', 'data-testid': 'ai-employees-root' },
      body,
      toast ? h('div', { className: 'aie-toast' + (toast.error ? ' aie-toast-error' : ''), role: 'status', key: toast.at }, toast.text) : null));
}
