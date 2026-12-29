// 凭据加密与口令哈希。
// - 业务系统密码/令牌用 AES-256-GCM 加密后写入数据库 aie_secrets 表；
// - 主密钥来自环境变量 AIE_MASTER_KEY（32 字节 base64/hex）或本机 ~/.dsh/ai-employees/master.key（0600，首次自动生成）；
// - 登录口令用 scrypt + 随机盐哈希，永不明文存储。
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { configDir } from './db.js';

let cachedKey = null;

export function masterKey() {
  if (cachedKey) return cachedKey;
  const env = process.env.AIE_MASTER_KEY;
  if (env) {
    const buf = /^[0-9a-fA-F]{64}$/.test(env.trim()) ? Buffer.from(env.trim(), 'hex') : Buffer.from(env.trim(), 'base64');
    if (buf.length !== 32) throw new Error('AIE_MASTER_KEY 必须是 32 字节（base64 或 64 位 hex）');
    cachedKey = buf;
    return cachedKey;
  }
  const file = path.join(configDir(), 'master.key');
  try {
    const raw = fs.readFileSync(file, 'utf8').trim();
    const buf = Buffer.from(raw, 'base64');
    if (buf.length === 32) { cachedKey = buf; return cachedKey; }
  } catch {}
  const buf = crypto.randomBytes(32);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, buf.toString('base64'), { encoding: 'utf8', mode: 0o600 });
  try { fs.chmodSync(file, 0o600); } catch {}
  cachedKey = buf;
  return cachedKey;
}

export function resetMasterKeyCache() { cachedKey = null; }

export function encryptSecret(plain, key = masterKey()) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(String(plain), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${enc.toString('base64')}`;
}

export function decryptSecret(payload, key = masterKey()) {
  const parts = String(payload || '').split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') throw new Error('凭据格式无法识别');
  const iv = Buffer.from(parts[1], 'base64');
  const tag = Buffer.from(parts[2], 'base64');
  const enc = Buffer.from(parts[3], 'base64');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
}

// ---------- 口令哈希（scrypt） ----------
const SCRYPT_N = 16384, SCRYPT_R = 8, SCRYPT_P = 1, KEY_LEN = 32;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, KEY_LEN, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password, stored) {
  try {
    const parts = String(stored || '').split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
    const N = Number(parts[1]), r = Number(parts[2]), p = Number(parts[3]);
    const salt = Buffer.from(parts[4], 'base64');
    const expected = Buffer.from(parts[5], 'base64');
    const actual = crypto.scryptSync(String(password), salt, expected.length, { N, r, p });
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch { return false; }
}

export function sha256(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex');
}

export function newToken() {
  return crypto.randomBytes(32).toString('base64url');
}

export function validatePasswordPolicy(password) {
  const p = String(password || '');
  if (p.length < 8) return '密码至少 8 位';
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) return '密码需同时包含字母和数字';
  return null;
}
