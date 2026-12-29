// 认证与权限：内置账号 + 角色 + 数据范围（可访问哪些数字员工）+ 操作审计。
// 角色：
//   admin   管理员：全部权限（含用户管理、重置、审计）
//   manager 部门主管：查看/编辑/确认/巡检 全部员工，可改企业设置、查看审计；不能管理用户或重置模板
//   employee 普通员工：只能查看/编辑/确认/巡检「数据范围」内的数字员工
//   auditor 只读审计：只能查看数据范围内员工与审计日志，不能做任何修改
import { hashPassword, verifyPassword, sha256, newToken, validatePasswordPolicy } from './crypto.js';
import { uid, nowIso } from './engine.js';

export const ROLES = {
  admin: { label: '管理员', perms: ['view', 'write', 'confirm', 'run', 'settings', 'reset', 'users', 'audit'] },
  manager: { label: '部门主管', perms: ['view', 'write', 'confirm', 'run', 'settings', 'audit'] },
  employee: { label: '普通员工', perms: ['view', 'write', 'confirm', 'run'] },
  auditor: { label: '只读审计', perms: ['view', 'audit'] },
};

export const ROLE_LIST = Object.entries(ROLES).map(([id, r]) => ({ id, label: r.label, perms: r.perms }));

const SESSION_TTL_MS = Number(process.env.AIE_SESSION_TTL_MS || 12 * 3600 * 1000);
const MAX_LOGIN_FAILS = 5;
const LOCK_MS = 10 * 60 * 1000;

function parseScope(raw) {
  let s = raw;
  if (typeof raw === 'string') { try { s = JSON.parse(raw); } catch { s = {}; } }
  s = s && typeof s === 'object' ? s : {};
  return {
    all: !!s.all,
    employees: Array.isArray(s.employees) ? s.employees.map(String) : [],
    departments: Array.isArray(s.departments) ? s.departments.map(String) : [],
  };
}

function rowToUser(r) {
  if (!r) return null;
  return {
    id: r.id, username: r.username, displayName: r.display_name, role: r.role, scope: parseScope(r.scope),
    enabled: !!Number(r.enabled), createdAt: r.created_at, updatedAt: r.updated_at, lastLoginAt: r.last_login_at || null,
  };
}

export function publicUser(u) {
  if (!u) return null;
  const role = ROLES[u.role] || ROLES.employee;
  return { id: u.id, username: u.username, displayName: u.displayName, role: u.role, roleLabel: role.label, scope: u.scope, enabled: u.enabled, createdAt: u.createdAt, updatedAt: u.updatedAt, lastLoginAt: u.lastLoginAt, permissions: role.perms };
}

export class AuthService {
  constructor(db) {
    this.db = db;
    this._fails = new Map(); // username -> { count, until }
  }

  async userCount() {
    const r = await this.db.get('SELECT COUNT(*) AS c FROM aie_users');
    return Number(r?.c || r?.C || 0);
  }

  // 首次使用：创建管理员。已有用户时返回错误
  async setup({ username, password, displayName }) {
    if ((await this.userCount()) > 0) return { ok: false, error: '系统已初始化，请直接登录' };
    const name = String(username || '').trim();
    if (!/^[A-Za-z0-9_.@-]{2,32}$/.test(name)) return { ok: false, error: '用户名需为 2-32 位字母、数字或 _ . @ -' };
    const pwdErr = validatePasswordPolicy(password);
    if (pwdErr) return { ok: false, error: pwdErr };
    const ts = nowIso();
    const id = uid('usr');
    await this.db.run(
      'INSERT INTO aie_users (id, username, display_name, password_hash, role, scope, enabled, created_at, updated_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name, String(displayName || '管理员').trim().slice(0, 60) || '管理员', hashPassword(password), 'admin', JSON.stringify({ all: true, employees: [], departments: [] }), 1, ts, ts, null],
    );
    return { ok: true, user: await this.getUser(id) };
  }

  async getUser(id) {
    const r = await this.db.get('SELECT * FROM aie_users WHERE id = ?', [id]);
    return rowToUser(r);
  }

  async getUserByUsername(username) {
    const r = await this.db.get('SELECT * FROM aie_users WHERE username = ?', [String(username || '').trim()]);
    return rowToUser(r);
  }

  async listUsers() {
    const rows = await this.db.all('SELECT * FROM aie_users ORDER BY created_at ASC');
    return rows.map(rowToUser);
  }

  async createUser({ username, password, displayName, role = 'employee', scope = {}, enabled = true }, actor = null) {
    const name = String(username || '').trim();
    if (!/^[A-Za-z0-9_.@-]{2,32}$/.test(name)) return { ok: false, error: '用户名需为 2-32 位字母、数字或 _ . @ -' };
    if (!ROLES[role]) return { ok: false, error: '未知角色' };
    const pwdErr = validatePasswordPolicy(password);
    if (pwdErr) return { ok: false, error: pwdErr };
    if (await this.getUserByUsername(name)) return { ok: false, error: '用户名已存在' };
    const ts = nowIso();
    const id = uid('usr');
    const sc = parseScope(scope);
    await this.db.run(
      'INSERT INTO aie_users (id, username, display_name, password_hash, role, scope, enabled, created_at, updated_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name, String(displayName || name).trim().slice(0, 60), hashPassword(password), role, JSON.stringify(sc), enabled ? 1 : 0, ts, ts, null],
    );
    await this.audit(actor, 'user.create', name, `创建用户（角色：${ROLES[role].label}，范围：${sc.all ? '全部' : (sc.employees.join(',') || '无')}）`);
    return { ok: true, user: await this.getUser(id) };
  }

  async updateUser(id, patch = {}, actor = null) {
    const user = await this.getUser(id);
    if (!user) return { ok: false, error: '找不到用户' };
    const next = { ...user };
    if (typeof patch.displayName === 'string' && patch.displayName.trim()) next.displayName = patch.displayName.trim().slice(0, 60);
    if (patch.role !== undefined) {
      if (!ROLES[patch.role]) return { ok: false, error: '未知角色' };
      // 不允许把最后一个管理员降级
      if (user.role === 'admin' && patch.role !== 'admin') {
        const admins = (await this.listUsers()).filter((u) => u.role === 'admin' && u.enabled);
        if (admins.length <= 1) return { ok: false, error: '至少保留一个启用的管理员' };
      }
      next.role = patch.role;
    }
    if (patch.scope !== undefined) next.scope = parseScope(patch.scope);
    if (patch.enabled !== undefined) {
      if (!patch.enabled && user.role === 'admin') {
        const admins = (await this.listUsers()).filter((u) => u.role === 'admin' && u.enabled);
        if (admins.length <= 1) return { ok: false, error: '至少保留一个启用的管理员' };
      }
      next.enabled = !!patch.enabled;
    }
    if (typeof patch.password === 'string' && patch.password !== '') {
      const pwdErr = validatePasswordPolicy(patch.password);
      if (pwdErr) return { ok: false, error: pwdErr };
      await this.db.run('UPDATE aie_users SET password_hash = ? WHERE id = ?', [hashPassword(patch.password), id]);
      // 重置密码后吊销该用户所有会话
      await this.db.run('DELETE FROM aie_sessions WHERE user_id = ?', [id]);
    }
    await this.db.run('UPDATE aie_users SET display_name = ?, role = ?, scope = ?, enabled = ?, updated_at = ? WHERE id = ?', [next.displayName, next.role, JSON.stringify(next.scope), next.enabled ? 1 : 0, nowIso(), id]);
    await this.audit(actor, 'user.update', next.username, `更新用户（角色：${ROLES[next.role].label}，${next.enabled ? '启用' : '停用'}，范围：${next.scope.all ? '全部' : (next.scope.employees.join(',') || '无')}）`);
    return { ok: true, user: await this.getUser(id) };
  }

  async deleteUser(id, actor = null) {
    const user = await this.getUser(id);
    if (!user) return { ok: false, error: '找不到用户' };
    if (actor && actor.id === id) return { ok: false, error: '不能删除当前登录的账号' };
    if (user.role === 'admin') {
      const admins = (await this.listUsers()).filter((u) => u.role === 'admin' && u.enabled);
      if (admins.length <= 1) return { ok: false, error: '至少保留一个启用的管理员' };
    }
    await this.db.run('DELETE FROM aie_sessions WHERE user_id = ?', [id]);
    await this.db.run('DELETE FROM aie_users WHERE id = ?', [id]);
    await this.audit(actor, 'user.delete', user.username, '删除用户');
    return { ok: true };
  }

  async login(username, password, ip = '') {
    const name = String(username || '').trim();
    const fail = this._fails.get(name);
    if (fail && fail.until > Date.now()) return { ok: false, error: `登录失败次数过多，请 ${Math.ceil((fail.until - Date.now()) / 60000)} 分钟后再试` };
    const r = await this.db.get('SELECT * FROM aie_users WHERE username = ?', [name]);
    const user = rowToUser(r);
    const okPwd = user ? verifyPassword(password, r.password_hash) : false;
    if (!user || !okPwd) {
      const f = this._fails.get(name) || { count: 0, until: 0 };
      f.count += 1;
      if (f.count >= MAX_LOGIN_FAILS) { f.until = Date.now() + LOCK_MS; f.count = 0; }
      this._fails.set(name, f);
      await this.audit(null, 'auth.login_fail', name, '用户名或密码错误', ip);
      return { ok: false, error: '用户名或密码错误' };
    }
    if (!user.enabled) return { ok: false, error: '账号已停用，请联系管理员' };
    this._fails.delete(name);
    const token = newToken();
    const ts = nowIso();
    const expiresAt = Date.now() + SESSION_TTL_MS;
    await this.db.run('INSERT INTO aie_sessions (token_hash, user_id, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?)', [sha256(token), user.id, ts, expiresAt, ts]);
    await this.db.run('UPDATE aie_users SET last_login_at = ? WHERE id = ?', [ts, user.id]);
    await this.audit({ id: user.id, username: user.username, displayName: user.displayName, role: user.role }, 'auth.login', user.username, '登录成功', ip);
    return { ok: true, token, user: publicUser(user), expiresAt };
  }

  async logout(token, ip = '') {
    if (!token) return { ok: true };
    const th = sha256(token);
    const s = await this.db.get('SELECT user_id FROM aie_sessions WHERE token_hash = ?', [th]);
    await this.db.run('DELETE FROM aie_sessions WHERE token_hash = ?', [th]);
    if (s) {
      const u = await this.getUser(s.user_id);
      if (u) await this.audit(publicUser(u), 'auth.logout', u.username, '退出登录', ip);
    }
    return { ok: true };
  }

  // 解析会话令牌；过期或用户停用返回 null
  async resolve(token) {
    if (!token) return null;
    const th = sha256(token);
    const s = await this.db.get('SELECT * FROM aie_sessions WHERE token_hash = ?', [th]);
    if (!s) return null;
    if (Number(s.expires_at) <= Date.now()) {
      await this.db.run('DELETE FROM aie_sessions WHERE token_hash = ?', [th]);
      return null;
    }
    const user = await this.getUser(s.user_id);
    if (!user || !user.enabled) return null;
    // 滑动续期：每次请求刷新 last_seen_at（写入轻量，忽略失败）
    this.db.run('UPDATE aie_sessions SET last_seen_at = ? WHERE token_hash = ?', [nowIso(), th]).catch(() => {});
    return user;
  }

  // 修改自己的密码：校验旧密码，改完后吊销除当前外的会话
  async changePassword(userId, oldPassword, newPassword) {
    const r = await this.db.get('SELECT * FROM aie_users WHERE id = ?', [userId]);
    if (!r) return { ok: false, error: '找不到用户' };
    if (!verifyPassword(oldPassword, r.password_hash)) return { ok: false, error: '原密码不正确' };
    const pwdErr = validatePasswordPolicy(newPassword);
    if (pwdErr) return { ok: false, error: pwdErr };
    await this.db.run('UPDATE aie_users SET password_hash = ?, updated_at = ? WHERE id = ?', [hashPassword(newPassword), nowIso(), userId]);
    // 改密码后吊销该用户全部旧会话，需要重新登录
    await this.db.run('DELETE FROM aie_sessions WHERE user_id = ?', [userId]);
    return { ok: true };
  }

  async purgeExpiredSessions() {
    try { await this.db.run('DELETE FROM aie_sessions WHERE expires_at <= ?', [Date.now()]); } catch {}
  }

  // ---------- 权限判断 ----------
  static hasPerm(user, perm) {
    if (!user || !user.enabled) return false;
    const role = ROLES[user.role];
    return !!(role && role.perms.includes(perm));
  }

  // 数据范围：该用户能否访问某位数字员工
  static canAccessEmployee(user, employee, perm = 'view') {
    if (!AuthService.hasPerm(user, perm)) return false;
    if (user.role === 'admin' || user.scope?.all) return true;
    if (!employee) return false;
    const ids = user.scope?.employees || [];
    const depts = user.scope?.departments || [];
    return ids.includes(employee.id) || (employee.department && depts.includes(employee.department));
  }

  // 把用户可访问的员工 id 集合算出来（用于过滤 state）
  static visibleEmployeeIds(user, employees) {
    if (!user) return new Set();
    if (user.role === 'admin' || user.scope?.all) return new Set(employees.map((e) => e.id));
    return new Set(employees.filter((e) => AuthService.canAccessEmployee(user, e, 'view')).map((e) => e.id));
  }

  // ---------- 审计 ----------
  async audit(user, action, target = '', detail = '', ip = '') {
    try {
      await this.db.run(
        'INSERT INTO aie_audit (at, user_id, username, action, target, detail, ip) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [nowIso(), user?.id || null, user?.username || null, String(action).slice(0, 64), String(target || '').slice(0, 200), String(detail || '').slice(0, 2000), String(ip || '').slice(0, 64)],
      );
    } catch (e) {
      try { process.stderr.write(`[ai-employees] 写审计日志失败：${e?.message || e}\n`); } catch {}
    }
  }

  async listAudit({ limit = 100, offset = 0, action = '', username = '' } = {}) {
    const lim = Math.max(1, Math.min(500, Number(limit) || 100));
    const off = Math.max(0, Number(offset) || 0);
    const where = [];
    const params = [];
    if (action) { where.push('action LIKE ?'); params.push(`${action}%`); }
    if (username) { where.push('username = ?'); params.push(username); }
    const clause = where.length ? ` WHERE ${where.join(' AND ')}` : '';
    const rows = await this.db.all(`SELECT * FROM aie_audit${clause} ORDER BY id DESC LIMIT ? OFFSET ?`, [...params, lim, off]);
    const cnt = await this.db.get(`SELECT COUNT(*) AS c FROM aie_audit${clause}`, params);
    return {
      total: Number(cnt?.c || cnt?.C || 0),
      items: rows.map((r) => ({ id: Number(r.id), at: r.at, userId: r.user_id, username: r.username, action: r.action, target: r.target, detail: r.detail, ip: r.ip })),
    };
  }
}
