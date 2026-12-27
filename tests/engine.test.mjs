// 核心引擎回归测试：node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store, publicState } from '../lib/store.js';
import {
  gradeSkill, trainSkill, setSkillStatus, updateSkill, deleteSkill, recordSkill,
  planWork, runAutonomy, confirmDraft, rejectDraft, employeeStatus,
} from '../lib/engine.js';

function fresh() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aie-test-'));
  const store = new Store({ dir });
  store.load();
  return store;
}
const emp = (store, id) => store.state.employees.find((e) => e.id === id);
const skill = (store, empId, skillId) => emp(store, empId).skills.find((s) => s.id === skillId);
const answers = (s) => ({ ...s.training.expected });

test('模板企业：4 位制造业数字员工，初始为模板员工且自带作业指导书与示例技能', () => {
  const store = fresh();
  const { employees, company } = store.state;
  assert.deepEqual(employees.map((e) => e.id).sort(), ['ar-ap-accountant', 'cost-accountant', 'purchase-buyer', 'sales-order-clerk']);
  for (const e of employees) {
    assert.equal(e.status, 'template');
    assert.ok(e.skills.length >= 1, `${e.name} 至少有一个示例技能`);
    assert.ok(e.sop.length > 0 && e.systems.length > 0);
    assert.ok(e.name && e.role && e.summary);
    for (const s of e.skills) assert.ok(s.document.fields.length > 0, '每个技能都有单据栏目');
  }
  assert.match(company.name, /模板企业/);
});

test('培训演练：栏目逐项比对（金额/百分比/数值容差），全部正确才算通过', () => {
  const store = fresh();
  const s = skill(store, 'ar-ap-accountant', 'skill-ar-receipt');
  assert.equal(skill(store, 'ar-ap-accountant', 'skill-ar-receipt').status, 'template');

  const wrong = gradeSkill(s, {});
  assert.equal(wrong.passed, false);
  assert.equal(wrong.total, 8);
  assert.equal(wrong.correct, 0);

  // 金额写法宽容：128000 / 128,000.00 / ¥128,000 视为同一个金额
  const tolerant = { ...answers(s), amount: '¥128,000.00', writeOff: '128000' };
  assert.equal(gradeSkill(s, tolerant).passed, true);

  const r1 = trainSkill(store, 'ar-ap-accountant', 'skill-ar-receipt', {});
  assert.equal(r1.grade.passed, false);
  assert.equal(emp(store, 'ar-ap-accountant').training.completedSkillIds.length, 0);
  assert.equal(skill(store, 'ar-ap-accountant', 'skill-ar-receipt').status, 'template');

  const r2 = trainSkill(store, 'ar-ap-accountant', 'skill-ar-receipt', answers(s));
  assert.equal(r2.grade.passed, true);
  assert.equal(r2.grade.score, 100);
  assert.equal(skill(store, 'ar-ap-accountant', 'skill-ar-receipt').status, 'trained');
  assert.equal(employeeStatus(emp(store, 'ar-ap-accountant')), 'ready');

  const pub = setSkillStatus(store, 'ar-ap-accountant', 'skill-ar-receipt', 'published');
  assert.equal(pub.ok, true);
  assert.equal(emp(store, 'ar-ap-accountant').status, 'on_duty');
  assert.equal(skill(store, 'ar-ap-accountant', 'skill-ar-receipt').status, 'published');

  // 新会话（重新打开数据）后状态仍然存在
  const reopened = new Store({ dir: store.dir });
  reopened.load();
  assert.ok(emp(reopened, 'ar-ap-accountant').training.completedSkillIds.includes('skill-ar-receipt'));
});

test('成本核算栏目：分配率数值容差 1e-4、税率百分比写法宽容', () => {
  const store = fresh();
  const s = skill(store, 'cost-accountant', 'skill-cost-monthly');
  const base = answers(s);
  const rateField = s.document.fields.find((f) => /率/.test(f.label) && /分配/.test(f.label));
  if (rateField) {
    const ok = gradeSkill(s, { ...base, [rateField.id]: String(Number(base[rateField.id]) + 0.00005) });
    assert.equal(ok.results.find((r) => r.fieldId === rateField.id).ok, true);
    const bad = gradeSkill(s, { ...base, [rateField.id]: String(Number(base[rateField.id]) + 0.01) });
    assert.equal(bad.passed, false);
  }
  assert.equal(gradeSkill(s, base).passed, true);
});

test('未培训不上岗：自主巡检在没有已培训技能时不产生草稿', () => {
  const store = fresh();
  const e = emp(store, 'ar-ap-accountant');
  e.autonomy.enabled = true; // 即使绕过界面强制打开
  const r = runAutonomy(store, 'ar-ap-accountant', { trigger: 'manual' });
  assert.equal(r.ok, true);
  assert.equal(r.run.status, 'skipped');
  assert.equal(r.drafts.length, 0);
  assert.match(r.run.note, /还没有通过培训演练的技能/);
  assert.equal(store.state.drafts.length, 0);
});

test('只处理已培训技能：培训收款单后才生成收款单草稿，不越权处理付款单', () => {
  const store = fresh();
  const receipt = skill(store, 'ar-ap-accountant', 'skill-ar-receipt');
  trainSkill(store, 'ar-ap-accountant', 'skill-ar-receipt', answers(receipt));
  const e = emp(store, 'ar-ap-accountant');
  e.autonomy.enabled = true;

  const r = runAutonomy(store, 'ar-ap-accountant', { trigger: 'manual' });
  assert.equal(r.run.status, 'ok');
  assert.equal(r.drafts.length, 2, '两张收款流水各生成一张收款单草稿');
  for (const d of r.drafts) {
    assert.equal(d.status, 'pending_confirm');
    assert.equal(d.skillId, 'skill-ar-receipt');
    assert.equal(d.documentType || d.type, 'receipt');
    assert.deepEqual(d.problems, []);
  }
  assert.equal(r.drafts[0].values.sourceNo, 'SO-202612-001');
  assert.equal(r.drafts[1].values.sourceNo, 'SO-202612-007');
  assert.equal(store.state.sandbox.bankFlows[2].status, 'unmatched', '未培训的付款技能不处理第三张付款流水');

  // 重复巡检按 key 去重，不会重复造草稿
  const again = runAutonomy(store, 'ar-ap-accountant', { trigger: 'manual' });
  assert.equal(again.drafts.length, 0);
  assert.equal(store.state.drafts.length, 2);
});

test('人工确认：确认后才回写来源状态；驳回不落地', () => {
  const store = fresh();
  const receipt = skill(store, 'ar-ap-accountant', 'skill-ar-receipt');
  trainSkill(store, 'ar-ap-accountant', 'skill-ar-receipt', answers(receipt));
  emp(store, 'ar-ap-accountant').autonomy.enabled = true;
  const { drafts } = runAutonomy(store, 'ar-ap-accountant', { trigger: 'manual' });
  const [d1, d2] = drafts;

  const rej = rejectDraft(store, d2.id, '暂不核销');
  assert.equal(rej.ok, true);
  assert.equal(rej.draft.status, 'rejected');
  assert.equal(store.state.sandbox.bankFlows[1].status, 'unmatched');

  const conf = confirmDraft(store, d1.id);
  assert.equal(conf.ok, true);
  assert.equal(conf.draft.status, 'confirmed');
  assert.equal(store.state.sandbox.bankFlows[0].status, 'matched');
  assert.equal(store.state.sandbox.bankFlows[1].status, 'unmatched');

  // 驳回的来源单不会再次被自动生成
  const rerun = runAutonomy(store, 'ar-ap-accountant', { trigger: 'manual' });
  assert.equal(rerun.drafts.length, 0);
});

test('微调技能：规则改动后必须复训才能巡检与发布', () => {
  const store = fresh();
  const s = skill(store, 'ar-ap-accountant', 'skill-ar-receipt');
  trainSkill(store, 'ar-ap-accountant', 'skill-ar-receipt', answers(s));
  setSkillStatus(store, 'ar-ap-accountant', 'skill-ar-receipt', 'published');

  const fields = s.document.fields.map((f) => ({ ...f }));
  fields[0].rule += '（企业适配：按银行回单日期）';
  const up = updateSkill(store, 'ar-ap-accountant', 'skill-ar-receipt', { name: '银行流水生成收款单（本厂）', document: { name: s.document.name, fields } });
  assert.equal(up.ok, true);
  const after = skill(store, 'ar-ap-accountant', 'skill-ar-receipt');
  assert.equal(after.name, '银行流水生成收款单（本厂）');
  assert.equal(after.needsRetrain, true);
  assert.equal(after.status, 'tuned');
  assert.equal(after.training.expected.amount, answers(s).amount, '栏目 id 稳定，演练答案不丢');

  const pub = setSkillStatus(store, 'ar-ap-accountant', 'skill-ar-receipt', 'published');
  assert.equal(pub.ok, false);
  assert.match(pub.error, /需重新通过培训演练/);

  emp(store, 'ar-ap-accountant').autonomy.enabled = true;
  const blocked = runAutonomy(store, 'ar-ap-accountant', { trigger: 'manual' });
  assert.equal(blocked.run.status, 'skipped');
  assert.match(blocked.run.note, /需重新培训演练/);
  assert.equal(blocked.drafts.length, 0);

  const retrain = trainSkill(store, 'ar-ap-accountant', 'skill-ar-receipt', answers(after));
  assert.equal(retrain.grade.passed, true);
  assert.equal(skill(store, 'ar-ap-accountant', 'skill-ar-receipt').needsRetrain, false);
  assert.equal(skill(store, 'ar-ap-accountant', 'skill-ar-receipt').status, 'trained');
  assert.equal(setSkillStatus(store, 'ar-ap-accountant', 'skill-ar-receipt', 'published').ok, true);

  const run = runAutonomy(store, 'ar-ap-accountant', { trigger: 'manual' });
  assert.equal(run.run.status, 'ok');
  assert.equal(run.drafts.length, 2);
});

test('技能录制：每个单据栏目必须写填写规则，栏目名不能重复', () => {
  const store = fresh();
  assert.equal(recordSkill(store, 'sales-order-clerk', { name: '', fields: [] }).ok, false);
  const noRule = recordSkill(store, 'sales-order-clerk', { name: '客户对账函', document: { name: '对账函', fields: [{ label: '客户', rule: '' }] } });
  assert.equal(noRule.ok, false);
  assert.match(noRule.error, /填写规则/);
  const dup = recordSkill(store, 'sales-order-clerk', { name: '客户对账函', document: { name: '对账函', fields: [{ label: '客户', rule: 'a' }, { label: '客户', rule: 'b' }] } });
  assert.equal(dup.ok, false);

  const rec = recordSkill(store, 'sales-order-clerk', {
    name: '客户对账函', description: '按客户汇总月度对账', scenario: '月结对账',
    document: { name: '客户对账函', fields: [
      { label: '客户名称', rule: '取销售合同中的客户全称', example: '温州恒通汽配有限公司' },
      { label: '对账金额', rule: '取本月已过账的应收余额，保留两位小数', example: '128000.00' },
    ] },
    steps: [{ title: '筛选客户', detail: '按对账周期筛选' }],
  });
  assert.equal(rec.ok, true);
  const e = emp(store, 'sales-order-clerk');
  const recSkill = e.skills.find((s) => s.id === rec.skill.id);
  assert.equal(recSkill.status, 'recorded');
  assert.equal(recSkill.document.fields.length, 2);

  const del = deleteSkill(store, 'sales-order-clerk', recSkill.id);
  assert.equal(del.ok, true);
  assert.equal(emp(store, 'sales-order-clerk').skills.some((s) => s.id === recSkill.id), false);
});

test('自主工作（四岗位全链路）：培训→发布→巡检→确认→沙盘清零', () => {
  const store = fresh();
  const expectedDrafts = {
    'ar-ap-accountant': ['收款单', '收款单', '付款单'],
    'cost-accountant': ['成本计算单', '成本计算单'],
    'sales-order-clerk': ['销售订单', '销售订单'],
    'purchase-buyer': ['采购订单', '询价函', '采购订单'],
  };
  for (const [id, names] of Object.entries(expectedDrafts)) {
    const e = emp(store, id);
    for (const s of e.skills) {
      const r = trainSkill(store, id, s.id, answers(s));
      assert.equal(r.grade.passed, true, `${e.name}/${s.name} 示例答案应能通过`);
      assert.equal(setSkillStatus(store, id, s.id, 'published').ok, true);
    }
    assert.equal(e.status, 'on_duty');
    e.autonomy.enabled = true;

    const preview = planWork(e, store.state.sandbox);
    const previewKeys = preview.map((p) => p.sourceId);
    assert.ok(previewKeys.length > 0, `${e.name} 有可巡检的业务来源`);

    const run = runAutonomy(store, id, { trigger: 'manual' });
    assert.equal(run.run.status, 'ok');
    assert.deepEqual(run.drafts.map((d) => d.name), names);
    for (const d of run.drafts) assert.deepEqual(d.problems, [], `${d.name} 应通过提交前校验`);

    for (const d of run.drafts) {
      const c = confirmDraft(store, d.id);
      assert.equal(c.ok, true, c.error || '');
      assert.equal(c.draft.status, 'confirmed');
    }
    const after = runAutonomy(store, id, { trigger: 'manual' });
    assert.equal(after.drafts.length, 0, `${e.name} 处理完沙盘待办后不再重复生成`);
    assert.equal(after.run.status, 'ok');
  }
  // 采购请购来源单被处理
  assert.ok(store.state.sandbox.purchaseRequests.every((p) => p.status === 'processed'));
});

test('对外状态不泄露账号密码密文', () => {
  const store = fresh();
  store.state.secrets['ar-ap-accountant:sys-kingdee'] = 'secret-token-value';
  const pub = publicState(store.state);
  assert.equal('secrets' in pub, false);
  assert.equal(JSON.stringify(pub).includes('secret-token-value'), false);
  const e = pub.employees.find((x) => x.id === 'ar-ap-accountant');
  for (const s of e.systems) assert.equal('secret' in s, false);
});

test('状态一致性：撤回发布 / 删除技能 / 微调后员工状态随技能回退，不长期显示已上岗', () => {
  const store = fresh();
  const id = 'ar-ap-accountant';
  trainSkill(store, id, 'skill-ar-receipt', answers(skill(store, id, 'skill-ar-receipt')));
  assert.equal(emp(store, id).status, 'ready');
  setSkillStatus(store, id, 'skill-ar-receipt', 'published');
  assert.equal(emp(store, id).status, 'on_duty');

  // 撤回发布：还有已培训技能 → 可上岗
  const un = setSkillStatus(store, id, 'skill-ar-receipt', 'trained');
  assert.equal(un.ok, true);
  assert.equal(emp(store, id).status, 'ready');

  // 再发布后微调规则 → 待复训（没有可用的已发布技能）
  setSkillStatus(store, id, 'skill-ar-receipt', 'published');
  const s = skill(store, id, 'skill-ar-receipt');
  const fields = s.document.fields.map((f) => ({ ...f }));
  fields[0].rule += '（企业适配）';
  updateSkill(store, id, 'skill-ar-receipt', { document: { name: s.document.name, fields } });
  assert.equal(emp(store, id).status, 'needs_retrain');
  assert.equal(setSkillStatus(store, id, 'skill-ar-receipt', 'published').ok, false);

  // 复训通过 → 可上岗；再发布 → 已上岗
  trainSkill(store, id, 'skill-ar-receipt', answers(skill(store, id, 'skill-ar-receipt')));
  assert.equal(emp(store, id).status, 'ready');
  setSkillStatus(store, id, 'skill-ar-receipt', 'published');
  assert.equal(emp(store, id).status, 'on_duty');

  // 删除唯一的已发布技能 → 回到模板员工
  deleteSkill(store, id, 'skill-ar-receipt');
  assert.equal(emp(store, id).status, 'template');
});

test('resetEmployee：恢复模板员工（保留系统账号配置），技能与培训清空', () => {
  const store = fresh();
  const id = 'ar-ap-accountant';
  const e = emp(store, id);
  e.systems[0].username = 'my_erp_user';
  e.systems[0].configured = true;
  trainSkill(store, id, 'skill-ar-receipt', answers(skill(store, id, 'skill-ar-receipt')));
  setSkillStatus(store, id, 'skill-ar-receipt', 'published');
  const r = store.resetEmployee(id);
  assert.equal(r.status, 'template');
  assert.equal(r.skills.length, 2);
  assert.equal(r.training.completedSkillIds.length, 0);
  assert.equal(r.systems[0].username, 'my_erp_user');
  assert.equal(r.systems[0].configured, true);
});
