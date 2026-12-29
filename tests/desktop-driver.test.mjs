import test from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {
  parseDesktopTarget, resolveTemplate, validateDesktopAction, buildExecutionPlan,
  runDesktopSkill, MockDriver, platformInfo, isDesktopAction,
} from '../lib/desktop-driver.js';
import { DesktopUiaExecutor, stepsToActions } from '../lib/executors.js';

const U8 = { name: '用友 U8+', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', server: '192.168.10.20', accountSet: '恒锐精密 2026', operator: 'ar_ai' };

test('目标解析：窗口 › 控件路径，支持 [类型] 与 #AutomationId', () => {
  const t = parseDesktopTarget('主窗口 › 客户档案[Window] › #editCode[Edit] › 编码输入框');
  assert.equal(t.window, '主窗口');
  assert.equal(t.windowType, '');
  assert.deepEqual(t.path, [
    { name: '客户档案', automationId: '', type: 'Window' },
    { name: '', automationId: 'editCode', type: 'Edit' },
    { name: '编码输入框', automationId: '', type: '' },
  ]);
  assert.deepEqual(parseDesktopTarget('').path, []);
});

test('模板变量：fields / source / vars / system，缺值保留并报告', () => {
  const r = resolveTemplate('收款-{{fields.sourceNo}} 金额 {{ fields.amount }} 账套 {{system.accountSet}}', { fields: { sourceNo: 'SO-202612-001', amount: '128000.00' }, system: U8 });
  assert.equal(r.value, '收款-SO-202612-001 金额 128000.00 账套 恒锐精密 2026');
  assert.deepEqual(r.missing, []);
  const m = resolveTemplate('{{fields.nope}}/{{vars.x}}', { fields: {} });
  assert.equal(m.value, '{{fields.nope}}/{{vars.x}}');
  assert.deepEqual(m.missing, ['fields.nope', 'vars.x']);
});

test('桌面动作校验：支持 10 类动作，launch 需程序路径，type 需值', () => {
  for (const k of ['launch', 'focusWindow', 'click', 'type', 'select', 'menu', 'keyPress', 'waitForWindow', 'readControl', 'screenshot']) {
    assert.ok(isDesktopAction(k), k);
  }
  assert.equal(validateDesktopAction({ kind: 'goto', target: '/x' }).ok, false);
  assert.equal(validateDesktopAction({ kind: 'click', target: '' }).ok, false);
  assert.equal(validateDesktopAction({ kind: 'launch', target: 'U8Login' }).ok, false);
  assert.equal(validateDesktopAction({ kind: 'launch', target: 'C:\\U8SOFT\\U8Login.exe' }).ok, true);
  assert.equal(validateDesktopAction({ kind: 'type', target: '主窗口 › 摘要', value: '收款' }).ok, true);
  assert.equal(validateDesktopAction({ kind: 'type', target: '主窗口 › 摘要' }).ok, false);
  assert.equal(validateDesktopAction({ kind: 'keyPress', value: 'enter' }).ok, true);
});

test('执行计划：解析变量并给出分步计划，不触碰界面', () => {
  const actions = stepsToActions([
    { title: '启动 U8', kind: 'launch', target: 'C:\\U8SOFT\\U8Login.exe' },
    { title: '聚焦主窗口', kind: 'focusWindow', target: '用友 U8+' },
    { title: '点新增', kind: 'click', target: '用友 U8+ › 收款单 › 新增' },
    { title: '输入金额', kind: 'type', target: '用友 U8+ › 收款单 › 金额', value: '{{fields.amount}}' },
  ], 'desktop-uia');
  const plan = buildExecutionPlan(actions, U8, { fields: { amount: '128000.00' } });
  assert.equal(plan.length, 4);
  assert.equal(plan[2].window, '用友 U8+');
  assert.equal(plan[2].path[0].name, '收款单');
  assert.equal(plan[3].value, '128000.00');
  assert.ok(plan.every((p) => p.valid && p.missing.length === 0));
});

test('预演：dryRun 只返回计划，不调用驱动', async () => {
  const driver = new MockDriver();
  const r = await runDesktopSkill({ actions: [{ kind: 'click', target: '主窗口 › 新增' }], system: U8, driver });
  assert.equal(r.ok, true);
  assert.equal(r.dryRun, true);
  assert.equal(r.executed, 0);
  assert.equal(driver.calls.length, 0);
  assert.equal(r.plan[0].window, '主窗口');
});

test('真实模拟：未 confirm 一律拒绝，不调用驱动', async () => {
  const driver = new MockDriver();
  const r = await runDesktopSkill({ actions: [{ kind: 'click', target: '主窗口 › 新增' }], system: U8, driver, dryRun: false });
  assert.equal(r.ok, false);
  assert.match(r.error, /人工确认/);
  assert.equal(driver.calls.length, 0);
});

test('真实模拟：confirm 后逐步执行，变量已解析，日志完整', async () => {
  const driver = new MockDriver();
  const r = await runDesktopSkill({
    actions: [
      { kind: 'focusWindow', target: '用友 U8+' },
      { kind: 'click', target: '用友 U8+ › 收款单 › 新增' },
      { kind: 'type', target: '用友 U8+ › 收款单 › 金额', value: '{{fields.amount}}' },
      { kind: 'keyPress', value: 'enter' },
    ],
    system: U8, context: { fields: { amount: '128000.00' } }, driver, dryRun: false, confirm: true,
  });
  assert.equal(r.ok, true);
  assert.equal(r.executed, 4);
  assert.equal(r.log.length, 4);
  assert.ok(r.log.every((l) => l.ok));
  assert.equal(driver.calls[2].value, '128000.00');
  assert.equal(driver.calls[3].value, 'enter');
});

test('真实模拟：某一步失败立即中止并报告步骤', async () => {
  const driver = new MockDriver({ failAt: 2 });
  const r = await runDesktopSkill({
    actions: [
      { kind: 'focusWindow', target: '用友 U8+' },
      { kind: 'click', target: '用友 U8+ › 不存在的按钮' },
      { kind: 'click', target: '用友 U8+ › 保存' },
    ],
    system: U8, driver, dryRun: false, confirm: true,
  });
  assert.equal(r.ok, false);
  assert.equal(r.aborted, true);
  assert.equal(r.executed, 2);
  assert.equal(driver.calls.length, 2);
  assert.match(r.error, /第 2 步失败/);
  assert.equal(r.log[1].ok, false);
});

test('无效动作不进入执行', async () => {
  const driver = new MockDriver();
  const r = await runDesktopSkill({ actions: [{ kind: 'click', target: '' }], system: U8, driver, dryRun: false, confirm: true });
  assert.equal(r.ok, false);
  assert.equal(driver.calls.length, 0);
  assert.match(r.error, /无效动作/);
});

test('平台信息与驱动不可用时的报错', async () => {
  const p = platformInfo();
  assert.ok(['win32', 'darwin', 'linux'].includes(p.platform));
  if (p.platform === 'linux') {
    const r = await runDesktopSkill({ actions: [{ kind: 'click', target: '主窗口 › 新增' }], system: U8, driver: undefined, dryRun: false, confirm: true });
    assert.equal(r.ok, false);
  }
});

test('DesktopUiaExecutor 预演带出分步计划与配置提示', () => {
  const ex = new DesktopUiaExecutor({ system: { name: 'U8', accessMode: 'desktop' } });
  const pv = ex.preview([{ kind: 'type', target: '主窗口 › 金额', value: '{{fields.amount}}' }], {});
  assert.equal(pv.ok, true);
  assert.equal(pv.plan.length, 1);
  assert.ok(pv.warnings.some((w) => w.includes('客户端程序路径')));
  assert.ok(pv.warnings.some((w) => w.includes('fields.amount')));
  assert.equal(pv.driver.supported, platformInfo().supported);
});

// ---- API 层：录制步骤 → 桌面模拟（不真实操作） ----
import { Store } from '../lib/store.js';
import { makeApi } from '../index.js';

function freshApi() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aie-desktop-api-'));
  const store = new Store({ dir });
  store.load();
  return { store, api: makeApi(store, { desktop: { running: null } }) };
}

test('API：录制带动作与值的步骤，desktopRecordings 返回计划，默认只预演', async () => {
  const { store, api } = freshApi();
  const emp = store.state.employees.find((e) => e.id === 'ar-ap-accountant');
  const rec = api.record('ar-ap-accountant', {
    name: 'U8 收款单模拟', scenario: '收到货款', trigger: '人工', system: '用友 U8+', description: '',
    document: { name: '收款单', fields: [{ id: 'f1', label: '收款金额', rule: '按流水金额', required: true }] },
    steps: [
      { title: '激活主窗口', kind: 'focusWindow', target: '用友 U8+', detail: '' },
      { title: '点新增', kind: 'click', target: '用友 U8+ › 收款单 › 新增', detail: '' },
      { title: '输金额', kind: 'type', target: '用友 U8+ › 收款单 › 金额', value: '{{fields.amount}}', detail: '' },
    ],
  });
  assert.equal(rec.ok, true);
  const sys = emp.systems.find((s) => s.accessMode === 'desktop');
  assert.ok(sys, '模板员工应有桌面系统');
  const list = api.desktopRecordings('ar-ap-accountant', sys.id);
  assert.equal(list.ok, true);
  const item = list.items.find((x) => x.skillId === rec.skill.id);
  assert.ok(item, '应列出新录制的技能');
  assert.equal(item.actionCount, 3);
  assert.equal(item.plan[2].value, '{{fields.amount}}');

  // 默认不 confirm：只预演，不调用驱动
  const dry = await api.runDesktopSkill('ar-ap-accountant', rec.skill.id, sys.id, { fields: { amount: '128000.00' } });
  assert.equal(dry.ok, true);
  assert.equal(dry.dryRun, true);
  assert.equal(dry.executed, 0);
  assert.equal(dry.plan[2].value, '128000.00');
});
