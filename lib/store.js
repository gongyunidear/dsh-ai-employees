import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { seedState, SEED_EMPLOYEES, TEMPLATE_COMPANY, SANDBOX } from './seed.js';
import { normalizeSystem } from './access.js';

export function dataDir() {
  return process.env.DSH_AI_EMPLOYEES_DIR || path.join(os.homedir(), '.dsh', 'ai-employees');
}

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

function ensureEmployeeShape(e, template) {
  e.systems = Array.isArray(e.systems) ? e.systems.map((s) => normalizeSystem(s)) : [];
  e.skills = Array.isArray(e.skills) ? e.skills : [];
  e.sop = Array.isArray(e.sop) ? e.sop : [];
  e.responsibilities = Array.isArray(e.responsibilities) ? e.responsibilities : [];
  e.boundaries = Array.isArray(e.boundaries) ? e.boundaries : [];
  e.tags = Array.isArray(e.tags) ? e.tags : [];
  e.history = Array.isArray(e.history) ? e.history : [];
  e.training = e.training && typeof e.training === 'object' ? e.training : { completedSkillIds: [], lastTrainingAt: null };
  e.training.completedSkillIds = Array.isArray(e.training.completedSkillIds) ? e.training.completedSkillIds : [];
  e.autonomy = e.autonomy && typeof e.autonomy === 'object' ? e.autonomy : { enabled: false, intervalMinutes: 30, trigger: template?.autonomy?.trigger || 'manual', description: '', rules: [] };
  e.autonomy.rules = Array.isArray(e.autonomy.rules) ? e.autonomy.rules : [];
  if (template) {
    e.tone = e.tone || template.tone;
    e.initials = e.initials || template.initials;
  }
  for (const s of e.skills) {
    s.steps = Array.isArray(s.steps) ? s.steps : [];
    s.document = s.document && typeof s.document === 'object' ? s.document : { name: '单据', fields: [] };
    s.document.fields = Array.isArray(s.document.fields) ? s.document.fields : [];
    s.training = s.training && typeof s.training === 'object' ? s.training : { title: '', sourceLabel: '', source: [], expected: {}, note: '' };
    s.training.source = Array.isArray(s.training.source) ? s.training.source : [];
    s.training.expected = s.training.expected && typeof s.training.expected === 'object' ? s.training.expected : {};
    s.status = s.status || 'draft';
  }
  return e;
}

export function normalizeState(raw) {
  const seed = seedState();
  const state = raw && typeof raw === 'object' ? raw : seed;
  state.version = 1;
  state.company = { ...seed.company, ...(state.company || {}) };
  state.sandbox = { ...clone(SANDBOX), ...(state.sandbox || {}) };
  if (!state.sandbox.costPool) state.sandbox.costPool = clone(SANDBOX.costPool);
  state.employees = Array.isArray(state.employees) ? state.employees : [];
  for (const tpl of SEED_EMPLOYEES) {
    if (!state.employees.some((e) => e.id === tpl.id)) {
      const ts = new Date().toISOString();
      state.employees.push({ ...clone(tpl), status: 'template', createdAt: ts, updatedAt: ts, training: { completedSkillIds: [], lastTrainingAt: null }, history: [{ at: ts, type: 'seed', text: '已载入模板企业培训资料与示例技能' }] });
    }
  }
  for (const e of state.employees) ensureEmployeeShape(e, SEED_EMPLOYEES.find((t) => t.id === e.id));
  state.tasks = Array.isArray(state.tasks) ? state.tasks : [];
  state.runs = Array.isArray(state.runs) ? state.runs : [];
  state.drafts = Array.isArray(state.drafts) ? state.drafts : [];
  state.messages = Array.isArray(state.messages) ? state.messages : [];
  state.settings = { autoRun: false, autoRunConfirm: true, ...(state.settings || {}) };
  state.secrets = state.secrets && typeof state.secrets === 'object' ? state.secrets : {};
  if (!state.createdAt) state.createdAt = new Date().toISOString();
  if (!state.updatedAt) state.updatedAt = state.createdAt;
  return state;
}

export class Store {
  constructor(opts = {}) {
    this.dir = opts.dir || dataDir();
    this.file = path.join(this.dir, 'state.json');
    this.state = null;
  }

  load() {
    if (this.state) return this.state;
    let raw = null;
    try {
      raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
    } catch (e) {
      if (e && e.code !== 'ENOENT') {
        // 损坏的状态文件另存备份，重新载入模板数据，避免整个插件打不开
        try {
          if (fs.existsSync(this.file)) fs.copyFileSync(this.file, `${this.file}.corrupt-${Date.now()}`);
        } catch {}
      }
    }
    this.state = normalizeState(raw);
    if (!raw) this.save();
    return this.state;
  }

  save() {
    if (!this.state) return;
    this.state.updatedAt = new Date().toISOString();
    fs.mkdirSync(this.dir, { recursive: true, mode: 0o700 });
    const tmp = `${this.file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.state, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmp, this.file);
    try { fs.chmodSync(this.file, 0o600); } catch {}
  }

  reset() {
    const secrets = this.state?.secrets || {};
    this.state = normalizeState(seedState());
    this.state.secrets = secrets;
    this.save();
    return this.state;
  }

  resetEmployee(employeeId) {
    const idx = this.state.employees.findIndex((e) => e.id === employeeId);
    const tpl = SEED_EMPLOYEES.find((t) => t.id === employeeId);
    if (idx === -1 || !tpl) return null;
    const ts = new Date().toISOString();
    const old = this.state.employees[idx];
    this.state.employees[idx] = { ...clone(tpl), status: 'template', createdAt: old.createdAt || ts, updatedAt: ts, systems: old.systems || clone(tpl.systems), training: { completedSkillIds: [], lastTrainingAt: null }, history: [...(old.history || []), { at: ts, type: 'reset', text: '已恢复为模板员工（系统账号配置保留）' }] };
    this.save();
    return this.state.employees[idx];
  }

  resetSandbox() {
    this.state.sandbox = clone(SANDBOX);
    this.state.drafts = [];
    this.state.tasks = [];
    this.save();
    return this.state.sandbox;
  }
}

export function publicState(state) {
  const { secrets, ...rest } = state;
  const copy = clone(rest);
  for (const e of copy.employees) {
    for (const s of e.systems) s.hasSecret = !!(secrets && secrets[`${e.id}:${s.id}`]);
  }
  return copy;
}

export { TEMPLATE_COMPANY, SEED_EMPLOYEES, SANDBOX };
