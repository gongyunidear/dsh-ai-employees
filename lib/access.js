// 系统接入方式模型：同一个「系统账号」可能是 Web 系统、桌面客户端（C/S，如用友 U8+）、
// 开放接口（API）或中间表 / 文件交换。这里统一定义接入方式、每种方式的目标字段与
// 「是否已配置」的判定，供宿主端保存、上岗说明书与客户端表单共用。
// 注意：这只是配置模型；真实执行见 lib/executors.js（目前只提供沙盘预演，不真正驱动）。

export const ACCESS_MODES = [
  {
    id: 'web',
    label: 'Web 浏览器',
    short: 'Web',
    executorKind: 'web-browser',
    targetLabel: '登录地址',
    hint: '有网页地址，通过浏览器登录的系统，例如网银、电子税务局、企业邮箱。',
  },
  {
    id: 'desktop',
    label: '桌面客户端（C/S）',
    short: 'C/S',
    executorKind: 'desktop-uia',
    targetLabel: '客户端程序',
    hint: '本机安装的 Windows 桌面程序，例如用友 U8+ 客户端、金蝶 K/3 客户端。',
  },
  {
    id: 'api',
    label: '开放接口（API）',
    short: 'API',
    executorKind: 'api-http',
    targetLabel: '接口地址',
    hint: '通过系统提供的接口读写单据，例如 U8 OpenAPI、ERP 中间件接口。',
  },
  {
    id: 'middle_table',
    label: '中间表 / 文件交换',
    short: '中间表',
    executorKind: 'middle-table',
    targetLabel: '数据库 / 文件位置',
    hint: '通过数据库中间表、Excel / XML 导入导出文件交换数据。',
  },
];

export const ACCESS_MODE_IDS = ACCESS_MODES.map((m) => m.id);

const MODE_ALIASES = {
  web: 'web', browser: 'web', http: 'web', '浏览器': 'web',
  desktop: 'desktop', cs: 'desktop', 'c/s': 'desktop', client: 'desktop', '客户端': 'desktop', '桌面': 'desktop', '桌面客户端': 'desktop',
  api: 'api', openapi: 'api', '接口': 'api',
  middle_table: 'middle_table', 'middle-table': 'middle_table', table: 'middle_table', file: 'middle_table', '中间表': 'middle_table', '文件交换': 'middle_table',
};

export function normalizeAccessMode(v) {
  const key = String(v ?? '').trim().toLowerCase();
  if (!key) return 'web';
  return MODE_ALIASES[key] || 'web';
}

export function accessModeInfo(v) {
  const id = normalizeAccessMode(v);
  return ACCESS_MODES.find((m) => m.id === id) || ACCESS_MODES[0];
}

// 桌面客户端（C/S）专有字段
export const DESKTOP_FIELDS = ['programPath', 'server', 'accountSet', 'operator', 'loginMode', 'module'];
// 所有接入方式共用、需要从客户端保存的文本字段
export const SYSTEM_TEXT_FIELDS = ['name', 'kind', 'vendor', 'accessMode', 'url', 'loginUrl', 'username', 'authType', 'note', ...DESKTOP_FIELDS];

const str = (v, max = 400) => String(v ?? '').trim().slice(0, max);

// 规范化一个系统账号：补齐 accessMode 与默认值，计算 executorKind 与 configured。
// 旧数据没有 accessMode 时按 Web 处理（向后兼容）。
export function normalizeSystem(input = {}) {
  const mode = accessModeInfo(input.accessMode);
  const sys = {
    ...input,
    accessMode: mode.id,
    executorKind: mode.executorKind,
  };
  for (const k of ['name', 'kind', 'vendor', 'url', 'loginUrl', 'username', 'authType', 'note', ...DESKTOP_FIELDS]) {
    if (sys[k] === undefined || sys[k] === null) sys[k] = '';
    else if (typeof sys[k] === 'string') sys[k] = str(sys[k]);
  }
  if (mode.id === 'desktop' && !sys.loginMode) sys.loginMode = '账号密码';
  sys.configured = isSystemConfigured(sys);
  return sys;
}

// 每种接入方式「已配置」的标准不同：
// - Web：有登录地址、账号或凭据之一
// - 桌面客户端：填了客户端程序，并且至少填了账套 / 服务器 / 操作员之一
// - API：填了接口地址
// - 中间表：填了数据库或文件位置
export function isSystemConfigured(sys = {}) {
  const mode = normalizeAccessMode(sys.accessMode);
  if (mode === 'desktop') {
    return !!(str(sys.programPath) && (str(sys.accountSet) || str(sys.server) || str(sys.operator) || str(sys.username)));
  }
  if (mode === 'api') return !!str(sys.url);
  if (mode === 'middle_table') return !!(str(sys.server) || str(sys.url) || str(sys.accountSet));
  return !!(str(sys.username) || str(sys.loginUrl) || str(sys.url) || sys.hasSecret === true);
}

// 生成一行「目标位置」摘要，用于卡片、列表与上岗说明书。
export function systemTargetText(sys = {}) {
  const mode = normalizeAccessMode(sys.accessMode);
  if (mode === 'desktop') {
    const parts = [];
    if (str(sys.programPath)) parts.push(`客户端：${str(sys.programPath)}`);
    if (str(sys.server)) parts.push(`服务器：${str(sys.server)}`);
    if (str(sys.accountSet)) parts.push(`账套：${str(sys.accountSet)}`);
    if (str(sys.operator) || str(sys.username)) parts.push(`操作员：${str(sys.operator) || str(sys.username)}`);
    if (str(sys.loginMode)) parts.push(`登录方式：${str(sys.loginMode)}`);
    if (str(sys.module)) parts.push(`模块：${str(sys.module)}`);
    return parts.join('；') || '未填客户端程序';
  }
  if (mode === 'api') return str(sys.url) ? `接口地址：${str(sys.url)}` : '未填接口地址';
  if (mode === 'middle_table') {
    const parts = [];
    if (str(sys.server)) parts.push(`位置：${str(sys.server)}`);
    if (str(sys.url)) parts.push(`地址：${str(sys.url)}`);
    if (str(sys.accountSet)) parts.push(`库/账套：${str(sys.accountSet)}`);
    return parts.join('；') || '未填中间表位置';
  }
  return `登录地址：${str(sys.loginUrl) || str(sys.url) || '未填地址'}`;
}

// 上岗说明书里的一段系统描述（不含任何密码/令牌）。
export function describeSystemForPrompt(sys = {}) {
  const mode = accessModeInfo(sys.accessMode);
  const parts = [`${sys.name || '未命名系统'}（${sys.kind || '系统'}${sys.vendor ? '，' + sys.vendor : ''}，接入方式：${mode.label}`];
  parts.push(`执行器：${sys.executorKind || mode.executorKind}`);
  let text = `- ${parts.join('；')}）：${systemTargetText(sys)}`;
  if (sys.username && mode.id !== 'desktop') text += `；账号：${sys.username}`;
  if (mode.id === 'desktop' && !sys.operator && sys.username) text += `；账号：${sys.username}`;
  text += `；认证方式：${sys.authType || '未配置'}；说明：${sys.note || '无'}`;
  return text;
}
