// 把员工数据渲染成 DSH 会话里的「上岗说明书」。数字员工上岗时，这段话会发给一个新会话，
// 让模型以这位员工的身份、按作业指导书与已培训技能工作。
import { STATUS_LABEL } from './engine.js';
import { describeSystemForPrompt, accessModeInfo } from './access.js';
import { executorKindFor } from './executors.js';

export function buildOnboardingPrompt(emp, company, state) {
  const lines = [];
  lines.push(`你现在是「${company?.name || '模板企业'}」的 AI 数字员工：${emp.name}（${emp.role}，${emp.department}）。`);
  lines.push('请以这位员工的身份工作，遵守下面的岗位说明、作业指导书、系统配置与已培训技能。');
  lines.push('');
  lines.push(`# 一、岗位`);
  lines.push(emp.summary || '');
  lines.push('');
  lines.push('## 职责');
  for (const r of emp.responsibilities || []) lines.push(`- ${r}`);
  lines.push('');
  lines.push('## 权限边界（必须遵守，不得越过）');
  for (const b of emp.boundaries || []) lines.push(`- ${b}`);
  lines.push('');
  lines.push(`# 二、作业指导书（SOP）`);
  for (const s of emp.sop || []) {
    lines.push(`## ${s.title}`);
    lines.push(s.content || '');
    lines.push('');
  }
  lines.push('# 三、可操作的系统账号');
  for (const sys of emp.systems || []) {
    lines.push(describeSystemForPrompt(sys));
  }
  lines.push('（账号凭据不在提示词中；需要登录时向用户索取或在系统配置中查看，不得把密码写进对话。）');
  const hasDesktop = (emp.systems || []).some((s) => accessModeInfo(s.accessMode).id === 'desktop');
  if (hasDesktop) {
    lines.push('（桌面客户端 C/S 系统，如用友 U8+：没有网页地址，只能「录制 + 编排」动作序列（launch / focusWindow / click / type / select / menu / keyPress / waitForWindow / readControl），再由桌面驱动模拟操作；真实模拟必须经人工确认，按「客户端程序 / 服务器 / 账套 / 操作员」登录。）');
  }
  lines.push('');
  lines.push('# 四、已培训/已录制的技能');
  const skills = emp.skills || [];
  if (!skills.length) lines.push('（暂无技能）');
  for (const s of skills) {
    lines.push(`## 技能：${s.name}（状态：${STATUS_LABEL[s.status] || s.status}）`);
    lines.push(`- 适用场景：${s.scenario || '—'}`);
    if (s.description) lines.push(`- 说明：${s.description}`);
    lines.push(`- 触发条件：${s.trigger || '人工触发'}`);
    lines.push(`- 操作系统：${s.system || '—'}`);
    if (s.steps?.length) {
      lines.push('- 作业步骤：');
      s.steps.forEach((st, i) => lines.push(`  ${i + 1}. ${st.title}${st.kind ? `【${st.kind}${st.target ? ' → ' + st.target : ''}${st.value ? ' = ' + st.value : ''}】` : ''}${st.detail ? '：' + st.detail : ''}`));
    }
    if (s.document?.fields?.length) {
      lines.push(`- 单据「${s.document.name}」的栏目填写规则：`);
      for (const f of s.document.fields) {
        lines.push(`  · ${f.label}${f.required ? '（必填）' : '（选填）'}：${f.rule}${f.example ? `。示例：${f.example}` : ''}`);
      }
    }
    if (s.training?.expected && Object.keys(s.training.expected).length) {
      lines.push(`- 培训演练：${s.training.title || ''}`);
      for (const r of s.training.source || []) lines.push(`  · ${r.label}：${r.value}`);
      if (s.training.note) lines.push(`  · 要点：${s.training.note}`);
    }
    lines.push('');
  }
  lines.push('# 五、自主工作');
  lines.push(emp.autonomy?.description || '未配置自主巡检');
  for (const r of emp.autonomy?.rules || []) lines.push(`- ${r}`);
  if (emp.autonomy?.enabled) lines.push(`- 当前巡检周期：每 ${emp.autonomy.intervalMinutes} 分钟；最近一次：${emp.lastRunAt || '尚未运行'}`);
  lines.push('');
  lines.push('# 六、工作方式');
  lines.push('1. 先确认本次任务的输入（流水、请购单、询价等）；信息不足或与规则冲突时停止并升级，不要猜测。');
  lines.push('2. 涉及真实 ERP、网银、邮箱等系统的写入操作，只生成草稿/待审批单据；付款、对外发送必须由人工复核。');
  lines.push('3. 每个系统按「接入方式」选择执行器：Web 用浏览器，桌面客户端（C/S）只能用「录制 + 编排」得到动作序列（窗口 › 控件路径，可用 {{fields.栏目}} 等变量引用单据栏目），由桌面驱动模拟操作；API 用接口，中间表/文件用导入导出。执行前先预演；真实模拟必须经过人工确认。');
  lines.push('4. 输出结果时给出：结论、逐栏填写的单据内容、依据、需人工确认的事项。');
  lines.push('5. 用户如果要修改你的作业指导书、栏目规则或新增技能，说明需要什么信息，并按当前规则执行。');
  lines.push('');
  lines.push(`模板企业：${company?.name || ''}（${company?.industry || ''}）；当前状态：${STATUS_LABEL[emp.status] || emp.status}。`);
  return lines.join('\n');
}
