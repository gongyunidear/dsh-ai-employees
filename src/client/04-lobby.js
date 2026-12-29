// ============================================================
// 04-lobby.js — 大厅：模板企业、4 位数字员工、上岗三步走、沙盘待办概览、设置
// ============================================================

function aieEmployeeReadiness(emp) {
  const completed = (emp.training && emp.training.completedSkillIds) || [];
  const trainedCount = emp.skills.filter((s) => completed.includes(s.id)).length;
  const systemsConfigured = emp.systems.filter((s) => s.configured || s.username).length;
  return { trainedCount, systemsConfigured, totalSkills: emp.skills.length, totalSystems: emp.systems.length };
}

function AieLobby() {
  const { state, meta, openEmployee, call, notify, user, logout } = useAie();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const can = (perm) => aieCan(meta, perm);
  const userLabel = (user && (user.displayName || user.username)) || (meta && meta.user && (meta.user.displayName || meta.user.username)) || '未登录';
  const roleLabel = (user && user.roleLabel) || (meta && meta.user && meta.user.roleLabel) || '';
  const canUsers = user && user.role === 'admin';
  const canAudit = can('audit');
  const company = state.company || {};
  const pending = (meta && meta.pending) || {};
  const triggers = (meta && meta.triggers) || [];
  const totalPendingDrafts = Object.values(pending).reduce((a, b) => a + (Number(b) || 0), 0);
  const empById = (id) => state.employees.find((e) => e.id === id);

  return h('div', { className: 'aie-wrap', 'data-aie-anchor': 'lobby', 'data-aie-label': '数字员工大厅', 'data-aie-desc': '模板企业、员工卡片、上岗流程与沙盘待办概览' },
    // 顶栏
    h('div', { className: 'aie-topbar' },
      h('div', null,
        h('h1', { className: 'aie-title' }, 'AI 数字员工'),
        h('div', { className: 'aie-subtitle' }, '面向制造企业的岗位型数字员工：配置系统账号、按作业指导书培训演练，通过后上岗，像员工一样自主巡检并产出待确认单据。')),
      h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
        h(AieBadge, { tone: 'brand' }, '模板企业 · 沙盘演练'),
        h(AieBtn, { icon: 'target', anchor: 'lobby/locator', label: '界面定位', desc: '进入拾取模式：鼠标移到界面任意位置点一下，补充说明后填入会话输入框（也可直接按 ⌘⇧D）', onClick: () => { if (typeof aieLocatorPick === 'function') aieLocatorPick(); } }, '界面定位 ⌘⇧D'),
        can('settings') ? h(AieBtn, { icon: 'settings', anchor: 'lobby/settings', label: '企业与设置', desc: '修改模板企业信息、开关定时巡检、重置沙盘数据', onClick: () => setSettingsOpen(true) }, '企业与设置') : null,
        canUsers ? h(AieBtn, { icon: 'users', anchor: 'lobby/users', label: '用户与权限', desc: '创建账号、分配角色与可访问的数字员工', onClick: () => setUsersOpen(true) }, '用户与权限') : null,
        canAudit ? h(AieBtn, { icon: 'shield', anchor: 'lobby/audit', label: '审计日志', desc: '查看登录与业务操作审计记录', onClick: () => setAuditOpen(true) }, '审计日志') : null,
        h(AieBtn, { icon: 'back', anchor: 'lobby/back', label: '返回会话', onClick: aieBackToConversation }, '返回会话'))),
    // 当前登录用户条
    h('div', { className: 'aie-userbar' },
      h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
        h('span', { className: 'aie-avatar aie-tone-green', style: { width: 28, height: 28, fontSize: 12, borderRadius: 8 } }, (userLabel || '?').slice(0, 1)),
        h('span', { className: 'aie-strong' }, userLabel),
        roleLabel ? h(AieBadge, { tone: user && user.role === 'admin' ? 'brand' : 'blue' }, roleLabel) : null,
        meta && meta.restricted ? h(AieBadge, { tone: 'amber' }, '数据范围受限') : null,
        meta && meta.storage ? h('span', { className: 'aie-dim aie-small' }, '数据存储：' + meta.storage) : null),
      h('div', { className: 'aie-row', style: { gap: 6 } },
        h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'lock', anchor: 'lobby/password', label: '修改密码', onClick: () => setPwdOpen(true) }, '修改密码'),
        h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'back', anchor: 'lobby/logout', label: '退出登录', onClick: logout }, '退出登录'))),

    // 模板企业条
    h('div', { className: 'aie-card', style: { display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 14 } },
      h('div', { className: 'aie-avatar aie-tone-blue', style: { borderRadius: 12 } }, h(AieIcon, { name: 'users', size: 20 })),
      h('div', { className: 'aie-grow' },
        h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
          h('span', { className: 'aie-strong', style: { fontSize: 14 } }, company.name || '模板企业'),
          h('span', { className: 'aie-tag' }, company.industry || '—'),
          h('span', { className: 'aie-tag' }, company.erp || '—')),
        h('div', { className: 'aie-muted aie-small', style: { marginTop: 4 } }, company.description || '')),
      h('div', { className: 'aie-row', style: { gap: 18 } },
        h('div', { style: { textAlign: 'center' } }, h('div', { className: 'aie-strong', style: { fontSize: 18 } }, state.employees.length), h('div', { className: 'aie-dim aie-small' }, '数字员工')),
        h('div', { style: { textAlign: 'center' } }, h('div', { className: 'aie-strong', style: { fontSize: 18 } }, state.employees.reduce((a, e) => a + e.skills.length, 0)), h('div', { className: 'aie-dim aie-small' }, '技能模板')),
        h('div', { style: { textAlign: 'center' } }, h('div', { className: 'aie-strong', style: { fontSize: 18, color: totalPendingDrafts ? 'var(--dsw-alias-state-warn-primary)' : undefined } }, totalPendingDrafts), h('div', { className: 'aie-dim aie-small' }, '待确认草稿')))),

    // 四步上岗
    h('div', { className: 'aie-flow' },
      h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '1'),
        h('div', null, h('div', { className: 'aie-strong' }, '配置系统账号'), h('div', { className: 'aie-dim aie-small' }, 'ERP、网银、邮箱等账号与地址'))),
      h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '2'),
        h('div', null, h('div', { className: 'aie-strong' }, '模板企业培训演练'), h('div', { className: 'aie-dim aie-small' }, '照样例逐栏填写，全部正确才算通过'))),
      h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '3'),
        h('div', null, h('div', { className: 'aie-strong' }, '上岗 · 自主巡检'), h('div', { className: 'aie-dim aie-small' }, '开巡检生成草稿，人工确认后才算办完'))),
      h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '4'),
        h('div', null, h('div', { className: 'aie-strong' }, '录制新技能 · 微调'), h('div', { className: 'aie-dim aie-small' }, '录一遍单据栏目与规则，形成自己的技能')))),

    // 员工卡片
    h('div', { className: 'aie-between', style: { margin: '4px 0 10px' } },
      h('h2', { className: 'aie-section-title', style: { margin: 0, fontSize: 14 } }, '数字员工团队'),
      h('span', { className: 'aie-dim aie-small' }, '点击卡片进入工作台')),
    h('div', { className: 'aie-grid aie-grid-2' },
      state.employees.map((emp) => {
        const rd = aieEmployeeReadiness(emp);
        const cnt = pending[emp.id] || 0;
        return h('div', {
          key: emp.id, className: 'aie-card aie-card-hover aie-emp-card', role: 'button', tabIndex: 0,
          'data-aie-anchor': 'employee-card/' + emp.id, 'data-aie-label': '员工卡片 · ' + emp.name,
          'data-aie-desc': emp.role + '｜' + emp.summary,
          onClick: () => openEmployee(emp.id, 'sop'),
          onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEmployee(emp.id, 'sop'); } },
        },
          h('div', { className: 'aie-row', style: { gap: 12, alignItems: 'flex-start' } },
            h(AieAvatar, { employee: emp }),
            h('div', { className: 'aie-grow' },
              h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                h('span', { className: 'aie-strong', style: { fontSize: 15 } }, emp.name),
                h(AieBadge, { tone: aieStatusTone(emp.status) }, (meta && meta.statusLabel && meta.statusLabel[emp.status]) || emp.status),
                cnt ? h(AieBadge, { tone: 'amber' }, cnt + ' 张待确认') : null),
              h('div', { className: 'aie-muted aie-small' }, emp.role + ' · ' + emp.department)),
            h('span', { className: 'aie-dim' }, h(AieIcon, { name: 'chevronRight', size: 16 }))),
          h('div', { className: 'aie-small aie-muted', style: { minHeight: 38 } }, emp.summary),
          h('div', { className: 'aie-wrap-row' }, (emp.tags || []).map((t) => h('span', { key: t, className: 'aie-tag' }, t))),
          h('div', { className: 'aie-between', style: { borderTop: '1px solid var(--dsw-alias-border-l1)', paddingTop: 10, marginTop: 2 } },
            h('div', { className: 'aie-row aie-small aie-muted', style: { gap: 12, flexWrap: 'wrap' } },
              h('span', { className: 'aie-row', style: { gap: 4 } }, h(AieIcon, { name: 'sparkles', size: 13 }), '技能 ' + rd.totalSkills + ' · 已通过 ' + rd.trainedCount),
              h('span', { className: 'aie-row', style: { gap: 4 } }, h(AieIcon, { name: 'plug', size: 13 }), '系统 ' + rd.totalSystems),
              h('span', { className: 'aie-row', style: { gap: 4 } }, h(AieIcon, { name: 'clock', size: 13 }), emp.autonomy && emp.autonomy.enabled ? '巡检中' : '巡检未开')),
            h('span', { className: 'aie-link aie-small aie-strong' }, '进入工作台 →')));
      })),

    // 沙盘待办概览
    h('div', { style: { marginTop: 22 } },
      h('div', { className: 'aie-between', style: { marginBottom: 10 } },
        h('h2', { className: 'aie-section-title', style: { margin: 0, fontSize: 14 } }, '模板企业沙盘 · 当前待处理业务'),
        h('span', { className: 'aie-dim aie-small' }, '数据只在沙盘里，不会写入真实 ERP / 网银 / 邮箱')),
      h('div', { className: 'aie-grid', style: { gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' } },
        triggers.map((t) => {
          const emp = state.employees.find((e) => e.autonomy && e.autonomy.trigger === t.id) || state.employees.find((e) => e.skills.some((s) => (s.trigger || '').includes(t.label.slice(0, 2))));
          return h('div', {
            key: t.id, className: 'aie-trigger',
            onClick: () => { if (emp) openEmployee(emp.id, 'autonomy'); },
            title: emp ? '去 ' + emp.name + ' 的自主工作' : '',
          },
            h(AieIcon, { name: 'bolt', size: 15 }),
            h('div', { className: 'aie-grow' }, h('div', { className: 'aie-strong' }, t.label), h('div', { className: 'aie-dim aie-small' }, emp ? emp.name : '')),
            h('span', { className: 'aie-badge' + (t.pending ? ' aie-badge-amber' : '') }, String(t.pending || 0)));
        })),

      totalPendingDrafts ? h('div', { className: 'aie-note aie-note-warn', style: { marginTop: 12 } },
        h(AieIcon, { name: 'alert', size: 15 }),
        h('div', { className: 'aie-grow' }, '有 ' + totalPendingDrafts + ' 张草稿等你确认（确认只是沙盘动作，不会真的提交到 ERP）。'),
        h(AieBtn, { size: 'sm', onClick: () => { const first = state.employees.find((e) => (pending[e.id] || 0) > 0); if (first) openEmployee(first.id, 'drafts'); } }, '去确认')) : null),

    h('div', { className: 'aie-note', style: { marginTop: 18 } },
      h(AieIcon, { name: 'shield', size: 15 }),
      h('div', null, '当前为模板企业沙盘：员工按规则生成草稿、等你确认；付款、对外发询价、ERP 提交等真实写入动作需要你接入真实系统并另行授权。')),

    settingsOpen ? h(AieSettingsModal, { onClose: () => setSettingsOpen(false) }) : null,
    pwdOpen ? h(AiePasswordModal, { onClose: () => setPwdOpen(false) }) : null,
    usersOpen ? h(AieUsersModal, { onClose: () => setUsersOpen(false) }) : null,
    auditOpen ? h(AieAuditModal, { onClose: () => setAuditOpen(false) }) : null);
}

// ---------- 企业与设置弹窗 ----------
function AieSettingsModal({ onClose }) {
  const { state, meta, call, notify } = useAie();
  const can = (perm) => aieCan(meta, perm);
  const [form, setForm] = useState(() => Object.assign({}, state.company || {}));
  const [saving, setSaving] = useState(false);
  const [autoRun, setAutoRun] = useState(!!(state.settings && state.settings.autoRun));
  const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));

  const save = async () => {
    setSaving(true);
    const r = await call('company', form);
    setSaving(false);
    if (r && r.ok) { notify('企业信息已保存'); onClose(); }
  };
  const toggleAuto = async (next) => {
    const r = await call('settings', { autoRun: next });
    if (r && r.ok) { setAutoRun(next); notify(next ? '已开启定时巡检（每 30 秒检查一次到期员工）' : '已关闭定时巡检'); }
  };

  return h(AieModal, {
    title: '企业与设置', onClose, width: 720,
    footer: [h(AieBtn, { key: 'c', onClick: onClose }, '关闭'), can('settings') ? h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: save }, saving ? '保存中…' : '保存企业信息') : null],
  },
    h('div', { className: 'aie-section-title' }, '模板企业信息（可改成你自己的企业）'),
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h(AieField, { label: '企业名称' }, h(AieInput, { value: form.name, onChange: (v) => set('name', v) })),
      h(AieField, { label: '简称' }, h(AieInput, { value: form.shortName, onChange: (v) => set('shortName', v) })),
      h(AieField, { label: '行业' }, h(AieInput, { value: form.industry, onChange: (v) => set('industry', v) })),
      h(AieField, { label: '规模' }, h(AieInput, { value: form.scale, onChange: (v) => set('scale', v) })),
      h(AieField, { label: '使用的 ERP / 系统' }, h(AieInput, { value: form.erp, onChange: (v) => set('erp', v) })),
      h(AieField, { label: '一句话介绍' }, h(AieInput, { value: form.description, onChange: (v) => set('description', v) }))),

    h('div', { className: 'aie-section-title', style: { marginTop: 4 } }, '定时巡检'),
    h('div', { className: 'aie-card-flat aie-between' },
      h('div', { className: 'aie-grow' }, h('div', { className: 'aie-strong' }, '自动巡检（每 30 秒检查到期员工）'),
        h('div', { className: 'aie-dim aie-small' }, '开启后，已启用自主工作的员工按各自周期巡检沙盘并生成草稿；不会自动确认。')),
      can('settings') ? h(AieBtn, { kind: autoRun ? 'primary' : 'default', icon: 'bolt', onClick: () => toggleAuto(!autoRun) }, autoRun ? '已开启 · 点击关闭' : '已关闭 · 点击开启') : h(AieBadge, { tone: autoRun ? 'green' : null }, autoRun ? '已开启' : '已关闭')),

    h('div', { className: 'aie-section-title', style: { marginTop: 4 } }, '数据与重置'),
    h('div', { className: 'aie-card-flat aie-col' },
      h('div', { className: 'aie-row aie-small', style: { gap: 6, flexWrap: 'wrap' } }, h('span', { className: 'aie-muted' }, '数据存储：'), h('code', { className: 'aie-mono' }, (meta && meta.storage) || '—')),
      h('div', { className: 'aie-row aie-small', style: { gap: 6 } }, h('span', { className: 'aie-muted' }, '插件版本：'), h('span', null, 'dsh-ai-employees 0.2.0')),
      h('div', { className: 'aie-wrap-row', style: { marginTop: 2 } },
        can('settings') ? h(AieConfirmBtn, { label: '重置沙盘业务数据', confirmLabel: '确认重置沙盘？', icon: 'refresh', onConfirm: async () => { const r = await call('resetSandbox'); if (r && r.ok) notify('沙盘业务数据已重置（草稿已清空）'); } }) : null,
        can('reset') ? h(AieConfirmBtn, { label: '恢复全部模板（保留账号）', confirmLabel: '确认恢复全部模板？', kind: 'danger', icon: 'refresh', onConfirm: async () => { const r = await call('reset'); if (r && r.ok) notify('已恢复全部模板员工与沙盘'); } }) : null,
        h('span', { className: 'aie-dim aie-small' }, '重置只影响数据库中的业务数据，账号与系统凭据保留。'))));
}
