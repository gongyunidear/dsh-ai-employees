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
