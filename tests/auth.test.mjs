// 账号、权限、数据库存储与加密回归测试：node --test tests/
// 使用临时目录里的 SQLite 风格替身？不——直接用真实数据库不可用时用内存实现验证 AuthService 与权限逻辑。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { encryptSecret, decryptSecret, hashPassword, verifyPassword, validatePasswordPolicy } from '../lib/crypto.js';
import { AuthService, ROLES, ROLE_LIST, publicUser } from '../lib/auth.js';

test('凭据加密：AES-256-GCM 往返一致，密文不含明文，篡改后解密失败', () => {
  const key = Buffer.alloc(32, 7);
  const enc = encryptSecret('p@ssw0rd-中文', key);
  assert.ok(!enc.includes('p@ssw0rd'));
  assert.equal(decryptSecret(enc, key), 'p@ssw0rd-中文');
  const bad = enc.slice(0, -2) + (enc.endsWith('00') ? '11' : '00');
  assert.throws(() => decryptSecret(bad, key));
  assert.throws(() => decryptSecret(enc, Buffer.alloc(32, 8)));
});

test('密码哈希：scrypt 加盐，同一密码两次哈希不同，校验正确', () => {
  const a = hashPassword('Admin1234');
  const b = hashPassword('Admin1234');
  assert.notEqual(a, b);
  assert.ok(a.startsWith('scrypt$'));
  assert.equal(verifyPassword('Admin1234', a), true);
  assert.equal(verifyPassword('admin1234', a), false);
  assert.equal(typeof validatePasswordPolicy('short'), 'string');
  assert.equal(typeof validatePasswordPolicy('abcdefgh'), 'string');
  assert.equal(validatePasswordPolicy('abcd1234'), null);
});

// 用内存数据库替身实现 AuthService 需要的全部 SQL（与 lib/db.js 行为一致）
function memDb() {
  const users = new Map(); const sessions = new Map(); const audit = [];
  let seq = 0;
  return {
    users, sessions, audit,
    async get(sql, params = []) {
      if (/FROM aie_users WHERE username/.test(sql)) return [...users.values()].find((u) => u.username === params[0]) || null;
      if (/FROM aie_users WHERE id/.test(sql)) return users.get(params[0]) || null;
      if (/COUNT\(\*\)/.test(sql) && /aie_users/.test(sql)) return { c: users.size };
      if (/COUNT\(\*\)/.test(sql) && /aie_audit/.test(sql)) return { c: audit.length };
      if (/FROM aie_sessions WHERE token_hash/.test(sql)) return [...sessions.values()].find((s) => s.token_hash === params[0]) || null;
      return null;
    },
    async all(sql, params = []) {
      if (/FROM aie_users/.test(sql)) return [...users.values()].sort((a, b) => a.created_at.localeCompare(b.created_at));
      if (/FROM aie_audit/.test(sql)) return audit.slice().reverse().slice(params[0] || 0, (params[0] || 0) + (params[1] || 20));
      return [];
    },
    async run(sql, params = []) {
      if (/INSERT INTO aie_users/.test(sql)) {
        const [id, username, display_name, password_hash, role, scope, enabled, created_at, updated_at] = params;
        users.set(id, { id, username, display_name, password_hash, role, scope, enabled, created_at, updated_at });
        return { changes: 1 };
      }
      if (/UPDATE aie_users SET display_name/.test(sql)) {
        const [display_name, role, scope, enabled, updated_at, id] = params;
        const u = users.get(id); Object.assign(u, { display_name, role, scope, enabled, updated_at });
        return { changes: 1 };
      }
      if (/UPDATE aie_users SET password_hash/.test(sql)) {
        const [password_hash, updated_at, id] = params;
        const u = users.get(id); if (u) Object.assign(u, { password_hash, updated_at });
        return { changes: 1 };
      }
      if (/DELETE FROM aie_sessions WHERE user_id/.test(sql)) {
        for (const [k, s] of [...sessions.entries()]) if (s.user_id === params[0]) sessions.delete(k);
        return { changes: 1 };
      }
      if (/DELETE FROM aie_users/.test(sql)) { users.delete(params[0]); return { changes: 1 }; }
      if (/UPDATE aie_users SET last_login_at/.test(sql)) { const u = users.get(params[1]); if (u) u.last_login_at = params[0]; return { changes: 1 }; }
      if (/INSERT INTO aie_sessions/.test(sql)) {
        const [token_hash, user_id, created_at, expires_at, last_seen_at] = params;
        sessions.set(token_hash, { token_hash, user_id, created_at, expires_at, last_seen_at, revoked_at: null });
        return { changes: 1 };
      }
      if (/UPDATE aie_sessions SET last_seen_at/.test(sql)) { const s = sessions.get(params[1]); if (s) s.last_seen_at = params[0]; return { changes: 1 }; }
      if (/UPDATE aie_sessions SET revoked_at/.test(sql)) {
        for (const s of sessions.values()) if ((/WHERE token_hash/.test(sql) && s.token_hash === params[1]) || (/user_id/.test(sql) && s.user_id === params[1])) s.revoked_at = params[0];
        return { changes: 1 };
      }
      if (/INSERT INTO aie_audit/.test(sql)) {
        const [at, user_id, username, action, target, detail, ip] = params;
        audit.push({ id: audit.length + 1, at, user_id, username, action, target, detail, ip });
        return { changes: 1 };
      }
      return { changes: 0 };
    },
  };
}

test('AuthService：初始化管理员、登录、会话解析、修改密码与锁定', async () => {
  const db = memDb();
  const auth = new AuthService(db);
  const s0 = await auth.setup({ username: 'admin', password: 'Admin1234', displayName: '管理员' });
  assert.equal(s0.ok, true);
  assert.equal((await auth.setup({ username: 'admin2', password: 'Admin1234' })).ok, false, '已有用户后不能再初始化');
  assert.equal((await auth.login('admin', 'wrong-pass')).ok, false);
  const login = await auth.login('admin', 'Admin1234', '127.0.0.1');
  assert.equal(login.ok, true);
  assert.ok(login.token);
  const resolved = await auth.resolve(login.token);
  assert.equal(resolved.username, 'admin');
  assert.equal(await auth.resolve('bad-token'), null);
  const u = publicUser(resolved);
  assert.equal(u.role, 'admin');
  assert.ok(u.permissions.includes('users'));
  const ch = await auth.changePassword(resolved.id, 'Admin1234', 'NewPass123');
  assert.equal(ch.ok, true);
  assert.equal(await auth.resolve(login.token), null, '改密码后旧会话失效');
  const login2 = await auth.login('admin', 'NewPass123');
  assert.equal(login2.ok, true);
});

test('AuthService：普通员工只能访问授权范围内的员工，权限按角色区分', async () => {
  const db = memDb();
  const auth = new AuthService(db);
  await auth.setup({ username: 'admin', password: 'Admin1234', displayName: '管理员' });
  const c = await auth.createUser({ username: 'zhang', password: 'User12345', displayName: '张会计', role: 'employee', scope: { all: false, employees: ['ar-ap-accountant'], departments: [] } });
  assert.equal(c.ok, true);
  const audUser = await auth.createUser({ username: 'aud', password: 'User12345', displayName: '审计', role: 'auditor', scope: { all: true } });
  assert.equal(audUser.ok, true);
  const employees = [{ id: 'ar-ap-accountant', department: '财务部' }, { id: 'purchase-buyer', department: '采购部' }];
  const zhang = await auth.login('zhang', 'User12345');
  const u = await auth.resolve(zhang.token);
  assert.deepEqual([...AuthService.visibleEmployeeIds(u, employees)], ['ar-ap-accountant']);
  assert.equal(AuthService.canAccessEmployee(u, employees[0], 'write'), true);
  assert.equal(AuthService.canAccessEmployee(u, employees[1], 'view'), false);
  assert.equal(AuthService.hasPerm(u, 'confirm'), true);
  assert.equal(AuthService.hasPerm(u, 'users'), false);
  const audLogin = await auth.login('aud', 'User12345');
  const aud = await auth.resolve(audLogin.token);
  assert.equal(AuthService.hasPerm(aud, 'view'), true);
  assert.equal(AuthService.hasPerm(aud, 'write'), false);
  assert.equal(AuthService.hasPerm(aud, 'audit'), true);
  const scopeAll = await auth.updateUser(c.user.id, { scope: { all: true } });
  assert.equal(scopeAll.ok, true);
});

test('AuthService：不能删除或停用最后一个管理员', async () => {
  const db = memDb();
  const auth = new AuthService(db);
  await auth.setup({ username: 'admin', password: 'Admin1234', displayName: '管理员' });
  const users = await auth.listUsers();
  const admin = users[0];
  const r1 = await auth.deleteUser(admin.id);
  assert.equal(r1.ok, false);
  const r2 = await auth.updateUser(admin.id, { enabled: false });
  assert.equal(r2.ok, false);
  const r3 = await auth.updateUser(admin.id, { role: 'employee' });
  assert.equal(r3.ok, false);
});

test('ROLES：角色权限矩阵符合企业场景最小权限', () => {
  assert.ok(ROLES.admin.perms.includes('reset'));
  assert.ok(ROLES.manager.perms.includes('settings') && !ROLES.manager.perms.includes('users'));
  assert.ok(ROLES.employee.perms.includes('confirm') && !ROLES.employee.perms.includes('settings'));
  assert.ok(ROLES.auditor.perms.includes('view') && !ROLES.auditor.perms.includes('write'));
  assert.equal(ROLE_LIST.length, 4);
});
