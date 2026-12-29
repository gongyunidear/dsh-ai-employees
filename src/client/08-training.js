// ============================================================
// 08-training.js — 模板企业培训演练：按样例输入逐栏填写，全部正确才算通过
// ============================================================

function AieTrainingTab({ emp, selectedSkillId, setSelectedSkillId }) {
  const { call, notify, setTab, meta } = useAie();
  const canWrite = aieCan(meta, 'write');
  const skills = emp.skills || [];
  const skill = skills.find((s) => s.id === selectedSkillId) || skills[0] || null;
  const [answers, setAnswers] = useState({});
  const [grade, setGrade] = useState(null);
  const [busy, setBusy] = useState(false);
  const [exampleOpen, setExampleOpen] = useState(false);
  const trainedIds = (emp.training && emp.training.completedSkillIds) || [];
  const skillId = skill && skill.id;

  useEffect(() => { setAnswers({}); setGrade(null); }, [skillId]);

  if (!skills.length) {
    return h('div', { className: 'aie-col', style: { gap: 12 } },
      h(AieEmpty, null, '这位员工还没有技能。先到「技能」页录制一个技能，再来培训演练。'),
      h('div', null, h(AieBtn, { icon: 'sparkles', onClick: () => setTab('skills') }, '去「技能」')));
  }
  if (!skill) return h(AieEmpty, null, '请选择一个技能');

  const training = skill.training || { source: [], expected: {} };
  const hasExample = (training.source || []).length > 0 && Object.keys(training.expected || {}).length > 0;
  const trained = trainedIds.includes(skill.id);
  const fields = (skill.document && skill.document.fields) || [];
  const setAns = (id, v) => setAnswers((a) => Object.assign({}, a, { [id]: v }));
  const resultOf = (id) => grade && (grade.results || []).find((r) => r.fieldId === id);

  const fill = () => {
    const next = {};
    for (const f of fields) next[f.id] = (training.expected || {})[f.id] || '';
    setAnswers(next);
    setGrade(null);
    notify('已按示例答案填入，可以直接提交批改；也可以先自己改一改再提交');
  };

  const submit = async () => {
    if (busy) return;
    const submittedId = skill.id;
    setBusy(true);
    const r = await call('train', { employeeId: emp.id, skillId: submittedId, answers });
    setBusy(false);
    if (submittedId !== skillId) return; // 批改期间已切换技能，不要把旧成绩显示到新技能上
    if (r && r.grade) {
      setGrade(r.grade);
      if (r.grade.passed) notify('通过《' + skill.name + '》演练：' + r.grade.score + ' 分');
      else notify('未通过：' + r.grade.correct + '/' + r.grade.total + ' 个栏目正确，按批改提示改完再提交', true);
    }
  };

  return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/training', 'data-aie-label': '培训演练', 'data-aie-desc': '用样例单据演练技能，批改并记录通过情况', style: { gap: 14 } },
    h('div', { className: 'aie-between' },
      h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
        h('span', { className: 'aie-muted aie-small' }, '选择要演练的技能：'),
        skills.map((s) => h('button', {
          key: s.id, type: 'button', disabled: busy, title: busy ? '批改中，请稍候再切换技能' : '', onClick: () => { if (!busy) setSelectedSkillId(s.id); },
          className: 'aie-btn aie-btn-sm' + (s.id === skill.id ? ' aie-btn-primary' : ''),
        }, s.name, trainedIds.includes(s.id) ? ' ✓' : ''))),
      h(AieBadge, { tone: trained ? 'green' : 'amber' }, trained ? '已通过演练' : '待通过')),

    h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, '培训演练 = 在模板企业的样例单据上，照着「原始输入」和每个栏目的填写规则，把单据填一遍。全部栏目正确才算通过；通过后这位员工才「可上岗」，技能才可以发布、开启自主巡检。')),

    !hasExample
      ? h('div', { className: 'aie-col', style: { gap: 10 } },
          h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'alert', size: 15 }),
            h('div', null, '这个技能还没有演练样例（原始输入 + 每栏示例答案）。先补充一条样例，才能开始培训。')),
          canWrite ? h('div', null, h(AieBtn, { kind: 'primary', icon: 'edit', onClick: () => setExampleOpen(true) }, '补充演练样例')) : h(AieBadge, null, '只读'))
      : h('div', null,
          // 样例输入
          h('div', { className: 'aie-card', style: { marginBottom: 14 } },
            h('div', { className: 'aie-between', style: { marginBottom: 8 } },
              h('div', { className: 'aie-section-title', style: { margin: 0 } }, h('span', { className: 'aie-row', style: { gap: 6 } }, h(AieIcon, { name: 'file', size: 14 }), training.title || ('演练：' + skill.name))),
              h('div', { className: 'aie-row', style: { gap: 6 } },
                h(AieBadge, null, training.sourceLabel || '示例输入'),
                canWrite ? h(AieBtn, { size: 'sm', icon: 'edit', onClick: () => setExampleOpen(true) }, '编辑样例') : null)),
            h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
              h('thead', null, h('tr', null, h('th', { style: { width: 150 } }, '字段'), h('th', null, '内容'))),
              h('tbody', null, (training.source || []).map((r, i) => h('tr', { key: i }, h('td', { className: 'aie-strong' }, r.label), h('td', { style: { whiteSpace: 'pre-wrap' } }, r.value)))))),
            training.note ? h('div', { className: 'aie-dim aie-small', style: { marginTop: 8 } }, '说明：' + training.note) : null,
            h('div', { className: 'aie-row', style: { marginTop: 10, gap: 8, flexWrap: 'wrap' } },
              h(AieBtn, { size: 'sm', icon: 'copy', onClick: fill }, '按示例答案填入'),
              h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'x', onClick: () => { setAnswers({}); setGrade(null); } }, '清空重填'),
              h('span', { className: 'aie-dim aie-small' }, '建议先自己按规则填一遍，再提交批改；「按示例答案填入」只用于快速验证流程。'))),

          // 单据栏目填写
          h('div', { className: 'aie-card' },
            h('div', { className: 'aie-between', style: { marginBottom: 8 } },
              h('div', { className: 'aie-section-title', style: { margin: 0 } }, '在 ERP 里填写：' + ((skill.document && skill.document.name) || '单据') + '（' + (skill.system || '未指定系统') + '）'),
              h('span', { className: 'aie-dim aie-small' }, '演练环境 · 模板企业沙盘')),
            h('div', { className: 'aie-col', style: { gap: 10 } },
              fields.map((f) => {
                const r = resultOf(f.id);
                const ok = r && r.ok;
                const bad = r && !r.ok;
                return h('div', { key: f.id, className: 'aie-card-flat', style: bad ? { borderColor: 'color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent)' } : ok ? { borderColor: 'color-mix(in srgb,#16a34a 40%,transparent)' } : undefined },
                  h('div', { className: 'aie-between', style: { marginBottom: 4, alignItems: 'flex-start' } },
                    h('div', { className: 'aie-grow' },
                      h('div', { className: 'aie-strong aie-small' }, f.label, f.required !== false ? h('span', { className: 'aie-req' }, ' *') : null, f.example ? h('span', { className: 'aie-dim', style: { fontWeight: 400 } }, '  例：' + f.example) : null),
                      h('div', { className: 'aie-dim', style: { fontSize: 11.5, marginTop: 2 } }, '规则：' + (f.rule || '—'))),
                    r ? h('span', { className: 'aie-row aie-small', style: { gap: 4, flex: 'none', color: ok ? undefined : 'var(--dsw-alias-state-error-primary)' } },
                      h(AieIcon, { name: ok ? 'check' : 'x', size: 14, className: ok ? 'aie-check' : 'aie-cross' }), ok ? '正确' : '有误') : null),
                  h(AieInput, { value: answers[f.id] == null ? '' : answers[f.id], onChange: (v) => setAns(f.id, v), placeholder: '按规则填写这一栏' }),
                  bad ? h('div', { className: 'aie-small aie-cross', style: { marginTop: 5 } }, '正确答案：' + r.expected + '　你的答案：' + (r.actual || '（空）')) : null);
              }))),

          // 提交与成绩
          h('div', { className: 'aie-card' },
            h('div', { className: 'aie-between' },
              h('div', { className: 'aie-muted aie-small' }, grade ? ('最近一次批改：' + grade.correct + '/' + grade.total + ' 个栏目正确' + (grade.passed ? '，已通过' : '，还未通过')) : '填完所有栏目后点「提交批改」'),
              h('div', { className: 'aie-row', style: { gap: 8 } },
                canWrite ? h(AieBtn, { kind: 'primary', icon: 'check', disabled: busy, onClick: submit }, busy ? '批改中…' : '提交批改') : null)),

            grade ? h('div', { className: 'aie-row', style: { gap: 16, marginTop: 12, alignItems: 'flex-start' } },
              h('div', { style: { textAlign: 'center', flex: 'none', padding: '4px 8px' } },
                h('div', { className: 'aie-score', style: { color: grade.passed ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-state-warn-primary)' } }, grade.score),
                h('div', { className: 'aie-dim aie-small' }, '分')),
              h('div', { className: 'aie-grow aie-col', style: { gap: 6 } },
                h('div', { className: 'aie-note ' + (grade.passed ? 'aie-note-ok' : 'aie-note-warn') },
                  h(AieIcon, { name: grade.passed ? 'check' : 'alert', size: 15 }),
                  h('div', null, grade.passed ? ('通过！《' + skill.name + '》已记入培训记录，' + emp.name + ' 已可上岗。') : ('还有 ' + (grade.total - grade.correct) + ' 个栏目需要修正：按上面的正确答案改完，再点「提交批改」。'))),
                grade.passed ? h('div', { className: 'aie-wrap-row' },
                  h(AieBtn, { size: 'sm', icon: 'sparkles', onClick: () => setTab('skills') }, '去技能页发布'),
                  h(AieBtn, { size: 'sm', icon: 'bolt', onClick: () => setTab('autonomy') }, '去开启自主巡检')) : null)) : null)),

    exampleOpen ? h(AieExampleModal, { emp, skill, onClose: () => setExampleOpen(false) }) : null);
}
