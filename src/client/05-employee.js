// ============================================================
// 05-employee.js — 员工工作台外壳：头部、页签、上岗弹窗
// ============================================================

function AieEmployeePage({ empId }) {
  const { state, meta, view, setTab, goLobby, call, notify, user } = useAie();
  const can = (perm) => aieCan(meta, perm);
  const [resetArmed, setResetArmed] = useState(false);
  useEffect(() => { if (!resetArmed) return undefined; const t = setTimeout(() => setResetArmed(false), 4000); return () => clearTimeout(t); }, [resetArmed]);
  const emp = state.employees.find((e) => e.id === empId);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [selectedSkillId, setSelectedSkillId] = useState(null);

  useEffect(() => {
    if (!emp) return;
    const ids = emp.skills.map((s) => s.id);
    if (!selectedSkillId || !ids.includes(selectedSkillId)) {
      const firstTrained = emp.skills.find((s) => (emp.training.completedSkillIds || []).includes(s.id));
      setSelectedSkillId((firstTrained || emp.skills[0] || {}).id || null);
    }
  }, [emp && emp.id, emp && emp.skills.length]);

  if (!emp) return h('div', { className: 'aie-wrap' }, h(AieEmpty, null, '找不到这位员工'), h('div', { style: { marginTop: 10 } }, h(AieBtn, { icon: 'back', onClick: goLobby }, '返回大厅')));

  const rd = aieEmployeeReadiness(emp);
  const pendingCount = state.drafts.filter((d) => d.employeeId === emp.id && d.status === 'pending_confirm').length;
  const tab = view.tab || 'sop';
  const tabProps = { emp, selectedSkillId, setSelectedSkillId };

  let tabBody = null;
  switch (tab) {
    case 'sop': tabBody = h(AieSopTab, tabProps); break;
    case 'systems': tabBody = h(AieSystemsTab, tabProps); break;
    case 'skills': tabBody = h(AieSkillsTab, tabProps); break;
    case 'desktop': tabBody = h(AieDesktopTab, tabProps); break;
    case 'training': tabBody = h(AieTrainingTab, tabProps); break;
    case 'autonomy': tabBody = h(AieAutonomyTab, tabProps); break;
    case 'drafts': tabBody = h(AieDraftsTab, tabProps); break;
    case 'history': tabBody = h(AieHistoryTab, tabProps); break;
    default: tabBody = h(AieSopTab, tabProps);
  }

  return h('div', { className: 'aie-wrap', 'data-aie-anchor': 'employee', 'data-aie-label': '员工工作台 · ' + emp.name, 'data-aie-desc': emp.role + '｜' + emp.summary },
    h('div', { className: 'aie-between', style: { marginBottom: 12 } },
      h(AieBtn, { kind: 'ghost', icon: 'back', anchor: 'employee/back', label: '数字员工大厅', onClick: goLobby }, '数字员工大厅'),
      h('div', { className: 'aie-row', style: { gap: 8, alignItems: 'center' } },
        h(AieBtn, { icon: 'target', anchor: 'employee/locator', label: '界面定位', desc: '进入拾取模式：鼠标移到界面任意位置点一下，补充说明后填入会话输入框（也可直接按 ⌘⇧D）', onClick: () => { if (typeof aieLocatorPick === 'function') aieLocatorPick(); } }, '界面定位 ⌘⇧D'),
        h('span', { className: 'aie-dim aie-small' }, '工作台 · ' + emp.name))),

    h('div', { className: 'aie-hero' },
      h(AieAvatar, { employee: emp, size: 'lg' }),
      h('div', { className: 'aie-grow' },
        h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
          h('h1', { className: 'aie-title', style: { fontSize: 18 } }, emp.name),
          h(AieBadge, { tone: aieStatusTone(emp.status) }, (meta && meta.statusLabel && meta.statusLabel[emp.status]) || emp.status),
          emp.autonomy && emp.autonomy.enabled ? h(AieBadge, { tone: 'green' }, '自主巡检中') : null),
        h('div', { className: 'aie-muted aie-small', style: { marginTop: 2 } }, emp.role + ' · ' + emp.department),
        h('div', { className: 'aie-small aie-muted', style: { marginTop: 4 } }, emp.summary)),
      h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
        h(AieBtn, { kind: 'primary', icon: 'send', anchor: 'employee/onboarding', label: '上岗引导', desc: '把岗位说明书、SOP、系统账号与技能规则生成说明书并新建会话', disabled: !can('write'), onClick: () => setOnboardingOpen(true) }, '上岗引导'),
        h(AieBtn, { icon: 'bolt', anchor: 'employee/autonomy-btn', label: '自主工作', onClick: () => setTab('autonomy') }, '自主工作'),
        can('reset') ? h(AieBtn, { icon: 'refresh', kind: resetArmed ? 'danger-solid' : 'ghost', title: '把这位员工的技能、培训和状态恢复成模板员工（系统账号配置保留）', onClick: async () => {
          if (!resetArmed) { setResetArmed(true); return; }
          setResetArmed(false);
          const r = await call('resetEmployee', { employeeId: emp.id });
          if (r && r.ok) notify('已恢复为模板员工（系统账号配置保留）');
        } }, resetArmed ? '再点一次确认恢复？' : '恢复模板员工') : null)),

    h('div', { className: 'aie-wrap-row', style: { marginBottom: 6 } }, (emp.tags || []).map((t) => h('span', { key: t, className: 'aie-tag' }, t))),

    h('div', { className: 'aie-tabs', role: 'tablist' },
      AIE_TABS.map((t) => h('button', {
        key: t.id, type: 'button', role: 'tab', 'aria-selected': tab === t.id,
        className: 'aie-tab' + (tab === t.id ? ' aie-tab-active' : ''),
        'data-aie-anchor': 'tab/' + t.id, 'data-aie-label': '页签 · ' + t.label,
        onClick: () => setTab(t.id),
      },
        h(AieIcon, { name: t.icon, size: 14 }),
        h('span', null, t.label),
        t.id === 'drafts' && pendingCount ? h('span', { className: 'aie-tab-count aie-tab-count-warn' }, String(pendingCount)) : null,
        t.id === 'training' ? h('span', { className: 'aie-tab-count' }, rd.trainedCount + '/' + rd.totalSkills) : null,
        t.id === 'skills' ? h('span', { className: 'aie-tab-count' }, String(rd.totalSkills)) : null))),

    tabBody,

    onboardingOpen ? h(AieOnboardingModal, { emp, onClose: () => setOnboardingOpen(false) }) : null);
}

// ---------- 上岗弹窗：把岗位说明 + SOP + 技能渲染成说明书，发给一个新会话 ----------
function AieOnboardingModal({ emp, onClose }) {
  const { state, call, notify, bridge } = useAie();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const trainedCount = (emp.training && emp.training.completedSkillIds || []).length;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await aieApiGet('onboarding', { employeeId: emp.id });
        if (!alive) return;
        if (r && r.ok) { setPrompt(r.prompt || ''); setError(null); }
        else setError((r && r.error) || '没能生成上岗说明书');
      } catch (e) { if (alive) setError(e && e.message ? e.message : String(e)); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [emp.id]);

  const copy = async () => {
    const ok = await aieCopy(prompt);
    setCopied(ok);
    notify(ok ? '上岗说明书已复制到剪贴板' : '复制没有成功，可以手动选中文本复制', !ok);
  };

  const start = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (!bridge.available()) throw new Error('会话服务还没有就绪，请稍后再试，或直接复制说明书手动发给 AI');
      const place = bridge.currentPlace ? bridge.currentPlace() : { sessionId: bridge.currentSessionId(), cwd: state && state.cwd };
      const sid = await bridge.create(place.sessionId, place.cwd);
      await bridge.deliver(sid, prompt);
      const opened = bridge.open(sid);
      const r = await call('markOnDuty', { employeeId: emp.id });
      if (r && r.ok) notify('已为 ' + emp.name + ' 新建会话并发送上岗说明书' + (opened ? '' : '（请到左侧会话列表里打开新会话）'));
    } catch (e) {
      notify('没能自动新建会话：' + (e && e.message ? e.message : String(e)) + '。可以复制说明书，新建会话后粘贴发送。', true);
    } finally { setBusy(false); }
  };

  return h(AieModal, {
    title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'send', size: 16 }), '上岗引导 · ' + emp.name),
    onClose, width: 820,
    footer: [
      h(AieBtn, { key: 'copy', icon: copied ? 'check' : 'copy', onClick: copy, disabled: !prompt }, copied ? '已复制' : '复制说明书'),
      h(AieBtn, { key: 'new', kind: 'primary', icon: 'send', disabled: busy || !prompt || trainedCount === 0, onClick: start, title: trainedCount === 0 ? '先完成至少一个技能的培训演练' : '' }, busy ? '正在新建会话…' : '新建会话并上岗'),
      h(AieBtn, { key: 'close', kind: 'ghost', onClick: onClose }, '关闭'),
    ],
  },
    h('div', { className: 'aie-note aie-note-info' },
      h(AieIcon, { name: 'info', size: 15 }),
      h('div', null, '这份说明书把岗位职责、权限边界、作业指导书、系统账号（不含密码）和技能规则交给一个新会话里的 AI，让它以「' + emp.name + '」的身份工作。说明书不会包含任何密码或令牌。')),
    trainedCount === 0
      ? h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'alert', size: 15 }),
          h('div', null, '还没有通过任何技能的培训演练。建议先到「培训演练」完成至少一个技能，再上岗（可以先复制说明书看看）。'))
      : null,
    loading ? h('div', { className: 'aie-empty' }, '正在生成上岗说明书…')
      : error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error))
      : h('pre', { className: 'aie-pre', style: { maxHeight: '42vh' } }, prompt));
}
