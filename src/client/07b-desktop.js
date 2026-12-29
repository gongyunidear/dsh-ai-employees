// ============================================================
// 07b-desktop.js — 桌面客户端（C/S）模拟操作：录制编排 → 预演 → 人工确认后逐步模拟
// 只有 C/S 软件走这条路：技能里的「操作步骤」就是录制下来的动作序列，
// 由桌面驱动（Windows UI Automation / macOS Accessibility）逐条模拟点击、输入、选择。
// ============================================================

// 从执行计划里收集需要填值的变量（如 {{fields.amount}}）。
function aieDesktopVars(plan) {
  const seen = {};
  const list = [];
  const re = /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g;
  (plan || []).forEach((p) => {
    [p.value, p.target, ...(p.path || []).map((x) => x.name)].forEach((text) => {
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(String(text || '')))) {
        const key = m[1];
        if (!seen[key]) { seen[key] = true; list.push(key); }
      }
    });
  });
  return list;
}

function AieDesktopLog({ log }) {
  if (!log || !log.length) return null;
  const rows = log.map((l, i) => h('tr', { key: i },
    h('td', null, String(l.index != null ? l.index + 1 : i + 1)),
    h('td', { className: 'aie-strong' }, l.kind || '—'),
    h('td', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, l.target || '—'),
    h('td', null, l.ok ? h(AieBadge, { tone: 'green' }, '成功') : h(AieBadge, { tone: 'red' }, '失败：' + (l.error || '未知错误')))));
  return h('div', { className: 'aie-table-wrap', style: { marginTop: 8 } },
    h('table', { className: 'aie-table' },
      h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, '动作'), h('th', null, '目标'), h('th', null, '结果'))),
      h('tbody', null, rows)));
}

function AieDesktopTab({ emp }) {
  const { call, notify, meta } = useAie();
  const canWrite = aieCan(meta, 'write');
  const canRun = aieCan(meta, 'run');
  const desktopSystems = (emp.systems || []).filter((s) => s.accessMode === 'desktop' || s.executorKind === 'desktop-uia');
  const [systemId, setSystemId] = useState(desktopSystems[0] ? desktopSystems[0].id : '');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [driver, setDriver] = useState(null);
  const [vars, setVars] = useState({});
  const [openId, setOpenId] = useState(null);
  const [result, setResult] = useState(null); // { skillId, ...runResult }
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const r = await call('desktopDriverStatus');
      if (alive) setDriver(r || { ok: false, available: false, reason: '驱动状态未知' });
    })();
    return () => { alive = false; };
  }, []);

  const load = async (sid) => {
    if (!sid) { setItems([]); return; }
    setLoading(true);
    try {
      const r = await call('desktopRecordings', { employeeId: emp.id, systemId: sid });
      setItems((r && r.ok && r.items) || []);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(systemId); }, [systemId, emp.id]);

  if (!desktopSystems.length) {
    return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/desktop', 'data-aie-label': '桌面模拟', 'data-aie-desc': 'C/S 客户端录制编排与模拟操作', style: { gap: 14 } },
      h(AieEmpty, null, '这位员工还没有配置桌面客户端（C/S）系统。先到「系统账号」添加一个接入方式为「桌面客户端（C/S）」的系统（例如用友 U8+ 客户端），再回来录制编排动作。'));
  }

  const sys = desktopSystems.find((s) => s.id === systemId) || desktopSystems[0];
  const systemOptions = desktopSystems.map((s) => ({ value: s.id, label: s.name + '（' + s.accessMode + '）' }));

  const run = async (item, confirm) => {
    setBusyId(item.skillId);
    setResult(null);
    try {
      const fields = {}; const source = {}; const varsOut = {};
      Object.keys(vars).forEach((k) => {
        const [scope, name] = k.split('.');
        if (scope === 'fields') fields[name] = vars[k];
        else if (scope === 'source') source[name] = vars[k];
        else if (scope === 'vars') varsOut[name] = vars[k];
      });
      const r = await call('runDesktopSkill', { employeeId: emp.id, skillId: item.skillId, systemId: sys.id, confirm: !!confirm, fields, source, vars: varsOut });
      setResult(Object.assign({ skillId: item.skillId }, r || {}));
      if (r && r.ok) {
        if (r.dryRun) notify('预演通过：共 ' + r.total + ' 步，未触碰界面');
        else notify('模拟完成：' + r.executed + '/' + r.total + ' 步');
      } else notify((r && r.error) || '模拟失败', 'error');
    } finally { setBusyId(null); }
  };

  const allVars = aieDesktopVars(items.flatMap((it) => it.plan || []));

  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/desktop', 'data-aie-label': '桌面模拟', 'data-aie-desc': 'C/S 客户端录制编排与模拟操作', style: { gap: 14 } },
    h('div', { className: 'aie-between' },
      h('div', { className: 'aie-muted aie-small' }, 'C/S 软件只能靠「录制 + 编排」：技能里的操作步骤就是录下来的动作序列，由桌面驱动逐条模拟点击、输入、选择。先预演核对计划，再人工确认执行。'),
      h('div', { style: { width: 280, flex: 'none' } }, h(AieSelect, { value: sys.id, onChange: (v) => { setSystemId(v); setResult(null); }, options: systemOptions }))),

    driver
      ? h('div', { className: 'aie-note ' + (driver.available ? 'aie-note-info' : 'aie-note-warn') },
          h(AieIcon, { name: driver.available ? 'info' : 'alert', size: 15 }),
          h('div', null, driver.available
            ? '桌面驱动可用（' + (driver.driver || 'desktop') + ' · ' + (driver.platform || '') + '）。模拟会真实操作本机界面，请先确认客户端已打开并停在正确页面。'
            : '桌面驱动暂不可用：' + (driver.reason || '未知原因')))
      : null,

    allVars.length
      ? h('div', { className: 'aie-card' },
          h('div', { className: 'aie-section-title', style: { marginTop: 0 } }, '变量填值（会替换动作里的 {{变量}}）'),
          h('div', { className: 'aie-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))' } },
            allVars.map((k) => h(AieField, { key: k, label: k },
              h(AieInput, { value: vars[k] || '', onChange: (v) => setVars((m) => Object.assign({}, m, { [k]: v })), placeholder: '填入本次要用的值' })))))
      : null,

    loading ? h('div', { className: 'aie-empty' }, '正在读取录制编排…')
      : items.length === 0 ? h(AieEmpty, null, '这个系统还没有录制任何技能。到「技能」页点「录制新技能」，选择该系统，把动作序列和单据栏目录进来。')
      : items.map((item) => {
          const open = openId === item.skillId;
          const res = result && result.skillId === item.skillId ? result : null;
          return h('div', { key: item.skillId, className: 'aie-card' },
            h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
              h('div', { className: 'aie-grow' },
                h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                  h('span', { className: 'aie-strong' }, item.name),
                  item.trained ? h(AieBadge, { tone: 'green' }, '已培训') : h(AieBadge, null, '未培训'),
                  item.ok ? h(AieBadge, { tone: 'blue' }, item.actionCount + ' 个动作') : h(AieBadge, { tone: 'amber' }, '动作待完善')),
                (item.warnings || []).length ? h('div', { className: 'aie-dim aie-small', style: { marginTop: 4 } }, item.warnings.join('；')) : null),
              h('button', { type: 'button', className: 'aie-icon-btn', title: open ? '收起' : '展开计划', onClick: () => setOpenId(open ? null : item.skillId) }, h(AieIcon, { name: open ? 'chevronDown' : 'chevronRight', size: 16 }))),

            open ? h('div', { style: { marginTop: 10 } },
              h('div', { className: 'aie-table-wrap' },
                h('table', { className: 'aie-table' },
                  h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, '动作'), h('th', null, '窗口'), h('th', null, '控件路径'), h('th', null, '值'), h('th', null, '校验'))),
                  h('tbody', null, (item.plan || []).map((p) => h('tr', { key: p.index },
                    h('td', null, String((p.index || 0) + 1)),
                    h('td', { className: 'aie-strong' }, p.kind),
                    h('td', null, p.window || '—'),
                    h('td', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, (p.path || []).map((x) => (x.automationId ? '#' + x.automationId : x.name) + (x.type ? '[' + x.type + ']' : '')).join(' › ') || '—'),
                    h('td', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, p.value || '—'),
                    h('td', null, p.valid ? h(AieBadge, { tone: 'green' }, '有效') : h(AieBadge, { tone: 'red' }, p.error || '无效')))))))) : null,

            h('div', { className: 'aie-wrap-row', style: { marginTop: 10 } },
              canRun ? h(AieBtn, { size: 'sm', icon: 'play', disabled: busyId === item.skillId || !item.ok, onClick: () => run(item, false), title: '只生成并核对执行计划，不触碰界面' }, '预演（不操作）') : null,
              canRun ? h(AieConfirmBtn, { size: 'sm', kind: 'primary', icon: 'bolt', label: '模拟执行', confirmLabel: '确认模拟操作真实界面？', disabled: busyId === item.skillId || !item.ok || !(driver && driver.available), onConfirm: () => run(item, true) }) : null,
              !canRun ? h('span', { className: 'aie-dim aie-small' }, '没有模拟执行权限') : null),

            res ? h('div', { className: 'aie-card-flat', style: { marginTop: 10 } },
              res.ok
                ? h('div', { className: 'aie-small' }, h(AieBadge, { tone: 'green' }, res.dryRun ? '预演通过' : '模拟完成'), ' 共 ' + (res.total || 0) + ' 步' + (res.dryRun ? '（未触碰界面）' : '，已执行 ' + (res.executed || 0) + ' 步') + (res.note ? ' · ' + res.note : ''))
                : h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 14 }), h('div', null, res.error || '执行失败')),
              h(AieDesktopLog, { log: res.log || [] })) : null);
        }),

    h('div', { className: 'aie-note aie-note-warn' },
      h(AieIcon, { name: 'shield', size: 15 }),
      h('div', null, '只有 C/S 软件走「录制编排 + 模拟操作」：动作由技能里录制的步骤决定，不做界面猜测。真实模拟前必须人工确认，且驱动需要本机权限（Windows 辅助功能 / macOS 辅助功能授权）；当前在模板企业里，模拟只会按你确认的动作操作本机界面，不会向 ERP 写入任何业务数据。')));
}
