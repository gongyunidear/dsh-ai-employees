// 兼容性回归测试：防止升级 DSH 后插件因 engines.dsh 被拒载而“从侧栏消失”。
// 背景：DSH 在加载插件前用 semver 校验 package.json 的 engines.dsh；
// 一旦声明了上界（如 ^0.3.0-rc.5 或 ^0.4.0-rc.1），下一个次版本就会被判为不兼容而停用整个插件。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('engines.dsh 只设下界、不设上界：后续 0.x / 1.x 升级不会被判为不兼容', () => {
  const range = pkg.engines?.dsh;
  assert.equal(typeof range, 'string', 'package.json 必须声明 engines.dsh');
  assert.ok(range.trim().length > 0, 'engines.dsh 不能为空（空范围会拒绝所有版本）');
  assert.ok(!range.startsWith('workspace:'), 'engines.dsh 不支持 workspace: 协议');
  // 不允许任何形式的上界：<、<=、^、~、x 范围（0.x 的 ^ 只接受当前次版本）
  assert.doesNotMatch(range, /<|\^|~|\.x|\*/, `engines.dsh 不应带上界：${range}`);
  // 下界必须是带预发布后缀的精确版本，否则预发布版 DSH 会被误拒
  assert.match(range, /^>=\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/, `engines.dsh 应形如 >=0.3.0-rc.5：${range}`);
});

test('engines.dsh 的下界不高于当前已适配的 DSH 版本，并覆盖 0.4.0-rc.1 及以后', () => {
  const lower = pkg.engines.dsh.replace(/^>=/, '');
  const cmp = (a, b) => {
    const parse = (v) => {
      const [core, pre = ''] = v.split('-');
      return { nums: core.split('.').map(Number), pre: pre ? pre.split('.') : [] };
    };
    const pa = parse(a), pb = parse(b);
    for (let i = 0; i < 3; i++) if (pa.nums[i] !== pb.nums[i]) return pa.nums[i] - pb.nums[i];
    if (!pa.pre.length && !pb.pre.length) return 0;
    if (!pa.pre.length) return 1;
    if (!pb.pre.length) return -1;
    for (let i = 0; i < Math.max(pa.pre.length, pb.pre.length); i++) {
      const x = pa.pre[i], y = pb.pre[i];
      if (x === undefined) return -1;
      if (y === undefined) return 1;
      if (x === y) continue;
      const nx = Number(x), ny = Number(y);
      if (!Number.isNaN(nx) && !Number.isNaN(ny)) return nx - ny;
      return x < y ? -1 : 1;
    }
    return 0;
  };
  // 已适配的最低版本（0.3.0-rc.5）与本次事故版本（0.4.0-rc.1）都必须满足下界
  assert.ok(cmp(lower, '0.3.0-rc.5') <= 0, `下界 ${lower} 不应高于 0.3.0-rc.5`);
  assert.ok(cmp(lower, '0.4.0-rc.1') <= 0, `下界 ${lower} 不应高于 0.4.0-rc.1`);
});

test('插件不直接依赖任何 @deepseek-ai 运行时包，因此放宽版本范围不会引入隐式 API 依赖', () => {
  const deps = { ...pkg.dependencies, ...pkg.peerDependencies };
  const dshDeps = Object.keys(deps).filter((k) => k === '@deepseek-ai/dsh' || k.startsWith('@deepseek-ai/dsh-'));
  assert.deepEqual(dshDeps, [], '若新增了 DSH 包依赖，需要重新评估兼容范围');
});
