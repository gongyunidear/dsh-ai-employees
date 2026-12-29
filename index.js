// dsh-ai-employees 宿主端：HTTP API + 数据库持久化 + 登录鉴权 + 权限与审计 + 自主巡检定时器。
// 与客户端解耦：客户端只调用 /ai-employees-api/*，不依赖任何内部服务。
import fs from 'node:fs';
import path from 'node:path';
import { publicState, SEED_EMPLOYEES, TEMPLATE_COMPANY, SANDBOX } from './lib/store.js';
import { DbStore } from './lib/db-store.js';
import { Database, loadDbConfig, configDir, dbLabel } from './lib/db.js';
import { AuthService, ROLES, ROLE_LIST, publicUser } from './lib/auth.js';
import {
  trainSkill, setSkillStatus, recordSkill, saveTrainingExample, deleteSkill, updateSkill,
  runAutonomy, confirmDraft, rejectDraft, planWork, triggerCatalog, pendingCounts,
  gradeSkill, employeeStatus, uid, nowIso, STATUS_LABEL,
} from './lib/engine.js';
import { buildOnboardingPrompt } from './lib/prompt.js';
import { normalizeSystem, ACCESS_MODES } from './lib/access.js';
import { createExecutor, previewSkillOnSystem, executorCatalog, EXECUTOR_KINDS, stepsToActions } from './lib/executors.js';
import { runDesktopSkill, platformInfo, createDesktopDriver, validateDesktopAction } from './lib/desktop-driver.js';

const API_PREFIX = '/ai-employees-api';

function jsonRes(res, status, data) {
  const payload = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function readBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) { reject(new Error('请求内容过大')); try { req.destroy(); } catch {} return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function str(v, max = 4000) {
  return String(v ?? '').slice(0, max);
}

function clientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim().slice(0, 64);
  return String(req.socket?.remoteAddress || '').slice(0, 64);
}

// 每个 POST 操作需要的权限；具体员工范围在 handler 里再校验
const ACTION_PERMS = {
  company: 'settings', settings: 'settings',
  reset: 'reset', resetSandbox: 'settings', resetEmployee: 'write',
  updateEmployee: 'write', saveSystem: 'write', deleteSystem: 'write',
  train: 'write', grade: 'view', setSkillStatus: 'write', publishSkill: 'write',
  record: 'write', saveTrainingExample: 'write', updateSkill: 'write', deleteSkill: 'write',
  toggleAutonomy: 'write', preview: 'view', runNow: 'run',
  confirmDraft: 'confirm', rejectDraft: 'confirm', clearDrafts: 'confirm',
  markOnDuty: 'write',
  systemExecutor: 'view',
  previewSkill: 'view',
  runDesktopSkill: 'run',
  desktopDriverStatus: 'view',
  deleteRecording: 'write',
};

// 把状态裁剪到用户数据范围内（管理员 / 全范围用户看全部）
function scopedState(state, user) {
  const pub = publicState(state);
  const visible = AuthService.visibleEmployeeIds(user, state.employees);
  if (user.role === 'admin' || user.scope?.all) return { state: pub, visible, restricted: false };
  pub.employees = pub.employees.filter((e) => visible.has(e.id));
  pub.drafts = (pub.drafts || []).filter((d) => visible.has(d.employeeId));
  pub.runs = (pub.runs || []).filter((r) => visible.has(r.employeeId));
  pub.tasks = (pub.tasks || []).filter((t) => !t.employeeId || visible.has(t.employeeId));
  return { state: pub, visible, restricted: true };
}

export function makeApi(store, runtime) {
  const state = () => store.state;
  const empOf = (id) => state().employees.find((e) => e.id === id);

  const api = {
    // ---------- 总览 ----------
    state(user) {
      const s = state();
      const scoped = scopedState(s, user);
      const pending = pendingCounts(s);
      const pendingScoped = {};
      for (const [id, n] of Object.entries(pending)) if (scoped.visible.has(id)) pendingScoped[id] = n;
      return {
        ok: true,
        state: scoped.state,
        meta: {
          storage: runtime.dbInfo(),
          dataDir: runtime.dbInfo(),
          triggers: triggerCatalog(s.sandbox),
          pending: pendingScoped,
          statusLabel: STATUS_LABEL,
          templateCompany: TEMPLATE_COMPANY,
          sandboxResettable: true,
          demo: true,
          user: publicUser(user),
          restricted: scoped.restricted,
          departments: [...new Set(s.employees.map((e) => e.department).filter(Boolean))],
        },
      };
    },
    company(patch) {
      const s = state();
      const c = s.company;
      for (const k of ['name', 'shortName', 'industry', 'scale', 'erp', 'description']) {
        if (typeof patch?.[k] === 'string') c[k] = str(patch[k], 300);
      }
      store.save();
      return { ok: true, company: c };
    },
    reset() {
      store.reset();
      return { ok: true, state: publicState(state()) };
    },
    resetSandbox() {
      store.resetSandbox();
      return { ok: true, state: publicState(state()) };
    },
    resetEmployee(id) {
      const e = store.resetEmployee(id);
      return e ? { ok: true, employee: e } : { ok: false, error: '找不到员工' };
    },

    // ---------- 员工 ----------
    updateEmployee(id, patch) {
      const e = empOf(id);
      if (!e) return { ok: false, error: '找不到员工' };
      for (const k of ['name', 'role', 'department', 'summary']) {
        if (typeof patch?.[k] === 'string') e[k] = str(patch[k], 120);
      }
      if (Array.isArray(patch?.responsibilities)) e.responsibilities = patch.responsibilities.map((x) => str(x, 500)).filter(Boolean);
      if (Array.isArray(patch?.boundaries)) e.boundaries = patch.boundaries.map((x) => str(x, 500)).filter(Boolean);
      if (Array.isArray(patch?.sop)) e.sop = patch.sop.map((s) => ({ id: s.id || uid('sop'), title: str(s.title, 120), content: str(s.content, 5000) })).filter((s) => s.title || s.content);
      if (Array.isArray(patch?.tags)) e.tags = patch.tags.map((x) => str(x, 30)).filter(Boolean).slice(0, 12);
      e.updatedAt = nowIso();
      e.history.unshift({ at: e.updatedAt, type: 'edit', text: '微调了岗位说明 / 作业指导书' });
      e.history = e.history.slice(0, 60);
      store.save();
      return { ok: true, employee: e };
    },

    // ---------- 系统账号 ----------
    saveSystem(employeeId, input) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      if (!input?.id) return { ok: false, error: '缺少系统 id' };
      const idx = e.systems.findIndex((s) => s.id === input.id);
      const cur = idx >= 0 ? e.systems[idx] : { id: input.id, hasSecret: false };
      let next = { ...cur };
      for (const k of ['name', 'kind', 'vendor', 'accessMode', 'url', 'loginUrl', 'username', 'authType', 'note', 'programPath', 'server', 'accountSet', 'operator', 'loginMode', 'module']) {
        if (typeof input[k] === 'string') next[k] = str(input[k], 400);
      }
      if (!next.name) return { ok: false, error: '请填写系统名称' };
      next = normalizeSystem(next);
      // 密码/令牌只写不读：加密保存在数据库 aie_secrets 表（不会随 state 接口返回）
      if (typeof input.secret === 'string' && input.secret !== '') {
        state().secrets[`${employeeId}:${input.id}`] = { value: input.secret, updatedAt: nowIso() };
        next.hasSecret = true;
      }
      if (input.clearSecret === true) {
        delete state().secrets[`${employeeId}:${input.id}`];
        next.hasSecret = false;
      }
      if (idx >= 0) e.systems[idx] = next; else e.systems.push(next);
      e.updatedAt = nowIso();
      e.history.unshift({ at: e.updatedAt, type: 'system', text: `配置了系统「${next.name}」${next.hasSecret ? '（已加密保存凭据，不随接口返回）' : ''}` });
      e.history = e.history.slice(0, 60);
      store.save();
      return { ok: true, system: next, employee: e };
    },
    deleteSystem(employeeId, id) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      e.systems = e.systems.filter((s) => s.id !== id);
      delete state().secrets[`${employeeId}:${id}`];
      e.updatedAt = nowIso();
      store.save();
      return { ok: true, employee: e };
    },

    // ---------- 培训与技能 ----------
    train(employeeId, skillId, answers) {
      return trainSkill(store, employeeId, skillId, answers || {});
    },
    grade(employeeId, skillId, answers) {
      const e = empOf(employeeId);
      const s = e?.skills.find((x) => x.id === skillId);
      if (!s) return { ok: false, error: '找不到技能' };
      return { ok: true, grade: gradeSkill(s, answers || {}) };
    },
    setSkillStatus(employeeId, skillId, status) {
      return setSkillStatus(store, employeeId, skillId, status);
    },
    record(employeeId, input) {
      return recordSkill(store, employeeId, input || {});
    },
    saveTrainingExample(employeeId, skillId, input) {
      return saveTrainingExample(store, employeeId, skillId, input || {});
    },
    updateSkill(employeeId, skillId, input) {
      return updateSkill(store, employeeId, skillId, input || {});
    },
    deleteSkill(employeeId, skillId) {
      return deleteSkill(store, employeeId, skillId);
    },
    publishSkill(employeeId, skillId) {
      const r = setSkillStatus(store, employeeId, skillId, 'published');
      return r;
    },

    // ---------- 自主工作 ----------
    toggleAutonomy(employeeId, patch) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      if (typeof patch?.enabled === 'boolean') {
        if (patch.enabled && !e.training.completedSkillIds.length) {
          return { ok: false, error: '先让这位员工通过至少一个技能的模板企业演练，再开启自主巡检' };
        }
        e.autonomy.enabled = patch.enabled;
        e.history.unshift({ at: nowIso(), type: 'autonomy', text: patch.enabled ? `开启自主巡检（每 ${e.autonomy.intervalMinutes} 分钟）` : '关闭自主巡检' });
      }
      if (patch?.intervalMinutes != null) {
        const n = Math.max(5, Math.min(1440, Math.round(Number(patch.intervalMinutes) || 30)));
        e.autonomy.intervalMinutes = n;
      }
      if (Array.isArray(patch?.rules)) e.autonomy.rules = patch.rules.map((x) => str(x, 500)).filter(Boolean);
      if (typeof patch?.description === 'string') e.autonomy.description = str(patch.description, 1000);
      e.updatedAt = nowIso();
      e.history = e.history.slice(0, 60);
      store.save();
      return { ok: true, employee: e };
    },
    runNow(employeeId) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      if (!e.autonomy.enabled) return { ok: false, error: '请先开启自主巡检' };
      return runAutonomy(store, employeeId, { trigger: 'manual', actor: 'user' });
    },
    preview(employeeId) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      return { ok: true, plans: planWork(e, state().sandbox), triggers: triggerCatalog(state().sandbox) };
    },
    confirmDraft(id) { return confirmDraft(store, id); },
    rejectDraft(id, reason) { return rejectDraft(store, id, reason); },
    clearDrafts(visibleIds) {
      state().drafts = state().drafts.filter((d) => d.status === 'pending_confirm' || (visibleIds && !visibleIds.has(d.employeeId)));
      store.save();
      return { ok: true, state: publicState(state()) };
    },

    // ---------- 上岗：生成会话提示词 ----------
    onboardingPrompt(employeeId) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      return { ok: true, prompt: buildOnboardingPrompt(e, state().company, state()) };
    },
    markOnDuty(employeeId) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      if (!e.training.completedSkillIds.length) return { ok: false, error: '先完成至少一个技能的模板企业演练，才能上岗' };
      e.status = 'on_duty';
      e.onDutyAt = nowIso();
      e.history.unshift({ at: e.onDutyAt, type: 'on_duty', text: '已上岗：在 DSH 会话中开始工作' });
      e.updatedAt = e.onDutyAt;
      store.save();
      return { ok: true, employee: e };
    },
    statusLabel(status) { return STATUS_LABEL[status] || status; },

    // ---------- 执行器（沙盘预演） ----------
    executors() {
      return { ok: true, modes: ACCESS_MODES, executors: executorCatalog() };
    },
    // 在指定系统上预演一个技能的步骤：不真正操作浏览器/桌面/ERP，只校验动作结构并返回执行计划。
    previewSkill(employeeId, skillId, systemId) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      const skill = e.skills.find((s) => s.id === skillId);
      if (!skill) return { ok: false, error: '找不到技能' };
      const sys = systemId ? e.systems.find((s) => s.id === systemId) : (e.systems.find((s) => s.name === skill.system) || e.systems[0]);
      if (!sys) return { ok: false, error: '找不到系统账号' };
      const result = previewSkillOnSystem(skill, sys, { kind: EXECUTOR_KINDS.includes(skill.executor) ? skill.executor : undefined });
      return { ok: result.ok, ...result, systemId: sys.id, systemName: sys.name, executorKind: result.executor };
    },
    // 只返回某个系统对应的执行器说明（不执行）
    systemExecutor(employeeId, systemId) {
      const e = empOf(employeeId);
      const sys = e?.systems.find((s) => s.id === systemId);
      if (!sys) return { ok: false, error: '找不到系统账号' };
      return { ok: true, executor: createExecutor(sys).describe(), system: sys };
    },
    // 桌面驱动是否可用（平台 + 权限），不触碰任何界面
    async desktopDriverStatus() {
      const plat = platformInfo();
      if (!plat.supported) return { ok: true, available: false, driver: null, platform: plat.platform, reason: plat.reason };
      const probe = await createDesktopDriver({}, { platform: plat }).probe();
      return { ok: true, ...probe };
    },
    // 录制流水线：列出某员工在某个 C/S 系统上已录制、可编排执行的技能（含动作计划预览）。
    desktopRecordings(employeeId, systemId) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      const sys = e.systems.find((s) => s.id === systemId);
      if (!sys) return { ok: false, error: '找不到系统账号' };
      const kind = EXECUTOR_KINDS.includes(sys.executorKind) ? sys.executorKind : 'desktop-uia';
      const items = e.skills
        .filter((sk) => sk.system === sys.name || (sk.executor === 'desktop-uia'))
        .map((sk) => {
          const actions = stepsToActions(sk.steps || [], kind);
          const pv = previewSkillOnSystem(sk, sys, { kind });
          return { skillId: sk.id, name: sk.name, status: sk.status, trained: (e.training.completedSkillIds || []).includes(sk.id), actionCount: actions.length, ok: pv.ok, warnings: pv.warnings || [], plan: pv.plan || [] };
        });
      return { ok: true, systemId: sys.id, systemName: sys.name, executorKind: kind, items };
    },
    // 在某个 C/S 系统上对某技能执行桌面模拟：
    //   confirm !== true（默认）→ 只返回执行计划（预演）；
    //   confirm === true → 真正调用桌面驱动逐步模拟，需要 run 权限与人工确认。
    async runDesktopSkill(employeeId, skillId, systemId, { confirm = false, fields = {}, source = {}, vars = {} } = {}) {
      const e = empOf(employeeId);
      if (!e) return { ok: false, error: '找不到员工' };
      const skill = e.skills.find((s) => s.id === skillId);
      if (!skill) return { ok: false, error: '找不到技能' };
      const sys = systemId ? e.systems.find((s) => s.id === systemId) : (e.systems.find((s) => s.name === skill.system) || e.systems[0]);
      if (!sys) return { ok: false, error: '找不到系统账号' };
      const kind = EXECUTOR_KINDS.includes(sys.executorKind) ? sys.executorKind : 'desktop-uia';
      if (kind !== 'desktop-uia') return { ok: false, error: '只有桌面客户端（C/S）系统支持模拟操作；其他系统请用对应的执行器' };
      const actions = stepsToActions(skill.steps || [], 'desktop-uia');
      if (!actions.length) return { ok: false, error: '这个技能还没有录制任何操作步骤，先在技能里录制动作序列' };
      for (const a of actions) {
        const v = validateDesktopAction(a);
        if (!v.ok) return { ok: false, error: `第 ${actions.indexOf(a) + 1} 步：${v.error}` };
      }
      if (confirm && runtime.desktop.running) return { ok: false, error: `已有模拟任务在运行（${runtime.desktop.running.skill}），请等它结束` };
      const driver = createDesktopDriver(sys);
      const context = { fields, source, vars };
      if (!confirm) {
        const r = await runDesktopSkill({ actions, system: sys, context, driver, dryRun: true, confirm: false });
        return { ...r, skillId: skill.id, skillName: skill.name, systemId: sys.id, systemName: sys.name };
      }
      runtime.desktop.running = { employeeId, skill: skill.name, startedAt: new Date().toISOString() };
      try {
        const r = await runDesktopSkill({ actions, system: sys, context, driver, dryRun: false, confirm: true });
        const ts = new Date().toISOString();
        const okCount = (r.log || []).filter((l) => l.ok).length;
        e.history.unshift({ at: ts, type: 'autonomy', text: `桌面模拟「${skill.name}」：${r.ok ? `已完成 ${r.executed}/${r.total} 步` : `在第 ${r.executed} 步中止（${r.error || '失败'}）`}` });
        e.history = e.history.slice(0, 60);
        e.updatedAt = ts;
        store.save();
        return { ...r, skillId: skill.id, skillName: skill.name, systemId: sys.id, systemName: sys.name, at: ts };
      } finally {
        runtime.desktop.running = null;
        try { driver.stop?.(); } catch {}
      }
    },
  };
  return api;
}

// ---------- 运行时：数据库连接 + 认证服务 + 定时巡检 ----------
export function createRuntime(logger) {
  const runtime = {
    db: null,
    store: null,
    auth: null,
    api: null,
    ready: null,
    error: null,
    configured: false,
    label: '未配置',
    dbInfo() { return this.configured ? this.label : '未配置数据库'; },
    desktop: { running: null }, // 当前正在真实模拟的技能（同一时间只允许一个）
  };

  async function initFromConfig() {
    const cfg = loadDbConfig();
    if (!cfg) {
      runtime.configured = false;
      runtime.label = '未配置';
      return { configured: false };
    }
    runtime.label = dbLabel(cfg);
    try {
      const db = new Database(cfg);
      await db.connect();
      const store = new DbStore({ db });
      await store.init();
      const auth = new AuthService(db);
      runtime.db = db;
      runtime.store = store;
      runtime.auth = auth;
      runtime.api = makeApi(store, runtime);
      runtime.configured = true;
      runtime.error = null;
      if (store._migratedSecrets) {
        logger?.info?.(`ai-employees: 已把本地 state.json 的 ${store._migratedSecrets} 条凭据加密迁移到数据库`);
        store._migratedSecrets = 0;
      }
      logger?.info?.(`ai-employees: 已连接数据库 ${runtime.label}`);
      return { configured: true };
    } catch (e) {
      runtime.configured = false;
      runtime.error = `数据库连接失败：${e?.message || e}`;
      logger?.warn?.(`ai-employees: ${runtime.error}`);
      throw e;
    }
  }

  runtime.start = () => {
    if (!runtime.ready) {
      runtime.ready = initFromConfig().catch((e) => ({ configured: false, error: String(e?.message || e) }));
    }
    return runtime.ready;
  };

  // 首次配置数据库：测试连接 → 写 db.json（0600）→ 初始化运行时
  runtime.configureDb = async (input) => {
    if (runtime.configured) return { ok: false, error: '数据库已配置，如需更换请修改 ~/.dsh/ai-employees/db.json 或环境变量后重启 DSH' };
    let cfg = null;
    if (typeof input?.url === 'string' && input.url.trim()) {
      cfg = loadDbConfigFromUrl(input.url.trim());
    } else {
      const client = input?.client === 'pg' || input?.client === 'postgres' || input?.client === 'postgresql' ? 'pg' : 'mysql';
      cfg = {
        client, host: String(input?.host || '127.0.0.1').trim(), port: Number(input?.port || (client === 'mysql' ? 3306 : 5432)),
        user: String(input?.user || ''), password: String(input?.password || ''), database: String(input?.database || 'ai_employees').trim(),
        ssl: !!input?.ssl,
      };
    }
    if (!cfg || !cfg.host || !cfg.database || !cfg.user) return { ok: false, error: '请填写完整的数据库连接信息（主机、端口、用户名、密码、库名）' };
    try {
      const db = new Database(cfg);
      await db.connect();
      await db.close();
    } catch (e) {
      return { ok: false, error: `连接测试失败：${e?.message || e}` };
    }
    try {
      const dir = configDir();
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      fs.writeFileSync(path.join(dir, 'db.json'), JSON.stringify(cfg, null, 2), { encoding: 'utf8', mode: 0o600 });
      try { fs.chmodSync(path.join(dir, 'db.json'), 0o600); } catch {}
    } catch (e) {
      return { ok: false, error: `写入配置失败：${e?.message || e}` };
    }
    // 让 loadDbConfig 读到刚写入的配置（环境变量优先，但这里环境变量未设置）
    runtime.ready = initFromConfig().catch((e) => ({ configured: false, error: String(e?.message || e) }));
    await runtime.ready;
    if (!runtime.configured) return { ok: false, error: runtime.error || '数据库初始化失败' };
    return { ok: true, db: runtime.label };
  };

  return runtime;
}

function loadDbConfigFromUrl(raw) {
  const u = new URL(raw);
  const proto = u.protocol.replace(/:$/, '');
  const client = /^(mysql|mysql2|mariadb)$/.test(proto) ? 'mysql' : /^(postgres|postgresql|pg)$/.test(proto) ? 'pg' : null;
  if (!client) throw new Error(`不支持的数据库协议：${proto}`);
  return {
    client, host: u.hostname, port: u.port ? Number(u.port) : (client === 'mysql' ? 3306 : 5432),
    user: decodeURIComponent(u.username || ''), password: decodeURIComponent(u.password || ''), database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    ssl: u.searchParams.get('ssl') === '1' || u.searchParams.get('sslmode') === 'require',
  };
}

export const inject = ['webServer'];
export const name = 'dsh-ai-employees';

export function apply(ctx) {
  const runtime = createRuntime(ctx.logger);
  try { ctx.aiEmployeesRuntime = runtime; } catch {}
  runtime.start();
  const tick = () => {
    try {
      const store = runtime.store;
      if (!store || !store.state) return;
      const s = store.state;
      if (!s.settings.autoRun) return;
      const now = Date.now();
      for (const e of s.employees) {
        if (!e.autonomy?.enabled) continue;
        const period = Math.max(5, Number(e.autonomy.intervalMinutes) || 30) * 60_000;
        const last = e.lastRunAt ? Date.parse(e.lastRunAt) : 0;
        if (now - last < period) continue;
        try { runAutonomy(store, e.id, { trigger: 'scheduler', actor: 'scheduler' }); } catch (err) { ctx.logger?.warn?.(`ai-employees: 巡检 ${e.id} 失败：${err?.message || err}`); }
      }
    } catch (e) { ctx.logger?.warn?.(`ai-employees: 定时巡检异常：${e?.message || e}`); }
  };
  // 定时巡检：插件启用且设置 autoRun=true 时，按各员工 autonomy.intervalMinutes 巡检沙盘待办
  const timer = setInterval(tick, 30_000);
  try { timer.unref?.(); } catch {}
  try { ctx.logger?.info?.('ai-employees: 已加载（模板企业沙盘 · 数据库 + 登录鉴权）'); } catch {}

  const disposeRoute = ctx.webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    auth: 'anonymous',
    async handler(req, res) {
      try {
        await runtime.start();
        const u = new URL(req.url || '/', 'http://localhost');
        let action = u.searchParams.get('action') || u.pathname.replace(/^\/ai-employees-api\/?/, '').replace(/\/+$/, '');
        try { action = decodeURIComponent(action); } catch {}
        const ip = clientIp(req);
        const authHeader = req.headers?.authorization || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        const configured = runtime.configured;
        const auth = runtime.auth;

        // ---------- 公共接口 ----------
        if (req.method === 'GET' && action === 'health') {
          return jsonRes(res, 200, { ok: true, plugin: 'dsh-ai-employees', version: '0.2.0', demo: true, db: configured ? runtime.label : null });
        }
        if (req.method === 'GET' && action === 'auth/status') {
          let user = null;
          if (configured && auth && token) {
            const urow = await auth.resolve(token);
            if (urow) user = publicUser(urow);
          }
          let needsSetup = false;
          if (configured && auth) { try { needsSetup = (await auth.userCount()) === 0; } catch {} }
          return jsonRes(res, 200, {
            ok: true, dbConfigured: configured, dbLabel: configured ? runtime.label : null, dbError: runtime.error || null,
            needsSetup, user, roles: ROLE_LIST,
          });
        }
        if (req.method === 'POST' && action === 'db/configure') {
          let body = {};
          try { const raw = await readBody(req); if (raw.trim()) body = JSON.parse(raw); } catch { return jsonRes(res, 400, { ok: false, error: '请求体不是合法 JSON' }); }
          const r = await runtime.configureDb(body);
          return jsonRes(res, 200, r);
        }

        if (!configured || !runtime.store || !auth) {
          return jsonRes(res, 200, { ok: false, code: 'db_not_configured', error: runtime.error || '数据库未配置：请先填写 MySQL / PostgreSQL 连接信息', dbConfigured: false });
        }

        // ---------- 登录 / 初始化 / 登出（无需会话） ----------
        if (req.method === 'POST' && (action === 'auth/setup' || action === 'auth/login' || action === 'auth/logout')) {
          let body = {};
          try { const raw = await readBody(req); if (raw.trim()) body = JSON.parse(raw); } catch { return jsonRes(res, 400, { ok: false, error: '请求体不是合法 JSON' }); }
          if (action === 'auth/setup') {
            const r = await auth.setup({ username: body.username, password: body.password, displayName: body.displayName });
            if (!r.ok) return jsonRes(res, 200, r);
            const login = await auth.login(body.username, body.password, ip);
            return jsonRes(res, 200, login);
          }
          if (action === 'auth/login') {
            const r = await auth.login(body.username, body.password, ip);
            return jsonRes(res, 200, r);
          }
          await auth.logout(token, ip);
          return jsonRes(res, 200, { ok: true });
        }

        // ---------- 需要登录 ----------
        const user = await auth.resolve(token);
        if (!user) {
          if (req.method === 'GET' && (action === '' || action === 'state')) return jsonRes(res, 401, { ok: false, code: 'unauthorized', error: '请先登录' });
          return jsonRes(res, 401, { ok: false, code: 'unauthorized', error: '请先登录' });
        }
        const perm = (p) => AuthService.hasPerm(user, p);
        const canEmp = (empId, p) => AuthService.canAccessEmployee(user, runtime.store.state.employees.find((e) => e.id === empId), p);
        const denied = (msg = '没有权限执行此操作') => jsonRes(res, 403, { ok: false, code: 'forbidden', error: msg });

        if (req.method === 'GET') {
          if (action === '' || action === 'state') {
            if (!perm('view')) return denied();
            return jsonRes(res, 200, runtime.api.state(user));
          }
          if (action === 'onboarding') {
            const empId = u.searchParams.get('employeeId') || '';
            if (!canEmp(empId, 'view')) return denied('无权查看该员工');
            return jsonRes(res, 200, runtime.api.onboardingPrompt(empId));
          }
          if (action === 'desktopRecordings') {
            const empId = u.searchParams.get('employeeId') || '';
            if (!canEmp(empId, 'view')) return denied('无权查看该员工');
            return jsonRes(res, 200, runtime.api.desktopRecordings(empId, u.searchParams.get('systemId') || ''));
          }
          if (action === 'users/list') {
            if (!perm('users')) return denied();
            const users = await auth.listUsers();
            return jsonRes(res, 200, { ok: true, users: users.map(publicUser) });
          }
          if (action === 'audit/list') {
            if (!perm('audit')) return denied();
            let r = await auth.listAudit({ limit: u.searchParams.get('limit'), offset: u.searchParams.get('offset'), action: u.searchParams.get('action') || '', username: u.searchParams.get('username') || '' });
            if (!(user.role === 'admin' || user.scope?.all)) {
              const visible = AuthService.visibleEmployeeIds(user, runtime.store.state.employees);
              r = { ...r, items: r.items.filter((it) => it.username === user.username || visible.has(it.target)) };
            }
            return jsonRes(res, 200, { ok: true, ...r });
          }
          return jsonRes(res, 404, { ok: false, error: `未知操作 ${action}` });
        }

        if (req.method === 'POST') {
          let body = {};
          try { const raw = await readBody(req); if (raw.trim()) body = JSON.parse(raw); } catch { return jsonRes(res, 400, { ok: false, error: '请求体不是合法 JSON' }); }
          const empId = str(body.employeeId, 80);

          // 账号自身操作
          if (action === 'auth/changePassword') {
            const r = await auth.changePassword(user.id, body.oldPassword, body.newPassword);
            if (r.ok) await auth.audit(publicUser(user), 'auth.change_password', user.username, '修改了自己的密码', ip);
            return jsonRes(res, 200, r);
          }
          if (action === 'auth/me') {
            return jsonRes(res, 200, { ok: true, user: publicUser(user) });
          }

          // 用户管理（管理员）
          if (action.startsWith('users/')) {
            if (!perm('users')) return denied('只有管理员可以管理用户');
            const actor = publicUser(user);
            if (action === 'users/create') {
              const r = await auth.createUser({ username: body.username, password: body.password, displayName: body.displayName, role: body.role, scope: body.scope, enabled: body.enabled !== false }, actor);
              return jsonRes(res, 200, r);
            }
            if (action === 'users/update') {
              const r = await auth.updateUser(str(body.id, 80), { displayName: body.displayName, role: body.role, scope: body.scope, enabled: body.enabled, password: body.password }, actor);
              return jsonRes(res, 200, r);
            }
            if (action === 'users/delete') {
              const r = await auth.deleteUser(str(body.id, 80), actor);
              return jsonRes(res, 200, r);
            }
            return jsonRes(res, 404, { ok: false, error: `未知操作 ${action}` });
          }

          // 业务操作：先查权限表
          const need = ACTION_PERMS[action];
          if (!need) return jsonRes(res, 404, { ok: false, error: `未知操作 ${action}` });
          if (!perm(need)) return denied('当前账号没有执行此操作的权限');

          // 员工范围校验
          const globalActions = new Set(['company', 'settings', 'reset', 'resetSandbox', 'clearDrafts']);
          if (!globalActions.has(action)) {
            let targetEmp = empId;
            if (action === 'confirmDraft' || action === 'rejectDraft') {
              const d = runtime.store.state.drafts.find((x) => x.id === str(body.id, 80));
              targetEmp = d ? d.employeeId : '';
            }
            if (!canEmp(targetEmp, need)) return denied('无权操作该员工');
          }

          let result;
          switch (action) {
            case 'company': result = runtime.api.company(body); break;
            case 'reset': result = runtime.api.reset(); break;
            case 'resetSandbox': result = runtime.api.resetSandbox(); break;
            case 'resetEmployee': result = runtime.api.resetEmployee(empId); break;
            case 'updateEmployee': result = runtime.api.updateEmployee(empId, body.patch || {}); break;
            case 'saveSystem': result = runtime.api.saveSystem(empId, body.system || {}); break;
            case 'deleteSystem': result = runtime.api.deleteSystem(empId, str(body.id, 80)); break;
            case 'train': result = runtime.api.train(empId, str(body.skillId, 80), body.answers || {}); break;
            case 'grade': result = runtime.api.grade(empId, str(body.skillId, 80), body.answers || {}); break;
            case 'setSkillStatus': result = runtime.api.setSkillStatus(empId, str(body.skillId, 80), str(body.status, 30)); break;
            case 'publishSkill': result = runtime.api.publishSkill(empId, str(body.skillId, 80)); break;
            case 'record': result = runtime.api.record(empId, body.skill || {}); break;
            case 'saveTrainingExample': result = runtime.api.saveTrainingExample(empId, str(body.skillId, 80), body.example || {}); break;
            case 'updateSkill': result = runtime.api.updateSkill(empId, str(body.skillId, 80), body.patch || {}); break;
            case 'deleteSkill': result = runtime.api.deleteSkill(empId, str(body.skillId, 80)); break;
            case 'toggleAutonomy': result = runtime.api.toggleAutonomy(empId, body.patch || {}); break;
            case 'preview': result = runtime.api.preview(empId); break;
            case 'runNow': result = runtime.api.runNow(empId); break;
            case 'confirmDraft': result = runtime.api.confirmDraft(str(body.id, 80)); break;
            case 'rejectDraft': result = runtime.api.rejectDraft(str(body.id, 80), body.reason || ''); break;
            case 'clearDrafts': {
              const visible = AuthService.visibleEmployeeIds(user, runtime.store.state.employees);
              result = runtime.api.clearDrafts(user.role === 'admin' || user.scope?.all ? null : visible);
              break;
            }
            case 'markOnDuty': result = runtime.api.markOnDuty(empId); break;
            case 'previewSkill': result = runtime.api.previewSkill(empId, str(body.skillId, 80), str(body.systemId, 80)); break;
            case 'systemExecutor': result = runtime.api.systemExecutor(empId, str(body.systemId, 80)); break;
            case 'runDesktopSkill': result = await runtime.api.runDesktopSkill(empId, str(body.skillId, 80), str(body.systemId, 80), { confirm: body.confirm === true, fields: body.fields && typeof body.fields === 'object' ? body.fields : {}, source: body.source && typeof body.source === 'object' ? body.source : {}, vars: body.vars && typeof body.vars === 'object' ? body.vars : {} }); break;
            case 'desktopDriverStatus': result = await runtime.api.desktopDriverStatus(); break;
            case 'settings':
              if (typeof body.autoRun === 'boolean') runtime.store.state.settings.autoRun = body.autoRun;
              runtime.store.save();
              result = { ok: true, settings: runtime.store.state.settings };
              break;
            default: return jsonRes(res, 404, { ok: false, error: `未知操作 ${action}` });
          }
          // 审计：记录谁在什么时候做了什么（只记成功/失败摘要，不记密码与凭据）
          const target = (action === 'confirmDraft' || action === 'rejectDraft') ? (runtime.store.state.drafts.find((x) => x.id === str(body.id, 80))?.employeeId || '') : empId;
          await auth.audit(publicUser(user), `api.${action}`, target || body.id || '', result && result.ok === false ? `失败：${result.error || ''}` : '成功', ip);
          await runtime.store.flush();
          return jsonRes(res, 200, result);
        }
        return jsonRes(res, 405, { ok: false, error: '不支持的请求方法' });
      } catch (e) {
        return jsonRes(res, 200, { ok: false, error: `服务异常：${e?.message || String(e)}` });
      }
    },
  });

  ctx.effect(() => () => {
    try { clearInterval(timer); } catch {}
    try { disposeRoute(); } catch {}
    try { runtime.db?.close?.(); } catch {}
  });
  return { runtime, api: runtime.api };
}
