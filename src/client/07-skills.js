// ============================================================
// 07-skills.js — 技能：列表、录制新技能（单据栏目 + 填写规则）、演练样例、微调
// ============================================================

function AieSkillStatusBadge({ skill, emp }) {
  const trained = ((emp.training && emp.training.completedSkillIds) || []).includes(skill.id);
  const map = { template: ['模板', null], recorded: ['已录制 · 待培训', 'blue'], tuned: ['已微调 · 待复训', 'amber'], trained: ['已培训', 'green'], published: ['已发布', 'green'], draft: ['草稿', null] };
  const [label, tone] = map[skill.status] || [skill.status, null];
  if (skill.needsRetrain) return h(AieBadge, { tone: 'amber' }, '已微调 · 待复训');
  return h(AieBadge, { tone: trained && skill.status !== 'published' ? 'green' : tone }, trained && skill.status === 'trained' ? '已培训 · 可上岗' : label);
}

// ---------- 栏目编辑器（录制与微调共用） ----------
function AieFieldRows({ fields, onChange }) {
  const set = (i, k, v) => { const a = fields.map((f) => Object.assign({}, f)); a[i] = Object.assign({}, a[i], { [k]: v }); onChange(a); };
  const add = () => onChange(fields.concat([{ id: 'f-' + aieUid('x'), label: '', rule: '', example: '', required: true }]));
  const del = (i) => { const a = fields.slice(); a.splice(i, 1); onChange(a); };
  return h('div', { className: 'aie-col', style: { gap: 8 } },
    fields.length === 0 ? h('div', { className: 'aie-dim aie-small' }, '还没有栏目。点「加一个栏目」开始录入单据的每一栏。') : null,
    fields.map((f, i) => h('div', { key: f.id || i, className: 'aie-card-flat' },
      h('div', { className: 'aie-row', style: { marginBottom: 6 } },
        h('span', { className: 'aie-dim aie-small', style: { width: 18, flex: 'none' } }, String(i + 1)),
        h(AieInput, { value: f.label, onChange: (v) => set(i, 'label', v), placeholder: '栏目名称，如：单据日期 / 收款金额 / 摘要' }),
        h('label', { className: 'aie-row aie-small', style: { gap: 4, cursor: 'pointer', flex: 'none' } },
          h('input', { type: 'checkbox', checked: f.required !== false, onChange: (e) => set(i, 'required', e.target.checked) }), h('span', null, '必填')),
        h('button', { type: 'button', className: 'aie-icon-btn', title: '删除栏目', onClick: () => del(i) }, h(AieIcon, { name: 'trash', size: 14 }))),
      h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1.4fr 1fr', gap: 8 } },
        h(AieField, { label: '填写规则', required: true }, h(AieInput, { value: f.rule, onChange: (v) => set(i, 'rule', v), placeholder: '这一栏怎么填：从哪取、怎么换算、格式要求' })),
        h(AieField, { label: '示例（可选）' }, h(AieInput, { value: f.example || '', onChange: (v) => set(i, 'example', v), placeholder: '一个样例值' }))))),
    h(AieBtn, { size: 'sm', icon: 'plus', onClick: add }, '加一个栏目'));
}

// ---------- 步骤编辑器 ----------
// executorKind 决定可选的动作类型（Web 浏览器 / 桌面客户端 / 接口 / 中间表）。
function AieStepRows({ steps, onChange, executorKind }) {
  const kind = executorKind || 'web-browser';
  const kinds = AIE_ACTION_KINDS[kind] || AIE_ACTION_KINDS['web-browser'];
  const set = (i, k, v) => { const a = steps.map((s) => Object.assign({}, s)); a[i] = Object.assign({}, a[i], { [k]: v }); onChange(a); };
  const add = () => onChange(steps.concat([{ title: '', kind: '', target: '', value: '', detail: '' }]));
  const del = (i) => { const a = steps.slice(); a.splice(i, 1); onChange(a); };
  const targetHint = kind === 'desktop-uia' ? '定位目标，如：主窗口 › 客户档案 › 编码输入框'
    : kind === 'api-http' ? '接口路径，如：POST /api/ar/receipt'
    : kind === 'middle-table' ? '表名或文件，如：u8_ar_receipt 或 收款单导入.xlsx'
    : '页面元素，如：#btn-save 或 文本=保存';
  return h('div', { className: 'aie-col', style: { gap: 8 } },
    steps.map((s, i) => h('div', { key: i, className: 'aie-card-flat' },
      h('div', { className: 'aie-row', style: { marginBottom: 6 } },
        h('span', { className: 'aie-step-num' }, String(i + 1)),
        h(AieInput, { value: s.title, onChange: (v) => set(i, 'title', v), placeholder: '步骤标题，如：打开「应收管理 → 收款单」新增' }),
        h('button', { type: 'button', className: 'aie-icon-btn', title: '删除步骤', onClick: () => del(i) }, h(AieIcon, { name: 'trash', size: 14 }))),
      h('div', { className: 'aie-row', style: { marginBottom: 6, gap: 8 } },
        h('div', { style: { width: 130, flex: 'none' } }, h(AieSelect, { value: s.kind || '', onChange: (v) => set(i, 'kind', v), options: [{ value: '', label: '动作：默认' }].concat(kinds.map((k) => ({ value: k, label: k }))) })),
        h('div', { className: 'aie-grow' }, h(AieInput, { value: s.target || '', onChange: (v) => set(i, 'target', v), placeholder: '目标：' + targetHint }))),
      (kind === 'desktop-uia' || kind === 'web-browser' || kind === 'api-http' || kind === 'middle-table') && ['type', 'select', 'menu', 'keyPress', 'request'].includes(s.kind)
        ? h('div', { style: { marginBottom: 6 } }, h(AieInput, { value: s.value || '', onChange: (v) => set(i, 'value', v), placeholder: '输入值 / 按键 / 请求体（可用变量，如 {{fields.amount}}）' }))
        : null,
      h(AieTextarea, { value: s.detail || '', onChange: (v) => set(i, 'detail', v), rows: 2, placeholder: '这一步的要点（可选）' }))),
    h(AieBtn, { size: 'sm', icon: 'plus', onClick: add }, '加一个步骤'));
}

// 把系统名解析成系统账号对象，用来取执行器类型（Web / 桌面 / 接口 / 中间表）。
function aieSystemForSkill(emp, skill) {
  const list = (emp && emp.systems) || [];
  return list.find((s) => s.name === skill.system) || list[0] || null;
}

// ---------- 技能列表 ----------
function AieSkillsTab({ emp, selectedSkillId, setSelectedSkillId }) {
  const { call, notify, setTab, meta } = useAie();
  const canWrite = aieCan(meta, 'write');
  const [recordOpen, setRecordOpen] = useState(false);
  const [exampleSkillId, setExampleSkillId] = useState(null);
  const [tuneSkillId, setTuneSkillId] = useState(null);
  const [expanded, setExpanded] = useState({});
  const skills = emp.skills || [];
  const trainedIds = (emp.training && emp.training.completedSkillIds) || [];
  const previewSkill = async (skill) => {
    const sys = aieSystemForSkill(emp, skill);
    if (!sys) { notify('先在「系统账号」里添加一个系统，再做预演', 'error'); return; }
    const r = await call('previewSkill', { employeeId: emp.id, skillId: skill.id, systemId: sys.id });
    if (r && r.ok) {
      const warns = (r.warnings || []).length ? '；提示：' + r.warnings.join('；') : '';
      notify('沙盘预演通过：' + r.results.length + ' 个动作，执行器 ' + r.executor + '（不执行真实操作）' + warns);
    } else notify((r && r.error) || '预演未通过', 'error');
  };

  const toggle = (id) => setExpanded((m) => Object.assign({}, m, { [id]: !m[id] }));

  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/skills', 'data-aie-label': '技能库', 'data-aie-desc': '录制、查看与编辑员工技能（触发条件、操作步骤、单据栏目规则）', style: { gap: 14 } },
    h('div', { className: 'aie-between' },
      h('div', { className: 'aie-muted aie-small' }, '技能 = 一个场景的作业能力：触发条件、操作步骤、单据栏目及每栏的填写规则、培训演练样例。共 ' + skills.length + ' 个。'),
      canWrite ? h(AieBtn, { kind: 'primary', icon: 'plus', onClick: () => setRecordOpen(true) }, '录制新技能') : h(AieBadge, null, '只读')),

    skills.length === 0 ? h(AieEmpty, null, '还没有技能。点「录制新技能」，把一张单据的栏目和填写规则录进来。') : null,

    skills.map((skill) => {
      const trained = trainedIds.includes(skill.id);
      const open = !!expanded[skill.id];
      const exampleCount = (skill.training && skill.training.source || []).length;
      return h('div', { key: skill.id, className: 'aie-card aie-skill-card' },
        h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
          h('div', { className: 'aie-avatar aie-tone-violet', style: { borderRadius: 10, width: 36, height: 36, fontSize: 13 } }, h(AieIcon, { name: 'sparkles', size: 17 })),
          h('div', { className: 'aie-grow' },
            h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
              h('span', { className: 'aie-strong', style: { fontSize: 14 } }, skill.name),
              h(AieSkillStatusBadge, { skill, emp }),
              trained ? h(AieBadge, { tone: skill.needsRetrain ? 'amber' : 'green' }, skill.needsRetrain ? '规则已改 · 需复训' : '演练已通过') : null,
              skill.createdBy === 'recording' ? h(AieBadge, { tone: 'violet' }, '录制') : h(AieBadge, null, '模板')),

            h('div', { className: 'aie-muted aie-small', style: { marginTop: 3 } }, skill.scenario),
            h('div', { className: 'aie-dim aie-small', style: { marginTop: 2 } }, '触发：' + (skill.trigger || '人工触发') + ' · 系统：' + (skill.system || '—') + ' · 单据：' + (skill.document && skill.document.name || '—') + '（' + ((skill.document && skill.document.fields) || []).length + ' 个栏目）')),
          h('button', { type: 'button', className: 'aie-icon-btn', title: open ? '收起' : '展开', onClick: () => toggle(skill.id) }, h(AieIcon, { name: open ? 'chevronDown' : 'chevronRight', size: 16 }))),

        open ? h('div', { className: 'aie-col', style: { gap: 12, borderTop: '1px solid var(--dsw-alias-border-l1)', paddingTop: 12 } },
          skill.description ? h('div', { className: 'aie-muted', style: { fontSize: 12.5 } }, skill.description) : null,

          (skill.steps || []).length ? h('div', null,
            h('div', { className: 'aie-section-title' }, '操作步骤'),
            h('ol', { style: { margin: 0, paddingLeft: 20, fontSize: 12.5 } }, skill.steps.map((s, i) => h('li', { key: s.id || i, style: { marginBottom: 5 } },
              h('span', { className: 'aie-strong' }, s.title),
              s.kind ? h('span', { className: 'aie-dim aie-small', style: { marginLeft: 6 } }, '[' + s.kind + ']') : null,
              s.detail ? h('div', { className: 'aie-muted aie-small' }, s.detail) : null)))) : null,

          h('div', null,
            h('div', { className: 'aie-section-title' }, '单据栏目与填写规则 · ' + (skill.document && skill.document.name || '单据')),
            h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
              h('thead', null, h('tr', null, h('th', null, '栏目'), h('th', null, '必填'), h('th', null, '填写规则'), h('th', null, '示例'))),
              h('tbody', null, ((skill.document && skill.document.fields) || []).map((f) => h('tr', { key: f.id },
                h('td', { className: 'aie-strong', style: { whiteSpace: 'nowrap' } }, f.label),
                h('td', null, f.required !== false ? '是' : '否'),
                h('td', null, f.rule || '—'),
                h('td', { className: 'aie-muted' }, f.example || '—'))))))),

          h('div', { className: 'aie-note' }, h(AieIcon, { name: 'info', size: 14 }),
            h('div', { className: 'aie-grow' }, '演练样例：' + (exampleCount ? '已有 ' + exampleCount + ' 条输入，' + Object.keys((skill.training && skill.training.expected) || {}).length + ' 个栏目有示例答案' : '还没有补充演练样例（没样例就没法培训）') + (skill.needsRetrain ? '。单据规则微调过，建议重新演练。' : '')),
            canWrite ? h(AieBtn, { size: 'sm', icon: 'edit', onClick: () => setExampleSkillId(skill.id) }, exampleCount ? '编辑演练样例' : '补充演练样例') : null)) : null,

        h('div', { className: 'aie-wrap-row' },
          h(AieBtn, { size: 'sm', kind: trained ? 'default' : 'primary', icon: 'target', onClick: () => { setSelectedSkillId(skill.id); setTab('training'); } }, trained ? '再练一次' : '去培训演练'),
          canWrite ? h(AieBtn, { size: 'sm', icon: 'play', onClick: () => previewSkill(skill), title: '只校验动作结构，不真正操作系统' }, '沙盘预演') : null,
          canWrite ? h(AieBtn, { size: 'sm', icon: 'edit', onClick: () => setTuneSkillId(skill.id) }, '微调') : null,
          canWrite ? (skill.status === 'published'
            ? h(AieBtn, { size: 'sm', icon: 'refresh', onClick: async () => { const r = await call('setSkillStatus', { employeeId: emp.id, skillId: skill.id, status: 'trained' }); if (r && r.ok) notify('已撤回发布'); } }, '撤回发布')
            : h(AieBtn, { size: 'sm', icon: 'check', disabled: !trained || !!skill.needsRetrain, title: !trained ? '先通过演练才能发布' : (skill.needsRetrain ? '填写规则有改动，先到培训演练重新通过才能发布' : ''), onClick: async () => { const r = await call('publishSkill', { employeeId: emp.id, skillId: skill.id }); if (r && r.ok) notify('技能《' + skill.name + '》已发布'); } }, skill.needsRetrain ? '先复训再发布' : '发布')) : null,
          canWrite ? h(AieConfirmBtn, { size: 'sm', icon: 'trash', label: '删除', confirmLabel: '确认删除？', kind: 'ghost', onConfirm: async () => { const r = await call('deleteSkill', { employeeId: emp.id, skillId: skill.id }); if (r && r.ok) notify('已删除技能《' + skill.name + '》'); } }) : null,
          h('span', { className: 'aie-dim aie-small', style: { marginLeft: 'auto' } }, skill.status === 'published' ? '已发布：上岗说明书会把它当作已上岗技能' : '演练通过后才可发布')));
    }),

    recordOpen ? h(AieRecordModal, { emp, onClose: () => setRecordOpen(false), onRecorded: (skillId) => { setRecordOpen(false); setExampleSkillId(skillId); setExpanded((m) => Object.assign({}, m, { [skillId]: true })); } }) : null,
    exampleSkillId ? (() => { const s = skills.find((x) => x.id === exampleSkillId); return s ? h(AieExampleModal, { emp, skill: s, onClose: () => setExampleSkillId(null) }) : null; })() : null,
    tuneSkillId ? (() => { const s = skills.find((x) => x.id === tuneSkillId); return s ? h(AieTuneModal, { emp, skill: s, onClose: () => setTuneSkillId(null) }) : null; })() : null);
}

// ---------- 录制新技能 ----------
function AieRecordModal({ emp, onClose, onRecorded }) {
  const { call, notify } = useAie();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    name: '', scenario: '', trigger: '', system: (emp.systems[0] && emp.systems[0].name) || '', description: '', documentName: '',
    fields: [{ id: 'f-' + aieUid('x'), label: '', rule: '', example: '', required: true }],
    steps: [{ title: '', kind: '', target: '', value: '', detail: '' }],
  });
  const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
  const systemOptions = (emp.systems || []).map((s) => ({ value: s.name, label: s.name })).concat([{ value: '', label: '不指定系统' }]);
  const pickedSystem = (emp.systems || []).find((s) => s.name === form.system) || null;
  const executorKind = pickedSystem ? (pickedSystem.executorKind || 'web-browser') : 'web-browser';

  const submit = async () => {
    setError(null);
    if (!String(form.name).trim()) { setError('请填写技能名称'); return; }
    if (!String(form.documentName).trim()) { setError('请填写单据名称，例如：收款单'); return; }
    if (!form.fields.some((f) => String(f.label).trim())) { setError('至少要录制一个单据栏目'); return; }
    if (form.fields.some((f) => String(f.label).trim() && !String(f.rule).trim())) { setError('每个栏目都要写填写规则'); return; }
    setSaving(true);
    const r = await call('record', {
      employeeId: emp.id,
      skill: {
        name: form.name, scenario: form.scenario, trigger: form.trigger, system: form.system, description: form.description,
        document: { name: form.documentName, fields: form.fields.filter((f) => String(f.label).trim() || String(f.rule).trim()) },
        steps: form.steps,
      },
    });
    setSaving(false);
    if (r && r.ok && r.skill) { notify('已录制技能《' + r.skill.name + '》。下一步：补充一条演练样例，才能培训。'); onRecorded(r.skill.id); }
    else setError((r && r.error) || '录制失败');
  };

  return h(AieModal, {
    title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'sparkles', size: 16 }), '录制新技能 · ' + emp.name),
    onClose, width: 860,
    footer: [
      h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
      h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: submit }, saving ? '保存中…' : '保存录制'),
    ],
  },
    h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, '把一张单据「录一遍」：填写单据名称、每个栏目的填写规则、操作步骤。保存后技能状态为「已录制」，再到「补充演练样例」填一条输入和答案，就可以去培训演练。')),
    error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h(AieField, { label: '技能名称', required: true }, h(AieInput, { value: form.name, onChange: (v) => set('name', v), placeholder: '例如：银行流水生成收款单' })),
      h(AieField, { label: '适用场景' }, h(AieInput, { value: form.scenario, onChange: (v) => set('scenario', v), placeholder: '收到客户货款 → 按银行流水在 ERP 新增收款单' })),
      h(AieField, { label: '触发条件' }, h(AieInput, { value: form.trigger, onChange: (v) => set('trigger', v), placeholder: '例如：银行流水 direction=in 且 status=unmatched' })),
      h(AieField, { label: '操作系统' }, h(AieSelect, { value: form.system, onChange: (v) => set('system', v), options: systemOptions })),
      h(AieField, { label: '单据名称', required: true }, h(AieInput, { value: form.documentName, onChange: (v) => set('documentName', v), placeholder: '例如：收款单 / 采购订单 / 费用报销单' })),
      h(AieField, { label: '技能说明（可选）' }, h(AieInput, { value: form.description, onChange: (v) => set('description', v), placeholder: '一句话说明这个技能做什么' }))),
    h('div', null,
      h('div', { className: 'aie-section-title' }, '单据栏目与填写规则'),
      h(AieFieldRows, { fields: form.fields, onChange: (v) => set('fields', v) })),
    h('div', null,
      h('div', { className: 'aie-section-title' }, '操作步骤'),
      h(AieStepRows, { steps: form.steps, onChange: (v) => set('steps', v), executorKind })));
}

// ---------- 演练样例：一条输入 + 每个栏目的示例答案 ----------
function AieExampleModal({ emp, skill, onClose }) {
  const { call, notify } = useAie();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const t = skill.training || {};
  const [title, setTitle] = useState(t.title || ('演练：' + skill.name));
  const [sourceLabel, setSourceLabel] = useState(t.sourceLabel || '示例输入');
  const [note, setNote] = useState(t.note || '');
  const [source, setSource] = useState(() => (t.source && t.source.length ? t.source.map((r) => Object.assign({}, r)) : [{ label: '', value: '' }]));
  const [expected, setExpected] = useState(() => Object.assign({}, t.expected || {}));

  const setRow = (i, k, v) => { const a = source.map((r) => Object.assign({}, r)); a[i] = Object.assign({}, a[i], { [k]: v }); setSource(a); };
  const addRow = () => setSource(source.concat([{ label: '', value: '' }]));
  const delRow = (i) => { const a = source.slice(); a.splice(i, 1); setSource(a.length ? a : [{ label: '', value: '' }]); };

  const submit = async () => {
    setError(null);
    if (!source.some((r) => String(r.label).trim() || String(r.value).trim())) { setError('至少填一条示例输入（如银行流水或请购单）'); return; }
    if (!Object.values(expected).some((v) => String(v || '').trim())) { setError('至少为一个栏目填写示例答案'); return; }
    setSaving(true);
    const r = await call('saveTrainingExample', { employeeId: emp.id, skillId: skill.id, example: { title, sourceLabel, source, expected, note } });
    setSaving(false);
    if (r && r.ok) { notify('演练样例已保存，可以去「培训演练」了'); onClose(); }
    else setError((r && r.error) || '保存失败');
  };

  return h(AieModal, {
    title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'target', size: 16 }), '演练样例 · ' + skill.name),
    onClose, width: 860,
    footer: [
      h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
      h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: submit }, saving ? '保存中…' : '保存样例'),
    ],
  },
    h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, '一条「演练样例」= 一份原始输入（如一张银行流水）+ 每个栏目应有的答案。培训演练时按这份答案逐栏批改；沙盘自主巡检时也按同一套规则生成草稿。')),
    error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h(AieField, { label: '样例标题' }, h(AieInput, { value: title, onChange: setTitle, placeholder: '例如：收款：宁波远航 128,000' })),
      h(AieField, { label: '输入类型' }, h(AieInput, { value: sourceLabel, onChange: setSourceLabel, placeholder: '例如：银行流水 / 请购单 / 客户询价邮件' }))),

    h('div', null,
      h('div', { className: 'aie-section-title' }, '原始输入（' + (sourceLabel || '示例输入') + '）'),
      h('div', { className: 'aie-col', style: { gap: 6 } },
        source.map((r, i) => h('div', { key: i, className: 'aie-row' },
          h('div', { style: { width: 170, flex: 'none' } }, h(AieInput, { value: r.label, onChange: (v) => setRow(i, 'label', v), placeholder: '字段名，如：金额' })),
          h(AieInput, { value: r.value, onChange: (v) => setRow(i, 'value', v), placeholder: '这一栏在原始单据里的内容' }),
          h('button', { type: 'button', className: 'aie-icon-btn', title: '删除这一条', onClick: () => delRow(i) }, h(AieIcon, { name: 'trash', size: 14 })))),
        h(AieBtn, { size: 'sm', icon: 'plus', onClick: addRow }, '加一条输入'))),

    h('div', null,
      h('div', { className: 'aie-section-title' }, '每个栏目的示例答案（' + skill.document.name + '）'),
      h('div', { className: 'aie-col', style: { gap: 8 } },
        (skill.document.fields || []).map((f) => h('div', { key: f.id, className: 'aie-grid', style: { gridTemplateColumns: '170px 1fr', alignItems: 'start', gap: 8 } },
          h('div', { style: { paddingTop: 4 } },
            h('div', { className: 'aie-strong aie-small' }, f.label, f.required !== false ? h('span', { className: 'aie-req' }, ' *') : null),
            h('div', { className: 'aie-dim', style: { fontSize: 11 } }, f.rule)),
          h(AieInput, { value: expected[f.id] || '', onChange: (v) => setExpected((e) => Object.assign({}, e, { [f.id]: v })), placeholder: '这一栏按规则应填的答案' }))))),

    h(AieField, { label: '补充说明（可选）' }, h(AieInput, { value: note, onChange: setNote, placeholder: '例如：金额按 2 位小数；币种填「人民币」' })),
    h(AieField, { label: '栏目填写规则速查' },
      h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
        h('thead', null, h('tr', null, h('th', null, '栏目'), h('th', null, '填写规则'))),
        h('tbody', null, (skill.document.fields || []).map((f) => h('tr', { key: f.id }, h('td', { className: 'aie-strong' }, f.label), h('td', null, f.rule))))))));
}

// ---------- 微调技能 ----------
function AieTuneModal({ emp, skill, onClose }) {
  const { call, notify } = useAie();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState(() => ({
    name: skill.name || '', scenario: skill.scenario || '', trigger: skill.trigger || '', system: skill.system || '', description: skill.description || '',
    documentName: (skill.document && skill.document.name) || '',
    fields: ((skill.document && skill.document.fields) || []).map((f) => Object.assign({}, f)),
    steps: (skill.steps || []).map((s) => Object.assign({}, s)),
  }));
  const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
  const pickedSystem = (emp.systems || []).find((s) => s.name === form.system) || null;
  const executorKind = pickedSystem ? (pickedSystem.executorKind || 'web-browser') : 'web-browser';

  const submit = async () => {
    setError(null);
    if (!String(form.name).trim()) { setError('技能名称不能为空'); return; }
    if (!form.fields.length) { setError('至少要保留一个单据栏目'); return; }
    if (form.fields.some((f) => !String(f.label || '').trim())) { setError('栏目名称不能为空'); return; }
    if (form.fields.some((f) => !String(f.rule || '').trim())) { setError('每个栏目都要有填写规则'); return; }
    setSaving(true);
    const r = await call('updateSkill', {
      employeeId: emp.id, skillId: skill.id,
      patch: {
        name: form.name, scenario: form.scenario, trigger: form.trigger, system: form.system, description: form.description,
        steps: form.steps, document: { name: form.documentName, fields: form.fields },
      },
    });
    setSaving(false);
    if (r && r.ok) {
      notify('已保存微调。' + (r.skill && r.skill.needsRetrain ? '单据栏目有改动，建议重新做一次演练。' : ''));
      onClose();
    } else setError((r && r.error) || '保存失败');
  };

  return h(AieModal, {
    title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'edit', size: 16 }), '微调技能 · ' + skill.name),
    onClose, width: 860,
    footer: [
      h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
      h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: submit }, saving ? '保存中…' : '保存微调'),
    ],
  },
    h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, '企业可以在这里把技能微调成自己的做法：改名称、触发条件、操作步骤、单据栏目和填写规则。保存后技能变为「已微调」，建议重新演练一次。')),
    error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
    h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
      h(AieField, { label: '技能名称', required: true }, h(AieInput, { value: form.name, onChange: (v) => set('name', v) })),
      h(AieField, { label: '适用场景' }, h(AieInput, { value: form.scenario, onChange: (v) => set('scenario', v) })),
      h(AieField, { label: '触发条件' }, h(AieInput, { value: form.trigger, onChange: (v) => set('trigger', v) })),
      h(AieField, { label: '操作系统' }, h(AieInput, { value: form.system, onChange: (v) => set('system', v) })),
      h(AieField, { label: '单据名称' }, h(AieInput, { value: form.documentName, onChange: (v) => set('documentName', v) })),
      h(AieField, { label: '技能说明' }, h(AieInput, { value: form.description, onChange: (v) => set('description', v) }))),
    h('div', null,
      h('div', { className: 'aie-section-title' }, '单据栏目与填写规则'),
      h(AieFieldRows, { fields: form.fields, onChange: (v) => set('fields', v) })),
    h('div', null,
      h('div', { className: 'aie-section-title' }, '操作步骤'),
      h(AieStepRows, { steps: form.steps, onChange: (v) => set('steps', v), executorKind })));
}
