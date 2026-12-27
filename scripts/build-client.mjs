// 把 src/client/*.js 按文件名顺序拼成 DSH 客户端插件包（单文件、无构建依赖、无 JSX）。
// 用法：node scripts/build-client.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "src", "client");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
const body = files
  .map((f) => `    // ---- ${f} ----\n` + fs.readFileSync(path.join(dir, f), "utf8").replace(/^/gm, "    "))
  .join("\n");
const out = `// 由 scripts/build-client.mjs 生成，请改 src/client/*.js 后重新构建。\nwindow.__ModuleLoader__.load({\n  id: "dsh-ai-employees",\n  factory: (require) => {\n    var module = { exports: {} };\n    var exports = module.exports;\n    const React = require("react");\n    const h = React.createElement;\n    const { useState, useEffect, useCallback, useMemo, useRef } = React;\n${body}\n    exports.apply = aieApply;\n    exports.inject = aieInject;\n    return module.exports;\n  },\n});\n`;
fs.writeFileSync(path.join(root, "client.js"), out);
console.log(`built client.js: ${out.length} chars from ${files.length} parts (${files.join(", ")})`);
