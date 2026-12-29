// 业务引擎：培训评分、技能录制、沙盘自主巡检、单据草稿。
// 纯函数为主（不依赖 DSH 运行时），方便单元测试；持久化由 Store 负责。
// 说明：这里的「自主工作」运行在模板企业沙盘数据上，不会写入任何真实 ERP/网银/邮箱。
import crypto from 'node:crypto';
import { ACTION_KINDS } from './executors.js';

export const nowIso = () => new Date().toISOString();
export const uid = (prefix = 'id') => `${prefix}-${crypto.randomBytes(4).toString('hex')}`;

// ---------- 数值工具 ----------
export function normMoney(v) {
  if (v === null || v === undefined) return '';
  let s = String(v).trim().replace(/[,，\s¥￥元]/g, '').replace(/[（(]/g, '-').replace(/[）)]/g, '');
  const m = s.match(/^-?\d+(\.\d+)?$/);
  if (!m) return s;
  return Number(s).toFixed(2);
}

export function toNumber(v) {
  if (typeof v === 'number') return v;
  const s = String(v ?? '').replace(/[,，\s¥￥元]/g, '');
  if (s === '' || Number.isNaN(Number(s))) return NaN;
  return Number(s);
}

export function roundTo(n, digits) {
  const f = 10 ** digits;
  return Math.round((n + Number.EPSILON) * f) / f;
}

// 每个栏目可选的严格比较方式；默认字符串去首尾空格后精确比较（去掉全角/半角空格差异）
function normalizeText(v) {
  return String(v ?? '').trim().replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
}

const PERCENT_FIELDS = new Set(['taxRate']);

export function compareField(field, expected, actual) {
  const exp = expected ?? '';
  const act = actual ?? '';
  if (field.id === 'overheadRate') {
    const a = toNumber(act), b = toNumber(exp);
    if (Number.isNaN(a) || Number.isNaN(b)) return false;
    return Math.abs(a - b) <= 0.0001;
  }
  if (PERCENT_FIELDS.has(field.id)) {
    const strip = (x) => String(x).replace(/\s|％|%/g, '').replace(/\.0+$/, '');
    return strip(act) === strip(exp);
  }
  // 金额类栏目允许 128000 / 128,000 / 128000.00 / ¥128,000.00 等写法
  const moneyIds = new Set(['amount', 'writeOff', 'directMaterial', 'directLabor', 'overhead', 'totalCost', 'unitCost', 'price']);
  if (moneyIds.has(field.id)) {
    const a = normMoney(act), b = normMoney(exp);
    if (a === '' && b === '') return true;
    if (a === '' || b === '') return false;
    if (/^-?\d+(\.\d+)?$/.test(a) && /^-?\d+(\.\d+)?$/.test(b)) return Math.abs(Number(a) - Number(b)) < 0.005;
    return normalizeText(act) === normalizeText(exp);
  }
  return normalizeText(act) === normalizeText(exp);
}

export function gradeSkill(skill, answers = {}) {
  const expected = skill.training?.expected || {};
  const results = [];
  for (const field of skill.document?.fields || []) {
    if (!(field.id in expected)) continue;
    const exp = expected[field.id];
    const act = answers[field.id] ?? '';
    if (String(exp).trim() === '' && String(act).trim() === '') {
      results.push({ fieldId: field.id, label: field.label, ok: true, actual: String(act), skipped: true });
      continue;
    }
    const ok = compareField(field, exp, act);
    results.push({ fieldId: field.id, label: field.label, ok, actual: String(act), expected: String(exp) });
  }
  const total = results.length;
  const correct = results.filter((r) => r.ok).length;
  const passed = total > 0 && correct === total;
  return { passed, total, correct, score: total ? Math.round((correct / total) * 100) : 0, results };
}

// ---------- 员工状态 ----------
// 技能状态变化后（发布 / 撤回发布 / 删除 / 微调 / 培训），把员工的上岗状态拉回一致：
// 还有已发布且不需要复训的技能 → 已上岗；有通过演练且可用的技能 → 可上岗（曾上岗的保持已上岗）；
// 演练通过的技能规则被改过、正等复训 → 待复训；什么都没有 → 模板员工。
export function syncEmployeeStatus(emp) {
  const completed = new Set(emp.training?.completedSkillIds || []);
  const skills = emp.skills || [];
  if (skills.some((s) => s.status === 'published' && !s.needsRetrain)) emp.status = 'on_duty';
  else if (skills.some((s) => completed.has(s.id) && !s.needsRetrain)) emp.status = (emp.status === 'on_duty' && emp.onDutyAt) ? 'on_duty' : 'ready';
  else if (skills.some((s) => completed.has(s.id) && s.needsRetrain)) emp.status = 'needs_retrain';
  else emp.status = 'template';
  return emp.status;
}

export function employeeStatus(emp) {
  const copy = { ...emp, skills: emp.skills || [] };
  return syncEmployeeStatus(copy);
}

export const STATUS_LABEL = {
  template: '模板员工',
  ready: '可上岗',
  on_duty: '已上岗',
  needs_retrain: '待复训',
  draft: '草稿',
  recorded: '已录制',
  tuned: '已微调',
  trained: '已培训',
  published: '已发布',
};

// ---------- 培训 ----------
export function trainSkill(store, employeeId, skillId, answers) {
  const emp = store.state.employees.find((e) => e.id === employeeId);
  if (!emp) return { ok: false, error: '找不到这位员工' };
  const skill = emp.skills.find((s) => s.id === skillId);
  if (!skill) return { ok: false, error: '找不到这个技能' };
  const grade = gradeSkill(skill, answers || {});
  const ts = nowIso();
  const passed = grade.passed;
  if (passed) {
    if (!emp.training.completedSkillIds.includes(skillId)) emp.training.completedSkillIds.push(skillId);
    emp.training.lastTrainingAt = ts;
    // 通过演练后：模板/录制/草稿 → 已培训；微调过的重新通过 → 已培训（清除待复训标记）；已发布的保持发布
    if (skill.status !== 'published') skill.status = 'trained';
    skill.needsRetrain = false;
    syncEmployeeStatus(emp);
    emp.history.unshift({ at: ts, type: 'training', text: `通过《${skill.name}》模板企业演练（${grade.score} 分）` });
  } else {
    emp.history.unshift({ at: ts, type: 'training', text: `《${skill.name}》演练未通过（${grade.score} 分），${grade.total - grade.correct} 个栏目待修正` });
  }
  emp.history = emp.history.slice(0, 60);
  emp.updatedAt = ts;
  store.save();
  return { ok: true, grade, skill, employee: emp };
}

export function setSkillStatus(store, employeeId, skillId, status) {
  const emp = store.state.employees.find((e) => e.id === employeeId);
  const skill = emp?.skills.find((s) => s.id === skillId);
  if (!emp || !skill) return { ok: false, error: '找不到技能' };
  const allowed = ['draft', 'recorded', 'tuned', 'trained', 'published', 'template'];
  if (!allowed.includes(status)) return { ok: false, error: '不支持的状态' };
  if (status === 'published' && !emp.training.completedSkillIds.includes(skillId)) {
    return { ok: false, error: '技能还没通过模板企业演练，不能发布' };
  }
  if (status === 'published' && skill.needsRetrain) {
    return { ok: false, error: '技能的填写规则有改动，需重新通过培训演练后才能发布' };
  }
  skill.status = status;
  syncEmployeeStatus(emp);
  if (status === 'published') {
    emp.history.unshift({ at: nowIso(), type: 'publish', text: `技能《${skill.name}》已发布，员工状态：${STATUS_LABEL[emp.status] || emp.status}` });
  } else {
    emp.history.unshift({ at: nowIso(), type: 'publish', text: `技能《${skill.name}》已撤回发布，员工状态：${STATUS_LABEL[emp.status] || emp.status}` });
  }
  emp.updatedAt = nowIso();
  store.save();
  return { ok: true, skill, employee: emp };
}

// ---------- 技能录制 ----------
export function recordSkill(store, employeeId, input) {
  const emp = store.state.employees.find((e) => e.id === employeeId);
  if (!emp) return { ok: false, error: '找不到这位员工' };
  const name = normalizeText(input?.name);
  if (!name) return { ok: false, error: '请填写技能名称' };
  const docName = normalizeText(input?.document?.name) || '业务单据';
  const fields = (input?.document?.fields || []).map((f, i) => ({
    id: f.id || `f-${uid('x')}`,
    label: normalizeText(f.label) || `栏目${i + 1}`,
    required: f.required !== false,
    rule: normalizeText(f.rule),
    example: normalizeText(f.example),
  }));
  if (!fields.length) return { ok: false, error: '至少要录制一个单据栏目' };
  if (fields.some((f) => !f.rule)) return { ok: false, error: '每个栏目都要有填写规则' };
  const labels = new Set();
  for (const f of fields) {
    if (labels.has(f.label)) return { ok: false, error: `栏目「${f.label}」重复了` };
    labels.add(f.label);
  }
  const ts = nowIso();
  const rawSteps = (input.steps || []).filter((s) => normalizeText(s.title) || normalizeText(s.detail) || normalizeText(s.target));
  const sysName = normalizeText(input.system) || (emp.systems[0]?.name ?? '');
  const sys = emp.systems.find((x) => x.name === sysName) || emp.systems[0] || null;
  const stepKind = normalizeText(input.executor) && ACTION_KINDS[input.executor]
    ? input.executor
    : (sys && ACTION_KINDS[sys.executorKind] ? sys.executorKind : null);
  const cleanSteps = rawSteps.map((s, i) => {
    const kind = s.kind && ACTION_KINDS[stepKind || 'web-browser']?.includes(s.kind) ? s.kind : undefined;
    return {
      id: s.id || `st-${i + 1}`, title: normalizeText(s.title) || `步骤 ${i + 1}`, detail: normalizeText(s.detail),
      ...(kind ? { kind } : {}),
      ...(normalizeText(s.target) ? { target: normalizeText(s.target) } : {}),
      ...(normalizeText(s.value) ? { value: normalizeText(s.value) } : {}),
      ...(s.options && typeof s.options === 'object' ? { options: s.options } : {}),
    };
  });
  const skill = {
    id: `skill-${uid('rec')}`,
    name,
    scenario: normalizeText(input.scenario) || '录制场景',
    description: normalizeText(input.description) || '',
    trigger: normalizeText(input.trigger) || '人工触发',
    status: 'recorded',
    system: normalizeText(input.system) || (emp.systems[0]?.name ?? ''),
    document: { name: docName, fields },
    steps: cleanSteps,
    ...(stepKind ? { executor: stepKind } : {}),
    training: { title: '', sourceLabel: '', source: [], expected: {}, note: '' },
    createdBy: 'recording',
    createdAt: ts,
  };
  emp.skills.push(skill);
  emp.history.unshift({ at: ts, type: 'record', text: `录制了新技能《${name}》，共 ${fields.length} 个栏目` });
  emp.history = emp.history.slice(0, 60);
  emp.updatedAt = ts;
  store.save();
  return { ok: true, skill, employee: emp };
}

export function saveTrainingExample(store, employeeId, skillId, { source = [], expected = {}, note = '', title = '', sourceLabel = '' }) {
  const emp = store.state.employees.find((e) => e.id === employeeId);
  const skill = emp?.skills.find((s) => s.id === skillId);
  if (!emp || !skill) return { ok: false, error: '找不到技能' };
  const cleanSource = (Array.isArray(source) ? source : []).map((r) => ({ label: normalizeText(r.label), value: normalizeText(r.value) })).filter((r) => r.label || r.value);
  if (!cleanSource.length) return { ok: false, error: '至少填一条示例输入（如银行流水或请购单）' };
  const cleanExpected = {};
  for (const f of skill.document.fields) cleanExpected[f.id] = normalizeText(expected?.[f.id]);
  if (!Object.values(cleanExpected).some((v) => v !== '')) return { ok: false, error: '至少为一个栏目填写示例答案' };
  skill.training = { title: normalizeText(title) || `演练：${skill.name}`, sourceLabel: normalizeText(sourceLabel) || '示例输入', source: cleanSource, expected: cleanExpected, note: normalizeText(note) };
  skill.status = 'recorded';
  emp.updatedAt = nowIso();
  store.save();
  return { ok: true, skill };
}

// 微调技能：改名称、适用场景、触发条件、步骤，以及单据栏目的填写规则 / 必填 / 示例。
// 栏目 id 保持稳定（按 id 对齐），这样已有培训演练的 expected 仍能对上；删栏目同时清掉其演练答案。
export function updateSkill(store, employeeId, skillId, input = {}) {
  const emp = store.state.employees.find((e) => e.id === employeeId);
  const skill = emp?.skills.find((s) => s.id === skillId);
  if (!emp || !skill) return { ok: false, error: '找不到技能' };
  if (typeof input.name === 'string') {
    const name = normalizeText(input.name);
    if (!name) return { ok: false, error: '技能名称不能为空' };
    skill.name = name;
  }
  for (const k of ['scenario', 'description', 'trigger', 'system']) {
    if (typeof input[k] === 'string') skill[k] = normalizeText(input[k]);
  }
  if (Array.isArray(input.steps)) {
    skill.steps = input.steps
      .filter((s) => normalizeText(s.title) || normalizeText(s.detail) || normalizeText(s.target))
      .map((s, i) => ({
        id: s.id || `st-${i + 1}`, title: normalizeText(s.title) || `步骤 ${i + 1}`, detail: normalizeText(s.detail),
        ...(normalizeText(s.kind) ? { kind: normalizeText(s.kind) } : {}),
        ...(normalizeText(s.target) ? { target: normalizeText(s.target) } : {}),
        ...(normalizeText(s.value) ? { value: normalizeText(s.value) } : {}),
        ...(s.options && typeof s.options === 'object' ? { options: s.options } : {}),
      }));
  }
  if (typeof input.executor === 'string') {
    if (input.executor && !ACTION_KINDS[input.executor]) return { ok: false, error: `未知执行器：${input.executor}` };
    skill.executor = input.executor || undefined;
  }
  if (input.document && Array.isArray(input.document.fields)) {
    const docName = normalizeText(input.document.name);
    if (docName) skill.document.name = docName;
    const seen = new Set();
    const fields = [];
    for (const f of input.document.fields) {
      const label = normalizeText(f.label);
      if (!label) return { ok: false, error: '栏目名称不能为空' };
      if (seen.has(label)) return { ok: false, error: `栏目「${label}」重复了` };
      seen.add(label);
      if (!normalizeText(f.rule)) return { ok: false, error: `栏目「${label}」缺少填写规则` };
      fields.push({
        id: f.id || `f-${uid('x')}`,
        label,
        required: f.required !== false,
        rule: normalizeText(f.rule),
        example: normalizeText(f.example),
      });
    }
    if (!fields.length) return { ok: false, error: '至少要保留一个单据栏目' };
    skill.document.fields = fields;
    // 只保留仍在单据里的栏目演练答案
    const ids = new Set(fields.map((f) => f.id));
    const expected = {};
    for (const [k, v] of Object.entries(skill.training?.expected || {})) if (ids.has(k)) expected[k] = v;
    skill.training.expected = expected;
    // 规则改了，原先通过的演练要重新验证：保留「已培训」标记，但提示复核
    skill.needsRetrain = true;
  }
  skill.updatedAt = nowIso();
  skill.status = skill.status === 'template' ? 'template' : 'tuned';
  syncEmployeeStatus(emp);
  emp.updatedAt = skill.updatedAt;
  emp.history.unshift({ at: skill.updatedAt, type: 'tune', text: `微调了技能《${skill.name}》${skill.needsRetrain ? '（单据规则有改动，建议重新演练）' : ''}` });
  emp.history = emp.history.slice(0, 60);
  store.save();
  return { ok: true, skill, employee: emp };
}

export function deleteSkill(store, employeeId, skillId) {
  const emp = store.state.employees.find((e) => e.id === employeeId);
  if (!emp) return { ok: false, error: '找不到员工' };
  const before = emp.skills.length;
  emp.skills = emp.skills.filter((s) => s.id !== skillId);
  if (emp.skills.length === before) return { ok: false, error: '找不到技能' };
  emp.training.completedSkillIds = emp.training.completedSkillIds.filter((id) => id !== skillId);
  syncEmployeeStatus(emp);
  emp.updatedAt = nowIso();
  store.save();
  return { ok: true };
}

// ---------- 沙盘：自主巡检 ----------
const TRIGGERS = [
  { id: 'bank-flow', label: '银行流水（收/付款）', count: (sb) => sb.bankFlows.filter((f) => f.status === 'unmatched').length },
  { id: 'purchase-request', label: 'ERP 请购单', count: (sb) => sb.purchaseRequests.filter((p) => p.status === 'pending').length },
  { id: 'sales-inquiry', label: '客户询价', count: (sb) => sb.salesInquiries.filter((q) => q.status === 'pending').length },
  { id: 'production-order', label: '完工生产订单', count: (sb) => sb.productionOrders.filter((o) => o.status === 'completed' && !o.costed).length },
];

export function triggerCatalog(sandbox) {
  return TRIGGERS.map((t) => ({ id: t.id, label: t.label, pending: sandbox ? t.count(sandbox) : 0 }));
}

function supplierOf(sb, code) {
  return sb.suppliers.find((s) => s.code === code);
}

// 每条待办返回：标题、来源、技能、拟生成草稿（单据栏目值 + 依据 + 待人工确认点）
export function planWork(emp, sb) {
  const out = [];
  const skillById = (id) => emp.skills.find((s) => s.id === id);
  const today = sb.today || '2026-12-27';
  if (emp.id === 'ar-ap-accountant') {
    for (const flow of sb.bankFlows.filter((f) => f.status === 'unmatched')) {
      if (flow.direction === 'in') {
        const skill = skillById('skill-ar-receipt');
        if (!skill) continue;
        const sourceNo = (/SO-\d{6}-\d+/.exec(flow.memo) || [])[0] || '';
        const values = {
          docDate: flow.tradeDate, customer: flow.counterparty, settleType: /承兑/.test(flow.memo) ? '银行承兑汇票' : '银行转账',
          amount: normMoney(flow.amount), sourceNo, summary: sourceNo ? `收款-${sourceNo}` : '', currency: flow.currency === 'CNY' ? '人民币' : flow.currency, writeOff: normMoney(flow.amount),
        };
        const missing = skill.document.fields.filter((f) => !String(values[f.id] ?? '').trim()).map((f) => f.label);
        out.push({
          key: `receipt:${flow.id}`, kind: 'receipt', sourceId: flow.id, sourceNo: flow.no, skillId: skill.id, skillName: skill.name,
          title: `收款 ${flow.counterparty} ¥${Number(flow.amount).toLocaleString('zh-CN')}`, summary: `按银行流水生成收款单，来源单号 ${sourceNo || '待匹配'}`,
          draft: { type: 'receipt', name: skill.document.name, system: skill.system, values, missing, basis: [`银行流水 ${flow.no}：${flow.tradeDate} ${flow.counterparty} 收入 ${flow.amount} 元，附言「${flow.memo}」`], confirm: ['核对核销的销售发票与核销金额', '提交后由财务主管在 ERP 审批'] },
        });
      } else {
        const skill = skillById('skill-ar-payment');
        if (!skill) continue;
        const invoiceNo = (/发票号\s*([0-9]+)/.exec(flow.memo) || [])[1] || '';
        const short = flow.counterparty.replace(/有限公司|股份有限公司|公司/g, '');
        const values = { docDate: flow.tradeDate, supplier: flow.counterparty, settleType: '银行转账', amount: normMoney(flow.amount), invoiceNo, summary: invoiceNo ? `付${short}货款-${invoiceNo}` : `付${short}货款`, bankAccount: flow.payAccount || '招商银行基本户 5719****2101' };
        out.push({
          key: `payment:${flow.id}`, kind: 'payment', sourceId: flow.id, sourceNo: flow.no, skillId: skill.id, skillName: skill.name,
          title: `付款 ${flow.counterparty} ¥${Number(flow.amount).toLocaleString('zh-CN')}`, summary: `按银行流水生成付款单草稿，只到待复核，不执行网银付款`,
          draft: { type: 'payment', name: skill.document.name, system: skill.system, values, missing: [], basis: [`银行流水 ${flow.no}：${flow.tradeDate} 支付 ${flow.counterparty} ${flow.amount} 元，附言「${flow.memo}」`], confirm: ['付款单为草稿，需财务主管复核', '网银付款必须由授权人手工执行'] },
        });
      }
    }
  }
  if (emp.id === 'purchase-buyer') {
    for (const pr of sb.purchaseRequests.filter((p) => p.status === 'pending')) {
      const mat = sb.materials.find((m) => m.code === pr.materialCode);
      if (!mat) continue;
      const primary = (mat.suppliers || []).find((s) => s.contract) || (mat.suppliers || [])[0];
      if (!primary) continue;
      const sup = supplierOf(sb, primary.code);
      if (primary.contract) {
        const skill = skillById('skill-buy-order');
        if (!skill) continue;
        const qty = pr.qty < primary.moq ? primary.moq : pr.qty;
        const earliest = new Date(new Date(today + 'T00:00:00Z').getTime() + primary.leadDays * 86400000).toISOString().slice(0, 10);
        const deliveryDate = earliest > pr.needDate ? earliest : pr.needDate;
        const values = { supplier: sup.name, material: `${mat.code} ${mat.name} ${mat.spec}`, qty: String(qty), price: normMoney(primary.price), taxRate: '13%', deliveryDate, terms: sup.terms, sourceNo: pr.no };
        const notes = [];
        if (qty > pr.qty) notes.push(`请购 ${pr.qty} ${mat.unit} 低于 MOQ ${primary.moq} ${mat.unit}，按 MOQ 下单，超出请购 ${qty - pr.qty} ${mat.unit}`);
        notes.push(`${sup.name} 为合约供应商，按合约价 ${primary.price} 元；标准交期 ${primary.leadDays} 天，MOQ ${primary.moq} ${mat.unit}`);
        if (deliveryDate !== pr.needDate) notes.push(`今天+标准交期=${earliest} 晚于需求日期 ${pr.needDate}，交货日期顺延，需通知请购部门`);
        out.push({
          key: `purchase:${pr.id}`, kind: 'purchase', sourceId: pr.id, sourceNo: pr.no, skillId: skill.id, skillName: skill.name,
          title: `请购 ${mat.name} ${pr.qty} ${mat.unit} → ${sup.name}`, summary: `合约供应商直接下单：¥${primary.price}/件，交期 ${deliveryDate}`,
          draft: {
            type: 'purchase', name: skill.document.name, system: skill.system, values, missing: [], notes,
            basis: [`请购单 ${pr.no}：${mat.code} ${mat.name} × ${pr.qty} ${mat.unit}，需求日期 ${pr.needDate}，请购部门 ${pr.department}`],
            confirm: ['联系合约供应商业务员确认交期与批量（沟通草稿已生成）', '采购订单为草稿，需采购主管审批后才可发送给供应商'],
            supplierMessage: `您好，${sup.contact}：\n我司 ${sb.companyName || '恒锐精密制造有限公司'} 拟向贵司采购 ${mat.name}（${mat.code}，${mat.spec}）${qty} ${mat.unit}，请确认能否于 ${deliveryDate} 前交货、单价 ${primary.price} 元（含税13%）及本次批量是否满足起订量 ${primary.moq} ${mat.unit}。\n对应请购单 ${pr.no}，请回复确认。\n采购部`,
          },
        });
      } else {
        const skill = skillById('skill-buy-rfq');
        if (!skill) continue;
        const qualified = (mat.suppliers || []).map((x) => ({ ...x, sup: supplierOf(sb, x.code) })).filter((x) => x.sup);
        const emails = qualified.map((x) => x.sup.email).filter(Boolean).join('; ');
        const deadline = new Date(new Date(pr.needDate + 'T00:00:00Z').getTime() - 5 * 86400000).toISOString().slice(0, 10);
        const values = { to: emails, subject: `询价-${mat.name}-${pr.no}`, material: `${mat.code} ${mat.name} ${mat.spec}`, qty: `${pr.qty} ${mat.unit}`, needDate: pr.needDate, deadline, compare: '' };
        const notes = qualified.length < 2 ? [`该存货只有 ${qualified.length} 家合格供应商（${qualified.map((x) => x.sup.name).join('、')}），不满足「不少于 2 家」，应升级采购主管补充供应商后再询价`] : [];
        out.push({
          key: `rfq:${pr.id}`, kind: 'rfq', sourceId: pr.id, sourceNo: pr.no, skillId: skill.id, skillName: skill.name,
          title: `请购 ${mat.name} ${pr.qty} ${mat.unit} → 询价`, summary: qualified.length < 2 ? '合格供应商不足 2 家，建议升级采购主管' : `向 ${qualified.length} 家非合约供应商询价`,
          draft: { type: 'rfq', name: skill.document.name, system: skill.system, values, missing: [], notes, basis: [`请购单 ${pr.no}：${mat.code} ${mat.name} × ${pr.qty} ${mat.unit}，需求日期 ${pr.needDate}`, `存货对照表中无合约供应商；合格供应商：${qualified.map((x) => `${x.sup.name}（${x.sup.rating}级，${x.price} 元，${x.leadDays} 天）`).join('、')}`], confirm: ['询价函为草稿，需采购员确认后从企业邮箱发送', '收齐报价后再填写比价记录并推荐'] },
        });
      }
    }
  }
  if (emp.id === 'sales-order-clerk') {
    for (const q of sb.salesInquiries.filter((x) => x.status === 'pending')) {
      const skill = skillById('skill-sales-order');
      if (!skill) continue;
      const mat = sb.materials.find((m) => m.code === q.materialCode);
      const cust = sb.customers.find((c) => c.name === q.customer);
      if (!mat || !cust) continue;
      const priceFloor = q.floorPrice ?? (mat.code === 'M-1001' ? 23 : null);
      const amount = q.qty * q.targetPrice;
      const overCredit = cust.creditLimit != null && amount > cust.creditLimit;
      const shortfall = Math.max(0, q.qty - mat.onHand);
      const promise = shortfall > 0 ? `库存 ${mat.onHand} ${mat.unit}，需排产 ${shortfall} ${mat.unit}，预计 ${q.estimatedFinish || q.needDate} 完工` : `库存 ${mat.onHand} ${mat.unit}，可现货交付`;
      const values = { customer: q.customer, material: `${mat.code} ${mat.name}`, qty: String(q.qty), price: normMoney(q.targetPrice), taxRate: '13%', deliveryDate: q.needDate, creditCheck: overCredit ? '超信用额度-待审批' : '通过', promise };
      const notes = [];
      if (priceFloor != null && q.targetPrice < priceFloor) notes.push(`目标价 ${q.targetPrice} 低于最低限价 ${priceFloor}，需销售经理审批，不得向客户承诺`);
      if (overCredit) notes.push(`本单含税金额 ${amount.toLocaleString('zh-CN')} 超过信用额度 ${cust.creditLimit.toLocaleString('zh-CN')}，需销售经理审批`);
      out.push({
        key: `sales:${q.id}`, kind: 'sales', sourceId: q.id, sourceNo: q.id, skillId: skill.id, skillName: skill.name,
        title: `${q.customer} 询价 ${mat.name} ${q.qty} ${mat.unit}`, summary: `目标价 ¥${q.targetPrice}，需求日期 ${q.needDate}${overCredit || (priceFloor != null && q.targetPrice < priceFloor) ? '，需审批' : ''}`,
        draft: { type: 'sales', name: skill.document.name, system: skill.system, values, missing: [], notes, basis: [`客户询价 ${q.id}：${q.customer}，${mat.code} ${mat.name} × ${q.qty} ${mat.unit}，目标价 ${q.targetPrice}，需求日期 ${q.needDate}`, `可用库存 ${mat.onHand}；客户信用额度 ${cust.creditLimit}，本单含税金额 ${amount}；最低限价 ${priceFloor ?? '未设置'}`], confirm: ['销售订单为草稿，需评审/审批', '给客户的报价与交期回复只生成草稿，由业务员确认后发送'] },
      });
    }
  }
  if (emp.id === 'cost-accountant') {
    for (const o of sb.productionOrders.filter((x) => x.status === 'completed' && !x.costed)) {
      const skill = skillById('skill-cost-monthly');
      if (!skill) continue;
      const pool = sb.costPool || { overheadTotal: 0, totalLaborHours: 1 };
      const rate = pool.overheadTotal / pool.totalLaborHours;
      const overhead = roundTo(o.laborHours * rate, 2);
      const total = roundTo(o.directMaterial + o.directLabor + overhead, 2);
      const unit = roundTo(total / o.completedQty, 2);
      const mat = sb.materials.find((m) => m.code === o.materialCode);
      const last = pool.lastUnitCost?.[o.materialCode];
      const values = { orderNo: o.id, material: `${mat?.name || o.materialCode} ${mat?.spec || ''}`.trim(), completedQty: String(o.completedQty), directMaterial: normMoney(o.directMaterial), directLabor: normMoney(o.directLabor), overheadRate: rate.toFixed(4), overhead: normMoney(overhead), totalCost: normMoney(total), unitCost: normMoney(unit) };
      const notes = [];
      if (last) {
        const delta = (unit - last) / last;
        if (Math.abs(delta) > 0.15) notes.push(`单位成本 ${unit} 与上月 ${last} 相比波动 ${(delta * 100).toFixed(1)}%，超过 ±15%，需写差异说明并升级成本主管`);
      }
      out.push({
        key: `cost:${o.id}`, kind: 'cost', sourceId: o.id, sourceNo: o.no, skillId: skill.id, skillName: skill.name,
        title: `成本计算 ${o.no} ${mat?.name || o.materialCode}`, summary: `完工 ${o.completedQty} 件，总成本 ¥${total.toLocaleString('zh-CN')}，单位成本 ¥${unit}`,
        draft: { type: 'cost', name: skill.document.name, system: skill.system, values, missing: [], notes, basis: [`生产订单 ${o.no}：完工 ${o.completedQty}，直接材料 ${o.directMaterial}，直接人工 ${o.directLabor}，生产工时 ${o.laborHours}`, `当月制造费用归集额 ${pool.overheadTotal}，总生产工时 ${pool.totalLaborHours}，分配率 ${rate.toFixed(4)}；分摊制造费用=工时×未舍入分配率`], confirm: ['成本计算单为草稿，需成本主管复核', '差异超过 ±15% 时必须人工复核'] },
      });
    }
  }
  return out;
}

function checkDraft(draft, sb) {
  const v = draft.values || {};
  const problems = [];
  if (draft.type === 'receipt' || draft.type === 'payment') {
    if (!v.amount || toNumber(v.amount) <= 0) problems.push('金额无效');
    if (!v.docDate) problems.push('缺少单据日期');
  }
  if (draft.type === 'purchase') {
    const qty = toNumber(v.qty), price = toNumber(v.price);
    if (!(qty > 0) || !(price > 0)) problems.push('数量或单价无效');
    if (!v.supplier) problems.push('缺少供应商');
  }
  if (draft.type === 'sales') {
    const qty = toNumber(v.qty), price = toNumber(v.price);
    if (!(qty > 0) || !(price > 0)) problems.push('数量或单价无效');
    if (v.creditCheck !== '通过') problems.push('信用校验未通过，需审批');
  }
  if (draft.type === 'cost') {
    const t = toNumber(v.totalCost), u = toNumber(v.unitCost), q = toNumber(v.completedQty);
    if (Math.abs(u * q - t) > 0.05 * Math.max(1, q) + 0.02) problems.push('单位成本×数量与总成本不一致');
  }
  return problems;
}

function markSource(sb, kind, sourceId) {
  if (kind === 'receipt' || kind === 'payment') {
    const f = sb.bankFlows.find((x) => x.id === sourceId);
    if (f) f.status = 'matched';
  } else if (kind === 'purchase' || kind === 'rfq') {
    const p = sb.purchaseRequests.find((x) => x.id === sourceId);
    if (p) p.status = 'processed';
  } else if (kind === 'sales') {
    const q = sb.salesInquiries.find((x) => x.id === sourceId);
    if (q) q.status = 'processed';
  } else if (kind === 'cost') {
    const o = sb.productionOrders.find((x) => x.id === sourceId);
    if (o) o.costed = true;
  }
}

// 执行一次巡检：生成草稿（去重），不自动「审批」。返回本次新生成的草稿
export function runAutonomy(store, employeeId, { trigger = 'manual', actor = 'scheduler' } = {}) {
  const state = store.state;
  const emp = state.employees.find((e) => e.id === employeeId);
  if (!emp) return { ok: false, error: '找不到这位员工' };
  const sb = state.sandbox;
  const ts = nowIso();
  const run = { id: uid('run'), employeeId, at: ts, trigger, actor, drafts: 0, skipped: 0, status: 'ok', note: '' };
  if (!emp.autonomy.enabled) {
    run.status = 'skipped';
    run.note = '自主巡检未开启';
    state.runs.unshift(run);
    state.runs = state.runs.slice(0, 200);
    store.save();
    return { ok: true, run, drafts: [] };
  }
  // 只处理「已通过演练 + 规则没有改动（无需复训）」的技能；未培训的技能不会生成任何草稿
  const completed = new Set(emp.training?.completedSkillIds || []);
  const usable = emp.skills.filter((s) => completed.has(s.id) && !s.needsRetrain);
  if (!usable.length) {
    run.status = 'skipped';
    run.note = emp.skills.some((s) => s.needsRetrain) ? '技能的填写规则有改动，需重新培训演练后才能继续巡检' : '还没有通过培训演练的技能';
    state.runs.unshift(run);
    state.runs = state.runs.slice(0, 200);
    emp.history.unshift({ at: ts, type: 'autonomy', text: `自主巡检（${trigger === 'scheduler' ? '定时' : '手动'}）：${run.note}` });
    emp.history = emp.history.slice(0, 60);
    emp.lastRunAt = ts;
    emp.updatedAt = ts;
    store.save();
    return { ok: true, run, drafts: [] };
  }
  const usableIds = new Set(usable.map((s) => s.id));
  const plans = planWork(emp, sb).filter((p) => p.draft && p.draft.missing.length === 0 && usableIds.has(p.skillId));
  const created = [];
  const seen = new Set(state.drafts.map((d) => d.key));
  for (const p of plans) {
    if (seen.has(p.key)) { run.skipped++; continue; }
    const problems = checkDraft(p.draft, sb);
    const draft = {
      id: uid('draft'), key: p.key, employeeId, employeeName: emp.name, skillId: p.skillId, skillName: p.skillName,
      type: p.draft.type, name: p.draft.name, system: p.draft.system, title: p.title, summary: p.summary,
      values: p.draft.values, basis: p.draft.basis || [], notes: p.draft.notes || [], confirm: p.draft.confirm || [],
      supplierMessage: p.draft.supplierMessage || '', problems, sourceNo: p.sourceNo, sourceId: p.sourceId,
      status: 'pending_confirm', createdAt: ts, runId: run.id,
    };
    state.drafts.unshift(draft);
    seen.add(p.key);
    created.push(draft);
  }
  run.drafts = created.length;
  run.note = created.length ? `生成 ${created.length} 张待确认草稿` : (plans.length ? '待办均已生成过草稿' : '没有待处理的业务单据');
  state.runs.unshift(run);
  state.runs = state.runs.slice(0, 200);
  state.drafts = state.drafts.slice(0, 300);
  emp.history.unshift({ at: ts, type: 'autonomy', text: `自主巡检（${trigger === 'scheduler' ? '定时' : '手动'}）：${run.note}` });
  emp.history = emp.history.slice(0, 60);
  emp.lastRunAt = ts;
  emp.updatedAt = ts;
  store.save();
  return { ok: true, run, drafts: created };
}

// 人工确认草稿：确认后单据标记「已确认（沙盘）」并把来源单据标记为已处理；
// 这一步是数字员工「完成作业」的终点，真实系统中对应在 ERP 提交审批。
export function confirmDraft(store, draftId) {
  const state = store.state;
  const d = state.drafts.find((x) => x.id === draftId);
  if (!d) return { ok: false, error: '找不到草稿' };
  if (d.status !== 'pending_confirm') return { ok: false, error: '这张草稿已处理过' };
  d.status = 'confirmed';
  d.confirmedAt = nowIso();
  markSource(state.sandbox, d.type, d.sourceId);
  const emp = state.employees.find((e) => e.id === d.employeeId);
  if (emp) {
    emp.history.unshift({ at: d.confirmedAt, type: 'confirm', text: `人工确认草稿《${d.title}》（${d.name}），来源单据已标记为已处理` });
    emp.history = emp.history.slice(0, 60);
    emp.updatedAt = d.confirmedAt;
  }
  state.updatedAt = d.confirmedAt;
  store.save();
  return { ok: true, draft: d };
}

export function rejectDraft(store, draftId, reason = '') {
  const state = store.state;
  const d = state.drafts.find((x) => x.id === draftId);
  if (!d) return { ok: false, error: '找不到草稿' };
  if (d.status !== 'pending_confirm') return { ok: false, error: '这张草稿已处理过' };
  d.status = 'rejected';
  d.rejectedAt = nowIso();
  d.rejectReason = normalizeText(reason);
  store.save();
  return { ok: true, draft: d };
}

export function pendingCounts(state) {
  const perEmployee = {};
  for (const d of state.drafts) {
    if (d.status === 'pending_confirm') perEmployee[d.employeeId] = (perEmployee[d.employeeId] || 0) + 1;
  }
  return perEmployee;
}
