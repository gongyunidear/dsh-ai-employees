// ============================================================
// 03b-auth.js — 数据库配置 / 初始化管理员 / 登录 / 修改密码 / 用户与权限管理 / 审计日志
// 数据库配置与首次初始化发生在任何会话之前；其余弹窗在登录后由大厅顶栏打开。
// ============================================================

const AIE_ROLE_LABEL = { admin: '管理员', manager: '部门主管', employee: '普通员工', auditor: '只读审计' };
const AIE_ROLE_DESC = {
  admin: '全部权限：员工、设置、用户管理、审计日志',
  manager: '查看/编辑/确认/巡检全部员工，可改企业设置、查看审计；不能管理用户或重置模板',
  employee: '只能查看和操作「数据范围」内的数字员工',
  auditor: '只读：查看数据范围内员工与审计日志，不能做任何修改',
};

// ---------- 数据库连接配置（首次使用） ----------
function AieDbSetup({ status, onDone }) {
  const [client, setClient] = useState('mysql');
  const [form, setForm] = useState({ host: '127.0.0.1', port: 3306, user: '', password: '', database: 'ai_employees', ssl: false, url: '' });
  const [useUrl, setUseUrl] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(status && status.dbError ? status.dbError : null);
  const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));

  const switchClient = (c) => {
    setClient(c);
    setForm((f) => Object.assign({}, f, { port: c === 'mysql' ? 3306 : 5432 }));
  };
  const submit = async () => {
    setBusy(true); setError(null);
    try {
      const payload = useUrl ? { url: form.url } : { client, host: form.host, port: Number(form.port) || undefined, user: form.user, password: form.password, database: form.database, ssl: form.ssl };
      const r = await aieApiPost('db/configure', payload);
      if (r && r.ok) onDone(r); else setError((r && r.error) || '连接失败');
    } catch (e) { setError(e && e.message ? e.message : String(e)); }
    finally { setBusy(false); }
  };

  return h('div', { className: 'aie-auth' },
    h('div', { className: 'aie-card aie-auth-card' },
      h('div', null,
        h('h1', { className: 'aie-auth-title' }, '连接数据库'),
        h('div', { className: 'aie-auth-sub' }, 'AI 数字员工的业务数据、凭据、用户、会话与审计日志统一保存在 MySQL 或 PostgreSQL 数据库中。请先填写数据库连接信息；配置会保存在本机 ~/.dsh/ai-employees/db.json（仅当前用户可读），也可以用环境变量 AIE_DB_URL 提供。')),
      h('div', { className: 'aie-note aie-note-info' },
        h(AieIcon, { name: 'info', size: 15 }),
        h('div', null, '先在数据库中创建空库（例如 ai_employees），插件首次连接会自动建表。首次从本地 state.json 迁移时，已有配置会一并导入，系统账号凭据会加密后写入数据库。')),
      h('div', { className: 'aie-row', style: { gap: 8 } },
        h(AieBtn, { kind: !useUrl ? 'primary' : 'default', onClick: () => setUseUrl(false) }, '填写连接信息'),
        h(AieBtn, { kind: useUrl ? 'primary' : 'default', onClick: () => setUseUrl(true) }, '使用连接 URL')),
      error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', { style: { wordBreak: 'break-all' } }, error)) : null,
      useUrl
        ? h(AieField, { label: '连接 URL', hint: '例如 mysql://user:password@127.0.0.1:3306/ai_employees 或 postgres://user:password@127.0.0.1:5432/ai_employees' },
            h(AieInput, { value: form.url, onChange: (v) => set('url', v), placeholder: 'mysql://user:password@host:3306/ai_employees', mono: true }))
        : h(React.Fragment, null,
            h('div', { className: 'aie-row', style: { gap: 8 } },
              h(AieBtn, { kind: client === 'mysql' ? 'primary' : 'default', onClick: () => switchClient('mysql') }, 'MySQL'),
              h(AieBtn, { kind: client === 'pg' ? 'primary' : 'default', onClick: () => switchClient('pg') }, 'PostgreSQL')),
            h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
              h(AieField, { label: '主机' }, h(AieInput, { value: form.host, onChange: (v) => set('host', v) })),
              h(AieField, { label: '端口' }, h(AieInput, { value: String(form.port), onChange: (v) => set('port', v), type: 'number' }))),
            h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
              h(AieField, { label: '用户名' }, h(AieInput, { value: form.user, onChange: (v) => set('user', v) })),
              h(AieField, { label: '密码' }, h(AieInput, { value: form.password, onChange: (v) => set('password', v), type: 'password' }))),
            h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
              h(AieField, { label: '数据库名', required: true }, h(AieInput, { value: form.database, onChange: (v) => set('database', v), mono: true })),
              h('div', { className: 'aie-field', style: { justifyContent: 'flex-end' } },
                h('label', { className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: form.ssl, onChange: (e) => set('ssl', e.target.checked) }), '启用 TLS / SSL 连接')))),
      h('div', { className: 'aie-auth-foot' },
        h('span', { className: 'aie-dim aie-small' }, '配置后如需更换，请修改 ~/.dsh/ai-employees/db.json 并重启 DSH'),
        h(AieBtn, { kind: 'primary', icon: 'check', disabled: busy || (!useUrl && (!form.user || !form.database || !form.host)), onClick: submit }, busy ? '正在测试连接…' : '测试连接并继续'))));
}

// ---------- 登录 / 初始化管理员 ----------
function AieLogin({ status, onDone }) {
  const needsSetup = !!status.needsSetup;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('管理员');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async () => {
    setError(null);
    if (needsSetup) {
      if (password !== confirm) { setError('两次输入的密码不一致'); return; }
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { setError('密码至少 8 位，且同时包含字母和数字'); return; }
    }
    setBusy(true);
    try {
      const action = needsSetup ? 'auth/setup' : 'auth/login';
      const body = needsSetup ? { username, password, displayName } : { username, password };
      const r = await aieApiPost(action, body);
      if (r && r.ok) { aieSetToken(r.token); onDone(r.user); }
      else setError((r && r.error) || '登录失败');
    } catch (e) { setError(e && e.message ? e.message : String(e)); }
    finally { setBusy(false); }
  };

  return h('div', { className: 'aie-auth' },
    h('div', { className: 'aie-card aie-auth-card' },
      h('div', null,
        h('h1', { className: 'aie-auth-title' }, needsSetup ? '初始化管理员账号' : '登录 AI 数字员工'),
        h('div', { className: 'aie-auth-sub' }, needsSetup
          ? '数据库已连接，这是第一次使用。请创建第一个管理员账号；之后由管理员为其他同事创建账号并分配角色与可访问的数字员工。'
          : '请输入你的账号和密码。没有账号请联系管理员创建；普通员工只能看到被授权范围内的数字员工。')),
      h('div', { className: 'aie-note' },
        h(AieIcon, { name: 'shield', size: 15 }),
        h('div', { className: 'aie-small' }, '已连接：', h('span', { className: 'aie-strong' }, status.dbLabel || '数据库'), '。登录会话保存在数据库中，12 小时后过期。')),
      error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
      h(AieField, { label: '用户名', required: true }, h(AieInput, { value: username, onChange: setUsername, placeholder: '字母、数字或 _ . @ -，2-32 位', onKeyDown: (e) => { if (e.key === 'Enter') submit(); } })),
      needsSetup ? h(AieField, { label: '显示名称' }, h(AieInput, { value: displayName, onChange: setDisplayName })) : null,
      h(AieField, { label: '密码', required: true, hint: needsSetup ? '至少 8 位，同时包含字母和数字' : '' },
        h(AieInput, { value: password, onChange: setPassword, type: 'password', onKeyDown: (e) => { if (e.key === 'Enter') submit(); } })),
      needsSetup ? h(AieField, { label: '确认密码', required: true }, h(AieInput, { value: confirm, onChange: setConfirm, type: 'password', onKeyDown: (e) => { if (e.key === 'Enter') submit(); } })) : null,
      h('div', { className: 'aie-auth-foot' },
        h('span', { className: 'aie-dim aie-small' }, needsSetup ? '初始管理员拥有全部权限' : '忘记密码请联系管理员重置'),
        h(AieBtn, { kind: 'primary', icon: needsSetup ? 'check' : 'shield', disabled: busy || !username || !password || (needsSetup && !confirm), onClick: submit }, busy ? '请稍候…' : (needsSetup ? '创建管理员并进入' : '登录')))));
}

// ---------- 修改自己的密码 ----------
function AiePasswordModal({ onClose }) {
  const { notify } = useAie();
  const [oldPassword, setOld] = useState('');
  const [newPassword, setNew] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const save = async () => {
    setError(null);
    if (newPassword !== confirm) { setError('两次输入的新密码不一致'); return; }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) { setError('新密码至少 8 位，且同时包含字母和数字'); return; }
    setBusy(true);
    try {
      const r = await aieApiPost('auth/changePassword', { oldPassword, newPassword });
      if (r && r.ok) { notify('密码已修改'); onClose(); } else setError((r && r.error) || '修改失败');
    } catch (e) { setError(e && e.message ? e.message : String(e)); } finally { setBusy(false); }
  };
  return h(AieModal, { title: '修改我的密码', onClose, width: 420, footer: [h(AieBtn, { key: 'c', onClick: onClose }, '取消'), h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: busy || !oldPassword || !newPassword, onClick: save }, busy ? '保存中…' : '确认修改')] },
    error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
    h(AieField, { label: '原密码', required: true }, h(AieInput, { value: oldPassword, onChange: setOld, type: 'password' })),
    h(AieField, { label: '新密码', required: true, hint: '至少 8 位，同时包含字母和数字' }, h(AieInput, { value: newPassword, onChange: setNew, type: 'password' })),
    h(AieField, { label: '确认新密码', required: true }, h(AieInput, { value: confirm, onChange: setConfirm, type: 'password' })));
}

// ---------- 用户与权限管理（仅管理员） ----------
function AieScopeEditor({ scope, departments, employees, onChange }) {
  const sc = scope || { all: true, employees: [], departments: [] };
  const toggle = (list, id) => { const has = list.includes(id); return has ? list.filter((x) => x !== id) : [...list, id]; };
  return h('div', { className: 'aie-role-check' },
    h('label', { className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: !!sc.all, onChange: (e) => onChange(Object.assign({}, sc, { all: e.target.checked })) }), '全部数字员工（不限制数据范围）'),
    sc.all ? null : h(React.Fragment, null,
      departments && departments.length ? h('div', { className: 'aie-field' },
        h('span', { className: 'aie-field-label' }, '按部门授权'),
        h('div', { className: 'aie-wrap-row' }, departments.map((d) => h('label', { key: d, className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: (sc.departments || []).includes(d), onChange: () => onChange(Object.assign({}, sc, { departments: toggle(sc.departments || [], d) })) }), d)))) : null,
      h('div', { className: 'aie-field' },
        h('span', { className: 'aie-field-label' }, '按数字员工授权'),
        h('div', { className: 'aie-wrap-row' }, (employees || []).map((e) => h('label', { key: e.id, className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: (sc.employees || []).includes(e.id), onChange: () => onChange(Object.assign({}, sc, { employees: toggle(sc.employees || [], e.id) })) }), e.name))))));
}

function AieUserFormModal({ user, departments, employees, onClose, onSaved }) {
  const { notify } = useAie();
  const editing = !!user;
  const [form, setForm] = useState(() => ({
    username: user ? user.username : '', displayName: user ? user.displayName : '', role: user ? user.role : 'employee',
    scope: user && user.scope ? JSON.parse(JSON.stringify(user.scope)) : { all: false, employees: [], departments: [] },
    enabled: user ? !!user.enabled : true, password: '',
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
  const save = async () => {
    setError(null);
    if (!editing) {
      if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) { setError('初始密码至少 8 位，且同时包含字母和数字'); return; }
    } else if (form.password && (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password))) { setError('新密码至少 8 位，且同时包含字母和数字'); return; }
    setBusy(true);
    try {
      const r = editing
        ? await aieApiPost('users/update', { id: user.id, displayName: form.displayName, role: form.role, scope: form.scope, enabled: form.enabled, password: form.password || undefined })
        : await aieApiPost('users/create', { username: form.username, displayName: form.displayName, password: form.password, role: form.role, scope: form.scope, enabled: form.enabled });
      if (r && r.ok) { notify(editing ? '用户已更新' : '用户已创建'); onSaved(); onClose(); } else setError((r && r.error) || '保存失败');
    } catch (e) { setError(e && e.message ? e.message : String(e)); } finally { setBusy(false); }
  };
  return h(AieModal, {
    title: editing ? '编辑用户 · ' + user.username : '新建用户', onClose, width: 640,
    footer: [h(AieBtn, { key: 'c', onClick: onClose }, '取消'), h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: busy, onClick: save }, busy ? '保存中…' : '保存')],
  },
    error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h(AieField, { label: '用户名', required: true }, h(AieInput, { value: form.username, onChange: (v) => set('username', v), readOnly: editing, placeholder: '字母、数字或 _ . @ -' })),
      h(AieField, { label: '显示名称' }, h(AieInput, { value: form.displayName, onChange: (v) => set('displayName', v), placeholder: '例如：张会计' }))),
    h(AieField, { label: editing ? '重置密码（留空表示不改）' : '初始密码', required: !editing, hint: '至少 8 位，同时包含字母和数字' }, h(AieInput, { value: form.password, onChange: (v) => set('password', v), type: 'password', placeholder: editing ? '不修改请留空' : '' })),
    h(AieField, { label: '角色', required: true },
      h(AieSelect, { value: form.role, onChange: (v) => set('role', v), options: Object.keys(AIE_ROLE_LABEL).map((r) => ({ value: r, label: AIE_ROLE_LABEL[r] })) }),
      h('span', { className: 'aie-field-hint' }, AIE_ROLE_DESC[form.role] || '')),
    h('label', { className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: form.enabled, onChange: (e) => set('enabled', e.target.checked) }), '启用账号（停用后无法登录，已登录的会话立即失效）'),
    h(AieField, { label: '数据范围（可以访问哪些数字员工）' }, h(AieScopeEditor, { scope: form.scope, departments, employees, onChange: (s) => set('scope', s) })));
}

function AieUsersModal({ onClose }) {
  const { state, meta, notify } = useAie();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | user
  const load = async () => {
    try { const r = await aieApiGet('users/list'); if (r && r.ok) { setUsers(r.users || []); setError(null); } else setError((r && r.error) || '加载失败'); }
    catch (e) { setError(e && e.message ? e.message : String(e)); }
  };
  useEffect(() => { load(); }, []);
  const remove = async (u) => {
    const r = await aieApiPost('users/delete', { id: u.id });
    if (r && r.ok) { notify('已删除用户 ' + u.username); load(); } else notify((r && r.error) || '删除失败', true);
  };
  const scopeText = (u) => {
    const s = u.scope || {};
    if (u.role === 'admin' || s.all) return '全部员工';
    const names = (s.employees || []).map((id) => (state.employees.find((e) => e.id === id) || {}).name || id);
    const depts = (s.departments || []).map((d) => d + '（部门）');
    return [...depts, ...names].join('、') || '未授权任何员工';
  };
  return h(AieModal, {
    title: '用户与权限', onClose, width: 860,
    footer: [h(AieBtn, { key: 'n', kind: 'primary', icon: 'plus', onClick: () => setEditing('new') }, '新建用户'), h(AieBtn, { key: 'c', onClick: onClose }, '关闭')],
  },
    h('div', { className: 'aie-note aie-note-info' },
      h(AieIcon, { name: 'shield', size: 15 }),
      h('div', null, '账号保存在数据库中，密码用 scrypt 加盐哈希，无法还原。角色决定能做什么，数据范围决定能看哪些数字员工；普通员工、只读审计即使直接调用接口也会被服务端拦截。')),
    error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
    !users ? h('div', { className: 'aie-empty' }, '正在加载用户…')
      : h('div', { className: 'aie-table-wrap' },
          h('table', { className: 'aie-table' },
            h('thead', null, h('tr', null, h('th', null, '用户名'), h('th', null, '显示名称'), h('th', null, '角色'), h('th', null, '数据范围'), h('th', null, '状态'), h('th', null, '最近登录'), h('th', null, '操作'))),
            h('tbody', null, users.map((u) => h('tr', { key: u.id },
              h('td', null, h('span', { className: 'aie-strong' }, u.username)),
              h('td', null, u.displayName || '—'),
              h('td', null, h(AieBadge, { tone: u.role === 'admin' ? 'brand' : u.role === 'manager' ? 'blue' : u.role === 'auditor' ? 'violet' : null }, u.roleLabel || AIE_ROLE_LABEL[u.role] || u.role)),
              h('td', { className: 'aie-small' }, scopeText(u)),
              h('td', null, h(AieBadge, { tone: u.enabled ? 'green' : 'red' }, u.enabled ? '启用' : '停用')),
              h('td', { className: 'aie-small aie-muted' }, aieFmtDateTime(u.lastLoginAt)),
              h('td', null, h('div', { className: 'aie-row', style: { gap: 4 } },
                h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'edit', onClick: () => setEditing(u) }, '编辑'),
                h(AieConfirmBtn, { size: 'sm', kind: 'ghost', icon: 'trash', label: '删除', confirmLabel: '确认删除？', onConfirm: () => remove(u) })))))))),
    editing ? h(AieUserFormModal, { user: editing === 'new' ? null : editing, departments: (meta && meta.departments) || [...new Set(state.employees.map((e) => e.department).filter(Boolean))], employees: state.employees, onClose: () => setEditing(null), onSaved: load }) : null);
}

// ---------- 审计日志 ----------
function AieAuditModal({ onClose }) {
  const { meta } = useAie();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [offset, setOffset] = useState(0);
  const limit = 50;
  const load = async (off) => {
    try {
      const r = await aieApiGet('audit/list', { limit, offset: off });
      if (r && r.ok) { setData(r); setError(null); } else setError((r && r.error) || '加载失败');
    } catch (e) { setError(e && e.message ? e.message : String(e)); }
  };
  useEffect(() => { load(offset); }, [offset]);
  const actionLabel = (a) => String(a || '').replace(/^api\./, '').replace(/^auth\./, '登录：').replace(/^user\./, '用户：');
  return h(AieModal, { title: '审计日志', onClose, width: 920, footer: [h(AieBtn, { key: 'c', onClick: onClose }, '关闭')] },
    h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'shield', size: 15 }),
      h('div', null, '记录登录、登出、用户管理与所有业务操作（操作人、时间、对象、成功/失败）；不记录密码与凭据。数据范围受限的账号只能看到自己的操作和授权员工上的操作。')),
    error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
    !data ? h('div', { className: 'aie-empty' }, '正在加载审计日志…')
      : h(React.Fragment, null,
          h('div', { className: 'aie-between' },
            h('span', { className: 'aie-dim aie-small' }, '共 ' + (data.total || 0) + ' 条 · 第 ' + (offset + 1) + '–' + Math.min(offset + limit, data.total || 0) + ' 条'),
            h('div', { className: 'aie-row', style: { gap: 6 } },
              h(AieBtn, { size: 'sm', icon: 'back', disabled: offset === 0, onClick: () => setOffset(Math.max(0, offset - limit)) }, '上一页'),
              h(AieBtn, { size: 'sm', iconRight: 'chevronRight', disabled: offset + limit >= (data.total || 0), onClick: () => setOffset(offset + limit) }, '下一页'))),
          data.items && data.items.length
            ? h('div', { className: 'aie-table-wrap', style: { maxHeight: '50vh', overflow: 'auto' } },
                h('table', { className: 'aie-table' },
                  h('thead', null, h('tr', null, h('th', null, '时间'), h('th', null, '操作人'), h('th', null, '操作'), h('th', null, '对象'), h('th', null, '结果 / 说明'), h('th', null, 'IP'))),
                  h('tbody', null, data.items.map((it) => h('tr', { key: it.id },
                    h('td', { className: 'aie-small', style: { whiteSpace: 'nowrap' } }, aieFmtDateTime(it.at)),
                    h('td', null, it.username || '—'),
                    h('td', null, h('span', { className: 'aie-tag' }, actionLabel(it.action))),
                    h('td', { className: 'aie-small' }, it.target || '—'),
                    h('td', { className: 'aie-small' }, it.detail || '—'),
                    h('td', { className: 'aie-small aie-dim' }, it.ip || '—'))))))
            : h(AieEmpty, null, '还没有审计记录')));
}
