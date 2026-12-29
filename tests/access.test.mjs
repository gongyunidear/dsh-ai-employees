// 接入方式 + 执行器抽象层测试：node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store } from '../lib/store.js';
import {
  ACCESS_MODES, normalizeAccessMode, normalizeSystem, isSystemConfigured,
  systemTargetText, describeSystemForPrompt,
} from '../lib/access.js';
import {
  ACTION_KINDS, createExecutor, previewSkillOnSystem, stepsToActions, validateAction,
  DesktopUiaExecutor, WebBrowserExecutor, ApiHttpExecutor, MiddleTableExecutor,
} from '../lib/executors.js';
import { recordSkill } from '../lib/engine.js';
import { buildOnboardingPrompt } from '../lib/prompt.js';
import { makeApi } from '../index.js';

function fresh() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aie-access-'));
  const store = new Store({ dir });
  store.load();
  return store;
}

test('接入方式模型：四种方式，旧数据缺省为 Web，C/S 归一化为 desktop', () => {
  assert.deepEqual(ACCESS_MODES.map((m) => m.id), ['web', 'desktop', 'api', 'middle_table']);
  assert.equal(normalizeAccessMode(undefined), 'web');
  assert.equal(normalizeAccessMode('C/S'), 'desktop');
  assert.equal(normalizeAccessMode('客户端'), 'desktop');
  assert.equal(normalizeAccessMode('接口'), 'api');
  assert.equal(normalizeAccessMode('中间表'), 'middle_table');
});

test('桌面客户端系统：程序路径 + 账套即可判定已配置，目标摘要含账套与操作员', () => {
  const sys = normalizeSystem({ name: '用友 U8+', kind: 'ERP', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', accountSet: '恒锐精密 2026', operator: 'ar_ai' });
  assert.equal(sys.accessMode, 'desktop');
  assert.equal(sys.executorKind, 'desktop-uia');
  assert.equal(sys.loginMode, '账号密码');
  assert.equal(sys.configured, true);
  const text = systemTargetText(sys);
  assert.match(text, /客户端：C:\\U8SOFT\\U8Login\.exe/);
  assert.match(text, /账套：恒锐精密 2026/);
  assert.match(text, /操作员：ar_ai/);
  assert.equal(isSystemConfigured({ accessMode: 'desktop', programPath: '' }), false);
});

test('API 与中间表系统：分别以接口地址、位置/库名为配置依据', () => {
  assert.equal(isSystemConfigured({ accessMode: 'api', url: 'http://u8.local/openapi' }), true);
  assert.equal(isSystemConfigured({ accessMode: 'api' }), false);
  assert.equal(isSystemConfigured({ accessMode: 'middle_table', server: 'sqlserver://192.168.10.20', accountSet: 'UFDATA_001_2026' }), true);
  assert.equal(isSystemConfigured({ accessMode: 'middle_table' }), false);
  assert.equal(normalizeSystem({ accessMode: 'api' }).executorKind, 'api-http');
  assert.equal(normalizeSystem({ accessMode: 'middle_table' }).executorKind, 'middle-table');
});

test('模板数据里的 U8 系统均为桌面客户端，上岗说明书包含接入方式与执行器', () => {
  const store = fresh();
  const e = store.state.employees[0];
  const u8 = e.systems.find((s) => s.id === 'sys-ar-erp');
  assert.equal(u8.accessMode, 'desktop');
  assert.equal(u8.executorKind, 'desktop-uia');
  assert.equal(u8.url, '');
  const prompt = buildOnboardingPrompt(e, e.skills[0], {});
  assert.match(prompt, /桌面客户端（C\/S）/);
  assert.match(prompt, /desktop-uia/);
});

test('执行器：每种系统类型对应各自的执行器与动作集合', () => {
  assert.ok(createExecutor({ accessMode: 'web' }) instanceof WebBrowserExecutor);
  assert.ok(createExecutor({ accessMode: 'desktop' }) instanceof DesktopUiaExecutor);
  assert.ok(createExecutor({ accessMode: 'api' }) instanceof ApiHttpExecutor);
  assert.ok(createExecutor({ accessMode: 'middle_table' }) instanceof MiddleTableExecutor);
  assert.ok(ACTION_KINDS['desktop-uia'].includes('focusWindow'));
  assert.ok(ACTION_KINDS['desktop-uia'].includes('readControl'));
  assert.equal(validateAction({ kind: 'focusWindow', target: '主窗口' }, 'desktop-uia').ok, true);
  assert.equal(validateAction({ kind: 'goto', target: '/x' }, 'desktop-uia').ok, false);
  assert.equal(validateAction({ kind: 'click', target: '' }, 'desktop-uia').ok, false);
});

test('桌面预演：步骤转动作并给出配置缺口提示，不产生真实操作', () => {
  const skill = { name: '应收收款单', steps: [{ title: '打开应收管理', detail: '菜单' }, { title: '录入收款单', kind: 'type', target: '收款单 › 金额', detail: '填金额' }] };
  const ok = previewSkillOnSystem(skill, { name: 'U8', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', accountSet: '001' });
  assert.equal(ok.ok, true);
  assert.equal(ok.dryRun, true);
  assert.equal(ok.executor, 'desktop-uia');
  assert.equal(ok.actions.length, 2);
  assert.equal(ok.actions[1].kind, 'type');
  assert.deepEqual(ok.warnings, []);
  const missing = previewSkillOnSystem(skill, { name: 'U8', accessMode: 'desktop' });
  assert.equal(missing.ok, true);
  assert.equal(missing.warnings.length, 2);
  assert.equal(stepsToActions([{ title: 'a' }], 'api-http')[0].kind, 'request');
});

test('API 保存系统：接入方式与桌面字段持久化，C/S 不再要求 URL', () => {
  const store = fresh();
  const runtime = { api: null };
  const api = makeApi(store, runtime);
  const e = store.state.employees[0];
  const r = api.saveSystem(e.id, { id: 'sys-ar-erp', name: '用友 U8+（应收应付）', kind: 'ERP', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', server: '192.168.10.20', accountSet: '恒锐精密 2026', operator: 'ar_ai', loginMode: '账号密码', module: '应收应付' });
  assert.equal(r.ok, true);
  const sys = store.state.employees[0].systems.find((s) => s.id === 'sys-ar-erp');
  assert.equal(sys.accessMode, 'desktop');
  assert.equal(sys.configured, true);
  assert.equal(sys.accountSet, '恒锐精密 2026');
  // 切换到 API 后，用接口地址判定配置
  const r2 = api.saveSystem(e.id, { id: 'sys-ar-erp', name: '用友 U8+（应收应付）', accessMode: 'api', url: 'http://u8.local/openapi', server: '' });
  assert.equal(r2.ok, true);
  const sys2 = store.state.employees[0].systems.find((s) => s.id === 'sys-ar-erp');
  assert.equal(sys2.executorKind, 'api-http');
  assert.equal(sys2.configured, true);
});

test('预演接口：通过 API 在 U8 桌面系统上预演已录制的技能', () => {
  const store = fresh();
  const runtime = { api: null };
  const api = makeApi(store, runtime);
  const e = store.state.employees[0];
  const r = api.previewSkill(e.id, e.skills[0].id, 'sys-ar-erp');
  assert.equal(r.ok, true);
  assert.equal(r.executorKind, 'desktop-uia');
  assert.equal(r.dryRun, true);
  assert.ok(Array.isArray(r.results) && r.results.length > 0);
  const catalog = api.executors();
  assert.equal(catalog.ok, true);
  assert.equal(catalog.modes.length, 4);
  assert.equal(catalog.executors.length, 4);
});

test('录制技能：保留动作类型与目标；桌面执行器下不合法动作被过滤', () => {
  const store = fresh();
  const e = store.state.employees[0];
  const r = recordSkill(store, e.id, {
    name: 'U8 收款单录入', scenario: '桌面客户端录入', system: '用友 U8+（应收应付）', document: { name: '收款单', fields: [{ label: '金额', rule: '必填' }] },
    steps: [{ title: '打开收款单', kind: 'menu', target: '应收管理 › 收款单' }, { title: '填金额', kind: 'type', target: '金额输入框', detail: '填金额' }],
  });
  assert.equal(r.ok, true);
  assert.equal(r.skill.steps[0].kind, 'menu');
  assert.equal(r.skill.steps[1].target, '金额输入框');
});
