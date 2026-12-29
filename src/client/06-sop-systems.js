// ============================================================
// 06-sop-systems.js — 作业指导书（SOP）与系统账号
// ============================================================

function AieSopTab({ emp }) {
  const { call, notify, meta } = useAie();
  const canWrite = aieCan(meta, 'write');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(null);

  const startEdit = () => {
    setDraft({
      responsibilities: (emp.responsibilities || []).slice(),
      boundaries: (emp.boundaries || []).slice(),
      sop: (emp.sop || []).map((s) => Object.assign({}, s)),
    });
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    const patch = {
      responsibilities: draft.responsibilities.map((s) => s.trim()).filter(Boolean),
      boundaries: draft.boundaries.map((s) => s.trim()).filter(Boolean),
      sop: draft.sop.map((s) => ({ id: s.id, title: (s.title || '').trim(), content: s.content || '' })).filter((s) => s.title || s.content.trim()),
    };
    const r = await call('updateEmployee', { employeeId: emp.id, patch });
    setSaving(false);
    if (r && r.ok) { setEditing(false); setDraft(null); notify('作业指导书已保存'); }
  };

  // 编辑态：可增删改职责/边界/SOP 段落
  if (editing && draft) {
    const setD = (k, v) => setDraft((d) => Object.assign({}, d, { [k]: v }));
    const setList = (k, i, v) => setDraft((d) => { const a = d[k].slice(); a[i] = v; return Object.assign({}, d, { [k]: a }); });
    const addItem = (k) => setDraft((d) => Object.assign({}, d, { [k]: d[k].concat(['']) }));
    const delItem = (k, i) => setDraft((d) => { const a = d[k].slice(); a.splice(i, 1); return Object.assign({}, d, { [k]: a }); });
    const setSop = (i, key, v) => setDraft((d) => { const a = d.sop.map((s) => Object.assign({}, s)); a[i] = Object.assign({}, a[i], { [key]: v }); return Object.assign({}, d, { sop: a }); });
    const addSop = () => setDraft((d) => Object.assign({}, d, { sop: d.sop.concat([{ id: 'sop-' + aieUid('s'), title: '', content: '' }]) }));
    const delSop = (i) => setDraft((d) => { const a = d.sop.slice(); a.splice(i, 1); return Object.assign({}, d, { sop: a }); });

    return h('div', { className: 'aie-col', style: { gap: 14 } },
      h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
        h('div', null, '作业指导书是这位员工的「岗位说明书」：职责、权限边界和 SOP。上岗时它会原样进入会话里的上岗说明书。改完记得保存。')),
      h('div', { className: 'aie-card' },
        h('div', { className: 'aie-section-title' }, '岗位职责'),
        draft.responsibilities.map((v, i) => h('div', { key: i, className: 'aie-row', style: { marginBottom: 6 } },
          h(AieInput, { value: v, onChange: (x) => setList('responsibilities', i, x), placeholder: '一条职责，例如：每日核对银行流水并生成收款单' }),
          h('button', { type: 'button', className: 'aie-icon-btn', title: '删除', onClick: () => delItem('responsibilities', i) }, h(AieIcon, { name: 'trash', size: 14 })))),
        h(AieBtn, { size: 'sm', icon: 'plus', onClick: () => addItem('responsibilities') }, '加一条职责')),

      h('div', { className: 'aie-card' },
        h('div', { className: 'aie-section-title' }, '权限边界（红线，必须遵守）'),
        draft.boundaries.map((v, i) => h('div', { key: i, className: 'aie-row', style: { marginBottom: 6 } },
          h(AieInput, { value: v, onChange: (x) => setList('boundaries', i, x), placeholder: '一条边界，例如：不执行网银付款，付款由授权人手工完成' }),
          h('button', { type: 'button', className: 'aie-icon-btn', title: '删除', onClick: () => delItem('boundaries', i) }, h(AieIcon, { name: 'trash', size: 14 })))),
        h(AieBtn, { size: 'sm', icon: 'plus', onClick: () => addItem('boundaries') }, '加一条边界')),

      h('div', { className: 'aie-card' },
        h('div', { className: 'aie-section-title' }, '作业指导书（SOP）'),
        draft.sop.map((s, i) => h('div', { key: s.id || i, className: 'aie-card-flat', style: { marginBottom: 10 } },
          h('div', { className: 'aie-row', style: { marginBottom: 6 } },
            h(AieInput, { value: s.title, onChange: (x) => setSop(i, 'title', x), placeholder: '小节标题，例如：三、录入收款单' }),
            h('button', { type: 'button', className: 'aie-icon-btn', title: '删除这一节', onClick: () => delSop(i) }, h(AieIcon, { name: 'trash', size: 14 }))),
          h(AieTextarea, { value: s.content, onChange: (x) => setSop(i, 'content', x), rows: 4, placeholder: '这一步怎么做：在哪个系统、哪个菜单、填什么、注意什么' }))),
        h(AieBtn, { size: 'sm', icon: 'plus', onClick: addSop }, '加一节 SOP')),

      h('div', { className: 'aie-row', style: { gap: 8 } },
        h(AieBtn, { kind: 'primary', icon: 'check', disabled: saving, onClick: save }, saving ? '保存中…' : '保存作业指导书'),
        h(AieBtn, { kind: 'ghost', onClick: () => { setEditing(false); setDraft(null); } }, '取消')));
  }

  // 阅读态
  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/sop', 'data-aie-label': 'SOP 作业指导书', 'data-aie-desc': '岗位说明书与作业指导书：可查看、编辑 SOP 章节', style: { gap: 14 } },
    h('div', { className: 'aie-between' },
      h('div', { className: 'aie-muted aie-small' }, '岗位说明书 · 作业指导书 · 共 ' + (emp.sop || []).length + ' 节 SOP'),
      canWrite ? h(AieBtn, { icon: 'edit', onClick: startEdit }, '编辑作业指导书') : h(AieBadge, null, '只读')),

    h('div', { className: 'aie-card' },
      h('div', { className: 'aie-section-title' }, '岗位职责'),
      (emp.responsibilities || []).length
        ? h('ul', { style: { margin: 0, paddingLeft: 18 } }, emp.responsibilities.map((r, i) => h('li', { key: i, style: { marginBottom: 3 } }, r)))
        : h(AieEmpty, null, '还没有填写职责，点右上角「编辑作业指导书」补充')),

    h('div', { className: 'aie-card' },
      h('div', { className: 'aie-section-title' }, h('span', { className: 'aie-row', style: { gap: 6 } }, h(AieIcon, { name: 'shield', size: 14 }), '权限边界（红线）')),
      (emp.boundaries || []).length
        ? h('ul', { style: { margin: 0, paddingLeft: 18 } }, emp.boundaries.map((b, i) => h('li', { key: i, style: { marginBottom: 3 } }, b)))
        : h(AieEmpty, null, '还没有填写权限边界')),

    (emp.sop || []).length
      ? (emp.sop || []).map((s, i) => h('div', { key: s.id || i, className: 'aie-card' },
          h('div', { className: 'aie-strong', style: { marginBottom: 6 } }, s.title || ('第 ' + (i + 1) + ' 节')),
          h('div', { className: 'aie-muted', style: { whiteSpace: 'pre-wrap', fontSize: 12.5 } }, s.content || '')))
      : h(AieEmpty, null, '还没有 SOP 内容，点右上角「编辑作业指导书」补充'));
}

// ---------- 系统账号 ----------
function aieSystemKindTone(kind) {
  if (kind === 'ERP') return 'blue';
  if (kind === '网银') return 'amber';
  if (kind === '邮件') return 'violet';
  return null;
}

// 接入方式元数据（与宿主端 lib/access.js 保持一致；客户端单文件包无法 import）
const AIE_ACCESS_MODES = [
  { id: 'web', label: 'Web 浏览器', short: 'Web', executorKind: 'web-browser', hint: '有网页地址，通过浏览器登录的系统，例如网银、电子税务局、企业邮箱。' },
  { id: 'desktop', label: '桌面客户端（C/S）', short: 'C/S', executorKind: 'desktop-uia', hint: '本机安装的 Windows 桌面程序，例如用友 U8+ 客户端、金蝶 K/3 客户端。' },
  { id: 'api', label: '开放接口（API）', short: 'API', executorKind: 'api-http', hint: '通过系统提供的接口读写单据，例如 U8 OpenAPI、ERP 中间件接口。' },
  { id: 'middle_table', label: '中间表 / 文件交换', short: '中间表', executorKind: 'middle-table', hint: '通过数据库中间表、Excel / XML 导入导出文件交换数据。' },
];
const AIE_ACCESS_LABEL = { web: 'Web 浏览器', desktop: '桌面客户端（C/S）', api: '开放接口（API）', middle_table: '中间表 / 文件交换' };
const AIE_EXECUTOR_LABEL = { 'web-browser': '浏览器自动化', 'desktop-uia': '桌面自动化（UIA）', 'api-http': 'HTTP 接口', 'middle-table': '中间表 / 文件' };
const AIE_DESKTOP_LOGIN_MODES = ['账号密码', '域账号', 'U 盾 / 加密狗', '单点登录', '免登录'];
const AIE_ACTION_KINDS = {
  'web-browser': [['goto', '打开页面'], ['click', '点击'], ['type', '输入'], ['select', '下拉选择'], ['waitFor', '等待元素'], ['readTable', '读取表格'], ['screenshot', '截图']],
  'desktop-uia': [['launch', '启动客户端'], ['focusWindow', '激活窗口'], ['click', '点击控件'], ['type', '输入文本'], ['select', '下拉/树选择'], ['menu', '菜单命令'], ['keyPress', '按键'], ['waitForWindow', '等待窗口'], ['readControl', '读取控件'], ['screenshot', '截图']],
  'api-http': [['request', 'HTTP 请求']],
  'middle-table': [['query', '查询'], ['importFile', '导入文件'], ['exportFile', '导出文件'], ['upsertRow', '写入行']],
};
function aieAccessMode(v) { return AIE_ACCESS_MODES.find((m) => m.id === v) || AIE_ACCESS_MODES[0]; }

function aieSystemTargetText(sys) {
  const mode = aieAccessMode(sys && sys.accessMode).id;
  if (mode === 'desktop') {
    const parts = [];
    if (sys.programPath) parts.push('客户端：' + sys.programPath);
    if (sys.server) parts.push('服务器：' + sys.server);
    if (sys.accountSet) parts.push('账套：' + sys.accountSet);
    if (sys.operator || sys.username) parts.push('操作员：' + (sys.operator || sys.username));
    if (sys.loginMode) parts.push('登录方式：' + sys.loginMode);
    if (sys.module) parts.push('模块：' + sys.module);
    return parts.join('；') || '未填客户端程序';
  }
  if (mode === 'api') return sys.url ? '接口地址：' + sys.url : '未填接口地址';
  if (mode === 'middle_table') {
    const parts = [];
    if (sys.server) parts.push('位置：' + sys.server);
    if (sys.url) parts.push('地址：' + sys.url);
    if (sys.accountSet) parts.push('库/账套：' + sys.accountSet);
    return parts.join('；') || '未填中间表位置';
  }
  return '登录地址：' + (sys.loginUrl || sys.url || '未填地址');
}

function AieSystemsTab({ emp }) {
  const { call, notify, meta } = useAie();
  const canWrite = aieCan(meta, 'write');
  const [editing, setEditing] = useState(null); // system object being edited or null
  const [saving, setSaving] = useState(false);
  const systems = emp.systems || [];

  const newSystem = () => setEditing({ id: aieUid('sys'), name: '', kind: 'ERP', vendor: '', accessMode: 'web', url: '', loginUrl: '', username: '', authType: '账号密码', note: '', programPath: '', server: '', accountSet: '', operator: '', loginMode: '账号密码', module: '', secret: '', clearSecret: false, _isNew: true });

  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/systems', 'data-aie-label': '系统账号', 'data-aie-desc': '企业系统账号与登录地址管理；密码只写不读', style: { gap: 14 } },
    h('div', { className: 'aie-between' },
      h('div', { className: 'aie-muted aie-small' }, '这位员工要登录的企业系统。账号与地址会进入上岗说明书；密码/令牌只写不读，加密保存在数据库凭据表中。'),
      canWrite ? h(AieBtn, { kind: 'primary', icon: 'plus', onClick: newSystem }, '添加系统账号') : h(AieBadge, null, '只读')),

    systems.length
      ? h('div', { className: 'aie-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(440px,1fr))' } },
          systems.map((sys) => h('div', { key: sys.id, className: 'aie-card' },
            h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
              h('div', { className: 'aie-avatar aie-tone-blue', style: { borderRadius: 10, width: 36, height: 36, fontSize: 13 } }, h(AieIcon, { name: 'plug', size: 17 })),
              h('div', { className: 'aie-grow' },
                h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                  h('span', { className: 'aie-strong' }, sys.name || '未命名系统'),
                  sys.kind ? h(AieBadge, { tone: aieSystemKindTone(sys.kind) }, sys.kind) : null,
                  h(AieBadge, { tone: aieAccessMode(sys.accessMode).id === 'desktop' ? 'violet' : null }, aieAccessMode(sys.accessMode).short),
                  sys.configured ? h(AieBadge, { tone: 'green' }, '已配置') : h(AieBadge, null, '待配置'),
                  sys.hasSecret ? h(AieBadge, { tone: 'green' }, '凭据已保存') : null),
                h('div', { className: 'aie-dim aie-small' }, [sys.vendor, sys.authType, '执行器：' + (AIE_EXECUTOR_LABEL[sys.executorKind || aieAccessMode(sys.accessMode).executorKind] || '')].filter(Boolean).join(' · ') || '—')),
              canWrite ? h('div', { className: 'aie-row', style: { gap: 2 } },
                h('button', { type: 'button', className: 'aie-icon-btn', title: '编辑', onClick: () => setEditing(Object.assign({}, sys, { secret: '', clearSecret: false, _isNew: false })) }, h(AieIcon, { name: 'edit', size: 14 })),
                h(AieConfirmBtn, { size: 'sm', kind: 'ghost', icon: 'trash', label: '', confirmLabel: '确认删除？', onConfirm: async () => { const r = await call('deleteSystem', { employeeId: emp.id, id: sys.id }); if (r && r.ok) notify('已删除系统「' + (sys.name || '') + '」'); } })) : null),

            h('div', { className: 'aie-card-flat', style: { marginTop: 10, display: 'grid', gridTemplateColumns: '76px 1fr', rowGap: 4, columnGap: 8, fontSize: 12 } },
              h('span', { className: 'aie-dim' }, '接入方式'), h('span', null, AIE_ACCESS_LABEL[aieAccessMode(sys.accessMode).id]),
              h('span', { className: 'aie-dim' }, '目标位置'), h('span', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, aieSystemTargetText(sys)),
              h('span', { className: 'aie-dim' }, '账号'), h('span', null, sys.username || sys.operator || '—'),
              h('span', { className: 'aie-dim' }, '认证方式'), h('span', null, sys.authType || '—'),
              sys.note ? h('span', { className: 'aie-dim' }, '说明') : null,
              sys.note ? h('span', null, sys.note) : null,
              h('span', { className: 'aie-dim' }, '密码/令牌'), h('span', null, sys.hasSecret ? '已保存在本机（不显示）' : '未保存')))))
      : h(AieEmpty, null, '还没有配置系统账号。点右上角「添加系统账号」，比如 ERP、企业网银、企业邮箱。'),

    h('div', { className: 'aie-note aie-note-warn' },
      h(AieIcon, { name: 'shield', size: 15 }),
      h('div', null, '当前是模板企业沙盘：系统配置只是示例（U8 客户端路径、账套、服务器等），不会真的登录或操作。桌面客户端（C/S）系统只走「录制编排 + 模拟操作」：在「技能」里录制动作序列，到「桌面模拟」页先预演、再人工确认后由桌面驱动逐步模拟（预演不触碰界面）。密码/令牌加密保存在数据库凭据表中，不会随 state 接口返回，也不会写进上岗说明书。正式使用时，建议给数字员工单独开最小权限的账号。')),

    editing ? h(AieSystemModal, {
      system: editing,
      onClose: () => setEditing(null),
      onSave: async (input) => {
        setSaving(true);
        const r = await call('saveSystem', { employeeId: emp.id, system: input });
        setSaving(false);
        if (r && r.ok) { setEditing(null); notify('已保存系统「' + input.name + '」'); }
      },
      saving,
    }) : null);
}

function AieSystemModal({ system, onClose, onSave, saving }) {
  const [form, setForm] = useState(() => Object.assign({ accessMode: 'web' }, system));
  const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
  const mode = aieAccessMode(form.accessMode);
  const executorKind = mode.executorKind;
  const submit = () => {
    if (!String(form.name || '').trim()) return;
    const input = {
      id: form.id, name: form.name.trim(), kind: form.kind, vendor: form.vendor || '', accessMode: mode.id,
      url: form.url || '', loginUrl: form.loginUrl || '', username: form.username || '', authType: form.authType || '', note: form.note || '',
      programPath: form.programPath || '', server: form.server || '', accountSet: form.accountSet || '', operator: form.operator || '', loginMode: form.loginMode || '', module: form.module || '',
      secret: form.secret || '', clearSecret: !!form.clearSecret,
    };
    onSave(input);
  };
  const modeOptions = AIE_ACCESS_MODES.map((m) => ({ value: m.id, label: m.label }));
  const secretField = h(AieField, { label: '密码 / 令牌', hint: form.hasSecret ? '已保存过凭据。留空表示不修改；填写则覆盖。' : '只写不读：保存后界面上不会再显示。' },
    h(AieInput, { value: form.secret || '', onChange: (v) => set('secret', v), type: 'password', placeholder: form.hasSecret ? '已保存（留空不修改）' : '可选' }));
  const clearSecretRow = form.hasSecret ? h('label', { className: 'aie-row aie-small', style: { gap: 6, cursor: 'pointer' } },
    h('input', { type: 'checkbox', checked: !!form.clearSecret, onChange: (e) => set('clearSecret', e.target.checked) }),
    h('span', null, '清除已保存的密码 / 令牌')) : null;
  const noteField = h(AieField, { label: '说明 / 权限范围' }, h(AieTextarea, { value: form.note, onChange: (v) => set('note', v), rows: 2, placeholder: '账套、操作员、只读/可写范围等' }));

  const targetFields = mode.id === 'desktop'
    ? [
        h(AieField, { key: 'programPath', label: '客户端程序', hint: 'Windows 可执行文件路径，由桌面自动化执行器启动' }, h(AieInput, { value: form.programPath || '', onChange: (v) => set('programPath', v), placeholder: 'C:\\U8SOFT\\U8Login.exe', mono: true })),
        h(AieField, { key: 'server', label: '服务器地址' }, h(AieInput, { value: form.server || '', onChange: (v) => set('server', v), placeholder: '192.168.10.20 或 U8 应用服务器名', mono: true })),
        h(AieField, { key: 'accountSet', label: '账套' }, h(AieInput, { value: form.accountSet || '', onChange: (v) => set('accountSet', v), placeholder: '例如：恒锐精密 2026' })),
        h(AieField, { key: 'operator', label: '操作员' }, h(AieInput, { value: form.operator || '', onChange: (v) => set('operator', v), placeholder: 'U8 登录界面里的操作员编码，如 ar_ai' })),
        h(AieField, { key: 'loginMode', label: '登录方式' }, h(AieSelect, { value: form.loginMode || '账号密码', onChange: (v) => set('loginMode', v), options: AIE_DESKTOP_LOGIN_MODES.map((x) => ({ value: x, label: x })) })),
        h(AieField, { key: 'module', label: '功能模块' }, h(AieInput, { value: form.module || '', onChange: (v) => set('module', v), placeholder: '例如：应收应付 / 采购管理' })),
        h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: '账号密码 / U 盾 / 域账号' })),
        h(AieField, { key: 'username', label: '账号（可选）' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '与操作员相同可留空' })),
      ]
    : mode.id === 'api'
      ? [
          h(AieField, { key: 'url', label: '接口地址' }, h(AieInput, { value: form.url || '', onChange: (v) => set('url', v), placeholder: 'https://erp.example.com/api/v1', mono: true })),
          h(AieField, { key: 'username', label: 'AppKey / 账号' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '应用标识或接口账号' })),
          h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: 'API Token / OAuth / AppKey+Secret' })),
          h(AieField, { key: 'accountSet', label: '账套 / 租户' }, h(AieInput, { value: form.accountSet || '', onChange: (v) => set('accountSet', v), placeholder: '接口里对应的账套编码' })),
        ]
      : mode.id === 'middle_table'
        ? [
            h(AieField, { key: 'server', label: '数据库 / 文件位置' }, h(AieInput, { value: form.server || '', onChange: (v) => set('server', v), placeholder: 'SQL Server 实例 / 共享目录 / SFTP 路径', mono: true })),
            h(AieField, { key: 'accountSet', label: '库名 / 账套' }, h(AieInput, { value: form.accountSet || '', onChange: (v) => set('accountSet', v), placeholder: '例如：UFDATA_001_2026 或 import 目录' })),
            h(AieField, { key: 'username', label: '只读账号（可选）' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '仅授予中间表只读或导入目录权限的账号' })),
            h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: '数据库账号 / 文件共享账号' })),
          ]
        : [
            h(AieField, { key: 'url', label: '系统地址' }, h(AieInput, { value: form.url || '', onChange: (v) => set('url', v), placeholder: 'https://…', mono: true })),
            h(AieField, { key: 'loginUrl', label: '登录地址' }, h(AieInput, { value: form.loginUrl || '', onChange: (v) => set('loginUrl', v), placeholder: 'https://…/login', mono: true })),
            h(AieField, { key: 'username', label: '账号（用户名）' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '数字员工专用的系统账号' })),
            h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: '账号密码 / U 盾 / 扫码登录' })),
          ];

  return h(AieModal, {
    title: (system._isNew ? '添加系统账号' : '编辑系统账号'), onClose, width: 680,
    footer: [
      h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
      h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving || !String(form.name || '').trim(), onClick: submit }, saving ? '保存中…' : '保存'),
    ],
  },
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h(AieField, { label: '系统名称', required: true }, h(AieInput, { value: form.name, onChange: (v) => set('name', v), placeholder: '例如：用友 U8+（应收应付）' })),
      h(AieField, { label: '类型' }, h(AieSelect, { value: form.kind, onChange: (v) => set('kind', v), options: ['ERP', '网银', 'MES', 'SRM', 'CRM', 'WMS', 'OA', 'IM', '邮件', '税局', '其他'].map((x) => ({ value: x, label: x })) })),
      h(AieField, { label: '厂商 / 自建' }, h(AieInput, { value: form.vendor, onChange: (v) => set('vendor', v), placeholder: '用友网络 / 本地自建' })),
      h(AieField, { label: '接入方式', required: true, hint: '决定用哪个执行器：' + (AIE_EXECUTOR_LABEL[executorKind] || executorKind) },
        h(AieSelect, { value: mode.id, onChange: (v) => set('accessMode', v), options: modeOptions }))),
    h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, mode.hint + ' 执行器：' + (AIE_EXECUTOR_LABEL[executorKind] || executorKind) + '（' + executorKind + '）')),
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } }, targetFields),
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      secretField,
      h('div', null, clearSecretRow)),
    noteField,
    h('div', { className: 'aie-note' }, h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, '这些是模板企业沙盘里的示例系统配置。修改后只影响这位员工的配置与上岗说明书，不会真的去登录、点按客户端或写入系统。')));
}
