# dsh-ai-employees · AI 数字员工（DSH 插件）

面向**制造业**的 AI 数字员工团队插件：在 DeepSeek Harness（DSH）左侧「新增会话」下方出现 **AI数字员工** 入口。
员工不是聊天机器人：每位员工有岗位职责、**作业指导书（SOP）**、**ERP 等系统账号**、**可录制的技能（单据栏目 + 每栏填写规则）**，先在**模板企业沙盘**里培训演练，通过后**上岗**，再按设定的频率**自主巡检**业务单据，生成待确认草稿，人确认后才落地。

> 当前版本 **v0.2.0（演示版）**：内置一家模板企业「恒锐精密制造有限公司」和 4 位制造行业数字员工。巡检读写的业务单据来自插件内置的**模板企业沙盘**（保存在 MySQL / PostgreSQL 数据库中，见「三、数据与安全」），不会写入任何真实 ERP；所有对外动作（下单、发邮件、付款）只生成草稿，需要人工确认。接入真实 ERP / 企业微信 / 邮箱属于后续版本。

![左侧栏「新会话」下方的 AI数字员工 入口](docs/images/sidebar-entry.png)


---

## 一、安装

前提：已安装 DSH 桌面版（`dsh` 引擎要求 `>=0.3.0-rc.5`，只设下界、不设上界），并已登录。

### 方式 A：从插件市场安装（推荐）

本插件已提交到 DSH 插件市场（目录来源：[awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)，收录后自动出现在 DSH 的「插件 → 发现」里）。

1. 打开 DSH → **插件 → 发现**（插件市场 dshmarket）。
2. 在搜索框输入 **`dsh-ai-employees`**（最精准），或输入 **`gongyunidear`** 按作者找，也可以输入 **`gongyunidear/dsh-ai-employees`**。
3. 找到卡片后点「安装」。
4. 安装后在插件列表里确认 **dsh-ai-employees** 已启用（`include:dsh-ai-employees`）。
5. **新开一个会话**（或刷新页面），左侧栏「新增会话」下方就会出现 **AI数字员工** 入口。

> 也可以让 DSH 的 AI 助手帮忙找：在聊天里输入 `/find-plugin 制造业 AI 数字员工 ERP 插件`。

### 方式 B：命令行安装

还没等市场收录、或想直接装最新版时，用 GitHub Release 里的预构建包（推荐，不需要 npm 账号）：

```bash
dsh plugin --profile web add -w "https://github.com/gongyunidear/dsh-ai-employees/releases/download/v0.2.0/dsh-ai-employees-0.2.0.tgz"
```

或直接从 GitHub 源码装（需要本机可访问 GitHub）：

```bash
dsh plugin --profile web add github:gongyunidear/dsh-ai-employees
```

`--profile` 换成你实际使用的 profile 名称（桌面端一般是 `desktop`；不确定时看 DSH 安装插件的提示）。不同版本的 DSH 命令行参数可能不同，以你本机 `dsh --help` 为准。

### 方式 C：在 DSH 里安装本地目录（开发者自用）

1. 下载或克隆本仓库到本地：

   ```bash
   git clone https://github.com/gongyunidear/dsh-ai-employees.git
   ```

2. 在 DSH 的**插件**管理里选择「**添加插件 / 安装本地插件**」，选中这个目录（含 `package.json` 的目录）。
   或者让 DSH 的 AI 助手执行：`plugin_manager` → `install_bundle` → 目标填本目录的绝对路径。
3. 安装后在插件列表里确认 **dsh-ai-employees** 已启用（`include:dsh-ai-employees`）。
4. **新开一个会话**（或刷新页面），左侧栏「新增会话」下方就会出现 **AI数字员工** 入口。

> 升级/改完源码后：执行 `node scripts/build-client.mjs` 重建 `client.js`，然后在插件里把 dsh-ai-employees 关掉再打开（或刷新页面）即可生效。

> **关于 DSH 升级后入口消失**：DSH 加载插件前会校验 `package.json` 的 `engines.dsh`。若写成 `^0.3.0-rc.5` 这类带次版本上界的范围，DSH 升到 `0.4.x` 后整个插件会被判为不兼容而停用（入口从侧栏消失）。本插件因此只写**下界** `>=0.3.0-rc.5`，不设上界；`npm test` 中的 `tests/compat.test.mjs` 会守住这条规则。若将来 DSH 出现不兼容的 API 变更，再在 `engines.dsh` 中加下界或按升级指南适配。

### 卸载

在 DSH 插件列表里移除 **dsh-ai-employees** 即可；本机配置目录 `~/.dsh/ai-employees/`（`db.json`、`master.key`）可手动删除，业务数据在数据库里，删库前请先备份。

---

## 二、它长什么样、怎么用

入口：**左侧栏 → 新增会话下方 → AI数字员工**。

### 1. 员工大厅

顶部是模板企业与「模板企业沙盘 · 当前待处理业务」（未匹配的银行流水、待处理请购单、客户询价、已完工未核算的生产订单），每一条可以直接点到对应员工的「自主工作」。
下方是 **数字员工团队** 卡片：姓名、岗位、状态徽章（模板员工 / 可上岗 / 已上岗 / 待复训）、已培训技能数、标签。

内置 4 位制造业员工：

| 员工 | 岗位 | 内置技能（示例） | 沙盘里的业务来源 |
|---|---|---|---|
| **往来会计** | 应收应付往来核算 | 银行流水生成收款单；银行流水生成付款单 | 3 条银行流水（2 收 1 付） |
| **成本核算会计** | 产品成本核算与分析 | 生产订单成本计算单（料工费归集、制造费用按工时分摊） | 2 张已完工生产订单 |
| **销售接单员** | 客户询价受理与销售订单录入 | 客户询价评审并录入销售订单（限价 / 信用校验 / 交期承诺） | 2 条客户询价 |
| **采购业务员** | 请购受理、询价与采购订单 | 请购单转采购订单（合约供应商，谈交期批量）；非合约供应商询价（比价） | 3 张请购单 |

### 2. 员工工作台（7 个页签）

- **作业指导书**：岗位说明、职责、边界、分步 SOP，可微调（改完点保存）。
- **系统账号**：给员工配置它要操作的 ERP / 网银 / 邮箱 / 协同系统，先选**接入方式**——Web 浏览器（登录地址 + 账号）、桌面客户端（C/S，如用友 U8+：客户端程序、服务器、账套、操作员、登录方式、功能模块）、开放接口（API 地址）、中间表 / 文件交换。每种方式对应一个执行器（`web-browser` / `desktop-uia` / `api-http` / `middle-table`），并按各自标准判断「是否已配置」。密码/令牌**只写不读**：保存在数据文件的 `secrets` 里，不会随接口返回，界面上只显示「已保存凭据」。
- **技能**：每位员工的技能列表。点开能看到**单据栏目 + 每个栏目的填写规则**、操作步骤、培训状态。可以：
  - **录制新技能**：给单据起名，逐栏填写「栏目名称 / 填写规则 / 示例 / 是否必填」，再写操作步骤——这就是把「录一遍」沉淀成技能；
  - **补充演练样例**：一条业务输入 + 每个栏目的正确答案（用来培训评分）；
  - **微调**：改名称、触发条件、栏目填写规则（企业适配自己 ERP 的字段口径）；
  - **发布**：只有通过培训演练（且规则没改过）的技能才能发布；发布后员工变为「已上岗」。
- **培训演练**：用模板企业的样例单据逐栏作答，系统按栏目比对打分（金额允许 `128000` / `128,000.00` / `¥128,000` 等写法；分配率数值容差 1e-4；税率 `13%` 与 `13` 等价）。**全部栏目答对才算通过**。通过即把技能标为「已培训」。
- **自主工作**：开启巡检开关、设置巡检间隔（分钟）、看巡检规则和触发条件；点「立即巡检」按当前沙盘业务生成草稿。**只有已通过培训、且规则没有改动待复训的技能才会参与巡检**。
- **待确认草稿**：巡检生成的单据草稿（含每个字段的取值依据、需要人工确认的事项、问题提示；采购会附带给供应商的沟通草稿）。可以**确认**（回写沙盘来源状态，如流水标记 matched）或**驳回**（填原因，来源单不会被重复生成）。
- **动态**：培训、微调、发布、巡检、确认等操作的时间线。

### 3. 一条完整的「上岗」流程

1. 打开员工（如往来会计）→ **培训演练** → 用样例作答 → 通过（技能状态变「已培训」，员工「可上岗」）。
2. **技能 → 发布** → 员工「已上岗」。
3. **自主工作 → 开启巡检** → 「立即巡检」→ 生成收款单/付款单草稿。
4. **待确认草稿 → 确认** → 来源银行流水标记为已匹配；同一来源不会重复生成。
5. （可选）**技能 → 微调** 改某个栏目的填写规则 → 技能变为「已微调 · 待复训」、员工徽章变「待复训」，此时发布按钮变为「先复训再发布」、也不会参与巡检；重新通过演练后恢复。撤回发布或删除已发布技能后，员工状态也会自动回退（可上岗 / 模板员工），不会一直显示「已上岗」。
6. （可选）**上岗引导**：员工工作台顶部可以生成一段「上岗说明书」并**新建会话**，让 DSH 会话里的 AI 以该员工身份开始工作（带着岗位、SOP、技能与规则）。

### 4. 界面定位：指着界面说问题（⌘⇧D）

在 AI数字员工 界面里，把鼠标停在你想说的地方，按 **⌘⇧D**（Windows / Linux 为 Ctrl+Shift+D）：

1. 鼠标下的元素被锁定并画出蓝色高亮框，右下角浮层显示它的**路径**（大厅 › 员工 › 页签 › 控件）、元素类型、锚点、功能说明和坐标。
2. 在浮层里补一句「这里哪里不对 / 想怎么改」（可留空，Enter 或点「填入会话输入框」提交）。
3. 定位信息会**追加**到当前会话的输入框（不覆盖你已有的草稿，也**不会自动发送**），界面切回会话；你补一句问题再回车即可。

定位块长这样：

```
【界面定位】数字员工大厅 › 企业与设置
- 指向：span · 「企业与设置」 · 锚点 lobby/settings
- 所在：数字员工大厅 › 企业与设置
- 功能：修改模板企业信息、开关定时巡检、重置沙盘数据
- 位置：屏幕 (1068, 41) · 元素框 63×17 @ (1048, 33)
- 我的说明：这个按钮文案太小，而且离标题太远
```

- 也可以点大厅 / 员工工作台顶部的「**界面定位 ⌘⇧D**」按钮进入拾取模式：鼠标移到目标上，**点一下**锁定；Esc 取消。
- 浮层里还有「复制」（失败或想贴到别处时用）、「重新拾取」、「取消」。
- 快捷键注册在 DSH 的快捷键目录里，可在 **设置 → 快捷键** 里改键位；只在 AI数字员工 面板激活时生效，在会话里按不会抢键。若与别的全局快捷键冲突，以设置页提示为准。
- 每个可指的元素靠 `data-aie-anchor / data-aie-label / data-aie-desc` 标注（页签、员工卡片、按钮、弹窗、SOP / 系统账号 / 技能 / 培训 / 自主工作 / 草稿 / 动态各区块）；指到按钮里的图标或文字时会自动沿用按钮的锚点与说明。

![界面定位：锁定「企业与设置」按钮](docs/images/locator-locked.png)

---

## 三、数据与安全

### 1. 数据库（MySQL / PostgreSQL）

业务数据、系统账号凭据、用户、会话与审计日志都保存在 **MySQL 或 PostgreSQL** 中。第一次打开 AI数字员工 会看到「连接数据库」页面：

- 填写主机 / 端口 / 用户名 / 密码 / 数据库名（或直接粘贴 `mysql://user:pass@host:3306/ai_employees`、`postgres://...` 连接 URL），点「测试连接并继续」。先在数据库里建一个空库（例如 `ai_employees`），插件首次连接会自动建表。
- 配置保存在本机 `~/.dsh/ai-employees/db.json`（权限 0600，仅当前用户可读），也可以用环境变量 `AIE_DB_URL` 提供；`DSH_AI_EMPLOYEES_DIR` 可改配置目录。首次在界面保存连接后会立即生效；之后如需更换数据库，请修改 `db.json` 或环境变量并重启 DSH。
- 首次连接时，如果本地还留有旧版 `state.json`，会把其中的企业、员工、技能、沙盘数据一并导入数据库；旧的系统账号凭据会用主密钥加密后写入 `aie_secrets` 表，不再以明文留在磁盘上。
- 凭据加密：AES-256-GCM，主密钥保存在 `~/.dsh/ai-employees/master.key`（权限 0600，首次自动生成；也可用环境变量 `AIE_MASTER_KEY` 提供 Base64 的 32 字节密钥）。数据库里只有密文，接口永远不返回凭据内容，只返回 `hasSecret`。
- 共 5 张表：`aie_state`（业务状态）、`aie_secrets`（加密凭据）、`aie_users`（账号）、`aie_sessions`（登录会话，默认 12 小时过期，可用 `AIE_SESSION_TTL_MS` 调整）、`aie_audit`（审计日志）。

### 2. 登录与权限

- **首次初始化**：数据库连上后，第一个访问的人创建管理员账号（用户名 + 显示名 + 至少 8 位且含字母和数字的密码）。之后必须登录才能使用，所有 `/ai-employees-api/*` 业务接口都要求 `Authorization: Bearer <token>`，未登录返回 401。
- **四种角色**：

| 角色 | 能做什么 | 不能做什么 |
|---|---|---|
| 管理员 `admin` | 全部：员工、设置、用户管理、审计日志、恢复模板 | — |
| 部门主管 `manager` | 查看/编辑/确认/巡检全部员工，修改企业设置与巡检开关，查看审计日志 | 管理用户、重置模板/沙盘 |
| 普通员工 `employee` | 查看并操作「数据范围」内的数字员工（培训、发布、巡检、确认/驳回、系统账号、改 SOP） | 看到未授权员工、改企业设置、用户管理、看审计日志 |
| 只读审计 `auditor` | 只读查看数据范围内员工与审计日志 | 任何写操作（保存、发布、确认、驳回、巡检、改设置） |

- **数据范围**：普通员工和只读审计按「全部员工 / 按部门 / 按指定数字员工」授权；服务端对每个请求都校验员工是否在范围内，越权返回 403，前端看不到、接口也调不动。
- **用户管理**（大厅顶部「用户与权限」，仅管理员）：新建用户、改显示名/角色/数据范围、重置密码、启用/停用、删除；不能删除、停用或降级最后一个管理员。
- **改密码**：「修改我的密码」需验证原密码；改密码后该账号所有旧会话立即失效，需要重新登录。停用账号同理。
- **审计日志**（大厅顶部「审计日志」，管理员/主管/只读审计可见）：记录登录、登出、初始化、改密码、用户管理与所有业务操作（操作人、时间、动作、对象、结果说明、IP）；不记录密码与凭据。数据范围受限的账号只能看到自己的操作和授权员工上的操作。
- **关于巡检/沙盘**：巡检/确认只作用于**模板企业沙盘**，不会写入真实 ERP，也不会真的发邮件、下单、付款。

## 四、Host API

插件在 DSH Web 服务上注册前缀路由 `/ai-employees-api`。除 `health`、`auth/status`、`auth/login`、`auth/setup` 与 `db/configure` 外，其余接口都需要 `Authorization: Bearer <token>`（登录后由前端自动携带）；服务端按角色与数据范围逐请求鉴权。

- `GET /ai-employees-api/health` → `{ ok, plugin, version, demo }`（免登录）
- `GET /ai-employees-api/auth/status` → `{ ok, dbConfigured, dbLabel, needsSetup, user }`（免登录；用于决定显示「连接数据库」「初始化管理员」还是「登录」）
- `POST /ai-employees-api/db/configure` → 测试并保存数据库连接（仅本机、免登录，首次使用）
- `POST /ai-employees-api/auth/setup` → 创建第一个管理员并返回 `{ token, user }`
- `POST /ai-employees-api/auth/login` → `{ token, user }`；`POST /ai-employees-api/auth/logout`；`POST /ai-employees-api/auth/changePassword`
- `GET /ai-employees-api/state` → `{ ok, state, meta }`（`meta` 含 `user` 权限、可见员工、数据范围、存储类型、触发目录、状态字典、模板企业；`state` 已按账号数据范围过滤并脱敏，不含凭据）
- `GET /ai-employees-api/onboarding?employeeId=...` → 上岗说明书
- 用户管理（仅管理员）：`GET users/list`、`POST users/create`、`POST users/update`、`POST users/delete`
- `GET /ai-employees-api/audit/list?limit=50&offset=0` → 审计日志（按权限过滤）
- `POST /ai-employees-api/<action>`，JSON body 里带 `employeeId` 等字段。主要 action：

| 分类 | action |
|---|---|
| 总览 | `state`、`company`、`settings` |
| 员工 | `updateEmployee`、`markOnDuty`、`resetEmployee` |
| 系统账号 | `saveSystem`、`deleteSystem` |
| 技能 | `record`、`saveTrainingExample`、`updateSkill`、`deleteSkill`、`setSkillStatus`、`publishSkill` |
| 培训 | `grade`、`train` |
| 自主工作 | `preview`、`toggleAutonomy`、`runNow`、`confirmDraft`、`rejectDraft`、`clearDrafts` |
| 沙盘 | `resetSandbox`、`reset` |
| 用户 | `users/list`、`users/create`、`users/update`、`users/delete` |
| 审计 | `audit/list` |

示例：

```bash
# 1) 登录拿 token（首次使用先 POST auth/setup 创建管理员）
TOKEN=$(curl -s -X POST -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"你的密码"}' \
  http://127.0.0.1:57839/ai-employees-api/auth/login | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')

# 2) 带 token 调业务接口
curl -s -H "Authorization: Bearer $TOKEN" http://127.0.0.1:57839/ai-employees-api/state
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"employeeId":"ar-ap-accountant"}' \
  http://127.0.0.1:57839/ai-employees-api/preview
```

---

## 五、目录结构

```
dsh-ai-employees/
├── index.js                 # Host 端：路由、鉴权、定时巡检、组装 API
├── client.js                # 客户端单文件包（由 src/client 构建，勿手改）
├── src/client/              # 客户端源码（01-core … 09-autonomy-drafts、10-locator 界面定位、03b-auth 登录与权限）
├── lib/
│   ├── seed.js              # 模板企业、4 位员工、技能与沙盘数据
│   ├── store.js             # 持久化、状态归一化、对外脱敏
│   ├── engine.js            # 培训评分、技能录制/微调、巡检、确认/驳回
│   ├── db.js                # MySQL / PostgreSQL 连接、建表、迁移
│   ├── auth.js              # 角色权限、数据范围、账号/会话/审计服务
│   ├── crypto.js            # 凭据 AES-256-GCM 加密、密码 scrypt 哈希
│   ├── access.js            # 系统接入方式模型（Web / 桌面客户端 / API / 中间表）
│   ├── executors.js         # 执行器抽象层（沙盘预演，不真正驱动系统）
│   └── prompt.js            # 上岗说明书
├── scripts/build-client.mjs # 构建 client.js
├── tests/auth.test.mjs      # 账号/权限/加密/会话回归测试
├── tests/engine.test.mjs    # 引擎回归测试（node --test）
├── tests/locator.test.mjs   # 界面定位的纯函数测试（标题、定位块格式、锚点继承）
├── scripts/smoke-auth.mjs   # HTTP 级冒烟测试（真实 MySQL / PostgreSQL 临时库）
├── locale/{zh,en}.json      # 插件标题与描述
├── cordis.patch.yml         # DSH bundle 补丁
├── icon.svg                 # 插件图标
├── package.json
└── LICENSE (MIT)
```

## 六、开发与测试

```bash
npm test                  # 引擎 + 界面定位 + 账号权限回归测试
node scripts/build-client.mjs   # 改了 src/client/*.js 后重建 client.js

# HTTP 冒烟测试（建临时库、跑 27 项鉴权/越权/审计/持久化检查、结束删库）
AIE_SMOKE_DB_URL='mysql://root:密码@127.0.0.1:3306/mysql' node scripts/smoke-auth.mjs mysql
AIE_SMOKE_DB_URL='postgres://用户:密码@127.0.0.1:5432/postgres' node scripts/smoke-auth.mjs pg
node --check client.js && node --check index.js
```

## 七、设计边界（诚实说明）

- **C/S 客户端走「录制编排 + 模拟操作」**：用友 U8+ 这类 C/S 软件没有网页地址，只能把界面操作录成动作序列（`launch` 启动客户端、`focusWindow` 激活窗口、`click` 点击控件、`type` 输入文本、`select` 下拉/树选择、`menu` 菜单命令、`keyPress` 按键、`waitForWindow` 等待窗口、`readControl` 读取控件、`screenshot` 截图），再由桌面驱动逐条模拟。入口：员工工作台「技能」里录制步骤（目标写成 `窗口 › 控件[类型]`，可用 `#AutomationId`），到「桌面模拟」页选系统，先「预演（不操作）」核对执行计划和变量，再点「模拟执行」经人工确认后由驱动逐步模拟、失败即中止。后端入口 `runDesktopSkill`（默认 dryRun，`confirm: true` 才真正执行）、`desktopRecordings`、`desktopDriverStatus`。
- **桌面驱动**：Windows 用 UI Automation（`scripts/win-uia-driver.ps1`，PowerShell + UIAutomationClient），macOS 用 Accessibility（`scripts/mac-ax-driver.py`，Python3 + pyobjc）。驱动需要本机权限：Windows 辅助功能可用、macOS 在「系统设置 → 隐私与安全性 → 辅助功能」里授权终端/Python；没授权时「桌面模拟」页会显示不可用原因，只允许预演。驱动不猜测界面，只执行录制好的动作；定位不到窗口/控件会直接报错并中止。
- **演示沙盘，不是真实 ERP 连接器**：目前没有对接用友/金蝶/SAP 的接口，桌面驱动也只做「按录制动作模拟界面操作」，不会向真实 ERP 写入业务数据；Web 浏览器 / API / 中间表执行器仍是预演。真实使用前请在测试账套里先跑通。
- **巡检是确定性的规则引擎**（按员工/技能硬编码的制造业务场景），不是大模型实时推理；「上岗引导」会生成一段说明并新建 DSH 会话，让会话里的 AI 按岗位继续工作。
- **账号凭据**已用 AES-256-GCM 加密存数据库，主密钥在本机文件（未接入系统钥匙串）；业务数据在 MySQL/PostgreSQL，不再使用本机 `state.json` 作为主存储。
- 模板企业、员工、技能均为原创示例数据，公司名与单据为虚构。

## 八、路线图

- 接入真实 ERP（用友 U8+ / 金蝶 / SAP）读写适配器与浏览器录制器；把桌面模拟从「动作序列模拟」扩展为真实业务写入（单据保存/审核）并补齐测试账套验证；
- 桌面动作录制器：把用户在 U8 界面上的点击/键入自动转成「窗口 › 控件」路径（目前是手动编排 + 逐条录入）；
- 把「录制一遍 → 生成技能」做成屏幕操作录制（点击/键入 → 栏目与规则），并按系统接入方式分别产出 Web 选择器或桌面「窗口 › 控件」路径；
- 技能包导入导出、企业自己的员工与技能市场；
- 审批流（草稿 → 审批 → 过账）、单点登录（对接企业微信 / 钉钉 / LDAP）、多租户；
- 更多制造业岗位：仓库管理员、生产计划员、质检员、HR 考勤等。

## 许可证

[MIT](LICENSE)
