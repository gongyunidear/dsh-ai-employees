// dsh-ai-employees 宿主端：HTTP API + 持久化 + 自主巡检定时器。
// 与客户端解耦：客户端只调用 /ai-employees-api/*，不依赖任何内部服务。
import { Store, dataDir, publicState, SEED_EMPLOYEES, TEMPLATE_COMPANY, SANDBOX } from './lib/store.js';
import {
  trainSkill, setSkillStatus, recordSkill, saveTrainingExample, deleteSkill, updateSkill,
  runAutonomy, confirmDraft, rejectDraft, planWork, triggerCatalog, pendingCounts,
  gradeSkill, employeeStatus, uid, nowIso, STATUS_LABEL,
} from './lib/engine.js';
import { buildOnboardingPrompt } from './lib/prompt.js';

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

function makeApi(store) {
  const state = () => store.state;
  const empOf = (id) => state().employees.find((e) => e.id === id);

  const api = {
    // ---------- 总览 ----------
    state() {
      const s = state();
      return {
        ok: true,
        state: publicState(s),
        meta: {
          dataDir: dataDir(),
          triggers: triggerCatalog(s.sandbox),
          pending: pendingCounts(s),
          statusLabel: STATUS_LABEL,
          templateCompany: TEMPLATE_COMPANY,
          sandboxResettable: true,
          demo: true,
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
      const next = { ...cur };
      for (const k of ['name', 'kind', 'vendor', 'url', 'loginUrl', 'username', 'authType', 'note']) {
        if (typeof input[k] === 'string') next[k] = str(input[k], 400);
      }
      if (!next.name) return { ok: false, error: '请填写系统名称' };
      // 密码/令牌只写不读：保存在 state.secrets（不会随 state 接口返回）
      if (typeof input.secret === 'string' && input.secret !== '') {
        state().secrets[`${employeeId}:${input.id}`] = { value: input.secret, updatedAt: nowIso() };
        next.hasSecret = true;
      }
      if (input.clearSecret === true) {
        delete state().secrets[`${employeeId}:${input.id}`];
        next.hasSecret = false;
      }
      next.configured = !!(next.username || next.loginUrl || next.hasSecret || next.url);
      if (idx >= 0) e.systems[idx] = next; else e.systems.push(next);
      e.updatedAt = nowIso();
      e.history.unshift({ at: e.updatedAt, type: 'system', text: `配置了系统「${next.name}」${next.hasSecret ? '（已保存凭据，仅保存在本机数据文件，不随接口返回）' : ''}` });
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
    clearDrafts() {
      state().drafts = state().drafts.filter((d) => d.status === 'pending_confirm');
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
  };
  return api;
}

export const inject = ['webServer'];
export const name = 'dsh-ai-employees';

export function apply(ctx) {
  const store = new Store();
  try { store.load(); } catch (e) { ctx.logger?.warn?.(`ai-employees: 状态加载失败，使用模板数据：${e?.message || e}`); store.state = store.state || null; if (!store.state) store.load(); }
  const api = makeApi(store);
  let lastTick = 0;
  const tick = () => {
    try {
      const s = store.state;
      if (!s || !s.settings.autoRun) return;
      const now = Date.now();
      for (const e of s.employees) {
        if (!e.autonomy?.enabled) continue;
        const period = Math.max(5, Number(e.autonomy.intervalMinutes) || 30) * 60_000;
        const last = e.lastRunAt ? Date.parse(e.lastRunAt) : 0;
        if (now - last < period) continue;
        try { runAutonomy(store, e.id, { trigger: 'scheduler', actor: 'scheduler' }); } catch (err) { ctx.logger?.warn?.(`ai-employees: 巡检 ${e.id} 失败：${err?.message || err}`); }
      }
      lastTick = now;
    } catch (e) { ctx.logger?.warn?.(`ai-employees: 定时巡检异常：${e?.message || e}`); }
  };
  // 定时巡检：插件启用且设置 autoRun=true 时，按各员工 autonomy.intervalMinutes 巡检沙盘待办
  const timer = setInterval(tick, 30_000);
  try { timer.unref?.(); } catch {}
  try { ctx.logger?.info?.('ai-employees: 已加载（模板企业沙盘）'); } catch {}

  const disposeRoute = ctx.webServer.register({
    kind: 'prefix',
    path: API_PREFIX,
    auth: 'anonymous',
    async handler(req, res) {
      try {
        const u = new URL(req.url || '/', 'http://localhost');
        const action = u.searchParams.get('action') || u.pathname.replace(/^\/ai-employees-api\/?/, '').replace(/\/+$/, '');
        if (req.method === 'GET') {
          if (action === '' || action === 'state') return jsonRes(res, 200, api.state());
          if (action === 'health') return jsonRes(res, 200, { ok: true, plugin: 'dsh-ai-employees', version: '0.1.0', demo: true });
          if (action === 'onboarding') {
            const r = api.onboardingPrompt(u.searchParams.get('employeeId') || '');
            return jsonRes(res, 200, r);
          }
          return jsonRes(res, 404, { ok: false, error: `未知操作 ${action}` });
        }
        if (req.method === 'POST') {
          let body = {};
          try { const raw = await readBody(req); if (raw.trim()) body = JSON.parse(raw); } catch { return jsonRes(res, 400, { ok: false, error: '请求体不是合法 JSON' }); }
          const empId = str(body.employeeId, 80);
          switch (action) {
            case 'company': return jsonRes(res, 200, api.company(body));
            case 'reset': return jsonRes(res, 200, api.reset());
            case 'resetSandbox': return jsonRes(res, 200, api.resetSandbox());
            case 'resetEmployee': return jsonRes(res, 200, api.resetEmployee(empId));
            case 'updateEmployee': return jsonRes(res, 200, api.updateEmployee(empId, body.patch || {}));
            case 'saveSystem': return jsonRes(res, 200, api.saveSystem(empId, body.system || {}));
            case 'deleteSystem': return jsonRes(res, 200, api.deleteSystem(empId, str(body.id, 80)));
            case 'train': return jsonRes(res, 200, api.train(empId, str(body.skillId, 80), body.answers || {}));
            case 'grade': return jsonRes(res, 200, api.grade(empId, str(body.skillId, 80), body.answers || {}));
            case 'setSkillStatus': return jsonRes(res, 200, api.setSkillStatus(empId, str(body.skillId, 80), str(body.status, 30)));
            case 'publishSkill': return jsonRes(res, 200, api.publishSkill(empId, str(body.skillId, 80)));
            case 'record': return jsonRes(res, 200, api.record(empId, body.skill || {}));
            case 'saveTrainingExample': return jsonRes(res, 200, api.saveTrainingExample(empId, str(body.skillId, 80), body.example || {}));
            case 'updateSkill': return jsonRes(res, 200, api.updateSkill(empId, str(body.skillId, 80), body.patch || {}));
            case 'deleteSkill': return jsonRes(res, 200, api.deleteSkill(empId, str(body.skillId, 80)));
            case 'toggleAutonomy': return jsonRes(res, 200, api.toggleAutonomy(empId, body.patch || {}));
            case 'preview': return jsonRes(res, 200, api.preview(empId));
            case 'runNow': return jsonRes(res, 200, api.runNow(empId));
            case 'confirmDraft': return jsonRes(res, 200, api.confirmDraft(str(body.id, 80)));
            case 'rejectDraft': return jsonRes(res, 200, api.rejectDraft(str(body.id, 80), body.reason || ''));
            case 'clearDrafts': return jsonRes(res, 200, api.clearDrafts());
            case 'markOnDuty': return jsonRes(res, 200, api.markOnDuty(empId));
            case 'settings':
              if (typeof body.autoRun === 'boolean') store.state.settings.autoRun = body.autoRun;
              store.save();
              return jsonRes(res, 200, { ok: true, settings: store.state.settings });
            default: return jsonRes(res, 404, { ok: false, error: `未知操作 ${action}` });
          }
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
  });
  return { store, api };
}
