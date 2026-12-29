// 由 scripts/build-client.mjs 生成，请改 src/client/*.js 后重新构建。
window.__ModuleLoader__.load({
  id: "dsh-ai-employees",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    const React = require("react");
    const h = React.createElement;
    const { useState, useEffect, useCallback, useMemo, useRef } = React;
    // ---- 01-core.js ----
    // ============================================================
    // 01-core.js — 主题、图标、基础组件与工具
    // 所有样式走 DSH 主题 token（--dsw-alias-*），深色/浅色自动适配。
    // ============================================================
    
    const AIE_PANEL_ID = 'ai-employees';
    const AIE_VIEW_KEY = 'dsh-ai-employees:view';
    
    const AIE_CSS = `
    .aie-root{height:100%;overflow-y:auto;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.6;box-sizing:border-box}
    .aie-root *{box-sizing:border-box}
    .aie-wrap{max-width:1080px;margin:0 auto;padding:26px 30px 72px}
    .aie-topbar{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:18px}
    .aie-title{margin:0;font-size:20px;font-weight:650;letter-spacing:.2px}
    .aie-subtitle{color:var(--dsw-alias-label-secondary);font-size:12.5px;margin-top:3px}
    .aie-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:16px 18px}
    .aie-card-flat{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px 14px}
    .aie-card-hover{transition:border-color .15s,background .15s}
    .aie-card-hover:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 3%,var(--dsw-alias-bg-layer-1))}
    .aie-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:12.5px;font-family:inherit;cursor:pointer;white-space:nowrap;transition:background .12s,border-color .12s,opacity .12s;flex:none}
    .aie-btn:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3)}
    .aie-btn:disabled{opacity:.42;cursor:not-allowed}
    .aie-btn-sm{height:26px;padding:0 9px;font-size:12px;border-radius:7px}
    .aie-btn-primary{background:var(--dsw-alias-brand-primary);border-color:transparent;color:#fff;font-weight:550}
    .aie-btn-primary:hover{background:var(--dsw-alias-button-primary-hover,color-mix(in srgb,var(--dsw-alias-brand-primary) 85%,#000));border-color:transparent}
    .aie-btn-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary)}
    .aie-btn-ghost:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:transparent}
    .aie-btn-outline{background:transparent}
    .aie-btn-danger{background:transparent;border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l2));color:var(--dsw-alias-state-error-primary)}
    .aie-btn-danger:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);border-color:var(--dsw-alias-state-error-primary)}
    .aie-btn-danger-solid{background:var(--dsw-alias-state-error-primary);border-color:transparent;color:#fff}
    .aie-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:none}
    .aie-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
    .aie-badge{display:inline-flex;align-items:center;gap:4px;font-size:11px;line-height:18px;padding:0 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);white-space:nowrap}
    .aie-badge-green{background:color-mix(in srgb,#16a34a 13%,transparent);color:color-mix(in srgb,#16a34a 78%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#16a34a 32%,transparent)}
    .aie-badge-amber{background:color-mix(in srgb,#d97706 14%,transparent);color:color-mix(in srgb,#d97706 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#d97706 34%,transparent)}
    .aie-badge-blue{background:color-mix(in srgb,#2563eb 13%,transparent);color:color-mix(in srgb,#2563eb 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#2563eb 32%,transparent)}
    .aie-badge-violet{background:color-mix(in srgb,#7c3aed 13%,transparent);color:color-mix(in srgb,#7c3aed 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#7c3aed 32%,transparent)}
    .aie-badge-red{background:color-mix(in srgb,#dc2626 12%,transparent);color:color-mix(in srgb,#dc2626 80%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#dc2626 32%,transparent)}
    .aie-badge-brand{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent);color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,transparent)}
    .aie-tone-teal{background:color-mix(in srgb,#14b8a6 16%,transparent);color:color-mix(in srgb,#0d9488 78%,var(--dsw-alias-label-primary))}
    .aie-tone-amber{background:color-mix(in srgb,#f59e0b 18%,transparent);color:color-mix(in srgb,#b45309 80%,var(--dsw-alias-label-primary))}
    .aie-tone-blue{background:color-mix(in srgb,#3b82f6 16%,transparent);color:color-mix(in srgb,#1d4ed8 80%,var(--dsw-alias-label-primary))}
    .aie-tone-violet{background:color-mix(in srgb,#8b5cf6 16%,transparent);color:color-mix(in srgb,#6d28d9 80%,var(--dsw-alias-label-primary))}
    .aie-avatar{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;letter-spacing:.5px;flex:none}
    .aie-avatar-lg{width:54px;height:54px;border-radius:14px;font-size:18px}
    .aie-avatar-sm{width:30px;height:30px;border-radius:9px;font-size:12px}
    .aie-grid{display:grid;gap:14px}
    .aie-grid-2{grid-template-columns:repeat(auto-fill,minmax(440px,1fr))}
    .aie-row{display:flex;align-items:center;gap:8px;min-width:0}
    .aie-wrap-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    .aie-col{display:flex;flex-direction:column;gap:8px;min-width:0}
    .aie-grow{flex:1;min-width:0}
    .aie-between{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
    .aie-muted{color:var(--dsw-alias-label-secondary)}
    .aie-dim{color:var(--dsw-alias-label-tertiary)}
    .aie-small{font-size:12px}
    .aie-strong{font-weight:600}
    .aie-section-title{font-size:13px;font-weight:600;margin:0 0 8px}
    .aie-tag{display:inline-flex;align-items:center;font-size:11px;padding:0 7px;line-height:19px;border-radius:5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
    .aie-field{display:flex;flex-direction:column;gap:4px;min-width:0}
    .aie-field-label{font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:500}
    .aie-field-hint{font-size:11.5px;color:var(--dsw-alias-label-tertiary)}
    .aie-req{color:var(--dsw-alias-state-error-primary)}
    .aie-input,.aie-textarea,.aie-select{width:100%;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:6px 9px;color:var(--dsw-alias-label-primary);font-size:12.5px;font-family:inherit;line-height:1.55;outline:none;transition:border-color .12s,box-shadow .12s}
    .aie-input:focus,.aie-textarea:focus,.aie-select:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent)}
    .aie-textarea{resize:vertical;min-height:60px}
    .aie-input[readonly],.aie-textarea[readonly]{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary)}
    .aie-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px}
    .aie-pre{white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.65;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);padding:10px 12px;border-radius:8px;margin:0;max-height:46vh;overflow:auto}
    .aie-table{width:100%;border-collapse:collapse;font-size:12.5px}
    .aie-table th{text-align:left;font-weight:500;color:var(--dsw-alias-label-secondary);font-size:11.5px;padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l2);white-space:nowrap;background:var(--dsw-alias-bg-layer-2)}
    .aie-table td{padding:7px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);vertical-align:top;word-break:break-word}
    .aie-table tr:last-child td{border-bottom:none}
    .aie-table-wrap{border:1px solid var(--dsw-alias-border-l1);border-radius:9px;overflow:hidden}
    .aie-tabs{display:flex;gap:2px;border-bottom:1px solid var(--dsw-alias-border-l2);margin:16px 0 16px;overflow-x:auto}
    .aie-tab{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border:none;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12.5px;font-family:inherit;cursor:pointer;border-bottom:2px solid transparent;white-space:nowrap;margin-bottom:-1px}
    .aie-tab:hover{color:var(--dsw-alias-label-primary)}
    .aie-tab-active{color:var(--dsw-alias-label-primary);font-weight:600;border-bottom-color:var(--dsw-alias-brand-primary)}
    .aie-tab-count{font-size:10.5px;line-height:16px;padding:0 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1)}
    .aie-tab-count-warn{background:color-mix(in srgb,#d97706 16%,transparent);color:color-mix(in srgb,#d97706 80%,var(--dsw-alias-label-primary));border-color:transparent}
    .aie-modal-mask{position:fixed;inset:0;background:rgba(0,0,0,.46);display:flex;align-items:center;justify-content:center;z-index:1000;padding:24px}
    .aie-modal{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l3);border-radius:14px;width:min(760px,100%);max-height:90vh;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.35)}
    .aie-modal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;border-bottom:1px solid var(--dsw-alias-border-l2);font-weight:600;font-size:14.5px}
    .aie-modal-body{padding:16px 18px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:12px}
    .aie-modal-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--dsw-alias-border-l2);flex-wrap:wrap}
    .aie-toast{position:fixed;left:50%;bottom:34px;transform:translateX(-50%);z-index:2000;padding:9px 16px;border-radius:10px;background:var(--dsw-alias-toast-bg,#1f2937);color:var(--dsw-alias-toast-label,#fff);font-size:12.5px;box-shadow:0 10px 30px rgba(0,0,0,.28);max-width:72vw}
    .aie-toast-error{background:var(--dsw-alias-state-error-primary);color:#fff}
    .aie-note{display:flex;gap:8px;align-items:flex-start;padding:9px 12px;border-radius:9px;font-size:12px;line-height:1.6;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
    .aie-note-warn{background:color-mix(in srgb,#d97706 10%,transparent);border-color:color-mix(in srgb,#d97706 30%,transparent);color:color-mix(in srgb,#d97706 55%,var(--dsw-alias-label-primary))}
    .aie-note-ok{background:color-mix(in srgb,#16a34a 10%,transparent);border-color:color-mix(in srgb,#16a34a 30%,transparent);color:color-mix(in srgb,#16a34a 55%,var(--dsw-alias-label-primary))}
    .aie-note-err{background:color-mix(in srgb,#dc2626 9%,transparent);border-color:color-mix(in srgb,#dc2626 30%,transparent);color:color-mix(in srgb,#dc2626 62%,var(--dsw-alias-label-primary))}
    .aie-note-info{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent)}
    .aie-empty{border:1px dashed var(--dsw-alias-border-l3);border-radius:10px;padding:22px 16px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12.5px}
    .aie-emp-card{display:flex;flex-direction:column;gap:10px;cursor:pointer}
    .aie-step{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:10px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);font-size:12px}
    .aie-step-num{width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 15%,transparent);color:var(--dsw-alias-brand-primary);flex:none}
    .aie-step-done .aie-step-num{background:color-mix(in srgb,#16a34a 18%,transparent);color:color-mix(in srgb,#16a34a 80%,var(--dsw-alias-label-primary))}
    .aie-skill-card{display:flex;flex-direction:column;gap:10px}
    .aie-clickable{cursor:pointer}
    .aie-link{color:var(--dsw-alias-brand-primary);text-decoration:none;word-break:break-all}
    .aie-link:hover{text-decoration:underline}
    .aie-flow{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:16px}
    .aie-hero{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
    .aie-trigger{display:flex;align-items:center;gap:8px;padding:8px 11px;border-radius:10px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);cursor:pointer;font-size:12px}
    .aie-trigger:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l2))}
    .aie-score{font-size:30px;font-weight:700;line-height:1}
    .aie-check{color:var(--dsw-alias-state-success-primary)}
    .aie-cross{color:var(--dsw-alias-state-error-primary)}
    .aie-loc-root{position:fixed;inset:0;z-index:3000;pointer-events:none;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-primary)}
    .aie-loc-root *{box-sizing:border-box}
    .aie-loc-shield{position:absolute;inset:0;pointer-events:auto;cursor:crosshair;background:transparent}
    .aie-loc-box{position:absolute;border:2px solid #2563eb;border-radius:6px;background:color-mix(in srgb,#2563eb 8%,transparent);box-shadow:0 0 0 2px color-mix(in srgb,#2563eb 22%,transparent);pointer-events:none}
    .aie-loc-tag{position:absolute;max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:3px 8px;border-radius:6px;background:#2563eb;color:#fff;font-size:11.5px;font-weight:550;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.25)}
    .aie-loc-panel{position:absolute;right:22px;bottom:22px;width:min(470px,calc(100vw - 44px));display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-radius:14px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l3);box-shadow:0 18px 50px rgba(0,0,0,.32);pointer-events:auto}
    .aie-loc-kicker{font-size:11px;font-weight:650;letter-spacing:.4px;color:var(--dsw-alias-brand-primary)}
    .aie-loc-title{font-size:13.5px;font-weight:600;line-height:1.5;word-break:break-word}
    .aie-loc-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);word-break:break-word}
    .aie-loc-note{min-height:58px}
    .aie-auth{max-width:420px;margin:48px auto;padding:0 16px}
    .aie-auth-card{display:flex;flex-direction:column;gap:14px;padding:24px 26px}
    .aie-auth-title{font-size:18px;font-weight:650;margin:0}
    .aie-auth-sub{color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.7}
    .aie-auth-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
    .aie-userbar{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap;padding:8px 12px;margin-bottom:12px;border-radius:10px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
    .aie-role-check{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
    .aie-check-row{display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer}
    .aie-perm-list{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
    `;
    
    let aieStylesReady = false;
    function aieEnsureStyles() {
      if (aieStylesReady || typeof document === 'undefined') return;
      const id = 'dsh-ai-employees/styles';
      let tag = document.querySelector('style[data-plugin-css="' + id + '"]');
      if (!tag) {
        tag = document.createElement('style');
        tag.dataset.plugin = 'dsh-ai-employees';
        tag.dataset.pluginCss = id;
        document.head.appendChild(tag);
      }
      tag.textContent = AIE_CSS;
      aieStylesReady = true;
    }
    
    // ---------- 图标（20×20 线性，currentColor） ----------
    const AIE_ICONS = {
      plus: ['M10 4v12M4 10h12'],
      check: ['M4.5 10.5l3.5 3.5 7.5-8'],
      x: ['M5 5l10 10M15 5L5 15'],
      back: ['M11.5 4.5L6 10l5.5 5.5'],
      chevronRight: ['M8 5l5 5-5 5'],
      chevronDown: ['M5 8l5 5 5-5'],
      play: ['M6.5 4.2l9 5.8-9 5.8z'],
      edit: ['M4 16h3l8.5-8.5-3-3L4 13v3z', 'M11 5.5l3 3'],
      trash: ['M4.5 6.5h11', 'M8 6.5v-2h4v2', 'M6 6.5l.7 9.5h6.6l.7-9.5', 'M8.5 9.5v4', 'M11.5 9.5v4'],
      refresh: ['M15.8 10a5.8 5.8 0 1 1-1.7-4.1', 'M15.8 3.8v3.4h-3.4'],
      settings: ['M10 7.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z', 'M10 2.6v1.7M10 15.7v1.7M2.6 10h1.7M15.7 10h1.7M4.8 4.8l1.2 1.2M14 14l1.2 1.2M15.2 4.8L14 6M6 14l-1.2 1.2'],
      copy: ['M7.5 7.5h8v9h-8z', 'M12.5 7.5V4h-8v9h3'],
      send: ['M17 3L9.5 10.5', 'M17 3l-5.5 14-3-6-6-3z'],
      bolt: ['M11 2.5L4.5 11.5H10L9 17.5l6.5-9H10z'],
      shield: ['M10 2.8l6 2.2v4.4c0 3.6-2.4 6.4-6 7.8-3.6-1.4-6-4.2-6-7.8V5z', 'M7.2 10l2 2 3.6-3.8'],
      book: ['M4 4.5h5a2 2 0 0 1 2 2v9a1.5 1.5 0 0 0-1.5-1.5H4z', 'M17 4.5h-5a2 2 0 0 0-2 2v9a1.5 1.5 0 0 1 1.5-1.5H17z'],
      plug: ['M7 3v4M13 3v4M5 7h10v3a5 5 0 0 1-10 0z', 'M10 15v2.6'],
      sparkles: ['M10 3l1.4 4.1L15.5 8.5l-4.1 1.4L10 14l-1.4-4.1L4.5 8.5l4.1-1.4z', 'M15.5 13.2l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z'],
      clock: ['M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M10 6v4l2.8 1.6'],
      alert: ['M10 3l7.5 13h-15z', 'M10 8v3.5', 'M10 13.7v.4'],
      info: ['M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M10 9v4.5', 'M10 6.3v.4'],
      users: ['M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', 'M3 16.5c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5', 'M13 4.4a2.5 2.5 0 0 1 0 4.7', 'M15 12.3c1.2.7 2 2 2 3.6'],
      target: ['M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', 'M10 9.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z'],
      download: ['M10 3v9', 'M6 8.5l4 4 4-4', 'M4 16.5h12'],
      history: ['M4 10a6 6 0 1 0 1.8-4.3', 'M4 4v3.2h3.2', 'M10 6.6V10l2.6 1.5'],
      file: ['M5 3h6.5L15 6.5V17H5z', 'M11.5 3v3.5H15'],
    };
    
    function AieIcon({ name, size = 16, className }) {
      const paths = AIE_ICONS[name] || AIE_ICONS.dot || [];
      return h('svg', {
        width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
        className, 'aria-hidden': true, style: { flexShrink: 0, display: 'inline-block' },
      }, paths.map((d, i) => h('path', { key: i, d })));
    }
    
    function AieBtn({ children, kind = 'default', size, icon, iconRight, onClick, disabled, title, type = 'button', style, className, anchor, label, desc }) {
      const cls = 'aie-btn aie-btn-' + kind + (size === 'sm' ? ' aie-btn-sm' : '') + (className ? ' ' + className : '');
      const attrs = { type, title, disabled, onClick, className: cls, style };
      if (anchor) attrs['data-aie-anchor'] = anchor;
      if (label) attrs['data-aie-label'] = label;
      if (desc) attrs['data-aie-desc'] = desc;
      return h('button', attrs,
        icon ? h(AieIcon, { name: icon, size: size === 'sm' ? 13 : 15 }) : null,
        children != null && children !== '' ? h('span', null, children) : null,
        iconRight ? h(AieIcon, { name: iconRight, size: 14 }) : null);
    }
    
    function AieBadge({ children, tone, style }) {
      return h('span', { className: 'aie-badge' + (tone ? ' aie-badge-' + tone : ''), style }, children);
    }
    
    function AieField({ label, hint, required, children, style }) {
      return h('div', { className: 'aie-field', style },
        label ? h('span', { className: 'aie-field-label' }, label, required ? h('span', { className: 'aie-req' }, ' *') : null) : null,
        children,
        hint ? h('span', { className: 'aie-field-hint' }, hint) : null);
    }
    
    function AieInput({ value, onChange, placeholder, type = 'text', mono, readOnly, style, min, max, onKeyDown }) {
      return h('input', {
        className: 'aie-input' + (mono ? ' aie-mono' : ''), type, value: value == null ? '' : value,
        placeholder, readOnly, min, max, style, onKeyDown,
        onChange: (e) => onChange && onChange(e.target.value),
      });
    }
    
    function AieTextarea({ value, onChange, rows = 3, placeholder, mono, readOnly, style }) {
      return h('textarea', {
        className: 'aie-textarea' + (mono ? ' aie-mono' : ''), rows, value: value == null ? '' : value,
        placeholder, readOnly, style, onChange: (e) => onChange && onChange(e.target.value),
      });
    }
    
    function AieSelect({ value, onChange, options, style }) {
      return h('select', { className: 'aie-select', value, style, onChange: (e) => onChange && onChange(e.target.value) },
        (options || []).map((o) => h('option', { key: o.value, value: o.value }, o.label)));
    }
    
    function AieEmpty({ children }) {
      return h('div', { className: 'aie-empty' }, children);
    }
    
    function AieAvatar({ employee, size = 'md', style }) {
      const cls = 'aie-avatar' + (size === 'lg' ? ' aie-avatar-lg' : size === 'sm' ? ' aie-avatar-sm' : '') + ' aie-tone-' + (employee.tone || 'blue');
      return h('div', { className: cls, style }, employee.initials || (employee.name || '?').slice(0, 2));
    }
    
    function AieModal({ title, onClose, children, footer, width, anchor, label, desc }) {
      useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [onClose]);
      return h('div', { className: 'aie-modal-mask', onMouseDown: (e) => { if (e.target === e.currentTarget && onClose) onClose(); } },
        h('div', { className: 'aie-modal', style: width ? { width } : undefined, role: 'dialog', 'aria-modal': 'true', 'data-aie-anchor': anchor || 'modal', 'data-aie-label': label || (typeof title === 'string' ? title : '弹窗'), 'data-aie-desc': desc || '' },
          h('div', { className: 'aie-modal-head' },
            h('div', { className: 'aie-row' }, title),
            h('button', { className: 'aie-icon-btn', onClick: onClose, title: '关闭', type: 'button' }, h(AieIcon, { name: 'x', size: 16 }))),
          h('div', { className: 'aie-modal-body' }, children),
          footer ? h('div', { className: 'aie-modal-foot' }, footer) : null));
    }
    
    function AieConfirmBtn({ label, confirmLabel, onConfirm, kind = 'ghost', icon, disabled, size }) {
      const [armed, setArmed] = useState(false);
      useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
      return h(AieBtn, {
        kind: armed ? 'danger-solid' : kind, size, icon: armed ? 'alert' : icon, disabled,
        onClick: () => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); },
      }, armed ? (confirmLabel || ('确认' + label + '？')) : label);
    }
    
    // ---------- 小工具 ----------
    function aieStatusTone(status) {
      switch (status) {
        case 'on_duty': case 'trained': case 'published': return 'green';
        case 'ready': case 'recorded': return 'blue';
        case 'tuned': case 'needs_retrain': return 'amber';
        default: return null;
      }
    }
    
    function aieFmtTime(iso) {
      if (!iso) return '—';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      const p = (n) => String(n).padStart(2, '0');
      return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }
    
    function aieFmtDateTime(iso) {
      if (!iso) return '—';
      const d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      const p = (n) => String(n).padStart(2, '0');
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }
    
    function aieLines(text) {
      return String(text == null ? '' : text).split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    }
    
    function aieCopy(text) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(() => true).catch(() => aieCopyFallback(text));
      } catch (e) {}
      return Promise.resolve(aieCopyFallback(text));
    }
    
    function aieCopyFallback(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    
    function aieUid(prefix) {
      return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }
    
    function aieGet(obj, path, fallback) {
      try {
        let cur = obj;
        for (const k of String(path).split('.')) { if (cur == null) return fallback; cur = cur[k]; }
        return cur === undefined ? fallback : cur;
      } catch (e) { return fallback; }
    }
    
    // ---------- 登录态（token 存 localStorage，随每个 API 请求以 Bearer 发送） ----------
    const AIE_TOKEN_KEY = 'dsh-ai-employees:token';
    function aieGetToken() { try { return localStorage.getItem(AIE_TOKEN_KEY) || ''; } catch (e) { return ''; } }
    function aieSetToken(t) { try { if (t) localStorage.setItem(AIE_TOKEN_KEY, t); else localStorage.removeItem(AIE_TOKEN_KEY); } catch (e) {} }
    
    // ---------- React Context ----------
    const AieCtx = React.createContext(null);
    function useAie() { return React.useContext(AieCtx); }
    
    // 权限小工具：组件里用 can('write') 判断按钮是否可用
    function aieCan(meta, perm) {
      const u = meta && meta.user;
      return !!(u && Array.isArray(u.permissions) && u.permissions.includes(perm));
    }
    
    // ---- 02-bridge.js ----
    // ============================================================
    // 02-bridge.js — 宿主 HTTP API 调用、会话桥（新建会话并发送上岗说明书）、apply()
    // ============================================================
    
    const AIE_API_BASE = '/ai-employees-api';
    
    let aieAuthListener = null;
    function aieOnUnauthorized(fn) { aieAuthListener = fn; }
    
    async function aieFetchJson(url, init) {
      const opts = Object.assign({ credentials: 'same-origin' }, init || {});
      const token = aieGetToken();
      const headers = Object.assign({}, opts.headers || {});
      if (token) headers.Authorization = 'Bearer ' + token;
      opts.headers = headers;
      const r = await fetch(url, opts);
      let data = null;
      try { data = await r.json(); } catch (e) {
        if (!r.ok) throw new Error('请求失败（HTTP ' + r.status + '）');
        throw new Error('服务返回的不是合法 JSON');
      }
      if (r.status === 401 && data && data.code === 'unauthorized') {
        aieSetToken('');
        if (aieAuthListener) { try { aieAuthListener(); } catch (e) {} }
      }
      if (!r.ok && data && data.ok !== false) throw new Error('请求失败（HTTP ' + r.status + '）');
      return data;
    }
    
    function aieApiGet(action, params) {
      const qs = new URLSearchParams(Object.assign({}, params || {}));
      const tail = qs.toString() ? '?' + qs.toString() : '';
      return aieFetchJson(AIE_API_BASE + '/' + encodeURIComponent(action) + tail, { method: 'GET' });
    }
    
    function aieApiPost(action, body) {
      return aieFetchJson(AIE_API_BASE + '/' + encodeURIComponent(action), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {}),
      });
    }
    
    // ---------- 会话桥：借宿主 sessions / conversation / workspaces / uiWorkspace ----------
    // 与 dsh-workflow-lite 的做法一致：新建会话 → 用标准输入框流程发送上岗说明书 → 跳到会话。
    function aieCreateBridge() {
      let services = null;
      let workspaces = null;
      let navigation = null;
      const bridge = {
        attach(sessions, conversation) { services = { sessions, conversation }; },
        detach() { services = null; },
        attachWorkspaces(w, ui) { workspaces = w || null; navigation = ui || null; },
        available() { return services !== null; },
        canCreate() { return services !== null; },
        async create(from, cwd) {
          const current = services;
          if (current === null) throw new Error('会话服务还没有就绪');
          const items = (workspaces && workspaces.list.getSnapshot().items) || [];
          const same = (a, b) => { if (!a || !b) return false; const n = (v) => String(v).replace(/[\\/]+$/u, '').replace(/\\/gu, '/').toLowerCase(); return n(a) === n(b); };
          const ws = (from ? items.find((it) => Array.isArray(it.sessionIds) && it.sessionIds.includes(from)) : null) || items.find((it) => same(it.path, cwd));
          if (ws) return current.sessions.create({ workspaceId: ws.workspaceId });
          if (!cwd) throw new Error('不知道当前会话在哪个工作区，没法新建会话');
          return current.sessions.create({ cwd });
        },
        open(session) {
          if (!navigation) return false;
          try { navigation.openSession(session); return true; } catch (e) { return false; }
        },
        currentSessionId() {
          if (services === null) return null;
          try {
            const list = services.sessions.list.getSnapshot();
            for (const id of list.ids) {
              const row = list.byId[id];
              if (row && row.retainedBy && row.retainedBy.mainView > 0) return id;
            }
            // 回退：取最近更新过的、不是子代理的主会话
            let best = null;
            for (const id of list.ids) {
              const row = list.byId[id];
              if (!row || row.subagent || row.blank) continue;
              if (!best || (row.updatedAt || 0) > (best.updatedAt || 0)) best = row;
            }
            return best ? best.id : null;
          } catch (e) {}
          return null;
        },
        // 上岗新建会话时要知道「本会话在哪个工作区」：会话 id 优先，其次会话行上的 cwd
        currentPlace() {
          const id = this.currentSessionId();
          let cwd = null;
          try {
            const row = id && services ? services.sessions.list.getSnapshot().byId[id] : null;
            cwd = (row && row.cwd) || null;
          } catch (e) {}
          return { sessionId: id || undefined, cwd: cwd || undefined };
        },
        // 把一段文字放进某个会话的输入框（不发送）。默认追加在已有草稿后面，避免冲掉用户正在写的内容。
        async draft(session, text, options) {
          const current = services;
          if (current === null) throw new Error('会话服务还没有就绪');
          const opts = options || {};
          let info = null;
          await current.sessions.using(session, { source: 'aiEmployees' }, async (ref) => {
            const input = current.conversation.input.for(ref.binding.ctx);
            const state = input.state;
            const snap = state.getSnapshot();
            if (snap.phase !== 'plain') throw new Error('会话输入框正在发送别的消息，请稍后再试');
            const existing = String(snap.draft || '');
            const next = (opts.append !== false && existing.trim() !== '')
              ? existing.replace(/\s+$/u, '') + '\n\n' + text
              : text;
            input.setDraft(next);
            try { if (input.actions && typeof input.actions.persistDraft === 'function') input.actions.persistDraft(); } catch (e) {}
            info = { text: next, appended: next !== text };
          });
          return info;
        },
        // 会话界面挂载后把草稿写回宿主存储（离开再回来时草稿还在）
        async persistDraft(session) {
          const current = services;
          if (current === null) return false;
          let ok = false;
          try {
            await current.sessions.using(session, { source: 'aiEmployees' }, async (ref) => {
              const input = current.conversation.input.for(ref.binding.ctx);
              try { if (input.actions && typeof input.actions.persistDraft === 'function') { input.actions.persistDraft(); ok = true; } } catch (e) {}
            });
          } catch (e) {}
          return ok;
        },
        async deliver(session, text) {
          const current = services;
          if (current === null) throw new Error('会话服务还没有就绪');
          const list = current.sessions.list;
          const stamp = () => { const r = list.getSnapshot().byId[session]; return r ? (r.updatedAt || 0) : 0; };
          const before = stamp();
          await current.sessions.using(session, { source: 'aiEmployees' }, async (ref) => {
            const input = current.conversation.input.for(ref.binding.ctx);
            const state = input.state;
            const until = (ok, ms) => new Promise((resolve) => {
              if (ok(state.getSnapshot())) return resolve(true);
              let off = () => {};
              const timer = setTimeout(() => { off(); resolve(false); }, ms);
              off = state.subscribe(() => { if (ok(state.getSnapshot())) { clearTimeout(timer); off(); resolve(true); } });
            });
            const snap = state.getSnapshot();
            if (snap.phase !== 'plain') throw new Error('会话输入框正在发送别的消息，请稍后再试');
            const kept = snap.draft;
            const restore = () => { if (kept && kept.trim() !== '') { try { input.setDraft(kept); } catch (e) {} } };
            input.setDraft(text);
            if (!(await until((s) => s.draft === text, 3000))) { restore(); throw new Error('上岗说明书没能放进会话输入框'); }
            input.submit();
            const sent = (await until((s) => s.phase !== 'plain' || s.draft !== text, 5000))
              && (await until((s) => s.phase === 'plain', 15000))
              && state.getSnapshot().draft !== text;
            if (!sent && state.getSnapshot().draft === text) { try { input.setDraft(''); } catch (e) {} }
            restore();
            if (!sent) throw new Error('上岗说明书没能发出去（输入框没有接收）');
            const reacted = await new Promise((resolve) => {
              if ((list.getSnapshot().byId[session] || {}).running === true || stamp() > before) return resolve(true);
              let off = () => {};
              const timer = setTimeout(() => { off(); resolve(false); }, 15000);
              off = list.subscribe(() => { const r = list.getSnapshot().byId[session]; if (r && (r.running === true || stamp() > before)) { clearTimeout(timer); off(); resolve(true); } });
            });
            if (!reacted) throw new Error('上岗说明书已发送，但会话还没有开始响应');
          });
        },
      };
      return bridge;
    }
    
    const aieBridge = aieCreateBridge();
    let aieLayout = null;
    function aieBackToConversation() {
      try { if (aieLayout && typeof aieLayout.selectPanel === 'function') { aieLayout.selectPanel(null); return true; } } catch (e) {}
      return false;
    }
    
    // ---------- 侧栏入口图标 ----------
    function AieSidebarIcon(props) {
      const size = (props && props.size) || 16;
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, style: { flexShrink: 0, display: 'block' } },
        h('rect', { x: 3, y: 6.5, width: 14, height: 10.5, rx: 3 }),
        h('path', { d: 'M10 3.2v3.3' }),
        h('circle', { cx: 10, cy: 2.6, r: 1.1 }),
        h('path', { d: 'M7 11.2v1.6M13 11.2v1.6M6.5 14.6h7' }),
        h('path', { d: 'M1.8 10.2v3M18.2 10.2v3' }));
    }
    
    // ---------- 插件入口 ----------
    const aieInject = ['slots', 'locale', 'connection'];
    
    function aieApply(ctx) {
      try { aieLayout = ctx.get('layout'); } catch (e) { aieLayout = null; }
      ctx.inject(['sessions', 'conversation'], (sub) => {
        try { aieBridge.attach(sub.get('sessions'), sub.get('conversation')); } catch (e) {}
        sub.effect(() => () => aieBridge.detach(), 'ai-employees: session bridge');
      });
      ctx.inject(['workspaces', 'uiWorkspace'], (sub) => {
        try { aieBridge.attachWorkspaces(sub.get('workspaces'), sub.get('uiWorkspace')); } catch (e) {}
        sub.effect(() => () => aieBridge.attachWorkspaces(null, null), 'ai-employees: workspace bridge');
      });
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: AIE_PANEL_ID,
        order: 6,
        label: () => { try { const l = ctx.locale && ctx.locale.getLocale ? ctx.locale.getLocale() : null; if (l && l.active && String(l.active).startsWith('en')) return 'AI Digital Employees'; } catch (e) {} return 'AI数字员工'; },
        locale: 'dsh-ai-employees',
      }, AieSidebarIcon));
      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: AIE_PANEL_ID,
        locale: 'dsh-ai-employees',
      }, AieApp));
    
      // ---------- 界面定位（⌘⇧D / Ctrl+Shift+D）----------
      // 记下鼠标在页面上的位置：快捷键触发时就用它去取鼠标下的元素。
      if (typeof window !== 'undefined') {
        window.addEventListener('pointermove', (e) => { aieLocatorPointer = { x: e.clientX, y: e.clientY }; }, true);
      }
      // 浮层：高亮框 + 定位面板（挂在整个 shell 之上，主面板之外也能显示）
      try {
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'ai-employees-locator',
        }, AieLocatorOverlay));
      } catch (e) {}
      // 快捷键注册到 DSH 的快捷键目录：设置里可改键位，也会检查冲突
      try {
        ctx.inject(['shortcuts'], (sub) => {
          try {
            const shortcuts = sub.get('shortcuts');
            if (!shortcuts || typeof shortcuts.register !== 'function') return;
            sub.effect(() => shortcuts.register({
              id: 'ai-employees.locate',
              label: () => '界面定位：把鼠标所指的位置告诉 AI',
              aliases: ['界面定位', 'locate', 'point at UI', 'ai employees locator'],
              defaults: {
                'desktop:macos': { code: 'KeyD', modifiers: ['primary', 'shift'] },
                'desktop:windows': { code: 'KeyD', modifiers: ['primary', 'shift'] },
                'desktop:linux': { code: 'KeyD', modifiers: ['primary', 'shift'] },
                'web:macos': { code: 'KeyD', modifiers: ['primary', 'shift'] },
                'web:windows': { code: 'KeyD', modifiers: ['primary', 'shift'] },
                'web:linux': { code: 'KeyD', modifiers: ['primary', 'shift'] },
              },
              regions: ['page', 'editable', 'terminal'],
              modals: ['other'],
              resolve: () => {
                try {
                  if (!aieLocatorPanelActive()) return { status: 'pass' };
                  const handled = aieLocatorStart();
                  if (handled) return { status: 'handled', run: () => {} };
                  return { status: 'pass' };
                } catch (e) { return { status: 'pass' }; }
              },
            }), 'ai-employees: locator shortcut');
          } catch (e) {}
        });
      } catch (e) {}
    }
    
    // ---- 03-app.js ----
    // ============================================================
    // 03-app.js — 应用外壳：加载状态、路由（大厅 / 员工工作台）、全局提示
    // ============================================================
    
    const AIE_TABS = [
      { id: 'sop', label: '作业指导书', icon: 'book' },
      { id: 'systems', label: '系统账号', icon: 'plug' },
      { id: 'skills', label: '技能', icon: 'sparkles' },
      { id: 'desktop', label: '桌面模拟', icon: 'plug' },
      { id: 'training', label: '培训演练', icon: 'target' },
      { id: 'autonomy', label: '自主工作', icon: 'bolt' },
      { id: 'drafts', label: '待确认草稿', icon: 'file' },
      { id: 'history', label: '动态', icon: 'history' },
    ];
    
    function aieLoadView() {
      try {
        const raw = localStorage.getItem(AIE_VIEW_KEY);
        if (raw) {
          const v = JSON.parse(raw);
          if (v && typeof v === 'object') return { empId: v.empId || null, tab: v.tab || 'sop' };
        }
      } catch (e) {}
      return { empId: null, tab: 'sop' };
    }
    
    function aieSaveView(v) {
      try { localStorage.setItem(AIE_VIEW_KEY, JSON.stringify(v)); } catch (e) {}
    }
    
    function AieApp() {
      const [state, setState] = useState(null);
      const [meta, setMeta] = useState(null);
      const [loading, setLoading] = useState(true);
      const [loadError, setLoadError] = useState(null);
      const [authStatus, setAuthStatus] = useState(null);
      const [user, setUser] = useState(null);
      const [view, setViewRaw] = useState(aieLoadView);
      const [toast, setToast] = useState(null);
      const toastTimer = useRef(null);
      const mounted = useRef(true);
      const busyRef = useRef(false);
    
      useEffect(() => {
        aieEnsureStyles();
        mounted.current = true;
        return () => { mounted.current = false; if (toastTimer.current) clearTimeout(toastTimer.current); };
      }, []);
    
      const notify = useCallback((text, isError) => {
        setToast({ text: String(text || ''), error: !!isError, at: Date.now() });
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => { if (mounted.current) setToast(null); }, isError ? 5200 : 2800);
      }, []);
    
      const refresh = useCallback(async () => {
        try {
          const r = await aieApiGet('state');
          if (!r || !r.ok) throw new Error((r && r.error) || '加载失败');
          if (!mounted.current) return null;
          setState(r.state); setMeta(r.meta || null); setLoadError(null);
          return r;
        } catch (e) {
          if (!mounted.current) return null;
          setLoadError(e && e.message ? e.message : String(e));
          return null;
        }
      }, []);
    
      const loadAuthStatus = useCallback(async () => {
        try {
          const s = await aieApiGet('auth/status');
          if (!mounted.current) return null;
          setAuthStatus(s);
          setUser((s && s.user) || null);
          return s;
        } catch (e) {
          if (mounted.current) setAuthStatus({ ok: false, dbConfigured: false, dbError: e && e.message ? e.message : String(e) });
          return null;
        }
      }, []);
    
      useEffect(() => {
        aieOnUnauthorized(() => { if (mounted.current) { setUser(null); setState(null); } });
        (async () => {
          const s = await loadAuthStatus();
          if (s && s.dbConfigured && s.user) await refresh();
          if (mounted.current) setLoading(false);
        })();
        const timer = setInterval(() => {
          if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
          if (busyRef.current) return;
          if (!aieGetToken()) return;
          refresh();
        }, 15000);
        return () => clearInterval(timer);
      }, [refresh, loadAuthStatus]);
    
      const onAuthed = useCallback(async (u) => {
        setUser(u);
        setLoading(true);
        await loadAuthStatus();
        await refresh();
        if (mounted.current) setLoading(false);
      }, [refresh, loadAuthStatus]);
    
      const logout = useCallback(async () => {
        try { await aieApiPost('auth/logout', {}); } catch (e) {}
        aieSetToken('');
        setUser(null);
        setState(null);
        setAuthStatus((s) => s ? Object.assign({}, s, { user: null, needsSetup: false }) : s);
        aieSaveView({ empId: null, tab: 'sop' });
      }, []);
    
      const call = useCallback(async (action, body) => {
        busyRef.current = true;
        try {
          const r = await aieApiPost(action, body);
          if (!r || !r.ok) {
            const msg = (r && r.error) || '操作没有成功';
            notify(msg, true);
            // 即便失败也刷新一次：服务端可能已部分改动（例如评分未通过时记录了动态）
            if (r && r.grade) await refresh();
            return r || { ok: false, error: msg };
          }
          await refresh();
          return r;
        } catch (e) {
          const msg = e && e.message ? e.message : String(e);
          notify('操作失败：' + msg, true);
          return { ok: false, error: msg };
        } finally { busyRef.current = false; }
      }, [refresh, notify]);
    
      const setView = useCallback((next) => {
        setViewRaw(next);
        aieSaveView(next);
      }, []);
    
      const openEmployee = useCallback((empId, tab) => {
        setView({ empId, tab: tab || 'sop' });
      }, [setView]);
    
      const goLobby = useCallback(() => {
        setView({ empId: null, tab: 'sop' });
      }, [setView]);
    
      const setTab = useCallback((tab) => {
        setViewRaw((v) => { const n = { empId: v.empId, tab }; aieSaveView(n); return n; });
      }, []);
    
      const ctxValue = useMemo(() => ({
        state, meta, loading, loadError, refresh, call, notify, view, openEmployee, goLobby, setTab,
        bridge: aieBridge, user, logout,
      }), [state, meta, loading, loadError, refresh, call, notify, view, openEmployee, goLobby, setTab, user, logout]);
    
      let body;
      if (loading) {
        body = h('div', { className: 'aie-wrap' }, h('div', { className: 'aie-empty' }, '正在加载 AI 数字员工…'));
      } else if (authStatus && !authStatus.dbConfigured) {
        body = h(AieDbSetup, { status: authStatus, onDone: async () => { setLoading(true); await loadAuthStatus(); if (mounted.current) setLoading(false); } });
      } else if (!user) {
        body = h(AieLogin, { status: authStatus || {}, onDone: onAuthed });
      } else if (!state) {
        body = h('div', { className: 'aie-wrap' },
          h('div', { className: 'aie-note aie-note-err', style: { marginBottom: 12 } },
            h(AieIcon, { name: 'alert', size: 15 }),
            h('div', null, 'AI 数字员工的数据没能加载：', loadError || '未知错误')),
          h('div', { className: 'aie-row', style: { gap: 8 } },
            h(AieBtn, { kind: 'primary', icon: 'refresh', onClick: () => { setLoading(true); refresh().then(() => mounted.current && setLoading(false)); } }, '重试'),
            h(AieBtn, { icon: 'back', onClick: aieBackToConversation }, '返回会话')));
      } else {
        const emp = view.empId ? state.employees.find((e) => e.id === view.empId) : null;
        body = emp ? h(AieEmployeePage, { key: emp.id, empId: emp.id }) : h(AieLobby, null);
      }
    
      return h(AieCtx.Provider, { value: ctxValue },
        h('div', { className: 'aie-root', 'data-testid': 'ai-employees-root' },
          body,
          toast ? h('div', { className: 'aie-toast' + (toast.error ? ' aie-toast-error' : ''), role: 'status', key: toast.at }, toast.text) : null));
    }
    
    // ---- 03b-auth.js ----
    // ============================================================
    // 03b-auth.js — 数据库配置 / 初始化管理员 / 登录 / 修改密码 / 用户与权限管理 / 审计日志
    // 数据库配置与首次初始化发生在任何会话之前；其余弹窗在登录后由大厅顶栏打开。
    // ============================================================
    
    const AIE_ROLE_LABEL = { admin: '管理员', manager: '部门主管', employee: '普通员工', auditor: '只读审计' };
    const AIE_ROLE_DESC = {
      admin: '全部权限：员工、设置、用户管理、审计日志',
      manager: '查看/编辑/确认/巡检全部员工，可改企业设置、查看审计；不能管理用户或重置模板',
      employee: '只能查看和操作「数据范围」内的数字员工',
      auditor: '只读：查看数据范围内员工与审计日志，不能做任何修改',
    };
    
    // ---------- 数据库连接配置（首次使用） ----------
    function AieDbSetup({ status, onDone }) {
      const [client, setClient] = useState('mysql');
      const [form, setForm] = useState({ host: '127.0.0.1', port: 3306, user: '', password: '', database: 'ai_employees', ssl: false, url: '' });
      const [useUrl, setUseUrl] = useState(false);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(status && status.dbError ? status.dbError : null);
      const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
    
      const switchClient = (c) => {
        setClient(c);
        setForm((f) => Object.assign({}, f, { port: c === 'mysql' ? 3306 : 5432 }));
      };
      const submit = async () => {
        setBusy(true); setError(null);
        try {
          const payload = useUrl ? { url: form.url } : { client, host: form.host, port: Number(form.port) || undefined, user: form.user, password: form.password, database: form.database, ssl: form.ssl };
          const r = await aieApiPost('db/configure', payload);
          if (r && r.ok) onDone(r); else setError((r && r.error) || '连接失败');
        } catch (e) { setError(e && e.message ? e.message : String(e)); }
        finally { setBusy(false); }
      };
    
      return h('div', { className: 'aie-auth' },
        h('div', { className: 'aie-card aie-auth-card' },
          h('div', null,
            h('h1', { className: 'aie-auth-title' }, '连接数据库'),
            h('div', { className: 'aie-auth-sub' }, 'AI 数字员工的业务数据、凭据、用户、会话与审计日志统一保存在 MySQL 或 PostgreSQL 数据库中。请先填写数据库连接信息；配置会保存在本机 ~/.dsh/ai-employees/db.json（仅当前用户可读），也可以用环境变量 AIE_DB_URL 提供。')),
          h('div', { className: 'aie-note aie-note-info' },
            h(AieIcon, { name: 'info', size: 15 }),
            h('div', null, '先在数据库中创建空库（例如 ai_employees），插件首次连接会自动建表。首次从本地 state.json 迁移时，已有配置会一并导入，系统账号凭据会加密后写入数据库。')),
          h('div', { className: 'aie-row', style: { gap: 8 } },
            h(AieBtn, { kind: !useUrl ? 'primary' : 'default', onClick: () => setUseUrl(false) }, '填写连接信息'),
            h(AieBtn, { kind: useUrl ? 'primary' : 'default', onClick: () => setUseUrl(true) }, '使用连接 URL')),
          error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', { style: { wordBreak: 'break-all' } }, error)) : null,
          useUrl
            ? h(AieField, { label: '连接 URL', hint: '例如 mysql://user:password@127.0.0.1:3306/ai_employees 或 postgres://user:password@127.0.0.1:5432/ai_employees' },
                h(AieInput, { value: form.url, onChange: (v) => set('url', v), placeholder: 'mysql://user:password@host:3306/ai_employees', mono: true }))
            : h(React.Fragment, null,
                h('div', { className: 'aie-row', style: { gap: 8 } },
                  h(AieBtn, { kind: client === 'mysql' ? 'primary' : 'default', onClick: () => switchClient('mysql') }, 'MySQL'),
                  h(AieBtn, { kind: client === 'pg' ? 'primary' : 'default', onClick: () => switchClient('pg') }, 'PostgreSQL')),
                h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
                  h(AieField, { label: '主机' }, h(AieInput, { value: form.host, onChange: (v) => set('host', v) })),
                  h(AieField, { label: '端口' }, h(AieInput, { value: String(form.port), onChange: (v) => set('port', v), type: 'number' }))),
                h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
                  h(AieField, { label: '用户名' }, h(AieInput, { value: form.user, onChange: (v) => set('user', v) })),
                  h(AieField, { label: '密码' }, h(AieInput, { value: form.password, onChange: (v) => set('password', v), type: 'password' }))),
                h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
                  h(AieField, { label: '数据库名', required: true }, h(AieInput, { value: form.database, onChange: (v) => set('database', v), mono: true })),
                  h('div', { className: 'aie-field', style: { justifyContent: 'flex-end' } },
                    h('label', { className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: form.ssl, onChange: (e) => set('ssl', e.target.checked) }), '启用 TLS / SSL 连接')))),
          h('div', { className: 'aie-auth-foot' },
            h('span', { className: 'aie-dim aie-small' }, '配置后如需更换，请修改 ~/.dsh/ai-employees/db.json 并重启 DSH'),
            h(AieBtn, { kind: 'primary', icon: 'check', disabled: busy || (!useUrl && (!form.user || !form.database || !form.host)), onClick: submit }, busy ? '正在测试连接…' : '测试连接并继续'))));
    }
    
    // ---------- 登录 / 初始化管理员 ----------
    function AieLogin({ status, onDone }) {
      const needsSetup = !!status.needsSetup;
      const [username, setUsername] = useState('');
      const [password, setPassword] = useState('');
      const [displayName, setDisplayName] = useState('管理员');
      const [confirm, setConfirm] = useState('');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
    
      const submit = async () => {
        setError(null);
        if (needsSetup) {
          if (password !== confirm) { setError('两次输入的密码不一致'); return; }
          if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { setError('密码至少 8 位，且同时包含字母和数字'); return; }
        }
        setBusy(true);
        try {
          const action = needsSetup ? 'auth/setup' : 'auth/login';
          const body = needsSetup ? { username, password, displayName } : { username, password };
          const r = await aieApiPost(action, body);
          if (r && r.ok) { aieSetToken(r.token); onDone(r.user); }
          else setError((r && r.error) || '登录失败');
        } catch (e) { setError(e && e.message ? e.message : String(e)); }
        finally { setBusy(false); }
      };
    
      return h('div', { className: 'aie-auth' },
        h('div', { className: 'aie-card aie-auth-card' },
          h('div', null,
            h('h1', { className: 'aie-auth-title' }, needsSetup ? '初始化管理员账号' : '登录 AI 数字员工'),
            h('div', { className: 'aie-auth-sub' }, needsSetup
              ? '数据库已连接，这是第一次使用。请创建第一个管理员账号；之后由管理员为其他同事创建账号并分配角色与可访问的数字员工。'
              : '请输入你的账号和密码。没有账号请联系管理员创建；普通员工只能看到被授权范围内的数字员工。')),
          h('div', { className: 'aie-note' },
            h(AieIcon, { name: 'shield', size: 15 }),
            h('div', { className: 'aie-small' }, '已连接：', h('span', { className: 'aie-strong' }, status.dbLabel || '数据库'), '。登录会话保存在数据库中，12 小时后过期。')),
          error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
          h(AieField, { label: '用户名', required: true }, h(AieInput, { value: username, onChange: setUsername, placeholder: '字母、数字或 _ . @ -，2-32 位', onKeyDown: (e) => { if (e.key === 'Enter') submit(); } })),
          needsSetup ? h(AieField, { label: '显示名称' }, h(AieInput, { value: displayName, onChange: setDisplayName })) : null,
          h(AieField, { label: '密码', required: true, hint: needsSetup ? '至少 8 位，同时包含字母和数字' : '' },
            h(AieInput, { value: password, onChange: setPassword, type: 'password', onKeyDown: (e) => { if (e.key === 'Enter') submit(); } })),
          needsSetup ? h(AieField, { label: '确认密码', required: true }, h(AieInput, { value: confirm, onChange: setConfirm, type: 'password', onKeyDown: (e) => { if (e.key === 'Enter') submit(); } })) : null,
          h('div', { className: 'aie-auth-foot' },
            h('span', { className: 'aie-dim aie-small' }, needsSetup ? '初始管理员拥有全部权限' : '忘记密码请联系管理员重置'),
            h(AieBtn, { kind: 'primary', icon: needsSetup ? 'check' : 'shield', disabled: busy || !username || !password || (needsSetup && !confirm), onClick: submit }, busy ? '请稍候…' : (needsSetup ? '创建管理员并进入' : '登录')))));
    }
    
    // ---------- 修改自己的密码 ----------
    function AiePasswordModal({ onClose }) {
      const { notify } = useAie();
      const [oldPassword, setOld] = useState('');
      const [newPassword, setNew] = useState('');
      const [confirm, setConfirm] = useState('');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const save = async () => {
        setError(null);
        if (newPassword !== confirm) { setError('两次输入的新密码不一致'); return; }
        if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) { setError('新密码至少 8 位，且同时包含字母和数字'); return; }
        setBusy(true);
        try {
          const r = await aieApiPost('auth/changePassword', { oldPassword, newPassword });
          if (r && r.ok) { notify('密码已修改'); onClose(); } else setError((r && r.error) || '修改失败');
        } catch (e) { setError(e && e.message ? e.message : String(e)); } finally { setBusy(false); }
      };
      return h(AieModal, { title: '修改我的密码', onClose, width: 420, footer: [h(AieBtn, { key: 'c', onClick: onClose }, '取消'), h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: busy || !oldPassword || !newPassword, onClick: save }, busy ? '保存中…' : '确认修改')] },
        error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
        h(AieField, { label: '原密码', required: true }, h(AieInput, { value: oldPassword, onChange: setOld, type: 'password' })),
        h(AieField, { label: '新密码', required: true, hint: '至少 8 位，同时包含字母和数字' }, h(AieInput, { value: newPassword, onChange: setNew, type: 'password' })),
        h(AieField, { label: '确认新密码', required: true }, h(AieInput, { value: confirm, onChange: setConfirm, type: 'password' })));
    }
    
    // ---------- 用户与权限管理（仅管理员） ----------
    function AieScopeEditor({ scope, departments, employees, onChange }) {
      const sc = scope || { all: true, employees: [], departments: [] };
      const toggle = (list, id) => { const has = list.includes(id); return has ? list.filter((x) => x !== id) : [...list, id]; };
      return h('div', { className: 'aie-role-check' },
        h('label', { className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: !!sc.all, onChange: (e) => onChange(Object.assign({}, sc, { all: e.target.checked })) }), '全部数字员工（不限制数据范围）'),
        sc.all ? null : h(React.Fragment, null,
          departments && departments.length ? h('div', { className: 'aie-field' },
            h('span', { className: 'aie-field-label' }, '按部门授权'),
            h('div', { className: 'aie-wrap-row' }, departments.map((d) => h('label', { key: d, className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: (sc.departments || []).includes(d), onChange: () => onChange(Object.assign({}, sc, { departments: toggle(sc.departments || [], d) })) }), d)))) : null,
          h('div', { className: 'aie-field' },
            h('span', { className: 'aie-field-label' }, '按数字员工授权'),
            h('div', { className: 'aie-wrap-row' }, (employees || []).map((e) => h('label', { key: e.id, className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: (sc.employees || []).includes(e.id), onChange: () => onChange(Object.assign({}, sc, { employees: toggle(sc.employees || [], e.id) })) }), e.name))))));
    }
    
    function AieUserFormModal({ user, departments, employees, onClose, onSaved }) {
      const { notify } = useAie();
      const editing = !!user;
      const [form, setForm] = useState(() => ({
        username: user ? user.username : '', displayName: user ? user.displayName : '', role: user ? user.role : 'employee',
        scope: user && user.scope ? JSON.parse(JSON.stringify(user.scope)) : { all: false, employees: [], departments: [] },
        enabled: user ? !!user.enabled : true, password: '',
      }));
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
      const save = async () => {
        setError(null);
        if (!editing) {
          if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) { setError('初始密码至少 8 位，且同时包含字母和数字'); return; }
        } else if (form.password && (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password))) { setError('新密码至少 8 位，且同时包含字母和数字'); return; }
        setBusy(true);
        try {
          const r = editing
            ? await aieApiPost('users/update', { id: user.id, displayName: form.displayName, role: form.role, scope: form.scope, enabled: form.enabled, password: form.password || undefined })
            : await aieApiPost('users/create', { username: form.username, displayName: form.displayName, password: form.password, role: form.role, scope: form.scope, enabled: form.enabled });
          if (r && r.ok) { notify(editing ? '用户已更新' : '用户已创建'); onSaved(); onClose(); } else setError((r && r.error) || '保存失败');
        } catch (e) { setError(e && e.message ? e.message : String(e)); } finally { setBusy(false); }
      };
      return h(AieModal, {
        title: editing ? '编辑用户 · ' + user.username : '新建用户', onClose, width: 640,
        footer: [h(AieBtn, { key: 'c', onClick: onClose }, '取消'), h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: busy, onClick: save }, busy ? '保存中…' : '保存')],
      },
        error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
          h(AieField, { label: '用户名', required: true }, h(AieInput, { value: form.username, onChange: (v) => set('username', v), readOnly: editing, placeholder: '字母、数字或 _ . @ -' })),
          h(AieField, { label: '显示名称' }, h(AieInput, { value: form.displayName, onChange: (v) => set('displayName', v), placeholder: '例如：张会计' }))),
        h(AieField, { label: editing ? '重置密码（留空表示不改）' : '初始密码', required: !editing, hint: '至少 8 位，同时包含字母和数字' }, h(AieInput, { value: form.password, onChange: (v) => set('password', v), type: 'password', placeholder: editing ? '不修改请留空' : '' })),
        h(AieField, { label: '角色', required: true },
          h(AieSelect, { value: form.role, onChange: (v) => set('role', v), options: Object.keys(AIE_ROLE_LABEL).map((r) => ({ value: r, label: AIE_ROLE_LABEL[r] })) }),
          h('span', { className: 'aie-field-hint' }, AIE_ROLE_DESC[form.role] || '')),
        h('label', { className: 'aie-check-row' }, h('input', { type: 'checkbox', checked: form.enabled, onChange: (e) => set('enabled', e.target.checked) }), '启用账号（停用后无法登录，已登录的会话立即失效）'),
        h(AieField, { label: '数据范围（可以访问哪些数字员工）' }, h(AieScopeEditor, { scope: form.scope, departments, employees, onChange: (s) => set('scope', s) })));
    }
    
    function AieUsersModal({ onClose }) {
      const { state, meta, notify } = useAie();
      const [users, setUsers] = useState(null);
      const [error, setError] = useState(null);
      const [editing, setEditing] = useState(null); // null | 'new' | user
      const load = async () => {
        try { const r = await aieApiGet('users/list'); if (r && r.ok) { setUsers(r.users || []); setError(null); } else setError((r && r.error) || '加载失败'); }
        catch (e) { setError(e && e.message ? e.message : String(e)); }
      };
      useEffect(() => { load(); }, []);
      const remove = async (u) => {
        const r = await aieApiPost('users/delete', { id: u.id });
        if (r && r.ok) { notify('已删除用户 ' + u.username); load(); } else notify((r && r.error) || '删除失败', true);
      };
      const scopeText = (u) => {
        const s = u.scope || {};
        if (u.role === 'admin' || s.all) return '全部员工';
        const names = (s.employees || []).map((id) => (state.employees.find((e) => e.id === id) || {}).name || id);
        const depts = (s.departments || []).map((d) => d + '（部门）');
        return [...depts, ...names].join('、') || '未授权任何员工';
      };
      return h(AieModal, {
        title: '用户与权限', onClose, width: 860,
        footer: [h(AieBtn, { key: 'n', kind: 'primary', icon: 'plus', onClick: () => setEditing('new') }, '新建用户'), h(AieBtn, { key: 'c', onClick: onClose }, '关闭')],
      },
        h('div', { className: 'aie-note aie-note-info' },
          h(AieIcon, { name: 'shield', size: 15 }),
          h('div', null, '账号保存在数据库中，密码用 scrypt 加盐哈希，无法还原。角色决定能做什么，数据范围决定能看哪些数字员工；普通员工、只读审计即使直接调用接口也会被服务端拦截。')),
        error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
        !users ? h('div', { className: 'aie-empty' }, '正在加载用户…')
          : h('div', { className: 'aie-table-wrap' },
              h('table', { className: 'aie-table' },
                h('thead', null, h('tr', null, h('th', null, '用户名'), h('th', null, '显示名称'), h('th', null, '角色'), h('th', null, '数据范围'), h('th', null, '状态'), h('th', null, '最近登录'), h('th', null, '操作'))),
                h('tbody', null, users.map((u) => h('tr', { key: u.id },
                  h('td', null, h('span', { className: 'aie-strong' }, u.username)),
                  h('td', null, u.displayName || '—'),
                  h('td', null, h(AieBadge, { tone: u.role === 'admin' ? 'brand' : u.role === 'manager' ? 'blue' : u.role === 'auditor' ? 'violet' : null }, u.roleLabel || AIE_ROLE_LABEL[u.role] || u.role)),
                  h('td', { className: 'aie-small' }, scopeText(u)),
                  h('td', null, h(AieBadge, { tone: u.enabled ? 'green' : 'red' }, u.enabled ? '启用' : '停用')),
                  h('td', { className: 'aie-small aie-muted' }, aieFmtDateTime(u.lastLoginAt)),
                  h('td', null, h('div', { className: 'aie-row', style: { gap: 4 } },
                    h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'edit', onClick: () => setEditing(u) }, '编辑'),
                    h(AieConfirmBtn, { size: 'sm', kind: 'ghost', icon: 'trash', label: '删除', confirmLabel: '确认删除？', onConfirm: () => remove(u) })))))))),
        editing ? h(AieUserFormModal, { user: editing === 'new' ? null : editing, departments: (meta && meta.departments) || [...new Set(state.employees.map((e) => e.department).filter(Boolean))], employees: state.employees, onClose: () => setEditing(null), onSaved: load }) : null);
    }
    
    // ---------- 审计日志 ----------
    function AieAuditModal({ onClose }) {
      const { meta } = useAie();
      const [data, setData] = useState(null);
      const [error, setError] = useState(null);
      const [offset, setOffset] = useState(0);
      const limit = 50;
      const load = async (off) => {
        try {
          const r = await aieApiGet('audit/list', { limit, offset: off });
          if (r && r.ok) { setData(r); setError(null); } else setError((r && r.error) || '加载失败');
        } catch (e) { setError(e && e.message ? e.message : String(e)); }
      };
      useEffect(() => { load(offset); }, [offset]);
      const actionLabel = (a) => String(a || '').replace(/^api\./, '').replace(/^auth\./, '登录：').replace(/^user\./, '用户：');
      return h(AieModal, { title: '审计日志', onClose, width: 920, footer: [h(AieBtn, { key: 'c', onClick: onClose }, '关闭')] },
        h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'shield', size: 15 }),
          h('div', null, '记录登录、登出、用户管理与所有业务操作（操作人、时间、对象、成功/失败）；不记录密码与凭据。数据范围受限的账号只能看到自己的操作和授权员工上的操作。')),
        error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
        !data ? h('div', { className: 'aie-empty' }, '正在加载审计日志…')
          : h(React.Fragment, null,
              h('div', { className: 'aie-between' },
                h('span', { className: 'aie-dim aie-small' }, '共 ' + (data.total || 0) + ' 条 · 第 ' + (offset + 1) + '–' + Math.min(offset + limit, data.total || 0) + ' 条'),
                h('div', { className: 'aie-row', style: { gap: 6 } },
                  h(AieBtn, { size: 'sm', icon: 'back', disabled: offset === 0, onClick: () => setOffset(Math.max(0, offset - limit)) }, '上一页'),
                  h(AieBtn, { size: 'sm', iconRight: 'chevronRight', disabled: offset + limit >= (data.total || 0), onClick: () => setOffset(offset + limit) }, '下一页'))),
              data.items && data.items.length
                ? h('div', { className: 'aie-table-wrap', style: { maxHeight: '50vh', overflow: 'auto' } },
                    h('table', { className: 'aie-table' },
                      h('thead', null, h('tr', null, h('th', null, '时间'), h('th', null, '操作人'), h('th', null, '操作'), h('th', null, '对象'), h('th', null, '结果 / 说明'), h('th', null, 'IP'))),
                      h('tbody', null, data.items.map((it) => h('tr', { key: it.id },
                        h('td', { className: 'aie-small', style: { whiteSpace: 'nowrap' } }, aieFmtDateTime(it.at)),
                        h('td', null, it.username || '—'),
                        h('td', null, h('span', { className: 'aie-tag' }, actionLabel(it.action))),
                        h('td', { className: 'aie-small' }, it.target || '—'),
                        h('td', { className: 'aie-small' }, it.detail || '—'),
                        h('td', { className: 'aie-small aie-dim' }, it.ip || '—'))))))
                : h(AieEmpty, null, '还没有审计记录')));
    }
    
    // ---- 04-lobby.js ----
    // ============================================================
    // 04-lobby.js — 大厅：模板企业、4 位数字员工、上岗三步走、沙盘待办概览、设置
    // ============================================================
    
    function aieEmployeeReadiness(emp) {
      const completed = (emp.training && emp.training.completedSkillIds) || [];
      const trainedCount = emp.skills.filter((s) => completed.includes(s.id)).length;
      const systemsConfigured = emp.systems.filter((s) => s.configured || s.username).length;
      return { trainedCount, systemsConfigured, totalSkills: emp.skills.length, totalSystems: emp.systems.length };
    }
    
    function AieLobby() {
      const { state, meta, openEmployee, call, notify, user, logout } = useAie();
      const [settingsOpen, setSettingsOpen] = useState(false);
      const [pwdOpen, setPwdOpen] = useState(false);
      const [usersOpen, setUsersOpen] = useState(false);
      const [auditOpen, setAuditOpen] = useState(false);
      const can = (perm) => aieCan(meta, perm);
      const userLabel = (user && (user.displayName || user.username)) || (meta && meta.user && (meta.user.displayName || meta.user.username)) || '未登录';
      const roleLabel = (user && user.roleLabel) || (meta && meta.user && meta.user.roleLabel) || '';
      const canUsers = user && user.role === 'admin';
      const canAudit = can('audit');
      const company = state.company || {};
      const pending = (meta && meta.pending) || {};
      const triggers = (meta && meta.triggers) || [];
      const totalPendingDrafts = Object.values(pending).reduce((a, b) => a + (Number(b) || 0), 0);
      const empById = (id) => state.employees.find((e) => e.id === id);
    
      return h('div', { className: 'aie-wrap', 'data-aie-anchor': 'lobby', 'data-aie-label': '数字员工大厅', 'data-aie-desc': '模板企业、员工卡片、上岗流程与沙盘待办概览' },
        // 顶栏
        h('div', { className: 'aie-topbar' },
          h('div', null,
            h('h1', { className: 'aie-title' }, 'AI 数字员工'),
            h('div', { className: 'aie-subtitle' }, '面向制造企业的岗位型数字员工：配置系统账号、按作业指导书培训演练，通过后上岗，像员工一样自主巡检并产出待确认单据。')),
          h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
            h(AieBadge, { tone: 'brand' }, '模板企业 · 沙盘演练'),
            h(AieBtn, { icon: 'target', anchor: 'lobby/locator', label: '界面定位', desc: '进入拾取模式：鼠标移到界面任意位置点一下，补充说明后填入会话输入框（也可直接按 ⌘⇧D）', onClick: () => { if (typeof aieLocatorPick === 'function') aieLocatorPick(); } }, '界面定位 ⌘⇧D'),
            can('settings') ? h(AieBtn, { icon: 'settings', anchor: 'lobby/settings', label: '企业与设置', desc: '修改模板企业信息、开关定时巡检、重置沙盘数据', onClick: () => setSettingsOpen(true) }, '企业与设置') : null,
            canUsers ? h(AieBtn, { icon: 'users', anchor: 'lobby/users', label: '用户与权限', desc: '创建账号、分配角色与可访问的数字员工', onClick: () => setUsersOpen(true) }, '用户与权限') : null,
            canAudit ? h(AieBtn, { icon: 'shield', anchor: 'lobby/audit', label: '审计日志', desc: '查看登录与业务操作审计记录', onClick: () => setAuditOpen(true) }, '审计日志') : null,
            h(AieBtn, { icon: 'back', anchor: 'lobby/back', label: '返回会话', onClick: aieBackToConversation }, '返回会话'))),
        // 当前登录用户条
        h('div', { className: 'aie-userbar' },
          h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
            h('span', { className: 'aie-avatar aie-tone-green', style: { width: 28, height: 28, fontSize: 12, borderRadius: 8 } }, (userLabel || '?').slice(0, 1)),
            h('span', { className: 'aie-strong' }, userLabel),
            roleLabel ? h(AieBadge, { tone: user && user.role === 'admin' ? 'brand' : 'blue' }, roleLabel) : null,
            meta && meta.restricted ? h(AieBadge, { tone: 'amber' }, '数据范围受限') : null,
            meta && meta.storage ? h('span', { className: 'aie-dim aie-small' }, '数据存储：' + meta.storage) : null),
          h('div', { className: 'aie-row', style: { gap: 6 } },
            h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'lock', anchor: 'lobby/password', label: '修改密码', onClick: () => setPwdOpen(true) }, '修改密码'),
            h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'back', anchor: 'lobby/logout', label: '退出登录', onClick: logout }, '退出登录'))),
    
        // 模板企业条
        h('div', { className: 'aie-card', style: { display: 'flex', gap: 14, alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: 14 } },
          h('div', { className: 'aie-avatar aie-tone-blue', style: { borderRadius: 12 } }, h(AieIcon, { name: 'users', size: 20 })),
          h('div', { className: 'aie-grow' },
            h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
              h('span', { className: 'aie-strong', style: { fontSize: 14 } }, company.name || '模板企业'),
              h('span', { className: 'aie-tag' }, company.industry || '—'),
              h('span', { className: 'aie-tag' }, company.erp || '—')),
            h('div', { className: 'aie-muted aie-small', style: { marginTop: 4 } }, company.description || '')),
          h('div', { className: 'aie-row', style: { gap: 18 } },
            h('div', { style: { textAlign: 'center' } }, h('div', { className: 'aie-strong', style: { fontSize: 18 } }, state.employees.length), h('div', { className: 'aie-dim aie-small' }, '数字员工')),
            h('div', { style: { textAlign: 'center' } }, h('div', { className: 'aie-strong', style: { fontSize: 18 } }, state.employees.reduce((a, e) => a + e.skills.length, 0)), h('div', { className: 'aie-dim aie-small' }, '技能模板')),
            h('div', { style: { textAlign: 'center' } }, h('div', { className: 'aie-strong', style: { fontSize: 18, color: totalPendingDrafts ? 'var(--dsw-alias-state-warn-primary)' : undefined } }, totalPendingDrafts), h('div', { className: 'aie-dim aie-small' }, '待确认草稿')))),
    
        // 四步上岗
        h('div', { className: 'aie-flow' },
          h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '1'),
            h('div', null, h('div', { className: 'aie-strong' }, '配置系统账号'), h('div', { className: 'aie-dim aie-small' }, 'ERP、网银、邮箱等账号与地址'))),
          h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '2'),
            h('div', null, h('div', { className: 'aie-strong' }, '模板企业培训演练'), h('div', { className: 'aie-dim aie-small' }, '照样例逐栏填写，全部正确才算通过'))),
          h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '3'),
            h('div', null, h('div', { className: 'aie-strong' }, '上岗 · 自主巡检'), h('div', { className: 'aie-dim aie-small' }, '开巡检生成草稿，人工确认后才算办完'))),
          h('div', { className: 'aie-step' }, h('span', { className: 'aie-step-num' }, '4'),
            h('div', null, h('div', { className: 'aie-strong' }, '录制新技能 · 微调'), h('div', { className: 'aie-dim aie-small' }, '录一遍单据栏目与规则，形成自己的技能')))),
    
        // 员工卡片
        h('div', { className: 'aie-between', style: { margin: '4px 0 10px' } },
          h('h2', { className: 'aie-section-title', style: { margin: 0, fontSize: 14 } }, '数字员工团队'),
          h('span', { className: 'aie-dim aie-small' }, '点击卡片进入工作台')),
        h('div', { className: 'aie-grid aie-grid-2' },
          state.employees.map((emp) => {
            const rd = aieEmployeeReadiness(emp);
            const cnt = pending[emp.id] || 0;
            return h('div', {
              key: emp.id, className: 'aie-card aie-card-hover aie-emp-card', role: 'button', tabIndex: 0,
              'data-aie-anchor': 'employee-card/' + emp.id, 'data-aie-label': '员工卡片 · ' + emp.name,
              'data-aie-desc': emp.role + '｜' + emp.summary,
              onClick: () => openEmployee(emp.id, 'sop'),
              onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEmployee(emp.id, 'sop'); } },
            },
              h('div', { className: 'aie-row', style: { gap: 12, alignItems: 'flex-start' } },
                h(AieAvatar, { employee: emp }),
                h('div', { className: 'aie-grow' },
                  h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                    h('span', { className: 'aie-strong', style: { fontSize: 15 } }, emp.name),
                    h(AieBadge, { tone: aieStatusTone(emp.status) }, (meta && meta.statusLabel && meta.statusLabel[emp.status]) || emp.status),
                    cnt ? h(AieBadge, { tone: 'amber' }, cnt + ' 张待确认') : null),
                  h('div', { className: 'aie-muted aie-small' }, emp.role + ' · ' + emp.department)),
                h('span', { className: 'aie-dim' }, h(AieIcon, { name: 'chevronRight', size: 16 }))),
              h('div', { className: 'aie-small aie-muted', style: { minHeight: 38 } }, emp.summary),
              h('div', { className: 'aie-wrap-row' }, (emp.tags || []).map((t) => h('span', { key: t, className: 'aie-tag' }, t))),
              h('div', { className: 'aie-between', style: { borderTop: '1px solid var(--dsw-alias-border-l1)', paddingTop: 10, marginTop: 2 } },
                h('div', { className: 'aie-row aie-small aie-muted', style: { gap: 12, flexWrap: 'wrap' } },
                  h('span', { className: 'aie-row', style: { gap: 4 } }, h(AieIcon, { name: 'sparkles', size: 13 }), '技能 ' + rd.totalSkills + ' · 已通过 ' + rd.trainedCount),
                  h('span', { className: 'aie-row', style: { gap: 4 } }, h(AieIcon, { name: 'plug', size: 13 }), '系统 ' + rd.totalSystems),
                  h('span', { className: 'aie-row', style: { gap: 4 } }, h(AieIcon, { name: 'clock', size: 13 }), emp.autonomy && emp.autonomy.enabled ? '巡检中' : '巡检未开')),
                h('span', { className: 'aie-link aie-small aie-strong' }, '进入工作台 →')));
          })),
    
        // 沙盘待办概览
        h('div', { style: { marginTop: 22 } },
          h('div', { className: 'aie-between', style: { marginBottom: 10 } },
            h('h2', { className: 'aie-section-title', style: { margin: 0, fontSize: 14 } }, '模板企业沙盘 · 当前待处理业务'),
            h('span', { className: 'aie-dim aie-small' }, '数据只在沙盘里，不会写入真实 ERP / 网银 / 邮箱')),
          h('div', { className: 'aie-grid', style: { gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' } },
            triggers.map((t) => {
              const emp = state.employees.find((e) => e.autonomy && e.autonomy.trigger === t.id) || state.employees.find((e) => e.skills.some((s) => (s.trigger || '').includes(t.label.slice(0, 2))));
              return h('div', {
                key: t.id, className: 'aie-trigger',
                onClick: () => { if (emp) openEmployee(emp.id, 'autonomy'); },
                title: emp ? '去 ' + emp.name + ' 的自主工作' : '',
              },
                h(AieIcon, { name: 'bolt', size: 15 }),
                h('div', { className: 'aie-grow' }, h('div', { className: 'aie-strong' }, t.label), h('div', { className: 'aie-dim aie-small' }, emp ? emp.name : '')),
                h('span', { className: 'aie-badge' + (t.pending ? ' aie-badge-amber' : '') }, String(t.pending || 0)));
            })),
    
          totalPendingDrafts ? h('div', { className: 'aie-note aie-note-warn', style: { marginTop: 12 } },
            h(AieIcon, { name: 'alert', size: 15 }),
            h('div', { className: 'aie-grow' }, '有 ' + totalPendingDrafts + ' 张草稿等你确认（确认只是沙盘动作，不会真的提交到 ERP）。'),
            h(AieBtn, { size: 'sm', onClick: () => { const first = state.employees.find((e) => (pending[e.id] || 0) > 0); if (first) openEmployee(first.id, 'drafts'); } }, '去确认')) : null),
    
        h('div', { className: 'aie-note', style: { marginTop: 18 } },
          h(AieIcon, { name: 'shield', size: 15 }),
          h('div', null, '当前为模板企业沙盘：员工按规则生成草稿、等你确认；付款、对外发询价、ERP 提交等真实写入动作需要你接入真实系统并另行授权。')),
    
        settingsOpen ? h(AieSettingsModal, { onClose: () => setSettingsOpen(false) }) : null,
        pwdOpen ? h(AiePasswordModal, { onClose: () => setPwdOpen(false) }) : null,
        usersOpen ? h(AieUsersModal, { onClose: () => setUsersOpen(false) }) : null,
        auditOpen ? h(AieAuditModal, { onClose: () => setAuditOpen(false) }) : null);
    }
    
    // ---------- 企业与设置弹窗 ----------
    function AieSettingsModal({ onClose }) {
      const { state, meta, call, notify } = useAie();
      const can = (perm) => aieCan(meta, perm);
      const [form, setForm] = useState(() => Object.assign({}, state.company || {}));
      const [saving, setSaving] = useState(false);
      const [autoRun, setAutoRun] = useState(!!(state.settings && state.settings.autoRun));
      const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
    
      const save = async () => {
        setSaving(true);
        const r = await call('company', form);
        setSaving(false);
        if (r && r.ok) { notify('企业信息已保存'); onClose(); }
      };
      const toggleAuto = async (next) => {
        const r = await call('settings', { autoRun: next });
        if (r && r.ok) { setAutoRun(next); notify(next ? '已开启定时巡检（每 30 秒检查一次到期员工）' : '已关闭定时巡检'); }
      };
    
      return h(AieModal, {
        title: '企业与设置', onClose, width: 720,
        footer: [h(AieBtn, { key: 'c', onClick: onClose }, '关闭'), can('settings') ? h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: save }, saving ? '保存中…' : '保存企业信息') : null],
      },
        h('div', { className: 'aie-section-title' }, '模板企业信息（可改成你自己的企业）'),
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
          h(AieField, { label: '企业名称' }, h(AieInput, { value: form.name, onChange: (v) => set('name', v) })),
          h(AieField, { label: '简称' }, h(AieInput, { value: form.shortName, onChange: (v) => set('shortName', v) })),
          h(AieField, { label: '行业' }, h(AieInput, { value: form.industry, onChange: (v) => set('industry', v) })),
          h(AieField, { label: '规模' }, h(AieInput, { value: form.scale, onChange: (v) => set('scale', v) })),
          h(AieField, { label: '使用的 ERP / 系统' }, h(AieInput, { value: form.erp, onChange: (v) => set('erp', v) })),
          h(AieField, { label: '一句话介绍' }, h(AieInput, { value: form.description, onChange: (v) => set('description', v) }))),
    
        h('div', { className: 'aie-section-title', style: { marginTop: 4 } }, '定时巡检'),
        h('div', { className: 'aie-card-flat aie-between' },
          h('div', { className: 'aie-grow' }, h('div', { className: 'aie-strong' }, '自动巡检（每 30 秒检查到期员工）'),
            h('div', { className: 'aie-dim aie-small' }, '开启后，已启用自主工作的员工按各自周期巡检沙盘并生成草稿；不会自动确认。')),
          can('settings') ? h(AieBtn, { kind: autoRun ? 'primary' : 'default', icon: 'bolt', onClick: () => toggleAuto(!autoRun) }, autoRun ? '已开启 · 点击关闭' : '已关闭 · 点击开启') : h(AieBadge, { tone: autoRun ? 'green' : null }, autoRun ? '已开启' : '已关闭')),
    
        h('div', { className: 'aie-section-title', style: { marginTop: 4 } }, '数据与重置'),
        h('div', { className: 'aie-card-flat aie-col' },
          h('div', { className: 'aie-row aie-small', style: { gap: 6, flexWrap: 'wrap' } }, h('span', { className: 'aie-muted' }, '数据存储：'), h('code', { className: 'aie-mono' }, (meta && meta.storage) || '—')),
          h('div', { className: 'aie-row aie-small', style: { gap: 6 } }, h('span', { className: 'aie-muted' }, '插件版本：'), h('span', null, 'dsh-ai-employees 0.2.0')),
          h('div', { className: 'aie-wrap-row', style: { marginTop: 2 } },
            can('settings') ? h(AieConfirmBtn, { label: '重置沙盘业务数据', confirmLabel: '确认重置沙盘？', icon: 'refresh', onConfirm: async () => { const r = await call('resetSandbox'); if (r && r.ok) notify('沙盘业务数据已重置（草稿已清空）'); } }) : null,
            can('reset') ? h(AieConfirmBtn, { label: '恢复全部模板（保留账号）', confirmLabel: '确认恢复全部模板？', kind: 'danger', icon: 'refresh', onConfirm: async () => { const r = await call('reset'); if (r && r.ok) notify('已恢复全部模板员工与沙盘'); } }) : null,
            h('span', { className: 'aie-dim aie-small' }, '重置只影响数据库中的业务数据，账号与系统凭据保留。'))));
    }
    
    // ---- 05-employee.js ----
    // ============================================================
    // 05-employee.js — 员工工作台外壳：头部、页签、上岗弹窗
    // ============================================================
    
    function AieEmployeePage({ empId }) {
      const { state, meta, view, setTab, goLobby, call, notify, user } = useAie();
      const can = (perm) => aieCan(meta, perm);
      const [resetArmed, setResetArmed] = useState(false);
      useEffect(() => { if (!resetArmed) return undefined; const t = setTimeout(() => setResetArmed(false), 4000); return () => clearTimeout(t); }, [resetArmed]);
      const emp = state.employees.find((e) => e.id === empId);
      const [onboardingOpen, setOnboardingOpen] = useState(false);
      const [selectedSkillId, setSelectedSkillId] = useState(null);
    
      useEffect(() => {
        if (!emp) return;
        const ids = emp.skills.map((s) => s.id);
        if (!selectedSkillId || !ids.includes(selectedSkillId)) {
          const firstTrained = emp.skills.find((s) => (emp.training.completedSkillIds || []).includes(s.id));
          setSelectedSkillId((firstTrained || emp.skills[0] || {}).id || null);
        }
      }, [emp && emp.id, emp && emp.skills.length]);
    
      if (!emp) return h('div', { className: 'aie-wrap' }, h(AieEmpty, null, '找不到这位员工'), h('div', { style: { marginTop: 10 } }, h(AieBtn, { icon: 'back', onClick: goLobby }, '返回大厅')));
    
      const rd = aieEmployeeReadiness(emp);
      const pendingCount = state.drafts.filter((d) => d.employeeId === emp.id && d.status === 'pending_confirm').length;
      const tab = view.tab || 'sop';
      const tabProps = { emp, selectedSkillId, setSelectedSkillId };
    
      let tabBody = null;
      switch (tab) {
        case 'sop': tabBody = h(AieSopTab, tabProps); break;
        case 'systems': tabBody = h(AieSystemsTab, tabProps); break;
        case 'skills': tabBody = h(AieSkillsTab, tabProps); break;
        case 'desktop': tabBody = h(AieDesktopTab, tabProps); break;
        case 'training': tabBody = h(AieTrainingTab, tabProps); break;
        case 'autonomy': tabBody = h(AieAutonomyTab, tabProps); break;
        case 'drafts': tabBody = h(AieDraftsTab, tabProps); break;
        case 'history': tabBody = h(AieHistoryTab, tabProps); break;
        default: tabBody = h(AieSopTab, tabProps);
      }
    
      return h('div', { className: 'aie-wrap', 'data-aie-anchor': 'employee', 'data-aie-label': '员工工作台 · ' + emp.name, 'data-aie-desc': emp.role + '｜' + emp.summary },
        h('div', { className: 'aie-between', style: { marginBottom: 12 } },
          h(AieBtn, { kind: 'ghost', icon: 'back', anchor: 'employee/back', label: '数字员工大厅', onClick: goLobby }, '数字员工大厅'),
          h('div', { className: 'aie-row', style: { gap: 8, alignItems: 'center' } },
            h(AieBtn, { icon: 'target', anchor: 'employee/locator', label: '界面定位', desc: '进入拾取模式：鼠标移到界面任意位置点一下，补充说明后填入会话输入框（也可直接按 ⌘⇧D）', onClick: () => { if (typeof aieLocatorPick === 'function') aieLocatorPick(); } }, '界面定位 ⌘⇧D'),
            h('span', { className: 'aie-dim aie-small' }, '工作台 · ' + emp.name))),
    
        h('div', { className: 'aie-hero' },
          h(AieAvatar, { employee: emp, size: 'lg' }),
          h('div', { className: 'aie-grow' },
            h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
              h('h1', { className: 'aie-title', style: { fontSize: 18 } }, emp.name),
              h(AieBadge, { tone: aieStatusTone(emp.status) }, (meta && meta.statusLabel && meta.statusLabel[emp.status]) || emp.status),
              emp.autonomy && emp.autonomy.enabled ? h(AieBadge, { tone: 'green' }, '自主巡检中') : null),
            h('div', { className: 'aie-muted aie-small', style: { marginTop: 2 } }, emp.role + ' · ' + emp.department),
            h('div', { className: 'aie-small aie-muted', style: { marginTop: 4 } }, emp.summary)),
          h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
            h(AieBtn, { kind: 'primary', icon: 'send', anchor: 'employee/onboarding', label: '上岗引导', desc: '把岗位说明书、SOP、系统账号与技能规则生成说明书并新建会话', disabled: !can('write'), onClick: () => setOnboardingOpen(true) }, '上岗引导'),
            h(AieBtn, { icon: 'bolt', anchor: 'employee/autonomy-btn', label: '自主工作', onClick: () => setTab('autonomy') }, '自主工作'),
            can('reset') ? h(AieBtn, { icon: 'refresh', kind: resetArmed ? 'danger-solid' : 'ghost', title: '把这位员工的技能、培训和状态恢复成模板员工（系统账号配置保留）', onClick: async () => {
              if (!resetArmed) { setResetArmed(true); return; }
              setResetArmed(false);
              const r = await call('resetEmployee', { employeeId: emp.id });
              if (r && r.ok) notify('已恢复为模板员工（系统账号配置保留）');
            } }, resetArmed ? '再点一次确认恢复？' : '恢复模板员工') : null)),
    
        h('div', { className: 'aie-wrap-row', style: { marginBottom: 6 } }, (emp.tags || []).map((t) => h('span', { key: t, className: 'aie-tag' }, t))),
    
        h('div', { className: 'aie-tabs', role: 'tablist' },
          AIE_TABS.map((t) => h('button', {
            key: t.id, type: 'button', role: 'tab', 'aria-selected': tab === t.id,
            className: 'aie-tab' + (tab === t.id ? ' aie-tab-active' : ''),
            'data-aie-anchor': 'tab/' + t.id, 'data-aie-label': '页签 · ' + t.label,
            onClick: () => setTab(t.id),
          },
            h(AieIcon, { name: t.icon, size: 14 }),
            h('span', null, t.label),
            t.id === 'drafts' && pendingCount ? h('span', { className: 'aie-tab-count aie-tab-count-warn' }, String(pendingCount)) : null,
            t.id === 'training' ? h('span', { className: 'aie-tab-count' }, rd.trainedCount + '/' + rd.totalSkills) : null,
            t.id === 'skills' ? h('span', { className: 'aie-tab-count' }, String(rd.totalSkills)) : null))),
    
        tabBody,
    
        onboardingOpen ? h(AieOnboardingModal, { emp, onClose: () => setOnboardingOpen(false) }) : null);
    }
    
    // ---------- 上岗弹窗：把岗位说明 + SOP + 技能渲染成说明书，发给一个新会话 ----------
    function AieOnboardingModal({ emp, onClose }) {
      const { state, call, notify, bridge } = useAie();
      const [prompt, setPrompt] = useState('');
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState(null);
      const [busy, setBusy] = useState(false);
      const [copied, setCopied] = useState(false);
      const trainedCount = (emp.training && emp.training.completedSkillIds || []).length;
    
      useEffect(() => {
        let alive = true;
        (async () => {
          try {
            const r = await aieApiGet('onboarding', { employeeId: emp.id });
            if (!alive) return;
            if (r && r.ok) { setPrompt(r.prompt || ''); setError(null); }
            else setError((r && r.error) || '没能生成上岗说明书');
          } catch (e) { if (alive) setError(e && e.message ? e.message : String(e)); }
          finally { if (alive) setLoading(false); }
        })();
        return () => { alive = false; };
      }, [emp.id]);
    
      const copy = async () => {
        const ok = await aieCopy(prompt);
        setCopied(ok);
        notify(ok ? '上岗说明书已复制到剪贴板' : '复制没有成功，可以手动选中文本复制', !ok);
      };
    
      const start = async () => {
        if (busy) return;
        setBusy(true);
        try {
          if (!bridge.available()) throw new Error('会话服务还没有就绪，请稍后再试，或直接复制说明书手动发给 AI');
          const place = bridge.currentPlace ? bridge.currentPlace() : { sessionId: bridge.currentSessionId(), cwd: state && state.cwd };
          const sid = await bridge.create(place.sessionId, place.cwd);
          await bridge.deliver(sid, prompt);
          const opened = bridge.open(sid);
          const r = await call('markOnDuty', { employeeId: emp.id });
          if (r && r.ok) notify('已为 ' + emp.name + ' 新建会话并发送上岗说明书' + (opened ? '' : '（请到左侧会话列表里打开新会话）'));
        } catch (e) {
          notify('没能自动新建会话：' + (e && e.message ? e.message : String(e)) + '。可以复制说明书，新建会话后粘贴发送。', true);
        } finally { setBusy(false); }
      };
    
      return h(AieModal, {
        title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'send', size: 16 }), '上岗引导 · ' + emp.name),
        onClose, width: 820,
        footer: [
          h(AieBtn, { key: 'copy', icon: copied ? 'check' : 'copy', onClick: copy, disabled: !prompt }, copied ? '已复制' : '复制说明书'),
          h(AieBtn, { key: 'new', kind: 'primary', icon: 'send', disabled: busy || !prompt || trainedCount === 0, onClick: start, title: trainedCount === 0 ? '先完成至少一个技能的培训演练' : '' }, busy ? '正在新建会话…' : '新建会话并上岗'),
          h(AieBtn, { key: 'close', kind: 'ghost', onClick: onClose }, '关闭'),
        ],
      },
        h('div', { className: 'aie-note aie-note-info' },
          h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, '这份说明书把岗位职责、权限边界、作业指导书、系统账号（不含密码）和技能规则交给一个新会话里的 AI，让它以「' + emp.name + '」的身份工作。说明书不会包含任何密码或令牌。')),
        trainedCount === 0
          ? h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'alert', size: 15 }),
              h('div', null, '还没有通过任何技能的培训演练。建议先到「培训演练」完成至少一个技能，再上岗（可以先复制说明书看看）。'))
          : null,
        loading ? h('div', { className: 'aie-empty' }, '正在生成上岗说明书…')
          : error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error))
          : h('pre', { className: 'aie-pre', style: { maxHeight: '42vh' } }, prompt));
    }
    
    // ---- 06-sop-systems.js ----
    // ============================================================
    // 06-sop-systems.js — 作业指导书（SOP）与系统账号
    // ============================================================
    
    function AieSopTab({ emp }) {
      const { call, notify, meta } = useAie();
      const canWrite = aieCan(meta, 'write');
      const [editing, setEditing] = useState(false);
      const [saving, setSaving] = useState(false);
      const [draft, setDraft] = useState(null);
    
      const startEdit = () => {
        setDraft({
          responsibilities: (emp.responsibilities || []).slice(),
          boundaries: (emp.boundaries || []).slice(),
          sop: (emp.sop || []).map((s) => Object.assign({}, s)),
        });
        setEditing(true);
      };
    
      const save = async () => {
        setSaving(true);
        const patch = {
          responsibilities: draft.responsibilities.map((s) => s.trim()).filter(Boolean),
          boundaries: draft.boundaries.map((s) => s.trim()).filter(Boolean),
          sop: draft.sop.map((s) => ({ id: s.id, title: (s.title || '').trim(), content: s.content || '' })).filter((s) => s.title || s.content.trim()),
        };
        const r = await call('updateEmployee', { employeeId: emp.id, patch });
        setSaving(false);
        if (r && r.ok) { setEditing(false); setDraft(null); notify('作业指导书已保存'); }
      };
    
      // 编辑态：可增删改职责/边界/SOP 段落
      if (editing && draft) {
        const setD = (k, v) => setDraft((d) => Object.assign({}, d, { [k]: v }));
        const setList = (k, i, v) => setDraft((d) => { const a = d[k].slice(); a[i] = v; return Object.assign({}, d, { [k]: a }); });
        const addItem = (k) => setDraft((d) => Object.assign({}, d, { [k]: d[k].concat(['']) }));
        const delItem = (k, i) => setDraft((d) => { const a = d[k].slice(); a.splice(i, 1); return Object.assign({}, d, { [k]: a }); });
        const setSop = (i, key, v) => setDraft((d) => { const a = d.sop.map((s) => Object.assign({}, s)); a[i] = Object.assign({}, a[i], { [key]: v }); return Object.assign({}, d, { sop: a }); });
        const addSop = () => setDraft((d) => Object.assign({}, d, { sop: d.sop.concat([{ id: 'sop-' + aieUid('s'), title: '', content: '' }]) }));
        const delSop = (i) => setDraft((d) => { const a = d.sop.slice(); a.splice(i, 1); return Object.assign({}, d, { sop: a }); });
    
        return h('div', { className: 'aie-col', style: { gap: 14 } },
          h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
            h('div', null, '作业指导书是这位员工的「岗位说明书」：职责、权限边界和 SOP。上岗时它会原样进入会话里的上岗说明书。改完记得保存。')),
          h('div', { className: 'aie-card' },
            h('div', { className: 'aie-section-title' }, '岗位职责'),
            draft.responsibilities.map((v, i) => h('div', { key: i, className: 'aie-row', style: { marginBottom: 6 } },
              h(AieInput, { value: v, onChange: (x) => setList('responsibilities', i, x), placeholder: '一条职责，例如：每日核对银行流水并生成收款单' }),
              h('button', { type: 'button', className: 'aie-icon-btn', title: '删除', onClick: () => delItem('responsibilities', i) }, h(AieIcon, { name: 'trash', size: 14 })))),
            h(AieBtn, { size: 'sm', icon: 'plus', onClick: () => addItem('responsibilities') }, '加一条职责')),
    
          h('div', { className: 'aie-card' },
            h('div', { className: 'aie-section-title' }, '权限边界（红线，必须遵守）'),
            draft.boundaries.map((v, i) => h('div', { key: i, className: 'aie-row', style: { marginBottom: 6 } },
              h(AieInput, { value: v, onChange: (x) => setList('boundaries', i, x), placeholder: '一条边界，例如：不执行网银付款，付款由授权人手工完成' }),
              h('button', { type: 'button', className: 'aie-icon-btn', title: '删除', onClick: () => delItem('boundaries', i) }, h(AieIcon, { name: 'trash', size: 14 })))),
            h(AieBtn, { size: 'sm', icon: 'plus', onClick: () => addItem('boundaries') }, '加一条边界')),
    
          h('div', { className: 'aie-card' },
            h('div', { className: 'aie-section-title' }, '作业指导书（SOP）'),
            draft.sop.map((s, i) => h('div', { key: s.id || i, className: 'aie-card-flat', style: { marginBottom: 10 } },
              h('div', { className: 'aie-row', style: { marginBottom: 6 } },
                h(AieInput, { value: s.title, onChange: (x) => setSop(i, 'title', x), placeholder: '小节标题，例如：三、录入收款单' }),
                h('button', { type: 'button', className: 'aie-icon-btn', title: '删除这一节', onClick: () => delSop(i) }, h(AieIcon, { name: 'trash', size: 14 }))),
              h(AieTextarea, { value: s.content, onChange: (x) => setSop(i, 'content', x), rows: 4, placeholder: '这一步怎么做：在哪个系统、哪个菜单、填什么、注意什么' }))),
            h(AieBtn, { size: 'sm', icon: 'plus', onClick: addSop }, '加一节 SOP')),
    
          h('div', { className: 'aie-row', style: { gap: 8 } },
            h(AieBtn, { kind: 'primary', icon: 'check', disabled: saving, onClick: save }, saving ? '保存中…' : '保存作业指导书'),
            h(AieBtn, { kind: 'ghost', onClick: () => { setEditing(false); setDraft(null); } }, '取消')));
      }
    
      // 阅读态
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/sop', 'data-aie-label': 'SOP 作业指导书', 'data-aie-desc': '岗位说明书与作业指导书：可查看、编辑 SOP 章节', style: { gap: 14 } },
        h('div', { className: 'aie-between' },
          h('div', { className: 'aie-muted aie-small' }, '岗位说明书 · 作业指导书 · 共 ' + (emp.sop || []).length + ' 节 SOP'),
          canWrite ? h(AieBtn, { icon: 'edit', onClick: startEdit }, '编辑作业指导书') : h(AieBadge, null, '只读')),
    
        h('div', { className: 'aie-card' },
          h('div', { className: 'aie-section-title' }, '岗位职责'),
          (emp.responsibilities || []).length
            ? h('ul', { style: { margin: 0, paddingLeft: 18 } }, emp.responsibilities.map((r, i) => h('li', { key: i, style: { marginBottom: 3 } }, r)))
            : h(AieEmpty, null, '还没有填写职责，点右上角「编辑作业指导书」补充')),
    
        h('div', { className: 'aie-card' },
          h('div', { className: 'aie-section-title' }, h('span', { className: 'aie-row', style: { gap: 6 } }, h(AieIcon, { name: 'shield', size: 14 }), '权限边界（红线）')),
          (emp.boundaries || []).length
            ? h('ul', { style: { margin: 0, paddingLeft: 18 } }, emp.boundaries.map((b, i) => h('li', { key: i, style: { marginBottom: 3 } }, b)))
            : h(AieEmpty, null, '还没有填写权限边界')),
    
        (emp.sop || []).length
          ? (emp.sop || []).map((s, i) => h('div', { key: s.id || i, className: 'aie-card' },
              h('div', { className: 'aie-strong', style: { marginBottom: 6 } }, s.title || ('第 ' + (i + 1) + ' 节')),
              h('div', { className: 'aie-muted', style: { whiteSpace: 'pre-wrap', fontSize: 12.5 } }, s.content || '')))
          : h(AieEmpty, null, '还没有 SOP 内容，点右上角「编辑作业指导书」补充'));
    }
    
    // ---------- 系统账号 ----------
    function aieSystemKindTone(kind) {
      if (kind === 'ERP') return 'blue';
      if (kind === '网银') return 'amber';
      if (kind === '邮件') return 'violet';
      return null;
    }
    
    // 接入方式元数据（与宿主端 lib/access.js 保持一致；客户端单文件包无法 import）
    const AIE_ACCESS_MODES = [
      { id: 'web', label: 'Web 浏览器', short: 'Web', executorKind: 'web-browser', hint: '有网页地址，通过浏览器登录的系统，例如网银、电子税务局、企业邮箱。' },
      { id: 'desktop', label: '桌面客户端（C/S）', short: 'C/S', executorKind: 'desktop-uia', hint: '本机安装的 Windows 桌面程序，例如用友 U8+ 客户端、金蝶 K/3 客户端。' },
      { id: 'api', label: '开放接口（API）', short: 'API', executorKind: 'api-http', hint: '通过系统提供的接口读写单据，例如 U8 OpenAPI、ERP 中间件接口。' },
      { id: 'middle_table', label: '中间表 / 文件交换', short: '中间表', executorKind: 'middle-table', hint: '通过数据库中间表、Excel / XML 导入导出文件交换数据。' },
    ];
    const AIE_ACCESS_LABEL = { web: 'Web 浏览器', desktop: '桌面客户端（C/S）', api: '开放接口（API）', middle_table: '中间表 / 文件交换' };
    const AIE_EXECUTOR_LABEL = { 'web-browser': '浏览器自动化', 'desktop-uia': '桌面自动化（UIA）', 'api-http': 'HTTP 接口', 'middle-table': '中间表 / 文件' };
    const AIE_DESKTOP_LOGIN_MODES = ['账号密码', '域账号', 'U 盾 / 加密狗', '单点登录', '免登录'];
    const AIE_ACTION_KINDS = {
      'web-browser': [['goto', '打开页面'], ['click', '点击'], ['type', '输入'], ['select', '下拉选择'], ['waitFor', '等待元素'], ['readTable', '读取表格'], ['screenshot', '截图']],
      'desktop-uia': [['launch', '启动客户端'], ['focusWindow', '激活窗口'], ['click', '点击控件'], ['type', '输入文本'], ['select', '下拉/树选择'], ['menu', '菜单命令'], ['keyPress', '按键'], ['waitForWindow', '等待窗口'], ['readControl', '读取控件'], ['screenshot', '截图']],
      'api-http': [['request', 'HTTP 请求']],
      'middle-table': [['query', '查询'], ['importFile', '导入文件'], ['exportFile', '导出文件'], ['upsertRow', '写入行']],
    };
    function aieAccessMode(v) { return AIE_ACCESS_MODES.find((m) => m.id === v) || AIE_ACCESS_MODES[0]; }
    
    function aieSystemTargetText(sys) {
      const mode = aieAccessMode(sys && sys.accessMode).id;
      if (mode === 'desktop') {
        const parts = [];
        if (sys.programPath) parts.push('客户端：' + sys.programPath);
        if (sys.server) parts.push('服务器：' + sys.server);
        if (sys.accountSet) parts.push('账套：' + sys.accountSet);
        if (sys.operator || sys.username) parts.push('操作员：' + (sys.operator || sys.username));
        if (sys.loginMode) parts.push('登录方式：' + sys.loginMode);
        if (sys.module) parts.push('模块：' + sys.module);
        return parts.join('；') || '未填客户端程序';
      }
      if (mode === 'api') return sys.url ? '接口地址：' + sys.url : '未填接口地址';
      if (mode === 'middle_table') {
        const parts = [];
        if (sys.server) parts.push('位置：' + sys.server);
        if (sys.url) parts.push('地址：' + sys.url);
        if (sys.accountSet) parts.push('库/账套：' + sys.accountSet);
        return parts.join('；') || '未填中间表位置';
      }
      return '登录地址：' + (sys.loginUrl || sys.url || '未填地址');
    }
    
    function AieSystemsTab({ emp }) {
      const { call, notify, meta } = useAie();
      const canWrite = aieCan(meta, 'write');
      const [editing, setEditing] = useState(null); // system object being edited or null
      const [saving, setSaving] = useState(false);
      const systems = emp.systems || [];
    
      const newSystem = () => setEditing({ id: aieUid('sys'), name: '', kind: 'ERP', vendor: '', accessMode: 'web', url: '', loginUrl: '', username: '', authType: '账号密码', note: '', programPath: '', server: '', accountSet: '', operator: '', loginMode: '账号密码', module: '', secret: '', clearSecret: false, _isNew: true });
    
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/systems', 'data-aie-label': '系统账号', 'data-aie-desc': '企业系统账号与登录地址管理；密码只写不读', style: { gap: 14 } },
        h('div', { className: 'aie-between' },
          h('div', { className: 'aie-muted aie-small' }, '这位员工要登录的企业系统。账号与地址会进入上岗说明书；密码/令牌只写不读，加密保存在数据库凭据表中。'),
          canWrite ? h(AieBtn, { kind: 'primary', icon: 'plus', onClick: newSystem }, '添加系统账号') : h(AieBadge, null, '只读')),
    
        systems.length
          ? h('div', { className: 'aie-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(440px,1fr))' } },
              systems.map((sys) => h('div', { key: sys.id, className: 'aie-card' },
                h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
                  h('div', { className: 'aie-avatar aie-tone-blue', style: { borderRadius: 10, width: 36, height: 36, fontSize: 13 } }, h(AieIcon, { name: 'plug', size: 17 })),
                  h('div', { className: 'aie-grow' },
                    h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                      h('span', { className: 'aie-strong' }, sys.name || '未命名系统'),
                      sys.kind ? h(AieBadge, { tone: aieSystemKindTone(sys.kind) }, sys.kind) : null,
                      h(AieBadge, { tone: aieAccessMode(sys.accessMode).id === 'desktop' ? 'violet' : null }, aieAccessMode(sys.accessMode).short),
                      sys.configured ? h(AieBadge, { tone: 'green' }, '已配置') : h(AieBadge, null, '待配置'),
                      sys.hasSecret ? h(AieBadge, { tone: 'green' }, '凭据已保存') : null),
                    h('div', { className: 'aie-dim aie-small' }, [sys.vendor, sys.authType, '执行器：' + (AIE_EXECUTOR_LABEL[sys.executorKind || aieAccessMode(sys.accessMode).executorKind] || '')].filter(Boolean).join(' · ') || '—')),
                  canWrite ? h('div', { className: 'aie-row', style: { gap: 2 } },
                    h('button', { type: 'button', className: 'aie-icon-btn', title: '编辑', onClick: () => setEditing(Object.assign({}, sys, { secret: '', clearSecret: false, _isNew: false })) }, h(AieIcon, { name: 'edit', size: 14 })),
                    h(AieConfirmBtn, { size: 'sm', kind: 'ghost', icon: 'trash', label: '', confirmLabel: '确认删除？', onConfirm: async () => { const r = await call('deleteSystem', { employeeId: emp.id, id: sys.id }); if (r && r.ok) notify('已删除系统「' + (sys.name || '') + '」'); } })) : null),
    
                h('div', { className: 'aie-card-flat', style: { marginTop: 10, display: 'grid', gridTemplateColumns: '76px 1fr', rowGap: 4, columnGap: 8, fontSize: 12 } },
                  h('span', { className: 'aie-dim' }, '接入方式'), h('span', null, AIE_ACCESS_LABEL[aieAccessMode(sys.accessMode).id]),
                  h('span', { className: 'aie-dim' }, '目标位置'), h('span', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, aieSystemTargetText(sys)),
                  h('span', { className: 'aie-dim' }, '账号'), h('span', null, sys.username || sys.operator || '—'),
                  h('span', { className: 'aie-dim' }, '认证方式'), h('span', null, sys.authType || '—'),
                  sys.note ? h('span', { className: 'aie-dim' }, '说明') : null,
                  sys.note ? h('span', null, sys.note) : null,
                  h('span', { className: 'aie-dim' }, '密码/令牌'), h('span', null, sys.hasSecret ? '已保存在本机（不显示）' : '未保存')))))
          : h(AieEmpty, null, '还没有配置系统账号。点右上角「添加系统账号」，比如 ERP、企业网银、企业邮箱。'),
    
        h('div', { className: 'aie-note aie-note-warn' },
          h(AieIcon, { name: 'shield', size: 15 }),
          h('div', null, '当前是模板企业沙盘：系统配置只是示例（U8 客户端路径、账套、服务器等），不会真的登录或操作。桌面客户端（C/S）系统只走「录制编排 + 模拟操作」：在「技能」里录制动作序列，到「桌面模拟」页先预演、再人工确认后由桌面驱动逐步模拟（预演不触碰界面）。密码/令牌加密保存在数据库凭据表中，不会随 state 接口返回，也不会写进上岗说明书。正式使用时，建议给数字员工单独开最小权限的账号。')),
    
        editing ? h(AieSystemModal, {
          system: editing,
          onClose: () => setEditing(null),
          onSave: async (input) => {
            setSaving(true);
            const r = await call('saveSystem', { employeeId: emp.id, system: input });
            setSaving(false);
            if (r && r.ok) { setEditing(null); notify('已保存系统「' + input.name + '」'); }
          },
          saving,
        }) : null);
    }
    
    function AieSystemModal({ system, onClose, onSave, saving }) {
      const [form, setForm] = useState(() => Object.assign({ accessMode: 'web' }, system));
      const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
      const mode = aieAccessMode(form.accessMode);
      const executorKind = mode.executorKind;
      const submit = () => {
        if (!String(form.name || '').trim()) return;
        const input = {
          id: form.id, name: form.name.trim(), kind: form.kind, vendor: form.vendor || '', accessMode: mode.id,
          url: form.url || '', loginUrl: form.loginUrl || '', username: form.username || '', authType: form.authType || '', note: form.note || '',
          programPath: form.programPath || '', server: form.server || '', accountSet: form.accountSet || '', operator: form.operator || '', loginMode: form.loginMode || '', module: form.module || '',
          secret: form.secret || '', clearSecret: !!form.clearSecret,
        };
        onSave(input);
      };
      const modeOptions = AIE_ACCESS_MODES.map((m) => ({ value: m.id, label: m.label }));
      const secretField = h(AieField, { label: '密码 / 令牌', hint: form.hasSecret ? '已保存过凭据。留空表示不修改；填写则覆盖。' : '只写不读：保存后界面上不会再显示。' },
        h(AieInput, { value: form.secret || '', onChange: (v) => set('secret', v), type: 'password', placeholder: form.hasSecret ? '已保存（留空不修改）' : '可选' }));
      const clearSecretRow = form.hasSecret ? h('label', { className: 'aie-row aie-small', style: { gap: 6, cursor: 'pointer' } },
        h('input', { type: 'checkbox', checked: !!form.clearSecret, onChange: (e) => set('clearSecret', e.target.checked) }),
        h('span', null, '清除已保存的密码 / 令牌')) : null;
      const noteField = h(AieField, { label: '说明 / 权限范围' }, h(AieTextarea, { value: form.note, onChange: (v) => set('note', v), rows: 2, placeholder: '账套、操作员、只读/可写范围等' }));
    
      const targetFields = mode.id === 'desktop'
        ? [
            h(AieField, { key: 'programPath', label: '客户端程序', hint: 'Windows 可执行文件路径，由桌面自动化执行器启动' }, h(AieInput, { value: form.programPath || '', onChange: (v) => set('programPath', v), placeholder: 'C:\\U8SOFT\\U8Login.exe', mono: true })),
            h(AieField, { key: 'server', label: '服务器地址' }, h(AieInput, { value: form.server || '', onChange: (v) => set('server', v), placeholder: '192.168.10.20 或 U8 应用服务器名', mono: true })),
            h(AieField, { key: 'accountSet', label: '账套' }, h(AieInput, { value: form.accountSet || '', onChange: (v) => set('accountSet', v), placeholder: '例如：恒锐精密 2026' })),
            h(AieField, { key: 'operator', label: '操作员' }, h(AieInput, { value: form.operator || '', onChange: (v) => set('operator', v), placeholder: 'U8 登录界面里的操作员编码，如 ar_ai' })),
            h(AieField, { key: 'loginMode', label: '登录方式' }, h(AieSelect, { value: form.loginMode || '账号密码', onChange: (v) => set('loginMode', v), options: AIE_DESKTOP_LOGIN_MODES.map((x) => ({ value: x, label: x })) })),
            h(AieField, { key: 'module', label: '功能模块' }, h(AieInput, { value: form.module || '', onChange: (v) => set('module', v), placeholder: '例如：应收应付 / 采购管理' })),
            h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: '账号密码 / U 盾 / 域账号' })),
            h(AieField, { key: 'username', label: '账号（可选）' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '与操作员相同可留空' })),
          ]
        : mode.id === 'api'
          ? [
              h(AieField, { key: 'url', label: '接口地址' }, h(AieInput, { value: form.url || '', onChange: (v) => set('url', v), placeholder: 'https://erp.example.com/api/v1', mono: true })),
              h(AieField, { key: 'username', label: 'AppKey / 账号' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '应用标识或接口账号' })),
              h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: 'API Token / OAuth / AppKey+Secret' })),
              h(AieField, { key: 'accountSet', label: '账套 / 租户' }, h(AieInput, { value: form.accountSet || '', onChange: (v) => set('accountSet', v), placeholder: '接口里对应的账套编码' })),
            ]
          : mode.id === 'middle_table'
            ? [
                h(AieField, { key: 'server', label: '数据库 / 文件位置' }, h(AieInput, { value: form.server || '', onChange: (v) => set('server', v), placeholder: 'SQL Server 实例 / 共享目录 / SFTP 路径', mono: true })),
                h(AieField, { key: 'accountSet', label: '库名 / 账套' }, h(AieInput, { value: form.accountSet || '', onChange: (v) => set('accountSet', v), placeholder: '例如：UFDATA_001_2026 或 import 目录' })),
                h(AieField, { key: 'username', label: '只读账号（可选）' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '仅授予中间表只读或导入目录权限的账号' })),
                h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: '数据库账号 / 文件共享账号' })),
              ]
            : [
                h(AieField, { key: 'url', label: '系统地址' }, h(AieInput, { value: form.url || '', onChange: (v) => set('url', v), placeholder: 'https://…', mono: true })),
                h(AieField, { key: 'loginUrl', label: '登录地址' }, h(AieInput, { value: form.loginUrl || '', onChange: (v) => set('loginUrl', v), placeholder: 'https://…/login', mono: true })),
                h(AieField, { key: 'username', label: '账号（用户名）' }, h(AieInput, { value: form.username || '', onChange: (v) => set('username', v), placeholder: '数字员工专用的系统账号' })),
                h(AieField, { key: 'authType', label: '认证方式' }, h(AieInput, { value: form.authType || '', onChange: (v) => set('authType', v), placeholder: '账号密码 / U 盾 / 扫码登录' })),
              ];
    
      return h(AieModal, {
        title: (system._isNew ? '添加系统账号' : '编辑系统账号'), onClose, width: 680,
        footer: [
          h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
          h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving || !String(form.name || '').trim(), onClick: submit }, saving ? '保存中…' : '保存'),
        ],
      },
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
          h(AieField, { label: '系统名称', required: true }, h(AieInput, { value: form.name, onChange: (v) => set('name', v), placeholder: '例如：用友 U8+（应收应付）' })),
          h(AieField, { label: '类型' }, h(AieSelect, { value: form.kind, onChange: (v) => set('kind', v), options: ['ERP', '网银', 'MES', 'SRM', 'CRM', 'WMS', 'OA', 'IM', '邮件', '税局', '其他'].map((x) => ({ value: x, label: x })) })),
          h(AieField, { label: '厂商 / 自建' }, h(AieInput, { value: form.vendor, onChange: (v) => set('vendor', v), placeholder: '用友网络 / 本地自建' })),
          h(AieField, { label: '接入方式', required: true, hint: '决定用哪个执行器：' + (AIE_EXECUTOR_LABEL[executorKind] || executorKind) },
            h(AieSelect, { value: mode.id, onChange: (v) => set('accessMode', v), options: modeOptions }))),
        h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, mode.hint + ' 执行器：' + (AIE_EXECUTOR_LABEL[executorKind] || executorKind) + '（' + executorKind + '）')),
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } }, targetFields),
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
          secretField,
          h('div', null, clearSecretRow)),
        noteField,
        h('div', { className: 'aie-note' }, h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, '这些是模板企业沙盘里的示例系统配置。修改后只影响这位员工的配置与上岗说明书，不会真的去登录、点按客户端或写入系统。')));
    }
    
    // ---- 07-skills.js ----
    // ============================================================
    // 07-skills.js — 技能：列表、录制新技能（单据栏目 + 填写规则）、演练样例、微调
    // ============================================================
    
    function AieSkillStatusBadge({ skill, emp }) {
      const trained = ((emp.training && emp.training.completedSkillIds) || []).includes(skill.id);
      const map = { template: ['模板', null], recorded: ['已录制 · 待培训', 'blue'], tuned: ['已微调 · 待复训', 'amber'], trained: ['已培训', 'green'], published: ['已发布', 'green'], draft: ['草稿', null] };
      const [label, tone] = map[skill.status] || [skill.status, null];
      if (skill.needsRetrain) return h(AieBadge, { tone: 'amber' }, '已微调 · 待复训');
      return h(AieBadge, { tone: trained && skill.status !== 'published' ? 'green' : tone }, trained && skill.status === 'trained' ? '已培训 · 可上岗' : label);
    }
    
    // ---------- 栏目编辑器（录制与微调共用） ----------
    function AieFieldRows({ fields, onChange }) {
      const set = (i, k, v) => { const a = fields.map((f) => Object.assign({}, f)); a[i] = Object.assign({}, a[i], { [k]: v }); onChange(a); };
      const add = () => onChange(fields.concat([{ id: 'f-' + aieUid('x'), label: '', rule: '', example: '', required: true }]));
      const del = (i) => { const a = fields.slice(); a.splice(i, 1); onChange(a); };
      return h('div', { className: 'aie-col', style: { gap: 8 } },
        fields.length === 0 ? h('div', { className: 'aie-dim aie-small' }, '还没有栏目。点「加一个栏目」开始录入单据的每一栏。') : null,
        fields.map((f, i) => h('div', { key: f.id || i, className: 'aie-card-flat' },
          h('div', { className: 'aie-row', style: { marginBottom: 6 } },
            h('span', { className: 'aie-dim aie-small', style: { width: 18, flex: 'none' } }, String(i + 1)),
            h(AieInput, { value: f.label, onChange: (v) => set(i, 'label', v), placeholder: '栏目名称，如：单据日期 / 收款金额 / 摘要' }),
            h('label', { className: 'aie-row aie-small', style: { gap: 4, cursor: 'pointer', flex: 'none' } },
              h('input', { type: 'checkbox', checked: f.required !== false, onChange: (e) => set(i, 'required', e.target.checked) }), h('span', null, '必填')),
            h('button', { type: 'button', className: 'aie-icon-btn', title: '删除栏目', onClick: () => del(i) }, h(AieIcon, { name: 'trash', size: 14 }))),
          h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1.4fr 1fr', gap: 8 } },
            h(AieField, { label: '填写规则', required: true }, h(AieInput, { value: f.rule, onChange: (v) => set(i, 'rule', v), placeholder: '这一栏怎么填：从哪取、怎么换算、格式要求' })),
            h(AieField, { label: '示例（可选）' }, h(AieInput, { value: f.example || '', onChange: (v) => set(i, 'example', v), placeholder: '一个样例值' }))))),
        h(AieBtn, { size: 'sm', icon: 'plus', onClick: add }, '加一个栏目'));
    }
    
    // ---------- 步骤编辑器 ----------
    // executorKind 决定可选的动作类型（Web 浏览器 / 桌面客户端 / 接口 / 中间表）。
    function AieStepRows({ steps, onChange, executorKind }) {
      const kind = executorKind || 'web-browser';
      const kinds = AIE_ACTION_KINDS[kind] || AIE_ACTION_KINDS['web-browser'];
      const set = (i, k, v) => { const a = steps.map((s) => Object.assign({}, s)); a[i] = Object.assign({}, a[i], { [k]: v }); onChange(a); };
      const add = () => onChange(steps.concat([{ title: '', kind: '', target: '', value: '', detail: '' }]));
      const del = (i) => { const a = steps.slice(); a.splice(i, 1); onChange(a); };
      const targetHint = kind === 'desktop-uia' ? '定位目标，如：主窗口 › 客户档案 › 编码输入框'
        : kind === 'api-http' ? '接口路径，如：POST /api/ar/receipt'
        : kind === 'middle-table' ? '表名或文件，如：u8_ar_receipt 或 收款单导入.xlsx'
        : '页面元素，如：#btn-save 或 文本=保存';
      return h('div', { className: 'aie-col', style: { gap: 8 } },
        steps.map((s, i) => h('div', { key: i, className: 'aie-card-flat' },
          h('div', { className: 'aie-row', style: { marginBottom: 6 } },
            h('span', { className: 'aie-step-num' }, String(i + 1)),
            h(AieInput, { value: s.title, onChange: (v) => set(i, 'title', v), placeholder: '步骤标题，如：打开「应收管理 → 收款单」新增' }),
            h('button', { type: 'button', className: 'aie-icon-btn', title: '删除步骤', onClick: () => del(i) }, h(AieIcon, { name: 'trash', size: 14 }))),
          h('div', { className: 'aie-row', style: { marginBottom: 6, gap: 8 } },
            h('div', { style: { width: 130, flex: 'none' } }, h(AieSelect, { value: s.kind || '', onChange: (v) => set(i, 'kind', v), options: [{ value: '', label: '动作：默认' }].concat(kinds.map((k) => ({ value: k, label: k }))) })),
            h('div', { className: 'aie-grow' }, h(AieInput, { value: s.target || '', onChange: (v) => set(i, 'target', v), placeholder: '目标：' + targetHint }))),
          (kind === 'desktop-uia' || kind === 'web-browser' || kind === 'api-http' || kind === 'middle-table') && ['type', 'select', 'menu', 'keyPress', 'request'].includes(s.kind)
            ? h('div', { style: { marginBottom: 6 } }, h(AieInput, { value: s.value || '', onChange: (v) => set(i, 'value', v), placeholder: '输入值 / 按键 / 请求体（可用变量，如 {{fields.amount}}）' }))
            : null,
          h(AieTextarea, { value: s.detail || '', onChange: (v) => set(i, 'detail', v), rows: 2, placeholder: '这一步的要点（可选）' }))),
        h(AieBtn, { size: 'sm', icon: 'plus', onClick: add }, '加一个步骤'));
    }
    
    // 把系统名解析成系统账号对象，用来取执行器类型（Web / 桌面 / 接口 / 中间表）。
    function aieSystemForSkill(emp, skill) {
      const list = (emp && emp.systems) || [];
      return list.find((s) => s.name === skill.system) || list[0] || null;
    }
    
    // ---------- 技能列表 ----------
    function AieSkillsTab({ emp, selectedSkillId, setSelectedSkillId }) {
      const { call, notify, setTab, meta } = useAie();
      const canWrite = aieCan(meta, 'write');
      const [recordOpen, setRecordOpen] = useState(false);
      const [exampleSkillId, setExampleSkillId] = useState(null);
      const [tuneSkillId, setTuneSkillId] = useState(null);
      const [expanded, setExpanded] = useState({});
      const skills = emp.skills || [];
      const trainedIds = (emp.training && emp.training.completedSkillIds) || [];
      const previewSkill = async (skill) => {
        const sys = aieSystemForSkill(emp, skill);
        if (!sys) { notify('先在「系统账号」里添加一个系统，再做预演', 'error'); return; }
        const r = await call('previewSkill', { employeeId: emp.id, skillId: skill.id, systemId: sys.id });
        if (r && r.ok) {
          const warns = (r.warnings || []).length ? '；提示：' + r.warnings.join('；') : '';
          notify('沙盘预演通过：' + r.results.length + ' 个动作，执行器 ' + r.executor + '（不执行真实操作）' + warns);
        } else notify((r && r.error) || '预演未通过', 'error');
      };
    
      const toggle = (id) => setExpanded((m) => Object.assign({}, m, { [id]: !m[id] }));
    
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/skills', 'data-aie-label': '技能库', 'data-aie-desc': '录制、查看与编辑员工技能（触发条件、操作步骤、单据栏目规则）', style: { gap: 14 } },
        h('div', { className: 'aie-between' },
          h('div', { className: 'aie-muted aie-small' }, '技能 = 一个场景的作业能力：触发条件、操作步骤、单据栏目及每栏的填写规则、培训演练样例。共 ' + skills.length + ' 个。'),
          canWrite ? h(AieBtn, { kind: 'primary', icon: 'plus', onClick: () => setRecordOpen(true) }, '录制新技能') : h(AieBadge, null, '只读')),
    
        skills.length === 0 ? h(AieEmpty, null, '还没有技能。点「录制新技能」，把一张单据的栏目和填写规则录进来。') : null,
    
        skills.map((skill) => {
          const trained = trainedIds.includes(skill.id);
          const open = !!expanded[skill.id];
          const exampleCount = (skill.training && skill.training.source || []).length;
          return h('div', { key: skill.id, className: 'aie-card aie-skill-card' },
            h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
              h('div', { className: 'aie-avatar aie-tone-violet', style: { borderRadius: 10, width: 36, height: 36, fontSize: 13 } }, h(AieIcon, { name: 'sparkles', size: 17 })),
              h('div', { className: 'aie-grow' },
                h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                  h('span', { className: 'aie-strong', style: { fontSize: 14 } }, skill.name),
                  h(AieSkillStatusBadge, { skill, emp }),
                  trained ? h(AieBadge, { tone: skill.needsRetrain ? 'amber' : 'green' }, skill.needsRetrain ? '规则已改 · 需复训' : '演练已通过') : null,
                  skill.createdBy === 'recording' ? h(AieBadge, { tone: 'violet' }, '录制') : h(AieBadge, null, '模板')),
    
                h('div', { className: 'aie-muted aie-small', style: { marginTop: 3 } }, skill.scenario),
                h('div', { className: 'aie-dim aie-small', style: { marginTop: 2 } }, '触发：' + (skill.trigger || '人工触发') + ' · 系统：' + (skill.system || '—') + ' · 单据：' + (skill.document && skill.document.name || '—') + '（' + ((skill.document && skill.document.fields) || []).length + ' 个栏目）')),
              h('button', { type: 'button', className: 'aie-icon-btn', title: open ? '收起' : '展开', onClick: () => toggle(skill.id) }, h(AieIcon, { name: open ? 'chevronDown' : 'chevronRight', size: 16 }))),
    
            open ? h('div', { className: 'aie-col', style: { gap: 12, borderTop: '1px solid var(--dsw-alias-border-l1)', paddingTop: 12 } },
              skill.description ? h('div', { className: 'aie-muted', style: { fontSize: 12.5 } }, skill.description) : null,
    
              (skill.steps || []).length ? h('div', null,
                h('div', { className: 'aie-section-title' }, '操作步骤'),
                h('ol', { style: { margin: 0, paddingLeft: 20, fontSize: 12.5 } }, skill.steps.map((s, i) => h('li', { key: s.id || i, style: { marginBottom: 5 } },
                  h('span', { className: 'aie-strong' }, s.title),
                  s.kind ? h('span', { className: 'aie-dim aie-small', style: { marginLeft: 6 } }, '[' + s.kind + ']') : null,
                  s.detail ? h('div', { className: 'aie-muted aie-small' }, s.detail) : null)))) : null,
    
              h('div', null,
                h('div', { className: 'aie-section-title' }, '单据栏目与填写规则 · ' + (skill.document && skill.document.name || '单据')),
                h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
                  h('thead', null, h('tr', null, h('th', null, '栏目'), h('th', null, '必填'), h('th', null, '填写规则'), h('th', null, '示例'))),
                  h('tbody', null, ((skill.document && skill.document.fields) || []).map((f) => h('tr', { key: f.id },
                    h('td', { className: 'aie-strong', style: { whiteSpace: 'nowrap' } }, f.label),
                    h('td', null, f.required !== false ? '是' : '否'),
                    h('td', null, f.rule || '—'),
                    h('td', { className: 'aie-muted' }, f.example || '—'))))))),
    
              h('div', { className: 'aie-note' }, h(AieIcon, { name: 'info', size: 14 }),
                h('div', { className: 'aie-grow' }, '演练样例：' + (exampleCount ? '已有 ' + exampleCount + ' 条输入，' + Object.keys((skill.training && skill.training.expected) || {}).length + ' 个栏目有示例答案' : '还没有补充演练样例（没样例就没法培训）') + (skill.needsRetrain ? '。单据规则微调过，建议重新演练。' : '')),
                canWrite ? h(AieBtn, { size: 'sm', icon: 'edit', onClick: () => setExampleSkillId(skill.id) }, exampleCount ? '编辑演练样例' : '补充演练样例') : null)) : null,
    
            h('div', { className: 'aie-wrap-row' },
              h(AieBtn, { size: 'sm', kind: trained ? 'default' : 'primary', icon: 'target', onClick: () => { setSelectedSkillId(skill.id); setTab('training'); } }, trained ? '再练一次' : '去培训演练'),
              canWrite ? h(AieBtn, { size: 'sm', icon: 'play', onClick: () => previewSkill(skill), title: '只校验动作结构，不真正操作系统' }, '沙盘预演') : null,
              canWrite ? h(AieBtn, { size: 'sm', icon: 'edit', onClick: () => setTuneSkillId(skill.id) }, '微调') : null,
              canWrite ? (skill.status === 'published'
                ? h(AieBtn, { size: 'sm', icon: 'refresh', onClick: async () => { const r = await call('setSkillStatus', { employeeId: emp.id, skillId: skill.id, status: 'trained' }); if (r && r.ok) notify('已撤回发布'); } }, '撤回发布')
                : h(AieBtn, { size: 'sm', icon: 'check', disabled: !trained || !!skill.needsRetrain, title: !trained ? '先通过演练才能发布' : (skill.needsRetrain ? '填写规则有改动，先到培训演练重新通过才能发布' : ''), onClick: async () => { const r = await call('publishSkill', { employeeId: emp.id, skillId: skill.id }); if (r && r.ok) notify('技能《' + skill.name + '》已发布'); } }, skill.needsRetrain ? '先复训再发布' : '发布')) : null,
              canWrite ? h(AieConfirmBtn, { size: 'sm', icon: 'trash', label: '删除', confirmLabel: '确认删除？', kind: 'ghost', onConfirm: async () => { const r = await call('deleteSkill', { employeeId: emp.id, skillId: skill.id }); if (r && r.ok) notify('已删除技能《' + skill.name + '》'); } }) : null,
              h('span', { className: 'aie-dim aie-small', style: { marginLeft: 'auto' } }, skill.status === 'published' ? '已发布：上岗说明书会把它当作已上岗技能' : '演练通过后才可发布')));
        }),
    
        recordOpen ? h(AieRecordModal, { emp, onClose: () => setRecordOpen(false), onRecorded: (skillId) => { setRecordOpen(false); setExampleSkillId(skillId); setExpanded((m) => Object.assign({}, m, { [skillId]: true })); } }) : null,
        exampleSkillId ? (() => { const s = skills.find((x) => x.id === exampleSkillId); return s ? h(AieExampleModal, { emp, skill: s, onClose: () => setExampleSkillId(null) }) : null; })() : null,
        tuneSkillId ? (() => { const s = skills.find((x) => x.id === tuneSkillId); return s ? h(AieTuneModal, { emp, skill: s, onClose: () => setTuneSkillId(null) }) : null; })() : null);
    }
    
    // ---------- 录制新技能 ----------
    function AieRecordModal({ emp, onClose, onRecorded }) {
      const { call, notify } = useAie();
      const [saving, setSaving] = useState(false);
      const [error, setError] = useState(null);
      const [form, setForm] = useState({
        name: '', scenario: '', trigger: '', system: (emp.systems[0] && emp.systems[0].name) || '', description: '', documentName: '',
        fields: [{ id: 'f-' + aieUid('x'), label: '', rule: '', example: '', required: true }],
        steps: [{ title: '', kind: '', target: '', value: '', detail: '' }],
      });
      const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
      const systemOptions = (emp.systems || []).map((s) => ({ value: s.name, label: s.name })).concat([{ value: '', label: '不指定系统' }]);
      const pickedSystem = (emp.systems || []).find((s) => s.name === form.system) || null;
      const executorKind = pickedSystem ? (pickedSystem.executorKind || 'web-browser') : 'web-browser';
    
      const submit = async () => {
        setError(null);
        if (!String(form.name).trim()) { setError('请填写技能名称'); return; }
        if (!String(form.documentName).trim()) { setError('请填写单据名称，例如：收款单'); return; }
        if (!form.fields.some((f) => String(f.label).trim())) { setError('至少要录制一个单据栏目'); return; }
        if (form.fields.some((f) => String(f.label).trim() && !String(f.rule).trim())) { setError('每个栏目都要写填写规则'); return; }
        setSaving(true);
        const r = await call('record', {
          employeeId: emp.id,
          skill: {
            name: form.name, scenario: form.scenario, trigger: form.trigger, system: form.system, description: form.description,
            document: { name: form.documentName, fields: form.fields.filter((f) => String(f.label).trim() || String(f.rule).trim()) },
            steps: form.steps,
          },
        });
        setSaving(false);
        if (r && r.ok && r.skill) { notify('已录制技能《' + r.skill.name + '》。下一步：补充一条演练样例，才能培训。'); onRecorded(r.skill.id); }
        else setError((r && r.error) || '录制失败');
      };
    
      return h(AieModal, {
        title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'sparkles', size: 16 }), '录制新技能 · ' + emp.name),
        onClose, width: 860,
        footer: [
          h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
          h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: submit }, saving ? '保存中…' : '保存录制'),
        ],
      },
        h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, '把一张单据「录一遍」：填写单据名称、每个栏目的填写规则、操作步骤。保存后技能状态为「已录制」，再到「补充演练样例」填一条输入和答案，就可以去培训演练。')),
        error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
          h(AieField, { label: '技能名称', required: true }, h(AieInput, { value: form.name, onChange: (v) => set('name', v), placeholder: '例如：银行流水生成收款单' })),
          h(AieField, { label: '适用场景' }, h(AieInput, { value: form.scenario, onChange: (v) => set('scenario', v), placeholder: '收到客户货款 → 按银行流水在 ERP 新增收款单' })),
          h(AieField, { label: '触发条件' }, h(AieInput, { value: form.trigger, onChange: (v) => set('trigger', v), placeholder: '例如：银行流水 direction=in 且 status=unmatched' })),
          h(AieField, { label: '操作系统' }, h(AieSelect, { value: form.system, onChange: (v) => set('system', v), options: systemOptions })),
          h(AieField, { label: '单据名称', required: true }, h(AieInput, { value: form.documentName, onChange: (v) => set('documentName', v), placeholder: '例如：收款单 / 采购订单 / 费用报销单' })),
          h(AieField, { label: '技能说明（可选）' }, h(AieInput, { value: form.description, onChange: (v) => set('description', v), placeholder: '一句话说明这个技能做什么' }))),
        h('div', null,
          h('div', { className: 'aie-section-title' }, '单据栏目与填写规则'),
          h(AieFieldRows, { fields: form.fields, onChange: (v) => set('fields', v) })),
        h('div', null,
          h('div', { className: 'aie-section-title' }, '操作步骤'),
          h(AieStepRows, { steps: form.steps, onChange: (v) => set('steps', v), executorKind })));
    }
    
    // ---------- 演练样例：一条输入 + 每个栏目的示例答案 ----------
    function AieExampleModal({ emp, skill, onClose }) {
      const { call, notify } = useAie();
      const [saving, setSaving] = useState(false);
      const [error, setError] = useState(null);
      const t = skill.training || {};
      const [title, setTitle] = useState(t.title || ('演练：' + skill.name));
      const [sourceLabel, setSourceLabel] = useState(t.sourceLabel || '示例输入');
      const [note, setNote] = useState(t.note || '');
      const [source, setSource] = useState(() => (t.source && t.source.length ? t.source.map((r) => Object.assign({}, r)) : [{ label: '', value: '' }]));
      const [expected, setExpected] = useState(() => Object.assign({}, t.expected || {}));
    
      const setRow = (i, k, v) => { const a = source.map((r) => Object.assign({}, r)); a[i] = Object.assign({}, a[i], { [k]: v }); setSource(a); };
      const addRow = () => setSource(source.concat([{ label: '', value: '' }]));
      const delRow = (i) => { const a = source.slice(); a.splice(i, 1); setSource(a.length ? a : [{ label: '', value: '' }]); };
    
      const submit = async () => {
        setError(null);
        if (!source.some((r) => String(r.label).trim() || String(r.value).trim())) { setError('至少填一条示例输入（如银行流水或请购单）'); return; }
        if (!Object.values(expected).some((v) => String(v || '').trim())) { setError('至少为一个栏目填写示例答案'); return; }
        setSaving(true);
        const r = await call('saveTrainingExample', { employeeId: emp.id, skillId: skill.id, example: { title, sourceLabel, source, expected, note } });
        setSaving(false);
        if (r && r.ok) { notify('演练样例已保存，可以去「培训演练」了'); onClose(); }
        else setError((r && r.error) || '保存失败');
      };
    
      return h(AieModal, {
        title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'target', size: 16 }), '演练样例 · ' + skill.name),
        onClose, width: 860,
        footer: [
          h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
          h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: submit }, saving ? '保存中…' : '保存样例'),
        ],
      },
        h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, '一条「演练样例」= 一份原始输入（如一张银行流水）+ 每个栏目应有的答案。培训演练时按这份答案逐栏批改；沙盘自主巡检时也按同一套规则生成草稿。')),
        error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
          h(AieField, { label: '样例标题' }, h(AieInput, { value: title, onChange: setTitle, placeholder: '例如：收款：宁波远航 128,000' })),
          h(AieField, { label: '输入类型' }, h(AieInput, { value: sourceLabel, onChange: setSourceLabel, placeholder: '例如：银行流水 / 请购单 / 客户询价邮件' }))),
    
        h('div', null,
          h('div', { className: 'aie-section-title' }, '原始输入（' + (sourceLabel || '示例输入') + '）'),
          h('div', { className: 'aie-col', style: { gap: 6 } },
            source.map((r, i) => h('div', { key: i, className: 'aie-row' },
              h('div', { style: { width: 170, flex: 'none' } }, h(AieInput, { value: r.label, onChange: (v) => setRow(i, 'label', v), placeholder: '字段名，如：金额' })),
              h(AieInput, { value: r.value, onChange: (v) => setRow(i, 'value', v), placeholder: '这一栏在原始单据里的内容' }),
              h('button', { type: 'button', className: 'aie-icon-btn', title: '删除这一条', onClick: () => delRow(i) }, h(AieIcon, { name: 'trash', size: 14 })))),
            h(AieBtn, { size: 'sm', icon: 'plus', onClick: addRow }, '加一条输入'))),
    
        h('div', null,
          h('div', { className: 'aie-section-title' }, '每个栏目的示例答案（' + skill.document.name + '）'),
          h('div', { className: 'aie-col', style: { gap: 8 } },
            (skill.document.fields || []).map((f) => h('div', { key: f.id, className: 'aie-grid', style: { gridTemplateColumns: '170px 1fr', alignItems: 'start', gap: 8 } },
              h('div', { style: { paddingTop: 4 } },
                h('div', { className: 'aie-strong aie-small' }, f.label, f.required !== false ? h('span', { className: 'aie-req' }, ' *') : null),
                h('div', { className: 'aie-dim', style: { fontSize: 11 } }, f.rule)),
              h(AieInput, { value: expected[f.id] || '', onChange: (v) => setExpected((e) => Object.assign({}, e, { [f.id]: v })), placeholder: '这一栏按规则应填的答案' }))))),
    
        h(AieField, { label: '补充说明（可选）' }, h(AieInput, { value: note, onChange: setNote, placeholder: '例如：金额按 2 位小数；币种填「人民币」' })),
        h(AieField, { label: '栏目填写规则速查' },
          h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
            h('thead', null, h('tr', null, h('th', null, '栏目'), h('th', null, '填写规则'))),
            h('tbody', null, (skill.document.fields || []).map((f) => h('tr', { key: f.id }, h('td', { className: 'aie-strong' }, f.label), h('td', null, f.rule))))))));
    }
    
    // ---------- 微调技能 ----------
    function AieTuneModal({ emp, skill, onClose }) {
      const { call, notify } = useAie();
      const [saving, setSaving] = useState(false);
      const [error, setError] = useState(null);
      const [form, setForm] = useState(() => ({
        name: skill.name || '', scenario: skill.scenario || '', trigger: skill.trigger || '', system: skill.system || '', description: skill.description || '',
        documentName: (skill.document && skill.document.name) || '',
        fields: ((skill.document && skill.document.fields) || []).map((f) => Object.assign({}, f)),
        steps: (skill.steps || []).map((s) => Object.assign({}, s)),
      }));
      const set = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
      const pickedSystem = (emp.systems || []).find((s) => s.name === form.system) || null;
      const executorKind = pickedSystem ? (pickedSystem.executorKind || 'web-browser') : 'web-browser';
    
      const submit = async () => {
        setError(null);
        if (!String(form.name).trim()) { setError('技能名称不能为空'); return; }
        if (!form.fields.length) { setError('至少要保留一个单据栏目'); return; }
        if (form.fields.some((f) => !String(f.label || '').trim())) { setError('栏目名称不能为空'); return; }
        if (form.fields.some((f) => !String(f.rule || '').trim())) { setError('每个栏目都要有填写规则'); return; }
        setSaving(true);
        const r = await call('updateSkill', {
          employeeId: emp.id, skillId: skill.id,
          patch: {
            name: form.name, scenario: form.scenario, trigger: form.trigger, system: form.system, description: form.description,
            steps: form.steps, document: { name: form.documentName, fields: form.fields },
          },
        });
        setSaving(false);
        if (r && r.ok) {
          notify('已保存微调。' + (r.skill && r.skill.needsRetrain ? '单据栏目有改动，建议重新做一次演练。' : ''));
          onClose();
        } else setError((r && r.error) || '保存失败');
      };
    
      return h(AieModal, {
        title: h('span', { className: 'aie-row', style: { gap: 8 } }, h(AieIcon, { name: 'edit', size: 16 }), '微调技能 · ' + skill.name),
        onClose, width: 860,
        footer: [
          h(AieBtn, { key: 'c', onClick: onClose }, '取消'),
          h(AieBtn, { key: 's', kind: 'primary', icon: 'check', disabled: saving, onClick: submit }, saving ? '保存中…' : '保存微调'),
        ],
      },
        h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, '企业可以在这里把技能微调成自己的做法：改名称、触发条件、操作步骤、单据栏目和填写规则。保存后技能变为「已微调」，建议重新演练一次。')),
        error ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, error)) : null,
        h('div', { className: 'aie-grid', style: { gridTemplateColumns: '1fr 1fr' } },
          h(AieField, { label: '技能名称', required: true }, h(AieInput, { value: form.name, onChange: (v) => set('name', v) })),
          h(AieField, { label: '适用场景' }, h(AieInput, { value: form.scenario, onChange: (v) => set('scenario', v) })),
          h(AieField, { label: '触发条件' }, h(AieInput, { value: form.trigger, onChange: (v) => set('trigger', v) })),
          h(AieField, { label: '操作系统' }, h(AieInput, { value: form.system, onChange: (v) => set('system', v) })),
          h(AieField, { label: '单据名称' }, h(AieInput, { value: form.documentName, onChange: (v) => set('documentName', v) })),
          h(AieField, { label: '技能说明' }, h(AieInput, { value: form.description, onChange: (v) => set('description', v) }))),
        h('div', null,
          h('div', { className: 'aie-section-title' }, '单据栏目与填写规则'),
          h(AieFieldRows, { fields: form.fields, onChange: (v) => set('fields', v) })),
        h('div', null,
          h('div', { className: 'aie-section-title' }, '操作步骤'),
          h(AieStepRows, { steps: form.steps, onChange: (v) => set('steps', v), executorKind })));
    }
    
    // ---- 07b-desktop.js ----
    // ============================================================
    // 07b-desktop.js — 桌面客户端（C/S）模拟操作：录制编排 → 预演 → 人工确认后逐步模拟
    // 只有 C/S 软件走这条路：技能里的「操作步骤」就是录制下来的动作序列，
    // 由桌面驱动（Windows UI Automation / macOS Accessibility）逐条模拟点击、输入、选择。
    // ============================================================
    
    // 从执行计划里收集需要填值的变量（如 {{fields.amount}}）。
    function aieDesktopVars(plan) {
      const seen = {};
      const list = [];
      const re = /\{\{\s*([a-zA-Z0-9_.]+)\s*\}\}/g;
      (plan || []).forEach((p) => {
        [p.value, p.target, ...(p.path || []).map((x) => x.name)].forEach((text) => {
          let m;
          re.lastIndex = 0;
          while ((m = re.exec(String(text || '')))) {
            const key = m[1];
            if (!seen[key]) { seen[key] = true; list.push(key); }
          }
        });
      });
      return list;
    }
    
    function AieDesktopLog({ log }) {
      if (!log || !log.length) return null;
      const rows = log.map((l, i) => h('tr', { key: i },
        h('td', null, String(l.index != null ? l.index + 1 : i + 1)),
        h('td', { className: 'aie-strong' }, l.kind || '—'),
        h('td', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, l.target || '—'),
        h('td', null, l.ok ? h(AieBadge, { tone: 'green' }, '成功') : h(AieBadge, { tone: 'red' }, '失败：' + (l.error || '未知错误')))));
      return h('div', { className: 'aie-table-wrap', style: { marginTop: 8 } },
        h('table', { className: 'aie-table' },
          h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, '动作'), h('th', null, '目标'), h('th', null, '结果'))),
          h('tbody', null, rows)));
    }
    
    function AieDesktopTab({ emp }) {
      const { call, notify, meta } = useAie();
      const canWrite = aieCan(meta, 'write');
      const canRun = aieCan(meta, 'run');
      const desktopSystems = (emp.systems || []).filter((s) => s.accessMode === 'desktop' || s.executorKind === 'desktop-uia');
      const [systemId, setSystemId] = useState(desktopSystems[0] ? desktopSystems[0].id : '');
      const [items, setItems] = useState([]);
      const [loading, setLoading] = useState(false);
      const [driver, setDriver] = useState(null);
      const [vars, setVars] = useState({});
      const [openId, setOpenId] = useState(null);
      const [result, setResult] = useState(null); // { skillId, ...runResult }
      const [busyId, setBusyId] = useState(null);
    
      useEffect(() => {
        let alive = true;
        (async () => {
          const r = await call('desktopDriverStatus');
          if (alive) setDriver(r || { ok: false, available: false, reason: '驱动状态未知' });
        })();
        return () => { alive = false; };
      }, []);
    
      const load = async (sid) => {
        if (!sid) { setItems([]); return; }
        setLoading(true);
        try {
          const r = await call('desktopRecordings', { employeeId: emp.id, systemId: sid });
          setItems((r && r.ok && r.items) || []);
        } finally { setLoading(false); }
      };
      useEffect(() => { load(systemId); }, [systemId, emp.id]);
    
      if (!desktopSystems.length) {
        return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/desktop', 'data-aie-label': '桌面模拟', 'data-aie-desc': 'C/S 客户端录制编排与模拟操作', style: { gap: 14 } },
          h(AieEmpty, null, '这位员工还没有配置桌面客户端（C/S）系统。先到「系统账号」添加一个接入方式为「桌面客户端（C/S）」的系统（例如用友 U8+ 客户端），再回来录制编排动作。'));
      }
    
      const sys = desktopSystems.find((s) => s.id === systemId) || desktopSystems[0];
      const systemOptions = desktopSystems.map((s) => ({ value: s.id, label: s.name + '（' + s.accessMode + '）' }));
    
      const run = async (item, confirm) => {
        setBusyId(item.skillId);
        setResult(null);
        try {
          const fields = {}; const source = {}; const varsOut = {};
          Object.keys(vars).forEach((k) => {
            const [scope, name] = k.split('.');
            if (scope === 'fields') fields[name] = vars[k];
            else if (scope === 'source') source[name] = vars[k];
            else if (scope === 'vars') varsOut[name] = vars[k];
          });
          const r = await call('runDesktopSkill', { employeeId: emp.id, skillId: item.skillId, systemId: sys.id, confirm: !!confirm, fields, source, vars: varsOut });
          setResult(Object.assign({ skillId: item.skillId }, r || {}));
          if (r && r.ok) {
            if (r.dryRun) notify('预演通过：共 ' + r.total + ' 步，未触碰界面');
            else notify('模拟完成：' + r.executed + '/' + r.total + ' 步');
          } else notify((r && r.error) || '模拟失败', 'error');
        } finally { setBusyId(null); }
      };
    
      const allVars = aieDesktopVars(items.flatMap((it) => it.plan || []));
    
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/desktop', 'data-aie-label': '桌面模拟', 'data-aie-desc': 'C/S 客户端录制编排与模拟操作', style: { gap: 14 } },
        h('div', { className: 'aie-between' },
          h('div', { className: 'aie-muted aie-small' }, 'C/S 软件只能靠「录制 + 编排」：技能里的操作步骤就是录下来的动作序列，由桌面驱动逐条模拟点击、输入、选择。先预演核对计划，再人工确认执行。'),
          h('div', { style: { width: 280, flex: 'none' } }, h(AieSelect, { value: sys.id, onChange: (v) => { setSystemId(v); setResult(null); }, options: systemOptions }))),
    
        driver
          ? h('div', { className: 'aie-note ' + (driver.available ? 'aie-note-info' : 'aie-note-warn') },
              h(AieIcon, { name: driver.available ? 'info' : 'alert', size: 15 }),
              h('div', null, driver.available
                ? '桌面驱动可用（' + (driver.driver || 'desktop') + ' · ' + (driver.platform || '') + '）。模拟会真实操作本机界面，请先确认客户端已打开并停在正确页面。'
                : '桌面驱动暂不可用：' + (driver.reason || '未知原因')))
          : null,
    
        allVars.length
          ? h('div', { className: 'aie-card' },
              h('div', { className: 'aie-section-title', style: { marginTop: 0 } }, '变量填值（会替换动作里的 {{变量}}）'),
              h('div', { className: 'aie-grid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))' } },
                allVars.map((k) => h(AieField, { key: k, label: k },
                  h(AieInput, { value: vars[k] || '', onChange: (v) => setVars((m) => Object.assign({}, m, { [k]: v })), placeholder: '填入本次要用的值' })))))
          : null,
    
        loading ? h('div', { className: 'aie-empty' }, '正在读取录制编排…')
          : items.length === 0 ? h(AieEmpty, null, '这个系统还没有录制任何技能。到「技能」页点「录制新技能」，选择该系统，把动作序列和单据栏目录进来。')
          : items.map((item) => {
              const open = openId === item.skillId;
              const res = result && result.skillId === item.skillId ? result : null;
              return h('div', { key: item.skillId, className: 'aie-card' },
                h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
                  h('div', { className: 'aie-grow' },
                    h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                      h('span', { className: 'aie-strong' }, item.name),
                      item.trained ? h(AieBadge, { tone: 'green' }, '已培训') : h(AieBadge, null, '未培训'),
                      item.ok ? h(AieBadge, { tone: 'blue' }, item.actionCount + ' 个动作') : h(AieBadge, { tone: 'amber' }, '动作待完善')),
                    (item.warnings || []).length ? h('div', { className: 'aie-dim aie-small', style: { marginTop: 4 } }, item.warnings.join('；')) : null),
                  h('button', { type: 'button', className: 'aie-icon-btn', title: open ? '收起' : '展开计划', onClick: () => setOpenId(open ? null : item.skillId) }, h(AieIcon, { name: open ? 'chevronDown' : 'chevronRight', size: 16 }))),
    
                open ? h('div', { style: { marginTop: 10 } },
                  h('div', { className: 'aie-table-wrap' },
                    h('table', { className: 'aie-table' },
                      h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, '动作'), h('th', null, '窗口'), h('th', null, '控件路径'), h('th', null, '值'), h('th', null, '校验'))),
                      h('tbody', null, (item.plan || []).map((p) => h('tr', { key: p.index },
                        h('td', null, String((p.index || 0) + 1)),
                        h('td', { className: 'aie-strong' }, p.kind),
                        h('td', null, p.window || '—'),
                        h('td', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, (p.path || []).map((x) => (x.automationId ? '#' + x.automationId : x.name) + (x.type ? '[' + x.type + ']' : '')).join(' › ') || '—'),
                        h('td', { className: 'aie-mono', style: { wordBreak: 'break-all' } }, p.value || '—'),
                        h('td', null, p.valid ? h(AieBadge, { tone: 'green' }, '有效') : h(AieBadge, { tone: 'red' }, p.error || '无效')))))))) : null,
    
                h('div', { className: 'aie-wrap-row', style: { marginTop: 10 } },
                  canRun ? h(AieBtn, { size: 'sm', icon: 'play', disabled: busyId === item.skillId || !item.ok, onClick: () => run(item, false), title: '只生成并核对执行计划，不触碰界面' }, '预演（不操作）') : null,
                  canRun ? h(AieConfirmBtn, { size: 'sm', kind: 'primary', icon: 'bolt', label: '模拟执行', confirmLabel: '确认模拟操作真实界面？', disabled: busyId === item.skillId || !item.ok || !(driver && driver.available), onConfirm: () => run(item, true) }) : null,
                  !canRun ? h('span', { className: 'aie-dim aie-small' }, '没有模拟执行权限') : null),
    
                res ? h('div', { className: 'aie-card-flat', style: { marginTop: 10 } },
                  res.ok
                    ? h('div', { className: 'aie-small' }, h(AieBadge, { tone: 'green' }, res.dryRun ? '预演通过' : '模拟完成'), ' 共 ' + (res.total || 0) + ' 步' + (res.dryRun ? '（未触碰界面）' : '，已执行 ' + (res.executed || 0) + ' 步') + (res.note ? ' · ' + res.note : ''))
                    : h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 14 }), h('div', null, res.error || '执行失败')),
                  h(AieDesktopLog, { log: res.log || [] })) : null);
            }),
    
        h('div', { className: 'aie-note aie-note-warn' },
          h(AieIcon, { name: 'shield', size: 15 }),
          h('div', null, '只有 C/S 软件走「录制编排 + 模拟操作」：动作由技能里录制的步骤决定，不做界面猜测。真实模拟前必须人工确认，且驱动需要本机权限（Windows 辅助功能 / macOS 辅助功能授权）；当前在模板企业里，模拟只会按你确认的动作操作本机界面，不会向 ERP 写入任何业务数据。')));
    }
    
    // ---- 08-training.js ----
    // ============================================================
    // 08-training.js — 模板企业培训演练：按样例输入逐栏填写，全部正确才算通过
    // ============================================================
    
    function AieTrainingTab({ emp, selectedSkillId, setSelectedSkillId }) {
      const { call, notify, setTab, meta } = useAie();
      const canWrite = aieCan(meta, 'write');
      const skills = emp.skills || [];
      const skill = skills.find((s) => s.id === selectedSkillId) || skills[0] || null;
      const [answers, setAnswers] = useState({});
      const [grade, setGrade] = useState(null);
      const [busy, setBusy] = useState(false);
      const [exampleOpen, setExampleOpen] = useState(false);
      const trainedIds = (emp.training && emp.training.completedSkillIds) || [];
      const skillId = skill && skill.id;
    
      useEffect(() => { setAnswers({}); setGrade(null); }, [skillId]);
    
      if (!skills.length) {
        return h('div', { className: 'aie-col', style: { gap: 12 } },
          h(AieEmpty, null, '这位员工还没有技能。先到「技能」页录制一个技能，再来培训演练。'),
          h('div', null, h(AieBtn, { icon: 'sparkles', onClick: () => setTab('skills') }, '去「技能」')));
      }
      if (!skill) return h(AieEmpty, null, '请选择一个技能');
    
      const training = skill.training || { source: [], expected: {} };
      const hasExample = (training.source || []).length > 0 && Object.keys(training.expected || {}).length > 0;
      const trained = trainedIds.includes(skill.id);
      const fields = (skill.document && skill.document.fields) || [];
      const setAns = (id, v) => setAnswers((a) => Object.assign({}, a, { [id]: v }));
      const resultOf = (id) => grade && (grade.results || []).find((r) => r.fieldId === id);
    
      const fill = () => {
        const next = {};
        for (const f of fields) next[f.id] = (training.expected || {})[f.id] || '';
        setAnswers(next);
        setGrade(null);
        notify('已按示例答案填入，可以直接提交批改；也可以先自己改一改再提交');
      };
    
      const submit = async () => {
        if (busy) return;
        const submittedId = skill.id;
        setBusy(true);
        const r = await call('train', { employeeId: emp.id, skillId: submittedId, answers });
        setBusy(false);
        if (submittedId !== skillId) return; // 批改期间已切换技能，不要把旧成绩显示到新技能上
        if (r && r.grade) {
          setGrade(r.grade);
          if (r.grade.passed) notify('通过《' + skill.name + '》演练：' + r.grade.score + ' 分');
          else notify('未通过：' + r.grade.correct + '/' + r.grade.total + ' 个栏目正确，按批改提示改完再提交', true);
        }
      };
    
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/training', 'data-aie-label': '培训演练', 'data-aie-desc': '用样例单据演练技能，批改并记录通过情况', style: { gap: 14 } },
        h('div', { className: 'aie-between' },
          h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
            h('span', { className: 'aie-muted aie-small' }, '选择要演练的技能：'),
            skills.map((s) => h('button', {
              key: s.id, type: 'button', disabled: busy, title: busy ? '批改中，请稍候再切换技能' : '', onClick: () => { if (!busy) setSelectedSkillId(s.id); },
              className: 'aie-btn aie-btn-sm' + (s.id === skill.id ? ' aie-btn-primary' : ''),
            }, s.name, trainedIds.includes(s.id) ? ' ✓' : ''))),
          h(AieBadge, { tone: trained ? 'green' : 'amber' }, trained ? '已通过演练' : '待通过')),
    
        h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, '培训演练 = 在模板企业的样例单据上，照着「原始输入」和每个栏目的填写规则，把单据填一遍。全部栏目正确才算通过；通过后这位员工才「可上岗」，技能才可以发布、开启自主巡检。')),
    
        !hasExample
          ? h('div', { className: 'aie-col', style: { gap: 10 } },
              h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'alert', size: 15 }),
                h('div', null, '这个技能还没有演练样例（原始输入 + 每栏示例答案）。先补充一条样例，才能开始培训。')),
              canWrite ? h('div', null, h(AieBtn, { kind: 'primary', icon: 'edit', onClick: () => setExampleOpen(true) }, '补充演练样例')) : h(AieBadge, null, '只读'))
          : h('div', null,
              // 样例输入
              h('div', { className: 'aie-card', style: { marginBottom: 14 } },
                h('div', { className: 'aie-between', style: { marginBottom: 8 } },
                  h('div', { className: 'aie-section-title', style: { margin: 0 } }, h('span', { className: 'aie-row', style: { gap: 6 } }, h(AieIcon, { name: 'file', size: 14 }), training.title || ('演练：' + skill.name))),
                  h('div', { className: 'aie-row', style: { gap: 6 } },
                    h(AieBadge, null, training.sourceLabel || '示例输入'),
                    canWrite ? h(AieBtn, { size: 'sm', icon: 'edit', onClick: () => setExampleOpen(true) }, '编辑样例') : null)),
                h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
                  h('thead', null, h('tr', null, h('th', { style: { width: 150 } }, '字段'), h('th', null, '内容'))),
                  h('tbody', null, (training.source || []).map((r, i) => h('tr', { key: i }, h('td', { className: 'aie-strong' }, r.label), h('td', { style: { whiteSpace: 'pre-wrap' } }, r.value)))))),
                training.note ? h('div', { className: 'aie-dim aie-small', style: { marginTop: 8 } }, '说明：' + training.note) : null,
                h('div', { className: 'aie-row', style: { marginTop: 10, gap: 8, flexWrap: 'wrap' } },
                  h(AieBtn, { size: 'sm', icon: 'copy', onClick: fill }, '按示例答案填入'),
                  h(AieBtn, { size: 'sm', kind: 'ghost', icon: 'x', onClick: () => { setAnswers({}); setGrade(null); } }, '清空重填'),
                  h('span', { className: 'aie-dim aie-small' }, '建议先自己按规则填一遍，再提交批改；「按示例答案填入」只用于快速验证流程。'))),
    
              // 单据栏目填写
              h('div', { className: 'aie-card' },
                h('div', { className: 'aie-between', style: { marginBottom: 8 } },
                  h('div', { className: 'aie-section-title', style: { margin: 0 } }, '在 ERP 里填写：' + ((skill.document && skill.document.name) || '单据') + '（' + (skill.system || '未指定系统') + '）'),
                  h('span', { className: 'aie-dim aie-small' }, '演练环境 · 模板企业沙盘')),
                h('div', { className: 'aie-col', style: { gap: 10 } },
                  fields.map((f) => {
                    const r = resultOf(f.id);
                    const ok = r && r.ok;
                    const bad = r && !r.ok;
                    return h('div', { key: f.id, className: 'aie-card-flat', style: bad ? { borderColor: 'color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent)' } : ok ? { borderColor: 'color-mix(in srgb,#16a34a 40%,transparent)' } : undefined },
                      h('div', { className: 'aie-between', style: { marginBottom: 4, alignItems: 'flex-start' } },
                        h('div', { className: 'aie-grow' },
                          h('div', { className: 'aie-strong aie-small' }, f.label, f.required !== false ? h('span', { className: 'aie-req' }, ' *') : null, f.example ? h('span', { className: 'aie-dim', style: { fontWeight: 400 } }, '  例：' + f.example) : null),
                          h('div', { className: 'aie-dim', style: { fontSize: 11.5, marginTop: 2 } }, '规则：' + (f.rule || '—'))),
                        r ? h('span', { className: 'aie-row aie-small', style: { gap: 4, flex: 'none', color: ok ? undefined : 'var(--dsw-alias-state-error-primary)' } },
                          h(AieIcon, { name: ok ? 'check' : 'x', size: 14, className: ok ? 'aie-check' : 'aie-cross' }), ok ? '正确' : '有误') : null),
                      h(AieInput, { value: answers[f.id] == null ? '' : answers[f.id], onChange: (v) => setAns(f.id, v), placeholder: '按规则填写这一栏' }),
                      bad ? h('div', { className: 'aie-small aie-cross', style: { marginTop: 5 } }, '正确答案：' + r.expected + '　你的答案：' + (r.actual || '（空）')) : null);
                  }))),
    
              // 提交与成绩
              h('div', { className: 'aie-card' },
                h('div', { className: 'aie-between' },
                  h('div', { className: 'aie-muted aie-small' }, grade ? ('最近一次批改：' + grade.correct + '/' + grade.total + ' 个栏目正确' + (grade.passed ? '，已通过' : '，还未通过')) : '填完所有栏目后点「提交批改」'),
                  h('div', { className: 'aie-row', style: { gap: 8 } },
                    canWrite ? h(AieBtn, { kind: 'primary', icon: 'check', disabled: busy, onClick: submit }, busy ? '批改中…' : '提交批改') : null)),
    
                grade ? h('div', { className: 'aie-row', style: { gap: 16, marginTop: 12, alignItems: 'flex-start' } },
                  h('div', { style: { textAlign: 'center', flex: 'none', padding: '4px 8px' } },
                    h('div', { className: 'aie-score', style: { color: grade.passed ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-state-warn-primary)' } }, grade.score),
                    h('div', { className: 'aie-dim aie-small' }, '分')),
                  h('div', { className: 'aie-grow aie-col', style: { gap: 6 } },
                    h('div', { className: 'aie-note ' + (grade.passed ? 'aie-note-ok' : 'aie-note-warn') },
                      h(AieIcon, { name: grade.passed ? 'check' : 'alert', size: 15 }),
                      h('div', null, grade.passed ? ('通过！《' + skill.name + '》已记入培训记录，' + emp.name + ' 已可上岗。') : ('还有 ' + (grade.total - grade.correct) + ' 个栏目需要修正：按上面的正确答案改完，再点「提交批改」。'))),
                    grade.passed ? h('div', { className: 'aie-wrap-row' },
                      h(AieBtn, { size: 'sm', icon: 'sparkles', onClick: () => setTab('skills') }, '去技能页发布'),
                      h(AieBtn, { size: 'sm', icon: 'bolt', onClick: () => setTab('autonomy') }, '去开启自主巡检')) : null)) : null)),
    
        exampleOpen ? h(AieExampleModal, { emp, skill, onClose: () => setExampleOpen(false) }) : null);
    }
    
    // ---- 09-autonomy-drafts.js ----
    // ============================================================
    // 09-autonomy-drafts.js — 自主工作（巡检）、待确认草稿、动态
    // ============================================================
    
    function aieRunStatusLabel(status) {
      return status === 'skipped' ? '已跳过' : status === 'ok' ? '完成' : status || '—';
    }
    
    function AieAutonomyTab({ emp }) {
      const { call, notify, setTab, state, meta } = useAie();
      const canWrite = aieCan(meta, 'write');
      const canRun = aieCan(meta, 'run');
      const [rulesText, setRulesText] = useState(null); // null = 显示 emp.autonomy.rules
      const [intervalText, setIntervalText] = useState(null);
      const [descText, setDescText] = useState(null);
      const [preview, setPreview] = useState(null);
      const [previewing, setPreviewing] = useState(false);
      const [running, setRunning] = useState(false);
      const [saving, setSaving] = useState(false);
      const a = emp.autonomy || { enabled: false, intervalMinutes: 30, rules: [], description: '' };
      const trained = (emp.training && emp.training.completedSkillIds) || [];
      const runs = (state.runs || []).filter((r) => r.employeeId === emp.id).slice(0, 8);
      const draftCount = state.drafts.filter((d) => d.employeeId === emp.id && d.status === 'pending_confirm').length;
      const rulesValue = rulesText == null ? (a.rules || []).join('\n') : rulesText;
      const intervalValue = intervalText == null ? String(a.intervalMinutes || 30) : intervalText;
      const descValue = descText == null ? (a.description || '') : descText;
    
      const dirty = rulesText != null || intervalText != null || descText != null;
    
      const saveRules = async () => {
        setSaving(true);
        const r = await call('toggleAutonomy', {
          employeeId: emp.id,
          patch: {
            rules: aieLines(rulesValue),
            intervalMinutes: Math.max(5, Math.min(1440, Math.round(Number(intervalValue) || 30))),
            description: descValue,
          },
        });
        setSaving(false);
        if (r && r.ok) { setRulesText(null); setIntervalText(null); setDescText(null); notify('巡检规则与周期已保存'); }
      };
    
      const toggle = async (next) => {
        const r = await call('toggleAutonomy', { employeeId: emp.id, patch: { enabled: next } });
        if (r && r.ok) notify(next ? '已开启自主巡检（每 ' + (a.intervalMinutes || 30) + ' 分钟一次）' : '已关闭自主巡检');
      };
    
      const doPreview = async () => {
        setPreviewing(true);
        const r = await call('preview', { employeeId: emp.id });
        setPreviewing(false);
        if (r && r.ok) { setPreview(r.plans || []); notify('预览：发现 ' + ((r.plans || []).length) + ' 条待办'); }
      };
    
      const runNow = async () => {
        if (running) return;
        setRunning(true);
        const r = await call('runNow', { employeeId: emp.id });
        setRunning(false);
        if (r && r.ok) {
          const n = (r.drafts || []).length;
          notify(r.run && r.run.note ? r.run.note : ('本次生成 ' + n + ' 张草稿'));
          if (n > 0) setTab('drafts');
        }
      };
    
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/autonomy', 'data-aie-label': '自主工作', 'data-aie-desc': '员工自主工作模式与待办（定时巡检、审批确认）', style: { gap: 14 } },
        h('div', { className: 'aie-card' },
          h('div', { className: 'aie-between', style: { alignItems: 'flex-start' } },
            h('div', { className: 'aie-grow' },
              h('div', { className: 'aie-row', style: { gap: 8 } },
                h('span', { className: 'aie-strong', style: { fontSize: 14 } }, '自主工作 · 定时巡检'),
                h(AieBadge, { tone: a.enabled ? 'green' : null }, a.enabled ? '巡检中' : '未开启')),
              h('div', { className: 'aie-muted aie-small', style: { marginTop: 4 } }, '开启后，这位员工按周期去模板企业沙盘里找待处理业务，按已培训的技能规则生成单据草稿。所有草稿都要你确认；不会自动提交 ERP、发邮件或付款。')),
            h('div', { className: 'aie-row', style: { gap: 8 } },
              canWrite ? h(AieBtn, { kind: a.enabled ? 'default' : 'primary', icon: 'bolt', onClick: () => toggle(!a.enabled), disabled: !a.enabled && trained.length === 0, title: !a.enabled && trained.length === 0 ? '先完成至少一个技能的培训演练' : '' }, a.enabled ? '关闭自主巡检' : '开启自主巡检') : h(AieBadge, null, '只读'))),
          !a.enabled && trained.length === 0 ? h('div', { className: 'aie-note aie-note-warn', style: { marginTop: 10 } },
            h(AieIcon, { name: 'alert', size: 15 }),
            h('div', { className: 'aie-grow' }, '还没有通过任何技能的培训演练，不能开启自主巡检。'),
            h(AieBtn, { size: 'sm', icon: 'target', onClick: () => setTab('training') }, '去培训演练')) : null,
          h('div', { className: 'aie-dim aie-small', style: { marginTop: 10 } },
            '上次巡检：' + (emp.lastRunAt ? aieFmtDateTime(emp.lastRunAt) : '还没有巡检过') + ' · 待确认草稿 ' + draftCount + ' 张 · 本机定时器每 30 秒检查一次（需在「企业与设置」开启自动巡检）')),
    
        // 规则与周期
        h('div', { className: 'aie-card' },
          h('div', { className: 'aie-section-title' }, '巡检规则'),
          h(AieField, { label: '什么情况下要做 / 怎么做' }, h(AieTextarea, { value: rulesValue, onChange: setRulesText, rows: 4, readOnly: !canWrite, placeholder: '一行一条规则，例如：只处理 status=pending 的请购单' })),
          h('div', { className: 'aie-grid', style: { gridTemplateColumns: '160px 1fr', marginTop: 10 } },
            h(AieField, { label: '巡检周期（分钟）', hint: '5 ~ 1440 分钟' }, h(AieInput, { value: intervalValue, onChange: setIntervalText, type: 'number', min: 5, max: 1440, readOnly: !canWrite })),
            h(AieField, { label: '场景说明' }, h(AieInput, { value: descValue, onChange: setDescText, readOnly: !canWrite, placeholder: '一句话说明这位员工巡检什么' }))),
          canWrite ? h('div', { className: 'aie-row', style: { marginTop: 10, gap: 8 } },
            h(AieBtn, { icon: 'check', disabled: saving || !dirty, onClick: saveRules }, saving ? '保存中…' : '保存规则与周期'),
            dirty ? h('span', { className: 'aie-dim aie-small' }, '有未保存的改动') : null) : null),
    
        // 现在能做什么
        h('div', { className: 'aie-card' },
          h('div', { className: 'aie-between' },
            h('div', { className: 'aie-section-title', style: { margin: 0 } }, '沙盘待办与巡检'),
            h('div', { className: 'aie-row', style: { gap: 8 } },
              h(AieBtn, { icon: 'file', disabled: previewing, onClick: doPreview }, previewing ? '预览中…' : '预览待办'),
              canRun ? h(AieBtn, { kind: 'primary', icon: 'play', disabled: running || !a.enabled, title: !a.enabled ? '先开启自主巡检' : '', onClick: runNow }, running ? '巡检中…' : '立即巡检') : null)),
    
          preview === null
            ? h('div', { className: 'aie-dim aie-small', style: { marginTop: 8 } }, '点「预览待办」看看沙盘里现在有哪些待处理业务、这位员工打算生成什么单据。预览不会改动任何数据。')
            : preview.length === 0
              ? h('div', { className: 'aie-empty', style: { marginTop: 10 } }, '沙盘里现在没有这位员工能处理的待办（可能都处理完了，或需要先通过相关技能的培训）。')
              : h('div', { className: 'aie-col', style: { gap: 8, marginTop: 10 } }, preview.map((p) => h('div', { key: p.key, className: 'aie-card-flat' },
                  h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                    h(AieIcon, { name: 'file', size: 14 }),
                    h('span', { className: 'aie-strong' }, p.title),
                    h(AieBadge, null, p.skillName)),
                  h('div', { className: 'aie-muted aie-small', style: { marginTop: 3 } }, p.summary),
                  p.draft && (p.draft.missing || []).length ? h('div', { className: 'aie-small aie-cross', style: { marginTop: 4 } }, '缺栏目：' + p.draft.missing.join('、') + '（不会生成草稿）') : null,
                  h('div', { className: 'aie-dim', style: { fontSize: 11.5, marginTop: 4 } }, '拟生成：' + ((p.draft && p.draft.name) || '单据') + ' → ' + ((p.draft && p.draft.system) || '—'))))),
    
          runs.length ? h('div', { style: { marginTop: 14 } },
            h('div', { className: 'aie-section-title' }, '最近巡检记录'),
            h('div', { className: 'aie-col', style: { gap: 4 } }, runs.map((r) => h('div', { key: r.id, className: 'aie-row aie-small', style: { gap: 8, alignItems: 'baseline' } },
              h('span', { className: 'aie-dim', style: { flex: 'none' } }, aieFmtTime(r.at)),
              h(AieBadge, { tone: r.status === 'skipped' ? null : 'green' }, aieRunStatusLabel(r.status)),
              h('span', { className: 'aie-dim' }, r.trigger === 'scheduler' ? '定时' : r.trigger === 'manual' ? '手动' : r.trigger),
              h('span', { className: 'aie-muted' }, r.note || ('生成 ' + r.drafts + ' 张草稿')))))) : null),
    
        h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'shield', size: 15 }),
          h('div', null, '安全边界：自主巡检只读沙盘、只写草稿。对供应商的沟通（确认交期/批量、询价函）和给客户的回复都只是草稿，必须由你确认后另行发送；付款、ERP 提交永远不会自动执行。')));
    }
    
    // ---------- 待确认草稿 ----------
    const AIE_DRAFT_STATUS = { pending_confirm: ['待确认', 'amber'], confirmed: ['已确认', 'green'], rejected: ['已驳回', 'red'] };
    
    function aieDraftFieldLabel(emp, draft, fieldId) {
      const skill = (emp.skills || []).find((s) => s.id === draft.skillId);
      const f = skill && (skill.document.fields || []).find((x) => x.id === fieldId);
      return f ? f.label : fieldId;
    }
    
    function AieDraftCard({ emp, draft }) {
      const { call, notify, meta } = useAie();
      const canConfirm = aieCan(meta, 'confirm');
      const [rejecting, setRejecting] = useState(false);
      const [reason, setReason] = useState('');
      const [busy, setBusy] = useState(false);
      const [st] = AIE_DRAFT_STATUS[draft.status] || [draft.status, null];
      const values = draft.values || {};
      const confirm = async () => {
        if (busy) return;
        setBusy(true);
        const r = await call('confirmDraft', { id: draft.id });
        setBusy(false);
        if (r && r.ok) notify('已确认《' + draft.title + '》（沙盘动作，不会真的提交到 ERP）');
      };
      const reject = async () => {
        if (busy) return;
        setBusy(true);
        const r = await call('rejectDraft', { id: draft.id, reason });
        setBusy(false);
        if (r && r.ok) { setRejecting(false); notify('已驳回'); }
      };
    
      return h('div', { className: 'aie-card aie-skill-card' },
        h('div', { className: 'aie-row', style: { alignItems: 'flex-start', gap: 10 } },
          h('div', { className: 'aie-avatar aie-tone-' + (draft.status === 'confirmed' ? 'teal' : draft.status === 'rejected' ? 'amber' : 'blue'), style: { borderRadius: 10, width: 36, height: 36, fontSize: 13 } }, h(AieIcon, { name: draft.status === 'confirmed' ? 'check' : draft.status === 'rejected' ? 'x' : 'file', size: 17 })),
          h('div', { className: 'aie-grow' },
            h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
              h('span', { className: 'aie-strong', style: { fontSize: 14 } }, draft.title),
              h(AieBadge, { tone: st[1] }, st[0]),
              h(AieBadge, { tone: 'blue' }, draft.name || '单据')),
            h('div', { className: 'aie-muted aie-small', style: { marginTop: 3 } }, draft.summary || ''),
            h('div', { className: 'aie-dim aie-small', style: { marginTop: 2 } }, '技能：' + (draft.skillName || '—') + ' · 系统：' + (draft.system || '—') + ' · 来源单号：' + (draft.sourceNo || '—') + ' · ' + aieFmtTime(draft.createdAt)))),
    
        (draft.problems || []).length ? h('div', { className: 'aie-note aie-note-err' }, h(AieIcon, { name: 'alert', size: 15 }), h('div', null, '校验提示：' + draft.problems.join('；'))) : null,
        (draft.notes || []).length ? h('div', { className: 'aie-note aie-note-warn' }, h(AieIcon, { name: 'alert', size: 15 }),
          h('div', null, draft.notes.map((n, i) => h('div', { key: i }, '· ' + n)))) : null,
    
        h('div', { className: 'aie-table-wrap' }, h('table', { className: 'aie-table' },
          h('thead', null, h('tr', null, h('th', { style: { width: 160 } }, '单据栏目'), h('th', null, '员工填写的值'))),
          h('tbody', null, Object.keys(values).map((k) => h('tr', { key: k },
            h('td', { className: 'aie-strong' }, aieDraftFieldLabel(emp, draft, k)),
            h('td', { style: { whiteSpace: 'pre-wrap' } }, String(values[k] == null ? '' : values[k]) === '' ? h('span', { className: 'aie-dim' }, '（空）') : String(values[k]))))))),
    
        (draft.basis || []).length ? h('div', null,
          h('div', { className: 'aie-section-title', style: { marginBottom: 4 } }, '依据（从哪取数 / 怎么算的）'),
          h('div', { className: 'aie-col', style: { gap: 2 } }, draft.basis.map((b, i) => h('div', { key: i, className: 'aie-muted aie-small' }, '· ' + b)))) : null,
    
        draft.supplierMessage ? h('div', null,
          h('div', { className: 'aie-between', style: { marginBottom: 4 } },
            h('div', { className: 'aie-section-title', style: { margin: 0 } }, '供应商沟通草稿（确认交期与批量 · 尚未发送）'),
            h(AieBtn, { size: 'sm', icon: 'copy', onClick: async () => { const ok = await aieCopy(draft.supplierMessage); notify(ok ? '沟通草稿已复制' : '复制没有成功', !ok); } }, '复制')),
          h('pre', { className: 'aie-pre' }, draft.supplierMessage)) : null,
    
        (draft.confirm || []).length ? h('div', null,
          h('div', { className: 'aie-section-title', style: { marginBottom: 4 } }, '待人工确认'),
          h('div', { className: 'aie-col', style: { gap: 2 } }, draft.confirm.map((c, i) => h('div', { key: i, className: 'aie-muted aie-small' }, '☐ ' + c)))) : null,
    
        draft.status === 'pending_confirm'
          ? (!canConfirm
              ? h('div', { className: 'aie-dim aie-small' }, '当前账号没有确认/驳回草稿的权限')
              : rejecting
              ? h('div', { className: 'aie-row', style: { gap: 8, flexWrap: 'wrap' } },
                  h('div', { className: 'aie-grow' }, h(AieInput, { value: reason, onChange: setReason, placeholder: '驳回原因（可选）：哪里不对、应该怎么改' })),
                  h(AieBtn, { kind: 'danger', icon: 'x', disabled: busy, onClick: reject }, '确认驳回'),
                  h(AieBtn, { kind: 'ghost', onClick: () => setRejecting(false) }, '取消'))
              : h('div', { className: 'aie-wrap-row' },
                  h(AieBtn, { kind: 'primary', icon: 'check', disabled: busy, onClick: confirm }, busy ? '处理中…' : '确认草稿（沙盘）'),
                  h(AieBtn, { icon: 'x', onClick: () => setRejecting(true) }, '驳回'),
                  h('span', { className: 'aie-dim aie-small' }, '确认后只标记为「已确认（沙盘）」，不会写入真实 ERP。')))
          : draft.status === 'rejected'
            ? h('div', { className: 'aie-dim aie-small' }, '驳回原因：' + (draft.rejectReason || '未填写') + ' · ' + aieFmtTime(draft.rejectedAt))
            : h('div', { className: 'aie-dim aie-small' }, '已确认（沙盘）：' + aieFmtTime(draft.confirmedAt)));
    }
    
    function AieDraftsTab({ emp }) {
      const { state, setTab } = useAie();
      const [filter, setFilter] = useState('pending_confirm');
      const all = (state.drafts || []).filter((d) => d.employeeId === emp.id);
      const counts = { pending_confirm: 0, confirmed: 0, rejected: 0 };
      for (const d of all) counts[d.status] = (counts[d.status] || 0) + 1;
      const shown = filter === 'all' ? all : all.filter((d) => d.status === filter);
    
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/drafts', 'data-aie-label': '待确认草稿', 'data-aie-desc': '员工生成的待确认草稿：确认、驳回与筛选', style: { gap: 14 } },
        h('div', { className: 'aie-between' },
          h('div', { className: 'aie-row', style: { gap: 6, flexWrap: 'wrap' } },
            ['pending_confirm', 'confirmed', 'rejected', 'all'].map((k) => h('button', {
              key: k, type: 'button', className: 'aie-btn aie-btn-sm' + (filter === k ? ' aie-btn-primary' : ''), onClick: () => setFilter(k),
            }, k === 'all' ? '全部 ' + all.length : (AIE_DRAFT_STATUS[k][0] + ' ' + (counts[k] || 0)))),
            counts.pending_confirm ? h('span', { className: 'aie-tab-count aie-tab-count-warn' }, counts.pending_confirm + ' 待确认') : null),
          h(AieBtn, { size: 'sm', icon: 'bolt', onClick: () => setTab('autonomy') }, '去自主工作')),
        h('div', { className: 'aie-note aie-note-info' }, h(AieIcon, { name: 'info', size: 15 }),
          h('div', null, '这些是这位员工在模板企业沙盘里生成的单据草稿。你逐张核对栏目、依据和待确认点，确认或驳回。确认只是沙盘动作：不会真的写入 ERP、发邮件或付款。')),
        shown.length
          ? h('div', { className: 'aie-col', style: { gap: 14 } }, shown.map((d) => h(AieDraftCard, { key: d.id, emp, draft: d })))
          : h(AieEmpty, null, filter === 'pending_confirm' ? '没有待确认的草稿。可以到「自主工作」点「立即巡检」生成。' : '这里还没有草稿。'));
    }
    
    // ---------- 动态 ----------
    function aieHistoryTone(type) {
      if (type === 'training' || type === 'publish' || type === 'on_duty' || type === 'confirm') return 'green';
      if (type === 'autonomy' || type === 'record' || type === 'tune') return 'blue';
      if (type === 'reset' || type === 'edit') return 'amber';
      return null;
    }
    
    function aieHistoryLabel(type) {
      const map = { seed: '模板', training: '培训', autonomy: '巡检', confirm: '确认', publish: '发布', record: '录制', tune: '微调', system: '系统', edit: '编辑', on_duty: '上岗', reset: '重置' };
      return map[type] || type;
    }
    
    function AieHistoryTab({ emp }) {
      const list = emp.history || [];
      return h('div', { className: 'aie-col', 'data-aie-anchor': 'tab/history', 'data-aie-label': '操作记录', 'data-aie-desc': '员工最近操作记录列表', style: { gap: 12 } },
        h('div', { className: 'aie-muted aie-small' }, '这位员工的最近操作记录（最多保留 60 条）。'),
        list.length
          ? h('div', { className: 'aie-card', style: { padding: '6px 16px' } }, list.map((hItem, i) => h('div', { key: i, className: 'aie-row', style: { alignItems: 'flex-start', gap: 10, padding: '8px 0', borderBottom: i === list.length - 1 ? 'none' : '1px solid var(--dsw-alias-border-l1)' } },
              h('span', { className: 'aie-dim aie-small aie-mono', style: { width: 96, flex: 'none' } }, aieFmtTime(hItem.at)),
              h(AieBadge, { tone: aieHistoryTone(hItem.type) }, aieHistoryLabel(hItem.type)),
              h('span', { className: 'aie-grow', style: { fontSize: 12.5 } }, hItem.text))))
          : h(AieEmpty, null, '还没有记录'));
    }
    
    // ---- 10-locator.js ----
    // ============================================================
    // 10-locator.js — 界面定位：鼠标指到哪，按 ⌘⇧D 就把「那块界面」告诉会话里的 AI
    //   1) 鼠标悬停在 AI数字员工 界面上 → 按 ⌘⇧D（Windows/Linux：Ctrl+Shift+D）
    //      → 锁定鼠标下的元素，画出高亮框，并显示它在大厅 / 员工 / 页签 / 卡片里的位置
    //   2) 可以补充一句「这里的问题 / 想怎么改」（可留空）
    //   3) 「填入会话输入框」→ 把结构化定位块放进当前会话输入框（不直接发送），
    //      切回会话；你补一句问题后回车发送即可
    //   另有「复制」「重新拾取」「取消」；Esc 随时取消。
    // ============================================================
    
    const AIE_LOCATOR_HEADER = '【界面定位】';
    let aieLocatorPointer = null;   // 最近一次鼠标位置（viewport 坐标）
    let aieLocatorLastEl = null;    // 当前锁定的 DOM 元素（滚动时重算高亮框用）
    
    function aieLocatorTrim(value, max) {
      const s = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
      if (!s) return '';
      const m = max || 60;
      return s.length > m ? s.slice(0, m - 1) + '…' : s;
    }
    
    function aieLocatorOwn(node) {
      try { return !!(node && node.closest && node.closest('[data-aie-locator]')); } catch (e) { return false; }
    }
    
    // 元素在界面上「叫什么」：优先显式标签 / aria-label / 字段名 / 可见文案
    function aieLocatorElementLabel(el) {
      if (!el || !el.getAttribute) return '';
      const own = el.getAttribute('data-aie-label');
      if (own) return aieLocatorTrim(own, 80);
      const aria = el.getAttribute('aria-label');
      if (aria) return aieLocatorTrim(aria, 80);
      const tag = String(el.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        const field = el.closest ? el.closest('.aie-field') : null;
        const labelNode = field ? field.querySelector('.aie-field-label') : null;
        const fieldLabel = labelNode ? aieLocatorTrim(labelNode.textContent, 40) : '';
        const placeholder = el.getAttribute('placeholder') || '';
        if (fieldLabel) return fieldLabel + (placeholder ? '（' + aieLocatorTrim(placeholder, 30) + '）' : '');
        if (placeholder) return aieLocatorTrim(placeholder, 60);
        return '';
      }
      const text = aieLocatorTrim(el.innerText || el.textContent || '', 80);
      if (text) return text;
      const title = el.getAttribute('title');
      if (title) return aieLocatorTrim(title, 80);
      return '';
    }
    
    // 鼠标下最上层的「非定位器自己」的元素
    function aieLocatorPickAt(x, y) {
      if (typeof document === 'undefined') return null;
      let stack = [];
      try { stack = document.elementsFromPoint(x, y) || []; } catch (e) { stack = []; }
      for (const el of stack) {
        if (el && el.nodeType === 1 && !aieLocatorOwn(el)) return el;
      }
      return null;
    }
    
    // 把 DOM 元素描述成可传递的定位快照（trail：从外到内的锚点路径）
    function aieLocatorDescribe(el, x, y) {
      if (!el || !el.closest) return null;
      const rootEl = el.closest('.aie-root');
      if (!rootEl) return null;
      const chain = [];
      for (let n = el; n && n !== rootEl.parentElement; n = n.parentElement) chain.push(n);
      chain.reverse();
      const trail = [];
      for (const n of chain) {
        const anchor = n.getAttribute && n.getAttribute('data-aie-anchor');
        if (anchor) trail.push({ anchor, label: n.getAttribute('data-aie-label') || anchor });
      }
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
      const round = (v) => Math.round(Number(v) || 0);
      const ownAnchor = el.getAttribute ? (el.getAttribute('data-aie-anchor') || '') : '';
      // 指到按钮里的图标/文字时元素自己没有锚点，就沿用最近一层带锚点的祖先，AI 才拿得到稳定标识
      let anchorNode = ownAnchor ? el : null;
      if (!anchorNode) for (let i = chain.length - 1; i >= 0; i--) { if (chain[i].getAttribute && chain[i].getAttribute('data-aie-anchor')) { anchorNode = chain[i]; break; } }
      const lastTrail = trail.length ? trail[trail.length - 1] : null;
      return {
        at: new Date().toISOString(),
        trail,
        target: {
          tag: String(el.tagName || '').toLowerCase(),
          role: el.getAttribute ? (el.getAttribute('role') || '') : '',
          anchor: ownAnchor || (lastTrail ? lastTrail.anchor : ''),
          label: aieLocatorElementLabel(el),
          desc: (el.getAttribute && el.getAttribute('data-aie-desc')) || (anchorNode && anchorNode.getAttribute ? (anchorNode.getAttribute('data-aie-desc') || '') : ''),
        },
        rect: { x: round(rect.left), y: round(rect.top), width: round(rect.width), height: round(rect.height) },
        point: { x: round(x), y: round(y) },
      };
    }
    
    // 面包屑标题：外→内；目标自己没锚点时把它的名字补在末尾
    function aieLocatorTitle(snap) {
      if (!snap || !snap.target) return '';
      const trail = Array.isArray(snap.trail) ? snap.trail : [];
      const t = snap.target;
      const names = trail.map((s) => s && (s.label || s.anchor)).filter(Boolean);
      const targetName = t.label || '';
      let title = names.join(' › ');
      const last = trail.length ? trail[trail.length - 1] : null;
      const lastName = last ? (last.label || last.anchor) : '';
      // 目标自己带锚点、或名字和最内层锚点相同（如按钮里的文字），不再重复一遍
      if (targetName && (!last || (last.anchor !== t.anchor && lastName !== targetName))) title += (title ? ' › ' : '') + targetName;
      return title || 'AI数字员工';
    }
    
    // 纯函数：把定位快照 + 用户补充说明，格式化成一段发给会话的文本
    function aieLocatorFormatMessage(snap, note) {
      if (!snap || !snap.target) return '';
      const trail = Array.isArray(snap.trail) ? snap.trail : [];
      const t = snap.target;
      const title = aieLocatorTitle(snap);
      const lines = [AIE_LOCATOR_HEADER + title];
      const bits = [];
      if (t.tag) bits.push(t.tag);
      if (t.role) bits.push('role=' + t.role);
      if (t.label) bits.push('「' + t.label + '」');
      if (t.anchor) bits.push('锚点 ' + t.anchor);
      if (bits.length) lines.push('- 指向：' + bits.join(' · '));
      if (trail.length) lines.push('- 所在：' + trail.map((s) => s.label || s.anchor).filter(Boolean).join(' › '));
      if (t.desc) lines.push('- 功能：' + t.desc);
      const p = snap.point || {};
      const r = snap.rect || {};
      lines.push('- 位置：屏幕 (' + (p.x || 0) + ', ' + (p.y || 0) + ') · 元素框 ' + (r.width || 0) + '×' + (r.height || 0) + ' @ (' + (r.x || 0) + ', ' + (r.y || 0) + ')');
      const noteText = String(note == null ? '' : note).trim();
      if (noteText) lines.push('- 我的说明：' + noteText.replace(/\r\n?/g, '\n').replace(/\n/g, '\n  '));
      lines.push('');
      lines.push('（这是我在 AI数字员工 界面上指的位置，请结合它理解我下面要说的问题。）');
      return lines.join('\n');
    }
    
    // ---------- 小 store：把定位状态暴露给 shell.overlay 里的 React 组件 ----------
    const aieLocatorStore = (() => {
      let state = { active: false, picking: false, snapshot: null, note: '', status: '', error: '' };
      const listeners = new Set();
      return {
        get() { return state; },
        set(patch) {
          state = Object.assign({}, state, patch);
          for (const fn of Array.from(listeners)) { try { fn(state); } catch (e) {} }
          return state;
        },
        subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn); }; },
      };
    })();
    
    function aieLocatorGet() { return aieLocatorStore.get(); }
    function aieLocatorSet(patch) { return aieLocatorStore.set(patch); }
    function aieLocatorSubscribe(fn) { return aieLocatorStore.subscribe(fn); }
    
    function aieLocatorClose() {
      aieLocatorLastEl = null;
      aieLocatorStore.set({ active: false, picking: false, snapshot: null, note: '', status: '', error: '' });
    }
    
    // 当前主面板是不是 AI数字员工（在别的地方按快捷键不抢）
    function aieLocatorPanelActive() {
      try {
        const info = aieLayout && aieLayout.panelInfo && typeof aieLayout.panelInfo.getSnapshot === 'function' ? aieLayout.panelInfo.getSnapshot() : null;
        if (info && typeof info.activePanelId !== 'undefined') return info.activePanelId === AIE_PANEL_ID;
      } catch (e) {}
      try { return typeof document !== 'undefined' && !!document.querySelector('.aie-root'); } catch (e) { return false; }
    }
    
    // 按快捷键 / 从别处调用：抓取鼠标当前所指的元素；抓不到且已经打开 → 进入重新拾取
    function aieLocatorStart() {
      if (typeof document === 'undefined') return false;
      const p = aieLocatorPointer;
      const current = aieLocatorStore.get();
      if (p) {
        let top = null;
        try { top = document.elementFromPoint(p.x, p.y); } catch (e) {}
        if (top && aieLocatorOwn(top)) {
          // 鼠标正压在我们的定位面板上：转成重新拾取，别把面板自己抓了
          aieLocatorStore.set({ active: true, picking: true, error: '', status: '' });
          return true;
        }
        const el = aieLocatorPickAt(p.x, p.y);
        const snap = el ? aieLocatorDescribe(el, p.x, p.y) : null;
        if (snap) {
          aieLocatorLastEl = el;
          aieLocatorStore.set({ active: true, picking: false, snapshot: snap, error: '', status: '' });
          return true;
        }
      }
      if (current.active) { aieLocatorStore.set({ picking: true, error: '', status: '' }); return true; }
      return false;
    }
    
    // 点「界面定位」按钮：进入拾取模式（鼠标移上去、点一下锁定）
    function aieLocatorPick() {
      aieLocatorStore.set({ active: true, picking: true, error: '', status: '' });
    }
    
    async function aieLocatorCopy() {
      const st = aieLocatorStore.get();
      const text = aieLocatorFormatMessage(st.snapshot, st.note);
      if (!text) return false;
      const ok = await aieCopy(text);
      aieLocatorStore.set({ status: ok ? '已复制定位信息到剪贴板' : '', error: ok ? '' : '复制没有成功，请手动选中文本复制' });
      return ok;
    }
    
    // 把定位块放进当前会话输入框（不发送），再切回会话；失败则退回复制
    async function aieLocatorSend() {
      const st = aieLocatorStore.get();
      if (!st.snapshot || st.picking) return false;
      const text = aieLocatorFormatMessage(st.snapshot, st.note);
      if (!text) return false;
      aieLocatorStore.set({ status: '正在填入会话输入框…', error: '' });
      try {
        if (!aieBridge.available()) throw new Error('会话服务还没有就绪');
        const session = aieBridge.currentSessionId();
        if (!session) throw new Error('没有找到当前会话');
        // 先把界面切回会话（输入框挂载后才会显示草稿），等一帧再写入，最后再持久化一次
        aieBridge.open(session);
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        await wait(120);
        let info = null;
        for (let i = 0; i < 4; i++) {
          try { info = await aieBridge.draft(session, text); break; } catch (e) { if (i === 3) throw e; await wait(80); }
        }
        await wait(60);
        try { await aieBridge.persistDraft(session); } catch (e) {}
        aieLocatorClose();
        return true;
      } catch (e) {
        const msg = e && e.message ? e.message : String(e);
        const ok = await aieCopy(text);
        aieLocatorStore.set({
          status: '',
          error: '没能填入会话输入框：' + msg + (ok ? '。已复制到剪贴板，可以粘贴到会话里。' : '。可以点「复制」再粘贴到会话里。'),
        });
        return false;
      }
    }
    
    // ---------- 浮层组件（注册在 shell.overlay） ----------
    function AieLocatorOverlay() {
      const [st, setSt] = useState(aieLocatorGet);
      const noteRef = useRef(null);
      const rafRef = useRef(0);
      const lastMoveRef = useRef(null);
    
      useEffect(() => aieLocatorSubscribe(setSt), []);
    
      // 面板被切走（比如点了左侧别的会话）时自动关闭，免得高亮框留在别人的界面上
      useEffect(() => {
        if (!st.active) return undefined;
        if (!aieLayout || !aieLayout.panelInfo || typeof aieLayout.panelInfo.subscribe !== 'function') return undefined;
        let dispose = null;
        try {
          dispose = aieLayout.panelInfo.subscribe(() => {
            try { if (aieLocatorPanelActive()) return; } catch (e) { return; }
            aieLocatorClose();
          });
        } catch (e) {}
        return () => { if (typeof dispose === 'function') { try { dispose(); } catch (e) {} } };
      }, [st.active]);
    
      // 拾取模式：鼠标移到哪，高亮框就跟到哪
      const onShieldMove = useCallback((e) => {
        lastMoveRef.current = { x: e.clientX, y: e.clientY };
        if (rafRef.current) return;
        const schedule = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 30);
        rafRef.current = schedule(() => {
          rafRef.current = 0;
          const p = lastMoveRef.current;
          if (!p) return;
          const el = aieLocatorPickAt(p.x, p.y);
          const snap = el ? aieLocatorDescribe(el, p.x, p.y) : null;
          if (snap) { aieLocatorLastEl = el; aieLocatorSet({ snapshot: snap, status: '', error: '' }); }
        });
      }, []);
    
      const onShieldDown = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (aieLocatorGet().snapshot) aieLocatorSet({ picking: false });
      }, []);
    
      // 键盘：Esc 关闭 / 取消拾取
      useEffect(() => {
        if (!st.active) return undefined;
        const onKey = (e) => {
          if (e.key !== 'Escape') return;
          e.preventDefault();
          e.stopPropagation();
          if (aieLocatorGet().picking) aieLocatorSet({ picking: false });
          else aieLocatorClose();
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
      }, [st.active]);
    
      // 锁定后自动把光标放进「我的说明」，直接打字即可
      const hasSnap = !!st.snapshot;
      useEffect(() => {
        if (st.active && !st.picking && hasSnap && noteRef.current) {
          const t = setTimeout(() => { try { if (noteRef.current) noteRef.current.focus(); } catch (e) {} }, 30);
          return () => clearTimeout(t);
        }
      }, [st.active, st.picking, hasSnap]);
    
      // 滚动 / 窗口尺寸变化时，重算高亮框位置
      useEffect(() => {
        if (!st.active || st.picking) return undefined;
        const reflow = () => {
          const cur = aieLocatorGet();
          const el = aieLocatorLastEl;
          if (!cur.snapshot || !el || !el.isConnected) return;
          const r = el.getBoundingClientRect();
          const round = (v) => Math.round(Number(v) || 0);
          aieLocatorSet({ snapshot: Object.assign({}, cur.snapshot, { rect: { x: round(r.left), y: round(r.top), width: round(r.width), height: round(r.height) } }) });
        };
        window.addEventListener('scroll', reflow, true);
        window.addEventListener('resize', reflow);
        return () => { window.removeEventListener('scroll', reflow, true); window.removeEventListener('resize', reflow); };
      }, [st.active, st.picking]);
    
      if (!st.active) return null;
    
      const snap = st.snapshot;
      const rect = snap && snap.rect ? snap.rect : null;
      const trail = snap && Array.isArray(snap.trail) ? snap.trail : [];
      const t = snap && snap.target ? snap.target : {};
      const pad = 4;
      const boxStyle = rect ? {
        left: Math.max(0, rect.x - pad), top: Math.max(0, rect.y - pad),
        width: Math.max(2, rect.width + pad * 2), height: Math.max(2, rect.height + pad * 2),
      } : null;
      const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const tagText = aieLocatorTrim(trail.length ? (trail[trail.length - 1].label || '') : (t.label || ''), 40) || t.label || '界面元素';
      const tagStyle = rect ? { left: Math.max(8, Math.min(rect.x, viewportW - 320)), top: rect.y > 36 ? rect.y - 30 : rect.y + 6 } : null;
    
      return h('div', { className: 'aie-loc-root', 'data-aie-locator': 'root' },
        st.picking ? h('div', { className: 'aie-loc-shield', onPointerMove: onShieldMove, onPointerDown: onShieldDown, onContextMenu: (e) => e.preventDefault() }) : null,
        boxStyle ? h('div', { className: 'aie-loc-box', style: boxStyle }) : null,
        boxStyle && snap ? h('div', { className: 'aie-loc-tag', style: tagStyle }, tagText) : null,
        h('div', { className: 'aie-loc-panel', role: 'dialog', 'aria-label': '界面定位' },
          h('div', { className: 'aie-between' },
            h('div', { className: 'aie-loc-kicker' }, st.picking ? '界面定位 · 拾取中' : '界面定位 · 已锁定'),
            h('span', { className: 'aie-dim aie-small' }, '⌘⇧D 重新指 · Esc 取消')),
          snap
            ? h('div', { className: 'aie-col', style: { gap: 3 } },
                h('div', { className: 'aie-loc-title' }, aieLocatorTitle(snap)),
                h('div', { className: 'aie-loc-meta' }, (t.tag || '元素') + (t.role ? ' · role=' + t.role : '') + (t.anchor ? ' · 锚点 ' + t.anchor : '')),
                h('div', { className: 'aie-loc-meta' }, '屏幕 (' + ((snap.point && snap.point.x) || 0) + ', ' + ((snap.point && snap.point.y) || 0) + ') · 元素框 ' + ((rect && rect.width) || 0) + '×' + ((rect && rect.height) || 0) + ' @ (' + ((rect && rect.x) || 0) + ', ' + ((rect && rect.y) || 0) + ')'))
            : h('div', { className: 'aie-muted aie-small' }, st.picking ? '把鼠标移到界面上任意位置，点一下锁定它。' : '把鼠标移到 AI数字员工 界面上的某个位置，再按 ⌘⇧D。'),
          h('textarea', {
            ref: noteRef, className: 'aie-textarea aie-loc-note', rows: 2, value: st.note,
            placeholder: st.picking ? '先点一下要指的位置，再写说明（可留空）' : '这里哪里不对 / 想怎么改（可留空，Enter 填入会话）',
            onChange: (e) => aieLocatorSet({ note: e.target.value }),
            onKeyDown: (e) => {
              if (e.key === 'Enter' && !e.shiftKey && !(e.nativeEvent && e.nativeEvent.isComposing)) {
                e.preventDefault();
                const cur = aieLocatorGet();
                if (cur.snapshot && !cur.picking) aieLocatorSend();
              }
            },
          }),
          st.error ? h('div', { className: 'aie-note aie-note-err' }, st.error) : null,
          st.status ? h('div', { className: 'aie-dim aie-small' }, st.status) : null,
          h('div', { className: 'aie-wrap-row' },
            h(AieBtn, { kind: 'primary', icon: 'send', anchor: 'locator/send', label: '界面定位 · 填入会话输入框', disabled: !snap || st.picking, onClick: () => aieLocatorSend() }, '填入会话输入框'),
            h(AieBtn, { icon: 'copy', anchor: 'locator/copy', label: '界面定位 · 复制定位信息', disabled: !snap, onClick: () => aieLocatorCopy() }, '复制'),
            h(AieBtn, { icon: 'target', anchor: 'locator/repick', label: '界面定位 · 重新拾取', onClick: () => aieLocatorPick() }, '重新拾取'),
            h(AieBtn, { kind: 'ghost', anchor: 'locator/cancel', label: '界面定位 · 取消', onClick: () => aieLocatorClose() }, '取消')),
          h('div', { className: 'aie-dim aie-small' }, '填入后只放进输入框、不会直接发送：补一句问题再回车即可。')));
    }
    
    exports.apply = aieApply;
    exports.inject = aieInject;
    return module.exports;
  },
});
