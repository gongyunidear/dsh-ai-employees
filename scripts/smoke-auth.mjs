// HTTP 级冒烟测试：真实 MySQL / PostgreSQL + 插件路由（apply 注册的 handler）
// 用法：node scripts/smoke-auth.mjs [mysql|pg]
// 需要环境变量 AIE_DB_URL 指向一个可建库的账号；脚本会创建临时库并在结束时删除。
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const baseUrl = process.env.AIE_SMOKE_DB_URL || process.env.AIE_DB_URL;
if (!baseUrl) { console.error('缺少 AIE_DB_URL'); process.exit(2); }
const kind = process.argv[2] || (/^postgres/.test(baseUrl) ? 'pg' : 'mysql');
const dbName = 'aie_smoke_' + crypto.randomBytes(4).toString('hex');

// 临时配置目录与主密钥，避免污染真实 ~/.dsh
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'aie-smoke-'));
process.env.DSH_AI_EMPLOYEES_DIR = tmpDir;
process.env.AIE_MASTER_KEY = crypto.randomBytes(32).toString('base64');

// 1) 建临时库
const u = new URL(baseUrl);
const adminCfg = { host: u.hostname, port: Number(u.port || (kind === 'mysql' ? 3306 : 5432)), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password) };
let admin, runAdmin;
if (kind === 'mysql') {
  const mysql = require('mysql2/promise');
  admin = await mysql.createConnection({ ...adminCfg, allowPublicKeyRetrieval: true });
  await admin.query(`CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  runAdmin = async (sql) => { const [rows] = await admin.query(sql); return { rows }; };
} else {
  const { Client } = require('pg');
  admin = new Client({ ...adminCfg, database: 'postgres' });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${dbName}`);
  runAdmin = async (sql) => ({ rows: (await admin.query(sql)).rows });
}
u.pathname = '/' + dbName;
process.env.AIE_DB_URL = u.toString();

// 2) 启动 HTTP 服务承载插件路由
const plugin = await import('../index.js');
let handler = null;
const ctx = {
  logger: { info() {}, warn() {}, error() {} },
  webServer: { register(route) { handler = route.handler; return () => {}; } },
  effect(fn) { const d = fn(); return () => { try { d?.(); } catch {} }; },
};
plugin.apply(ctx);
const server = http.createServer(async (req, res) => {
  try { await handler(req, res); } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, error: String(e?.stack || e) })); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const base = `http://127.0.0.1:${port}/ai-employees-api`;

async function call(action, { method = 'GET', token, body } = {}) {
  const r = await fetch(`${base}/${action}`, {
    method,
    headers: Object.assign({}, token ? { Authorization: 'Bearer ' + token } : {}, body ? { 'Content-Type': 'application/json' } : {}),
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: r.status, data };
}

const results = [];
const check = (name, cond, extra) => { results.push({ name, ok: !!cond, extra }); if (!cond) console.error('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); };
const adminUser = { username: 'admin', password: 'Admin1234', displayName: '管理员' };

try {
  // 未登录访问
  let r = await call('state');
  check('未登录访问 state 返回 401', r.status === 401 && r.data.code === 'unauthorized', r);
  r = await call('auth/status');
  check('auth/status 未初始化', r.data.ok && r.data.dbConfigured && r.data.needsSetup === true && r.data.user === null, r.data);
  // 初始化管理员
  r = await call('auth/setup', { method: 'POST', body: adminUser });
  check('初始化管理员成功并返回 token', r.data.ok && !!r.data.token && r.data.user.role === 'admin', r.data);
  const adminToken = r.data.token;
  // 重复初始化被拒
  r = await call('auth/setup', { method: 'POST', body: adminUser });
  check('重复初始化被拒', r.data.ok === false, r.data);
  // 管理员读 state
  r = await call('state', { token: adminToken });
  check('管理员读取 state（4 位员工）', r.data.ok && r.data.state.employees.length === 4 && r.data.meta.user.username === 'admin', { n: r.data.state?.employees?.length });
  // 建普通员工：只能看应收应付会计
  r = await call('users/create', { method: 'POST', token: adminToken, body: { username: 'zhang', password: 'User12345', displayName: '张会计', role: 'employee', scope: { all: false, employees: ['ar-ap-accountant'], departments: [] } } });
  check('管理员创建普通员工', r.data.ok && r.data.user.username === 'zhang', r.data);
  // 建只读审计
  r = await call('users/create', { method: 'POST', token: adminToken, body: { username: 'aud', password: 'User12345', displayName: '审计', role: 'auditor', scope: { all: true } } });
  check('管理员创建只读审计', r.data.ok, r.data);
  // 普通员工登录
  r = await call('auth/login', { method: 'POST', body: { username: 'zhang', password: 'User12345' } });
  check('普通员工登录', r.data.ok && r.data.user.role === 'employee', r.data);
  const zhangToken = r.data.token;
  r = await call('state', { token: zhangToken });
  check('普通员工只能看到授权员工', r.data.ok && r.data.state.employees.length === 1 && r.data.state.employees[0].id === 'ar-ap-accountant' && r.data.meta.restricted === true, { n: r.data.state?.employees?.length, meta: r.data.meta });
  check('普通员工看不到凭据', !JSON.stringify(r.data.state).includes('secretValue'));
  // 越权：操作未授权员工
  r = await call('runNow', { method: 'POST', token: zhangToken, body: { employeeId: 'purchase-buyer' } });
  check('普通员工操作未授权员工被拒 403', r.status === 403 && r.data.code === 'forbidden', r);
  // 越权：改企业设置
  r = await call('company', { method: 'POST', token: zhangToken, body: { name: 'x' } });
  check('普通员工修改企业设置被拒 403', r.status === 403, r);
  // 越权：用户管理
  r = await call('users/list', { token: zhangToken });
  check('普通员工查看用户列表被拒 403', r.status === 403, r);
  // 允许：授权员工上预览
  r = await call('preview', { method: 'POST', token: zhangToken, body: { employeeId: 'ar-ap-accountant' } });
  check('普通员工可预览授权员工待办', r.data.ok === true, r.data);
  // 只读审计：可看 state 与审计，不可写
  r = await call('auth/login', { method: 'POST', body: { username: 'aud', password: 'User12345' } });
  const audToken = r.data.token;
  check('只读审计登录', r.data.ok && r.data.user.role === 'auditor', r.data);
  r = await call('state', { token: audToken });
  check('只读审计可读 state', r.data.ok && r.data.state.employees.length === 4, r.data);
  r = await call('company', { method: 'POST', token: audToken, body: { name: 'x' } });
  check('只读审计写操作被拒 403', r.status === 403, r);
  r = await call('audit/list', { token: audToken });
  check('只读审计可查审计日志且有记录', r.data.ok && r.data.total > 0 && Array.isArray(r.data.items), { total: r.data.total });
  // 修改密码后旧会话失效
  r = await call('auth/changePassword', { method: 'POST', token: zhangToken, body: { oldPassword: 'User12345', newPassword: 'User123456' } });
  check('普通员工修改密码', r.data.ok === true, r.data);
  r = await call('state', { token: zhangToken });
  check('改密码后旧会话失效 401', r.status === 401, r);
  r = await call('auth/login', { method: 'POST', body: { username: 'zhang', password: 'User123456' } });
  check('新密码可登录', r.data.ok, r.data);
  const zhang2 = r.data.token;
  // 数据持久化：管理员改企业名，再读
  r = await call('company', { method: 'POST', token: adminToken, body: { name: '冒烟测试制造有限公司' } });
  check('管理员修改企业信息', r.data.ok, r.data);
  r = await call('state', { token: adminToken });
  check('企业信息已持久化', r.data.state.company.name === '冒烟测试制造有限公司', r.data.state.company?.name);
  // 审计：业务操作有记录
  r = await call('audit/list', { token: adminToken, body: undefined });
  const acts = (r.data.items || []).map((x) => x.action);
  check('审计包含业务操作与登录', acts.includes('api.company') && acts.includes('auth.login'), acts.slice(0, 10));
  // 退出登录
  r = await call('auth/logout', { method: 'POST', token: adminToken, body: {} });
  check('退出登录', r.data.ok, r.data);
  r = await call('state', { token: adminToken });
  check('退出后 token 失效 401', r.status === 401, r);
  // 库里确实有表与数据
  let tableRows;
  if (kind === 'mysql') {
    tableRows = (await runAdmin(`SHOW TABLES FROM \`${dbName}\``)).rows;
  } else {
    const { Client } = require('pg');
    const c2 = new Client({ ...adminCfg, database: dbName });
    await c2.connect();
    tableRows = (await c2.query(`SELECT tablename FROM pg_tables WHERE schemaname='public'`)).rows;
    await c2.end();
  }
  const names = tableRows.map((x) => Object.values(x)[0]);
  check('数据库包含 5 张表', ['aie_state', 'aie_secrets', 'aie_users', 'aie_sessions', 'aie_audit'].every((t) => names.includes(t)), names);
} catch (e) {
  console.error('SMOKE ERROR', e);
  results.push({ name: 'exception', ok: false, extra: String(e?.stack || e) });
} finally {
  server.close();
  try { await ctx.aiEmployeesRuntime?.db?.close(); } catch (e) { console.error('runtime close failed', e.message); }
  try {
    if (kind === 'pg') await runAdmin(`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${dbName}' AND pid <> pg_backend_pid()`);
    await runAdmin(kind === 'mysql' ? `DROP DATABASE IF EXISTS \`${dbName}\`` : `DROP DATABASE IF EXISTS ${dbName}`);
  } catch (e) { console.error('drop failed', e.message); }
  try { if (kind === 'pg') await admin.end(); else await admin.end(); } catch {}
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
}
const failed = results.filter((x) => !x.ok);
console.log(`${kind.toUpperCase()}: ${results.length - failed.length}/${results.length} 通过`);
for (const x of results) console.log((x.ok ? '  ok   ' : '  FAIL ') + x.name);
process.exit(failed.length ? 1 : 0);
