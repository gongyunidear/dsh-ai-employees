// 执行器抽象层：把「技能步骤」翻译成「某类系统上的动作」，交给具体执行器去跑。
// 这一版是沙盘实现：执行器只做校验与「预演」，不真正驱动浏览器 / 桌面 / ERP，
// 但接口、动作结构与录制数据结构已经定好，后续接入真实驱动时只需替换实现。
//
// 四类执行器（按系统账号的 accessMode 选择）：
//   web-browser    → 网页：goto / click / type / select / waitFor / readTable / screenshot
//   desktop-uia    → 桌面 C/S（如用友 U8+）：launch / focusWindow / click / type / select / menu / keyPress / waitForWindow / readControl / screenshot
//   api-http       → 开放接口：request（GET/POST，路径、查询、请求体）
//   middle-table   → 中间表 / 文件：query / importFile / exportFile / upsertRow
//
// 动作结构（录制产物）：
//   { id, kind, target, value?, options?, note? }
//   target：Web 为 CSS/文本定位，桌面为「窗口 › 控件路径」（如 "主窗口 › 客户档案 › 编码输入框"），API 为路径，中间表为表名/文件名。

import { accessModeInfo, normalizeAccessMode } from './access.js';
import { buildExecutionPlan, platformInfo } from './desktop-driver.js';

export const EXECUTOR_KINDS = ['web-browser', 'desktop-uia', 'api-http', 'middle-table'];

// 每类执行器支持的动作（也是技能步骤上 `kind` 的可选值）
export const ACTION_KINDS = {
  'web-browser': ['goto', 'click', 'type', 'select', 'waitFor', 'readTable', 'screenshot'],
  'desktop-uia': ['launch', 'focusWindow', 'click', 'type', 'select', 'menu', 'keyPress', 'waitForWindow', 'readControl', 'screenshot'],
  'api-http': ['request'],
  'middle-table': ['query', 'importFile', 'exportFile', 'upsertRow'],
};

export function executorKindFor(accessMode) {
  return accessModeInfo(accessMode).executorKind;
}

// 某类系统上，一个技能步骤应该用哪种动作。步骤可以用 step.kind 指定；不指定时给默认值。
export function defaultActionKind(executorKind) {
  if (executorKind === 'desktop-uia') return 'click';
  if (executorKind === 'api-http') return 'request';
  if (executorKind === 'middle-table') return 'query';
  return 'click';
}

// 校验一个录制动作；返回 { ok, error }。只检查结构与枚举，不执行。
export function validateAction(action, executorKind) {
  const kinds = ACTION_KINDS[executorKind];
  if (!kinds) return { ok: false, error: `未知执行器：${executorKind}` };
  if (!action || typeof action !== 'object') return { ok: false, error: '动作不能为空' };
  const kind = action.kind || defaultActionKind(executorKind);
  if (!kinds.includes(kind)) return { ok: false, error: `执行器 ${executorKind} 不支持动作「${kind}」` };
  const needsTarget = !['screenshot', 'keyPress'].includes(kind);
  if (needsTarget && !String(action.target ?? '').trim()) return { ok: false, error: `动作「${kind}」缺少 target` };
  return { ok: true };
}

// 把技能步骤规整成可执行动作：保留原 steps 的 title/detail，并补 kind/target/options。
// 录制时（或旧技能升级时）可以调用它；target 缺省用步骤标题，保证旧数据也能预演。
export function stepsToActions(steps = [], executorKind = 'web-browser') {
  const fallback = defaultActionKind(executorKind);
  return (Array.isArray(steps) ? steps : []).map((s, i) => {
    const kind = s.kind && ACTION_KINDS[executorKind]?.includes(s.kind) ? s.kind : fallback;
    return {
      id: s.id || `st-${i + 1}`,
      kind,
      target: String(s.target ?? (s.title || '')).trim(),
      value: s.value ?? s.detail ?? '',
      options: s.options && typeof s.options === 'object' ? s.options : undefined,
      title: s.title || `步骤 ${i + 1}`,
      detail: s.detail || '',
    };
  });
}

// 执行器基类：子类实现 execute(action, context) 与 describe()。
export class BaseExecutor {
  constructor({ kind, system, dryRun = true } = {}) {
    this.kind = kind;
    this.system = system || {};
    this.dryRun = dryRun;
    this.log = [];
  }
  describe() {
    return { kind: this.kind, system: this.system.name || '', dryRun: this.dryRun, supportedActions: ACTION_KINDS[this.kind] || [] };
  }
  // 预演：校验动作并记录，不产生任何真实副作用。
  preview(actions = []) {
    const results = [];
    for (const a of actions) {
      const v = validateAction(a, this.kind);
      results.push({ ok: v.ok, error: v.error, action: { id: a.id, kind: a.kind || defaultActionKind(this.kind), target: a.target, value: a.value } });
    }
    return { ok: results.every((r) => r.ok), dryRun: true, executor: this.kind, system: this.system.name || '', results };
  }
  async execute(action, context = {}) {
    const v = validateAction(action, this.kind);
    if (!v.ok) return { ok: false, error: v.error };
    this.log.push({ at: new Date().toISOString(), kind: action.kind, target: action.target });
    return { ok: true, dryRun: true, executor: this.kind, action, note: '沙盘预演：未对真实系统执行任何操作', context: { skillId: context.skillId || null } };
  }
}

export class WebBrowserExecutor extends BaseExecutor {
  constructor(opts = {}) { super({ ...opts, kind: 'web-browser' }); }
}

export class DesktopUiaExecutor extends BaseExecutor {
  constructor(opts = {}) { super({ ...opts, kind: 'desktop-uia' }); }
  // 桌面客户端预演：校验动作、解析变量、生成可交给驱动执行的分步计划，并提示配置缺口。
  // 预演不触碰任何界面；真实模拟由 runDesktopSkill(confirm=true) 完成。
  preview(actions = [], context = {}) {
    const base = super.preview(actions);
    const sys = this.system || {};
    const warnings = [];
    if (!sys.programPath) warnings.push('未填写客户端程序路径（例如 C:\\U8SOFT\\U8Login.exe）');
    if (!sys.accountSet && !sys.server) warnings.push('未填写账套或服务器地址');
    const plan = buildExecutionPlan(actions, sys, context);
    for (const p of plan) {
      if (p.missing.length) warnings.push(`第 ${p.index} 步的变量没有取到值：${p.missing.map((k) => '{{' + k + '}}').join('、')}（执行时会按字面输入）`);
    }
    const plat = platformInfo();
    return { ...base, warnings, plan, driver: { platform: plat.platform, supported: plat.supported, kind: plat.driver } };
  }
}

export class ApiHttpExecutor extends BaseExecutor {
  constructor(opts = {}) { super({ ...opts, kind: 'api-http' }); }
}

export class MiddleTableExecutor extends BaseExecutor {
  constructor(opts = {}) { super({ ...opts, kind: 'middle-table' }); }
}

const REGISTRY = {
  'web-browser': WebBrowserExecutor,
  'desktop-uia': DesktopUiaExecutor,
  'api-http': ApiHttpExecutor,
  'middle-table': MiddleTableExecutor,
};

// 按接入方式（或直接按执行器类型）创建执行器实例。
export function createExecutor(system = {}, opts = {}) {
  const kind = opts.kind || executorKindFor(system.accessMode);
  const Ctor = REGISTRY[kind] || WebBrowserExecutor;
  return new Ctor({ system, dryRun: true, ...opts });
}

export function executorCatalog() {
  return Object.entries(REGISTRY).map(([kind, Ctor]) => {
    const e = new Ctor({ dryRun: true });
    return { kind, actions: ACTION_KINDS[kind], accessModes: Object.keys(ACTION_KINDS).length ? accessModesForKind(kind) : [] };
  });
}

function accessModesForKind(kind) {
  const map = { 'web-browser': 'web', 'desktop-uia': 'desktop', 'api-http': 'api', 'middle-table': 'middle_table' };
  return [map[kind]].filter(Boolean);
}

// 预演一个技能在某个系统上的执行：找到系统（按名称或 id），生成执行器，把步骤转动作并预演。
export function previewSkillOnSystem(skill = {}, system = {}, opts = {}) {
  const executor = createExecutor(system, opts);
  const actions = stepsToActions(skill.steps || [], executor.kind);
  // 桌面驱动需要把录制时的动作（步骤）作为执行序列；保留 context 用于变量解析。
  const result = executor.kind === 'desktop-uia' ? executor.preview(actions, opts.context || {}) : executor.preview(actions);
  return { ...result, accessMode: normalizeAccessMode(system.accessMode), skill: skill.name || '', actions };
}
