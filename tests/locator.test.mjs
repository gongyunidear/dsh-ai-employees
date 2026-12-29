// 界面定位（10-locator.js）的纯函数测试：不需要浏览器，用假的 DOM 元素验证「指到哪 → 生成什么定位块」。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'src', 'client', '10-locator.js'), 'utf8');

function loadLocator() {
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    AIE_PANEL_ID: 'ai-employees',
    aieLayout: null,
    aieBridge: null,
    aieCopy: async () => true,
    h: () => null,
    useState: () => [null, () => {}],
    useEffect: () => {},
    useRef: () => ({ current: null }),
    useCallback: (fn) => fn,
    document: undefined,
    window: undefined,
  };
  vm.createContext(sandbox);
  vm.runInContext(source + '\n;globalThis.__out = { aieLocatorFormatMessage, aieLocatorTitle, aieLocatorDescribe, aieLocatorTrim, aieLocatorStore, aieLocatorClose, aieLocatorGet };', sandbox);
  return sandbox.__out;
}

const snap = {
  trail: [
    { anchor: 'employee', label: '员工工作台 · 采购专员' },
    { anchor: 'tab/sop', label: 'SOP 作业指导书' },
  ],
  target: { tag: 'button', role: '', anchor: '', label: '编辑作业指导书', desc: '' },
  rect: { x: 100, y: 200, width: 120, height: 32 },
  point: { x: 150, y: 216 },
};

test('aieLocatorTitle：外→内用 › 连接，目标无锚点时补上自己的名字', () => {
  const loc = loadLocator();
  assert.equal(loc.aieLocatorTitle(snap), '员工工作台 · 采购专员 › SOP 作业指导书 › 编辑作业指导书');
});

test('aieLocatorTitle：目标自己带锚点且与最内层相同，不重复', () => {
  const loc = loadLocator();
  const s = {
    trail: [{ anchor: 'lobby', label: '数字员工大厅' }, { anchor: 'lobby/settings', label: '企业与设置' }],
    target: { anchor: 'lobby/settings', label: '企业与设置' },
  };
  assert.equal(loc.aieLocatorTitle(s), '数字员工大厅 › 企业与设置');
});

test('aieLocatorFormatMessage：包含标题、指向、所在、功能、位置、用户说明', () => {
  const loc = loadLocator();
  const s = Object.assign({}, snap, {
    target: { tag: 'button', role: '', anchor: 'employee/onboarding', label: '上岗引导', desc: '生成上岗说明书并新建会话' },
  });
  const text = loc.aieLocatorFormatMessage(s, '这个按钮的字太小了');
  assert.match(text, /^【界面定位】/);
  assert.ok(text.includes('员工工作台 · 采购专员 › SOP 作业指导书'));
  assert.ok(text.includes('指向：button · 「上岗引导」 · 锚点 employee/onboarding'));
  assert.ok(text.includes('所在：员工工作台 · 采购专员 › SOP 作业指导书'));
  assert.ok(text.includes('功能：生成上岗说明书并新建会话'));
  assert.ok(text.includes('位置：屏幕 (150, 216) · 元素框 120×32 @ (100, 200)'));
  assert.ok(text.includes('我的说明：这个按钮的字太小了'));
});

test('aieLocatorFormatMessage：说明可留空，多行说明缩进保留', () => {
  const loc = loadLocator();
  const empty = loc.aieLocatorFormatMessage(snap, '   ');
  assert.ok(!empty.includes('我的说明：'));
  const multi = loc.aieLocatorFormatMessage(snap, '第一行\n第二行');
  assert.ok(multi.includes('我的说明：第一行\n  第二行'));
});

test('aieLocatorDescribe：取元素链上的锚点，取字段标签，算元素框', () => {
  const loc = loadLocator();
  function el(tag, attrs, parent) {
    return {
      tagName: tag.toUpperCase(),
      parentElement: parent || null,
      attrs: attrs || {},
      getAttribute(k) { return this.attrs[k] === undefined ? null : this.attrs[k]; },
      closest(sel) {
        if (sel === '.aie-root') {
          let n = this;
          while (n) { if (n.attrs && n.attrs['data-aie-root']) return n; n = n.parentElement; }
          return null;
        }
        if (sel === '.aie-field') {
          let n = this;
          while (n) { if (n.attrs && n.attrs['data-aie-field']) return n; n = n.parentElement; }
          return null;
        }
        return null;
      },
      getBoundingClientRect() { return this.rect || { left: 0, top: 0, width: 0, height: 0 }; },
    };
  }
  const rootEl = el('div', { 'data-aie-root': '1', 'data-aie-anchor': 'employee', 'data-aie-label': '员工工作台 · 采购专员' });
  const tab = el('div', { 'data-aie-anchor': 'tab/sop', 'data-aie-label': 'SOP 作业指导书' }, rootEl);
  const input = el('input', { placeholder: '请输入规则' }, tab);
  const field = el('div', { 'data-aie-field': '1' }, tab);
  field.querySelector = () => ({ textContent: '栏目填写规则' });
  input.parentElement = field;

  const s = loc.aieLocatorDescribe(input, 12, 34);
  // 结构来自 vm 沙箱，跨 realm 的数组原型不同，按 JSON 比较
  assert.equal(JSON.stringify(s.trail), JSON.stringify([
    { anchor: 'employee', label: '员工工作台 · 采购专员' },
    { anchor: 'tab/sop', label: 'SOP 作业指导书' },
  ]));
  assert.equal(s.target.tag, 'input');
  assert.equal(s.target.label, '栏目填写规则（请输入规则）');
  assert.equal(JSON.stringify(s.point), JSON.stringify({ x: 12, y: 34 }));

  const outside = el('div', {}, null);
  assert.equal(loc.aieLocatorDescribe(outside, 0, 0), null);

  // 指到按钮里的文字/图标：沿用按钮的锚点与功能说明，标题不再重复最后一段
  const btn = el('button', { 'data-aie-anchor': 'lobby/settings', 'data-aie-label': '企业与设置', 'data-aie-desc': '修改模板企业信息' }, rootEl);
  const span = el('span', {}, btn);
  span.textContent = '企业与设置';
  const s2 = loc.aieLocatorDescribe(span, 5, 6);
  assert.equal(s2.target.anchor, 'lobby/settings');
  assert.equal(s2.target.desc, '修改模板企业信息');
  assert.equal(loc.aieLocatorTitle(s2), '员工工作台 · 采购专员 › 企业与设置');

  // 祖先没有功能说明时不编造
  const btn2 = el('button', { 'data-aie-anchor': 'lobby/back', 'data-aie-label': '返回会话' }, rootEl);
  const span2 = el('span', {}, btn2);
  span2.textContent = '返回会话';
  const s3 = loc.aieLocatorDescribe(span2, 5, 6);
  assert.equal(s3.target.anchor, 'lobby/back');
  assert.equal(s3.target.desc, '');
});

test('aieLocatorTrim：折叠空白并按长度截断', () => {
  const loc = loadLocator();
  assert.equal(loc.aieLocatorTrim('  a   b  ', 10), 'a b');
  assert.equal(loc.aieLocatorTrim('1234567890', 5), '1234…');
  assert.equal(loc.aieLocatorTrim(null, 5), '');
});
