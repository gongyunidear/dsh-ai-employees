// 数据库适配层：同时支持 MySQL（mysql2）与 PostgreSQL（pg）。
// 配置来源（优先级从高到低）：
//   1) 环境变量 AIE_DB_URL（mysql://user:pass@host:port/db 或 postgres://...）
//   2) 环境变量 AIE_DB_CLIENT / AIE_DB_HOST / AIE_DB_PORT / AIE_DB_USER / AIE_DB_PASSWORD / AIE_DB_NAME / AIE_DB_SSL
//   3) 配置文件 ~/.dsh/ai-employees/db.json（或 DSH_AI_EMPLOYEES_DIR 下的 db.json）
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export function configDir() {
  return process.env.DSH_AI_EMPLOYEES_DIR || path.join(os.homedir(), '.dsh', 'ai-employees');
}

function parseUrl(raw) {
  const u = new URL(raw);
  const proto = u.protocol.replace(/:$/, '');
  const client = /^(mysql|mysql2|mariadb)$/.test(proto) ? 'mysql' : /^(postgres|postgresql|pg)$/.test(proto) ? 'pg' : null;
  if (!client) throw new Error(`不支持的数据库协议：${proto}`);
  return {
    client,
    host: u.hostname,
    port: u.port ? Number(u.port) : (client === 'mysql' ? 3306 : 5432),
    user: decodeURIComponent(u.username || ''),
    password: decodeURIComponent(u.password || ''),
    database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    ssl: u.searchParams.get('ssl') === '1' || u.searchParams.get('sslmode') === 'require',
  };
}

export function loadDbConfig() {
  if (process.env.AIE_DB_URL) return parseUrl(process.env.AIE_DB_URL);
  if (process.env.AIE_DB_CLIENT) {
    const client = process.env.AIE_DB_CLIENT === 'postgres' || process.env.AIE_DB_CLIENT === 'postgresql' ? 'pg' : 'mysql';
    return {
      client,
      host: process.env.AIE_DB_HOST || '127.0.0.1',
      port: Number(process.env.AIE_DB_PORT || (client === 'mysql' ? 3306 : 5432)),
      user: process.env.AIE_DB_USER || 'root',
      password: process.env.AIE_DB_PASSWORD || '',
      database: process.env.AIE_DB_NAME || 'ai_employees',
      ssl: process.env.AIE_DB_SSL === '1',
    };
  }
  const file = path.join(configDir(), 'db.json');
  if (fs.existsSync(file)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (cfg && cfg.url) return parseUrl(cfg.url);
      if (cfg && cfg.client) return { client: cfg.client === 'postgres' || cfg.client === 'postgresql' ? 'pg' : 'mysql', host: cfg.host || '127.0.0.1', port: Number(cfg.port || (cfg.client === 'mysql' ? 3306 : 5432)), user: cfg.user || '', password: cfg.password || '', database: cfg.database || cfg.name || 'ai_employees', ssl: !!cfg.ssl };
    } catch (e) {
      throw new Error(`数据库配置文件 ${file} 无法解析：${e.message}`);
    }
  }
  return null;
}

export function dbLabel(cfg) {
  if (!cfg) return '未配置';
  return `${cfg.client === 'pg' ? 'PostgreSQL' : 'MySQL'} · ${cfg.host}:${cfg.port}/${cfg.database}`;
}

const MYSQL_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS aie_state (
    id INT PRIMARY KEY,
    data LONGTEXT NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    updated_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS aie_secrets (
    k VARCHAR(191) PRIMARY KEY,
    value_enc TEXT NOT NULL,
    updated_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS aie_users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    display_name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL,
    scope TEXT NOT NULL,
    enabled INT NOT NULL DEFAULT 1,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    last_login_at VARCHAR(40) NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS aie_sessions (
    token_hash VARCHAR(128) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    expires_at BIGINT NOT NULL,
    last_seen_at VARCHAR(40) NOT NULL,
    INDEX idx_aie_sessions_user (user_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS aie_audit (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    at VARCHAR(40) NOT NULL,
    user_id VARCHAR(64) NULL,
    username VARCHAR(64) NULL,
    action VARCHAR(64) NOT NULL,
    target VARCHAR(200) NULL,
    detail TEXT NULL,
    ip VARCHAR(64) NULL,
    INDEX idx_aie_audit_at (at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
];

const PG_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS aie_state (
    id INT PRIMARY KEY,
    data TEXT NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    updated_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS aie_secrets (
    k VARCHAR(191) PRIMARY KEY,
    value_enc TEXT NOT NULL,
    updated_at VARCHAR(40) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS aie_users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE,
    display_name VARCHAR(120) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL,
    scope TEXT NOT NULL,
    enabled INT NOT NULL DEFAULT 1,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL,
    last_login_at VARCHAR(40) NULL
  )`,
  `CREATE TABLE IF NOT EXISTS aie_sessions (
    token_hash VARCHAR(128) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    expires_at BIGINT NOT NULL,
    last_seen_at VARCHAR(40) NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_aie_sessions_user ON aie_sessions (user_id)`,
  `CREATE TABLE IF NOT EXISTS aie_audit (
    id BIGSERIAL PRIMARY KEY,
    at VARCHAR(40) NOT NULL,
    user_id VARCHAR(64) NULL,
    username VARCHAR(64) NULL,
    action VARCHAR(64) NOT NULL,
    target VARCHAR(200) NULL,
    detail TEXT NULL,
    ip VARCHAR(64) NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_aie_audit_at ON aie_audit (at)`,
];

export class Database {
  constructor(cfg) {
    this.cfg = cfg;
    this.client = cfg.client;
    this.pool = null;
  }

  async connect() {
    if (this.pool) return this;
    if (this.client === 'mysql') {
      const mysql = await import('mysql2/promise');
      this.pool = mysql.createPool({
        host: this.cfg.host, port: this.cfg.port, user: this.cfg.user, password: this.cfg.password,
        database: this.cfg.database, waitForConnections: true, connectionLimit: 6, charset: 'utf8mb4',
        // MySQL 8 默认 caching_sha2_password：未启用 TLS 时需允许向服务器获取 RSA 公钥（仅用于本地/内网明文连接）
        allowPublicKeyRetrieval: true,
        ssl: this.cfg.ssl ? { rejectUnauthorized: false } : undefined,
      });
    } else {
      const pg = await import('pg');
      this.pool = new pg.default.Pool({
        host: this.cfg.host, port: this.cfg.port, user: this.cfg.user, password: this.cfg.password,
        database: this.cfg.database, max: 6,
        ssl: this.cfg.ssl ? { rejectUnauthorized: false } : undefined,
      });
      // 空闲连接被数据库端断开（重启、超时、库被删除）时 pg 会触发 error 事件；不监听会导致整个 DSH 进程崩溃
      this.pool.on('error', (e) => { try { process.stderr.write('[ai-employees] pg idle client error: ' + (e && e.message ? e.message : e) + '\n'); } catch {} });
    }
    await this.migrate();
    return this;
  }

  // 把 SQL 里的 ? 占位符换成 PostgreSQL 的 $1, $2 ...
  _sql(sql) {
    if (this.client !== 'pg') return sql;
    let i = 0;
    return sql.replace(/\?/g, () => `$${++i}`);
  }

  async all(sql, params = []) {
    const text = this._sql(sql);
    if (this.client === 'mysql') {
      const [rows] = await this.pool.query(text, params);
      return Array.isArray(rows) ? rows : [];
    }
    const r = await this.pool.query(text, params);
    return r.rows || [];
  }

  async get(sql, params = []) {
    const rows = await this.all(sql, params);
    return rows[0] || null;
  }

  async run(sql, params = []) {
    const text = this._sql(sql);
    if (this.client === 'mysql') {
      const [res] = await this.pool.query(text, params);
      return { affectedRows: res.affectedRows || 0, insertId: res.insertId };
    }
    const r = await this.pool.query(text, params);
    return { affectedRows: r.rowCount || 0, insertId: null };
  }

  async upsertState(data, updatedAt) {
    if (this.client === 'mysql') {
      await this.run(
        'INSERT INTO aie_state (id, data, version, updated_at) VALUES (1, ?, 1, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), version = version + 1, updated_at = VALUES(updated_at)',
        [data, updatedAt],
      );
    } else {
      await this.run(
        'INSERT INTO aie_state (id, data, version, updated_at) VALUES (1, ?, 1, ?) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, version = aie_state.version + 1, updated_at = EXCLUDED.updated_at',
        [data, updatedAt],
      );
    }
  }

  async upsertSecret(k, valueEnc, updatedAt) {
    if (this.client === 'mysql') {
      await this.run('INSERT INTO aie_secrets (k, value_enc, updated_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE value_enc = VALUES(value_enc), updated_at = VALUES(updated_at)', [k, valueEnc, updatedAt]);
    } else {
      await this.run('INSERT INTO aie_secrets (k, value_enc, updated_at) VALUES (?, ?, ?) ON CONFLICT (k) DO UPDATE SET value_enc = EXCLUDED.value_enc, updated_at = EXCLUDED.updated_at', [k, valueEnc, updatedAt]);
    }
  }

  async migrate() {
    const statements = this.client === 'mysql' ? MYSQL_SCHEMA : PG_SCHEMA;
    for (const sql of statements) {
      try { await this.run(sql); } catch (e) {
        // 并发启动时 CREATE TABLE IF NOT EXISTS / 索引已存在可能报错，忽略“已存在”类错误
        if (!/already exists|duplicate|exists/i.test(String(e?.message || e))) throw e;
      }
    }
  }

  async close() {
    if (!this.pool) return;
    try { await this.pool.end(); } catch {}
    this.pool = null;
  }
}

export async function openDatabase(cfg) {
  const db = new Database(cfg);
  await db.connect();
  return db;
}
