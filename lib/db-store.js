// 数据库版 Store：业务配置存 aie_state（JSON 文档，单行）+ aie_secrets（凭据加密表）。
// 保留与原文件版 Store 相同的同步接口（load/save/reset/resetEmployee/resetSandbox），
// 引擎层无需改动；写库在后台串行执行，需要落盘确认时调用 await store.flush()。
import fs from 'node:fs';
import path from 'node:path';
import { normalizeState, publicState, dataDir, TEMPLATE_COMPANY, SEED_EMPLOYEES, SANDBOX } from './store.js';
import { seedState } from './seed.js';
import { encryptSecret, decryptSecret } from './crypto.js';

const nowIso = () => new Date().toISOString();
const clone = (v) => JSON.parse(JSON.stringify(v));

export class DbStore {
  constructor({ db, dir } = {}) {
    this.db = db;
    this.dir = dir || dataDir();
    this.file = path.join(this.dir, 'state.json');
    this.state = null;
    this.secrets = {};
    this._chain = Promise.resolve();
    this._pending = null;
    this._lastSavedVersion = null;
  }

  // 初始化：从数据库读取；数据库为空时优先迁移本地 state.json，否则写入模板种子
  async init() {
    if (this.state) return this.state;
    const row = await this.db.get('SELECT data, version FROM aie_state WHERE id = 1');
    const secretRows = await this.db.all('SELECT k, value_enc, updated_at FROM aie_secrets');
    if (row && row.data) {
      let raw = null;
      try { raw = JSON.parse(row.data); } catch { raw = null; }
      this.state = normalizeState(raw);
      this._lastSavedVersion = Number(row.version || 0);
    } else {
      let raw = null;
      let migratedSecrets = null;
      try {
        if (fs.existsSync(this.file)) {
          raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
          migratedSecrets = raw && raw.secrets && typeof raw.secrets === 'object' ? raw.secrets : null;
        }
      } catch (e) {
        // 本地文件损坏时忽略，直接用模板种子
        try { if (fs.existsSync(this.file)) fs.copyFileSync(this.file, `${this.file}.corrupt-${Date.now()}`); } catch {}
      }
      this.state = normalizeState(raw);
      if (migratedSecrets) {
        for (const [k, v] of Object.entries(migratedSecrets)) {
          if (v && typeof v.value === 'string' && v.value !== '') this.secrets[k] = { value: v.value, updatedAt: v.updatedAt || nowIso() };
        }
        this._migratedSecrets = Object.keys(this.secrets).length;
      }
      await this._writeNow();
      return this.state;
    }
    this.secrets = {};
    for (const r of secretRows) {
      try { this.secrets[r.k] = { value: decryptSecret(r.value_enc), updatedAt: r.updated_at }; } catch { /* 密钥变更后无法解密的旧凭据视为缺失 */ }
    }
    return this.state;
  }

  load() {
    // 兼容同步调用方：初始化完成后直接返回内存状态
    return this.state;
  }

  // 立即写入数据库（内部）
  async _writeNow() {
    const state = this.state;
    if (!state) return;
    state.updatedAt = nowIso();
    state.secrets = this.secrets; // 仅用于 publicState 判断 hasSecret，不落 aie_state
    const { secrets, ...rest } = state;
    const data = JSON.stringify(rest);
    await this.db.upsertState(data, state.updatedAt);
    // 凭据表：写入新增/变更、删除已移除的
    const existing = await this.db.all('SELECT k, value_enc, updated_at FROM aie_secrets');
    const existingMap = new Map(existing.map((r) => [r.k, r]));
    for (const [k, v] of Object.entries(this.secrets)) {
      if (!v || typeof v.value !== 'string') continue;
      const enc = encryptSecret(v.value);
      const cur = existingMap.get(k);
      if (!cur || cur.value_enc !== enc) await this.db.upsertSecret(k, enc, v.updatedAt || state.updatedAt);
      existingMap.delete(k);
    }
    for (const k of existingMap.keys()) await this.db.run('DELETE FROM aie_secrets WHERE k = ?', [k]);
  }

  // 串行化写库：多次 save() 合并为一次落盘
  save() {
    if (!this.state) return;
    if (this._pending) return;
    this._pending = this._chain.then(async () => {
      this._pending = null;
      await this._writeNow();
    }).catch((e) => {
      this._pending = null;
      try { process.stderr.write(`[ai-employees] 写数据库失败：${e?.message || e}\n`); } catch {}
    });
    this._chain = this._pending.catch(() => {});
  }

  async flush() {
    // 等待队列清空（包括在 flush 期间新排入的写入）
    for (let i = 0; i < 20; i++) {
      const p = this._pending;
      if (!p) break;
      await p;
    }
    await this._chain;
  }

  reset() {
    const secrets = this.secrets || {};
    this.state = normalizeState(seedState());
    this.secrets = secrets;
    this.state.secrets = secrets;
    this.save();
    return this.state;
  }

  resetEmployee(employeeId) {
    const idx = this.state.employees.findIndex((e) => e.id === employeeId);
    const tpl = SEED_EMPLOYEES.find((t) => t.id === employeeId);
    if (idx === -1 || !tpl) return null;
    const ts = nowIso();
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

export { publicState, TEMPLATE_COMPANY, SEED_EMPLOYEES, SANDBOX };
