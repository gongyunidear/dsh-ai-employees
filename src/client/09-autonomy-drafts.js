// ============================================================
// 09-autonomy-drafts.js — 自主工作（巡检）、待确认草稿、动态
// ============================================================

function aieRunStatusLabel(status) {
  return status === 'skipped' ? '已跳过' : status === 'ok' ? '完成' : status || '—';
}

function AieAutonomyTab({ emp }) {
  const { call, notify, setTab, state, meta } = useAie();
  const canWrite = aieCan(meta, 'write');
  const canRun = aieCan(meta, 'run');
  const [rulesText, setRulesText] = useState(null); // null = 显示 emp.autonomy.rules
  const [intervalText, setIntervalText] = useState(null);
  const [descText, setDescText] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const a = emp.autonomy || { enabled: false, intervalMinutes: 30, rules: [], description: '' };
  const trained = (emp.training && emp.training.completedSkillIds) || [];
  const runs = (state.runs || []).filter((r) => r.employeeId === emp.id).slice(0, 8);
  const draftCount = state.drafts.filter((d) => d.employeeId === emp.id && d.status === 'pending_confirm').length;
  const rulesValue = rulesText == null ? (a.rules || []).join('\n') : rulesText;
  const intervalValue = intervalText == null ? String(a.intervalMinutes || 30) : intervalText;
  const descValue = descText == null ? (a.description || '') : descText;

  const dirty = rulesText != null || intervalText != null || descText != null;

  const saveRules = async () => {
    setSaving(true);
    const r = await call('toggleAutonomy', {
      employeeId: emp.id,
      patch: {
        rules: aieLines(rulesValue),
        intervalMinutes: Math.max(5, Math.min(1440, Math.round(Number(intervalValue) || 30))),
        description: descValue,
      },
    });
    setSaving(false);
    if (r && r.ok) { setRulesText(null); setIntervalText(null); setDescText(null); notify('巡检规则与周期已保存'); }
  };

  const toggle = async (next) => {
    const r = await call('toggleAutonomy', { employeeId: emp.id, patch: { enabled: next } });
    if (r && r.ok) notify(next ? '已开启自主巡检（每 ' + (a.intervalMinutes || 30) + ' 分钟一次）' : '已关闭自主巡检');
  };

  const doPreview = async () => {
    setPreviewing(true);
    const r = await call('preview', { employeeId: emp.id });
    setPreviewing(false);
    if (r && r.ok) { setPreview(r.plans || []); notify('预览：发现 ' + ((r.plans || []).length) + ' 条待办'); }
  };

  const runNow = async () => {
    if (running) return;
    setRunning(true);
    const r = await call('runNow', { employeeId: emp.id });
    setRunning(false);
    if (r && r.ok) {
      const n = (r.drafts || []).length;
      notify(r.run && r.run.note ? r.run.note : ('本次生成 ' + n + ' 张草稿'));
      if (n > 0) setTab('drafts');
    }
  };

  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/autonomy', 'data-aie-label': '自主工作', 'data-aie-desc': '员工自主工作模式与待办（定时巡检、审批确认）', style: { gap: 14 } },
    h('div', { className: 'aie-card' },
      h('div', { className: 'aie-between', style: { alignItems: 'flex-start' } },
        h('div', { className: 'aie-grow' },
          h('div', { className: 'aie-row', style: { gap: 8 } },
            h('span', { className: 'aie-strong', style: { fontSize: 14 } }, '自主工作 · 定时巡检'),
            h(AieBadge, { tone: a.enabled ? 'green' : null }, a.enabled ? '巡检中' : '未开启')),
          h('div', { className: 'aie-muted aie-small', style: { marginTop: 4 } }, '开启后，这位员工按周期去模板企业沙盘里找待处理业务，按已培训的技能规则生成单据草稿。所有草稿都要你确认；不会自动提交 ERP、发邮件或付款。')),
        h('div', { className: 'aie-row', style: { gap: 8 } },
          canWrite ? h(AieBtn, { kind: a.enabled ? 'default' : 'primary', icon: 'bolt', onClick: () => toggle(!a.enabled), disabled: !a.enabled && trained.length === 0, title: !a.enabled && trained.length === 0 ? '先完成至少一个技能的培训演练' : '' }, a.enabled ? '关闭自主巡检' : '开启自主巡检') : h(AieBadge, null, '只读'))),
      !a.enabled && trained.length === 0 ? h('div', { className: 'aie-note aie-note-warn', style: { marginTop: 10 } },
        h(AieIcon, { name: 'alert', size: 15 }),
        h('div', { className: 'aie-grow' }, '还没有通过任何技能的培训演练，不能开启自主巡检。'),
        h(AieBtn, { size: 'sm', icon: 'target', onClick: () => setTab('training') }, '去培训演练')) : null,
      h('div', { className: 'aie-dim aie-small', style: { marginTop: 10 } },
        '上次巡检：' + (emp.lastRunAt ? aieFmtDateTime(emp.lastRunAt) : '还没有巡检过') + ' · 待确认草稿 ' + draftCount + ' 张 · 本机定时器每 30 秒检查一次（需在「企业与设置」开启自动巡检）')),

    // 规则与周期
    h('div', { className: 'aie-card' },
      h('div', { className: 'aie-section-title' }, '巡检规则'),
      h(AieField, { label: '什么情况下要做 / 怎么做' }, h(AieTextarea, { value: rulesValue, onChange: setRulesText, rows: 4, readOnly: !canWrite, placeholder: '一行一条规则，例如：只处理 status=pending 的请购单' })),
      h('div', { className: 'aie-grid', style: { gridTemplateColumns: '160px 1fr', marginTop: 10 } },
        h(AieField, { label: '巡检周期（分钟）', hint: '5 ~ 1440 分钟' }, h(AieInput, { value: intervalValue, onChange: setIntervalText, type: 'number', min: 5, max: 1440, readOnly: !canWrite })),
        h(AieField, { label: '场景说明' }, h(AieInput, { value: descValue, onChange: setDescText, readOnly: !canWrite, placeholder: '一句话说明这位员工巡检什么' }))),
      canWrite ? h('div', { className: 'aie-row', style: { marginTop: 10, gap: 8 } },
        h(AieBtn, { icon: 'check', disabled: saving || !dirty, onClick: saveRules }, saving ? '保存中…' : '保存规则与周期'),
        dirty ? h('span', { className: 'aie-dim aie-small' }, '有未保存的改动') : null) : null),

    // 现在能做什么
    h('div', { className: 'aie-card' },
      h('div', { className: 'aie-between' },
        h('div', { className: 'aie-section-title', style: { margin: 0 } }, '沙盘待办与巡检'),
        h('div', { className: 'aie-row', style: { gap: 8 } },
          h(AieBtn, { icon: 'file', disabled: previewing, onClick: doPreview }, previewing ? '预览中…' : '预览待办'),
          canRun ? h(AieBtn, { kind: 'primary', icon: 'play', disabled: running || !a.enabled, title: !a.enabled ? '先开启自主巡检' : '', onClick: runNow }, running ? '巡检中…' : '立即巡检') : null)),

      preview === null
        ? h('div', { className: 'aie-dim aie-small', style: { marginTop: 8 } }, '点「预览待办」看看沙盘里现在有哪些待处理业务、这位员工打算生成什么单据。预览不会改动任何数据。')
        : preview.length === 0
          ? h('div', { className: 'aie-empty', style: { marginTop: 10 } }, '沙盘里现在没有这位员工能处理的待办（可能都处理完了，或需要先通过相关技能的培训）。')
          : h('div', { className: 'aie-col', style: { gap: 8, marginTop: 10 } }, preview.map((p) => h('div', { key: p.key, className: 'aie-card-flat' },
              h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                h(AieIcon, { name: 'file', size: 14 }),
                h('span', { className: 'aie-strong' }, p.title),
                h(AieBadge, null, p.skillName)),
              h('div', { className: 'aie-muted aie-small', style: { marginTop: 3 } }, p.summary),
              p.draft && (p.draft.missing || []).length ? h('div', { className: 'aie-small aie-cross', style: { marginTop: 4 } }, '缺栏目：' + p.draft.missing.join('、') + '（不会生成草稿）') : null,
              h('div', { className: 'aie-dim', style: { fontSize: 11.5, marginTop: 4 } }, '拟生成：' + ((p.draft && p.draft.name) || '单据') + ' → ' + ((p.draft && p.draft.system) || '—'))))),

      runs.length ? h('div', { style: { marginTop: 14 } },
        h('div', { className: 'aie-section-title' }, '最近巡检记录'),
        h('div', { className: 'aie-col', style: { gap: 4 } }, runs.map((r) => h('div', { key: r.id, className: 'aie-row aie-small', style: { gap: 8, alignItems: 'baseline' } },
          h('span', { className: 'aie-dim', style: { flex: 'none' } }, aieFmtTime(r.at)),
          h(AieBadge, { tone: r.status === 'skipped' ? null : 'green' }, aieRunStatusLabel(r.status)),
          h('span', { className: 'aie-dim' }, r.trigger === 'scheduler' ? '定时' : r.trigger === 'manual' ? '手动' : r.trigger),
          h('span', { className: 'aie-muted' }, r.note || ('生成 ' + r.drafts + ' 张草稿')))))) : null),

    h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'shield', size: 15 }),
      h('div', null, '安全边界：自主巡检只读沙盘、只写草稿。对供应商的沟通（确认交期/批量、询价函）和给客户的回复都只是草稿，必须由你确认后另行发送；付款、ERP 提交永远不会自动执行。')));
}

// ---------- 待确认草稿 ----------
const AIE_DRAFT_STATUS = { pending_confirm: ['待确认', 'amber'], confirmed: ['已确认', 'green'], rejected: ['已驳回', 'red'] };

function aieDraftFieldLabel(emp, draft, fieldId) {
  const skill = (emp.skills || []).find((s) => s.id === draft.skillId);
  const f = skill && (skill.document.fields || []).find((x) => x.id === fieldId);
  return f ? f.label : fieldId;
}

function AieDraftCard({ emp, draft }) {
  const { call, notify, meta } = useAie();
  const canConfirm = aieCan(meta, 'confirm');
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [st] = AIE_DRAFT_STATUS[draft.status] || [draft.status, null];
  const values = draft.values || {};
  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    const r = await call('confirmDraft', { id: draft.id });
    setBusy(false);
    if (r && r.ok) notify('已确认《' + draft.title + '》（沙盘动作，不会真的提交到 ERP）');
  };
  const reject = async () => {
    if (busy) return;
    setBusy(true);
    const r = await call('rejectDraft', { id: draft.id, reason });
    setBusy(false);
    if (r && r.ok) { setRejecting(false); notify('已驳回'); }
  };

  return h('div', { className: 'aie-card aie-skill-card' },
    h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
      h('div', { className: 'aie-avatar aie-tone-' + (draft.status === 'confirmed' ? 'teal' : draft.status === 'rejected' ? 'amber' : 'blue'), style: { borderRadius: 10, width: 36, height: 36, fontSize: 13 } }, h(AieIcon, { name: draft.status === 'confirmed' ? 'check' : draft.status === 'rejected' ? 'x' : 'file', size: 17 })),
      h('div', { className: 'aie-grow' },
        h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
          h('span', { className: 'aie-strong', style: { fontSize: 14 } }, draft.title),
          h(AieBadge, { tone: st[1] }, st[0]),
          h(AieBadge, { tone: 'blue' }, draft.name || '单据')),
        h('div', { className: 'aie-muted aie-small', style: { marginTop: 3 } }, draft.summary || ''),
        h('div', { className: 'aie-dim aie-small', style: { marginTop: 2 } }, '技能：' + (draft.skillName || '—') + ' · 系统：' + (draft.system || '—') + ' · 来源单号：' + (draft.sourceNo || '—') + ' · ' + aieFmtTime(draft.createdAt)))),

    (draft.problems || []).length ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, '校验提示：' + draft.problems.join('；'))) : null,
    (draft.notes || []).length ? h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'alert', size: 15 }),
      h('div', null, draft.notes.map((n, i) => h('div', { key: i }, '· ' + n)))) : null,

    h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
      h('thead', null, h('tr', null, h('th', { style: { width: 160 } }, '单据栏目'), h('th', null, '员工填写的值'))),
      h('tbody', null, Object.keys(values).map((k) => h('tr', { key: k },
        h('td', { className: 'aie-strong' }, aieDraftFieldLabel(emp, draft, k)),
        h('td', { style: { whiteSpace: 'pre-wrap' } }, String(values[k] == null ? '' : values[k]) === '' ? h('span', { className: 'aie-dim' }, '（空）') : String(values[k]))))))),

    (draft.basis || []).length ? h('div', null,
      h('div', { className: 'aie-section-title', style: { marginBottom: 4 } }, '依据（从哪取数 / 怎么算的）'),
      h('div', { className: 'aie-col', style: { gap: 2 } }, draft.basis.map((b, i) => h('div', { key: i, className: 'aie-muted aie-small' }, '· ' + b)))) : null,

    draft.supplierMessage ? h('div', null,
      h('div', { className: 'aie-between', style: { marginBottom: 4 } },
        h('div', { className: 'aie-section-title', style: { margin: 0 } }, '供应商沟通草稿（确认交期与批量 · 尚未发送）'),
        h(AieBtn, { size: 'sm', icon: 'copy', onClick: async () => { const ok = await aieCopy(draft.supplierMessage); notify(ok ? '沟通草稿已复制' : '复制没有成功', !ok); } }, '复制')),
      h('pre', { className: 'aie-pre' }, draft.supplierMessage)) : null,

    (draft.confirm || []).length ? h('div', null,
      h('div', { className: 'aie-section-title', style: { marginBottom: 4 } }, '待人工确认'),
      h('div', { className: 'aie-col', style: { gap: 2 } }, draft.confirm.map((c, i) => h('div', { key: i, className: 'aie-muted aie-small' }, '☐ ' + c)))) : null,

    draft.status === 'pending_confirm'
      ? (!canConfirm
          ? h('div', { className: 'aie-dim aie-small' }, '当前账号没有确认/驳回草稿的权限')
          : rejecting
          ? h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
              h('div', { className: 'aie-grow' }, h(AieInput, { value: reason, onChange: setReason, placeholder: '驳回原因（可选）：哪里不对、应该怎么改' })),
              h(AieBtn, { kind: 'danger', icon: 'x', disabled: busy, onClick: reject }, '确认驳回'),
              h(AieBtn, { kind: 'ghost', onClick: () => setRejecting(false) }, '取消'))
          : h('div', { className: 'aie-wrap-row' },
              h(AieBtn, { kind: 'primary', icon: 'check', disabled: busy, onClick: confirm }, busy ? '处理中…' : '确认草稿（沙盘）'),
              h(AieBtn, { icon: 'x', onClick: () => setRejecting(true) }, '驳回'),
              h('span', { className: 'aie-dim aie-small' }, '确认后只标记为「已确认（沙盘）」，不会写入真实 ERP。')))
      : draft.status === 'rejected'
        ? h('div', { className: 'aie-dim aie-small' }, '驳回原因：' + (draft.rejectReason || '未填写') + ' · ' + aieFmtTime(draft.rejectedAt))
        : h('div', { className: 'aie-dim aie-small' }, '已确认（沙盘）：' + aieFmtTime(draft.confirmedAt)));
}

function AieDraftsTab({ emp }) {
  const { state, setTab } = useAie();
  const [filter, setFilter] = useState('pending_confirm');
  const all = (state.drafts || []).filter((d) => d.employeeId === emp.id);
  const counts = { pending_confirm: 0, confirmed: 0, rejected: 0 };
  for (const d of all) counts[d.status] = (counts[d.status] || 0) + 1;
  const shown = filter === 'all' ? all : all.filter((d) => d.status === filter);

  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/drafts', 'data-aie-label': '待确认草稿', 'data-aie-desc': '员工生成的待确认草稿：确认、驳回与筛选', style: { gap: 14 } },
    h('div', { className: 'aie-between' },
      h('div', { className: 'aie-row', style: { gap: 6, flexWrap: 'wrap' } },
        ['pending_confirm', 'confirmed', 'rejected', 'all'].map((k) => h('button', {
          key: k, type: 'button', className: 'aie-btn aie-btn-sm' + (filter === k ? ' aie-btn-primary' : ''), onClick: () => setFilter(k),
        }, k === 'all' ? '全部 ' + all.length : (AIE_DRAFT_STATUS[k][0] + ' ' + (counts[k] || 0)))),
        counts.pending_confirm ? h('span', { className: 'aie-tab-count aie-tab-count-warn' }, counts.pending_confirm + ' 待确认') : null),
      h(AieBtn, { size: 'sm', icon: 'bolt', onClick: () => setTab('autonomy') }, '去自主工作')),
    h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, '这些是这位员工在模板企业沙盘里生成的单据草稿。你逐张核对栏目、依据和待确认点，确认或驳回。确认只是沙盘动作：不会真的写入 ERP、发邮件或付款。')),
    shown.length
      ? h('div', { className: 'aie-col', style: { gap: 14 } }, shown.map((d) => h(AieDraftCard, { key: d.id, emp, draft: d })))
      : h(AieEmpty, null, filter === 'pending_confirm' ? '没有待确认的草稿。可以到「自主工作」点「立即巡检」生成。' : '这里还没有草稿。'));
}

// ---------- 动态 ----------
function aieHistoryTone(type) {
  if (type === 'training' || type === 'publish' || type === 'on_duty' || type === 'confirm') return 'green';
  if (type === 'autonomy' || type === 'record' || type === 'tune') return 'blue';
  if (type === 'reset' || type === 'edit') return 'amber';
  return null;
}

function aieHistoryLabel(type) {
  const map = { seed: '模板', training: '培训', autonomy: '巡检', confirm: '确认', publish: '发布', record: '录制', tune: '微调', system: '系统', edit: '编辑', on_duty: '上岗', reset: '重置' };
  return map[type] || type;
}

function AieHistoryTab({ emp }) {
  const list = emp.history || [];
  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/history', 'data-aie-label': '操作记录', 'data-aie-desc': '员工最近操作记录列表', style: { gap: 12 } },
    h('div', { className: 'aie-muted aie-small' }, '这位员工的最近操作记录（最多保留 60 条）。'),
    list.length
      ? h('div', { className: 'aie-card', style: { padding: '6px 16px' } }, list.map((hItem, i) => h('div', { key: i, className: 'aie-row', style: { alignItems: 'flex-start', gap: 10, padding: '8px 0', borderBottom: i === list.length - 1 ? 'none' : '1px solid var(--dsw-alias-border-l1)' } },
          h('span', { className: 'aie-dim aie-small aie-mono', style: { width: 96, flex: 'none' } }, aieFmtTime(hItem.at)),
          h(AieBadge, { tone: aieHistoryTone(hItem.type) }, aieHistoryLabel(hItem.type)),
          h('span', { className: 'aie-grow', style: { fontSize: 12.5 } }, hItem.text))))
      : h(AieEmpty, null, '还没有记录'));
}
