// 模板企业 + 四位制造业数字员工的开箱即用种子数据。
// 所有内容都是示例/沙盘数据，不代表任何真实企业的制度或真实 ERP 数据。

const now = () => new Date().toISOString();

export const TEMPLATE_COMPANY = {
  name: '恒锐精密制造有限公司（模板企业）',
  shortName: '恒锐精密',
  industry: '汽车零部件 · 精密机加工',
  scale: '约 180 人 · 2 个车间 · 6 条产线',
  erp: '用友 U8+（沙盘模拟）',
  description: '一家做精密齿轮轴、铝合金壳体和轴承组件的二级汽车零部件供应商。这里的数据只用于培训演练，不会写入任何真实 ERP。',
};

// ---------- 沙盘数据 ----------
export const SANDBOX = {
  suppliers: [
    { code: 'S-001', name: '恒力特钢有限公司', contact: '陈志远', phone: '0574-8812-0031', email: 'chen@hengli-steel.example', contract: true, terms: '月结30天', rating: 'A' },
    { code: 'S-002', name: '华东铝业股份有限公司', contact: '林晓梅', phone: '0573-8401-2202', email: 'lin@huadong-al.example', contract: true, terms: '月结45天', rating: 'A' },
    { code: 'S-003', name: '瑞轴轴承有限公司', contact: '王海', phone: '0512-6677-1180', email: 'wang@ruizhou.example', contract: true, terms: '货到票到15天', rating: 'B' },
    { code: 'S-004', name: '普密密封科技有限公司', contact: '赵静', phone: '021-5566-7788', email: 'zhao@pumi-seal.example', contract: true, terms: '月结30天', rating: 'B' },
    { code: 'S-005', name: '联润润滑油有限公司', contact: '周建', phone: '0510-8233-4411', email: 'zhou@lianrun.example', contract: false, terms: '款到发货', rating: 'C' },
    { code: 'S-014', name: '华晟金属材料有限公司', contact: '孙立', phone: '0574-8765-0099', email: 'sun@huasheng-metal.example', contract: false, terms: '月结30天', rating: 'B' },
    { code: 'S-015', name: '鑫源铝材有限公司', contact: '吴敏', phone: '0573-8123-5566', email: 'wu@xinyuan-al.example', contract: false, terms: '款到发货', rating: 'C' },
    { code: 'S-016', name: '恒动轴承有限公司', contact: '钱伟', phone: '0512-6655-3321', email: 'qian@hengdong.example', contract: false, terms: '月结30天', rating: 'B' },
  ],
  materials: [
    {
      code: 'M-1001', name: '精密齿轮轴', spec: '42CrMo · φ32×186', unit: '件', safetyStock: 800, onHand: 1240,
      suppliers: [
        { code: 'S-001', contract: true, price: 12.8, leadDays: 7, moq: 500 },
        { code: 'S-014', contract: false, price: 13.1, leadDays: 5, moq: 300 },
      ],
    },
    {
      code: 'M-1002', name: '铝合金壳体', spec: '6061-T6 · 压铸+CNC', unit: '件', safetyStock: 300, onHand: 210,
      suppliers: [
        { code: 'S-002', contract: true, price: 46.0, leadDays: 10, moq: 100 },
        { code: 'S-015', contract: false, price: 44.5, leadDays: 8, moq: 100 },
      ],
    },
    {
      code: 'M-1003', name: '深沟球轴承', spec: '6205-2RS', unit: '套', safetyStock: 500, onHand: 860,
      suppliers: [
        { code: 'S-003', contract: true, price: 9.6, leadDays: 5, moq: 200 },
        { code: 'S-016', contract: false, price: 9.2, leadDays: 4, moq: 200 },
      ],
    },
    {
      code: 'M-1004', name: 'NBR 密封圈', spec: 'NBR70 · φ32×2.5', unit: '件', safetyStock: 2000, onHand: 3400,
      suppliers: [{ code: 'S-004', contract: true, price: 1.2, leadDays: 3, moq: 1000 }],
    },
    {
      code: 'M-1005', name: '工业润滑油', spec: 'L-HM 46#', unit: '桶', safetyStock: 20, onHand: 6,
      suppliers: [{ code: 'S-005', contract: false, price: 28.0, leadDays: 2, moq: 20 }],
    },
  ],
  purchaseRequests: [
    { id: 'PR-202612-001', no: '请购单-202612-001', materialCode: 'M-1002', qty: 400, needDate: '2027-01-12', requester: '生产计划部 · 李娜', department: '生产计划部', reason: '壳体安全库存 210 件，低于安全库存 300 件，且 SO-202612-007 需 300 件', status: 'pending', createdAt: '2026-12-27T08:10:00+08:00' },
    { id: 'PR-202612-002', no: '请购单-202612-002', materialCode: 'M-1005', qty: 15, needDate: '2026-12-30', requester: '设备部 · 张强', department: '设备部', reason: '二车间加工中心月度换油', status: 'pending', createdAt: '2026-12-27T09:20:00+08:00' },
    { id: 'PR-202612-003', no: '请购单-202612-003', materialCode: 'M-1003', qty: 150, needDate: '2027-01-08', requester: '生产计划部 · 李娜', department: '生产计划部', reason: '轴承备料', status: 'pending', createdAt: '2026-12-27T10:05:00+08:00' },
  ],
  bankFlows: [
    { id: 'BF-20261226-01', no: '流水号 20261226001', tradeDate: '2026-12-26', direction: 'in', amount: 128000, currency: 'CNY', counterparty: '宁波远航汽车零部件有限公司', bank: '招商银行', memo: '货款 SO-202612-001', status: 'unmatched' },
    { id: 'BF-20261226-02', no: '流水号 20261226002', tradeDate: '2026-12-26', direction: 'in', amount: 45000, currency: 'CNY', counterparty: '苏州启明新能源有限公司', bank: '招商银行', memo: '预付款 30% SO-202612-007', status: 'unmatched' },
    { id: 'BF-20261226-03', no: '流水号 20261226003', tradeDate: '2026-12-26', direction: 'out', amount: 51600, currency: 'CNY', counterparty: '恒力特钢有限公司', bank: '招商银行', memo: '付 11 月货款 发票号 3200112233', status: 'unmatched' },
  ],
  customers: [
    { code: 'C-001', name: '宁波远航汽车零部件有限公司', creditLimit: 500000, terms: '月结30天' },
    { code: 'C-002', name: '苏州启明新能源有限公司', creditLimit: 300000, terms: '预付款30%+发货前付清' },
    { code: 'C-003', name: '温州恒通汽配有限公司', creditLimit: 150000, terms: '月结60天' },
  ],
  salesInquiries: [
    { id: 'SQ-20261227-01', customer: '温州恒通汽配有限公司', materialCode: 'M-1001', qty: 3000, targetPrice: 24.5, needDate: '2027-01-20', note: '客户要 3000 件，要求含税 13%，含运', status: 'pending' },
    { id: 'SQ-20261227-02', customer: '宁波远航汽车零部件有限公司', materialCode: 'M-1003', qty: 800, targetPrice: 18.0, needDate: '2027-01-06', note: '客户追加轴承组件订单', status: 'pending' },
  ],
  costPool: { period: '2026-12', overheadTotal: 12000, totalLaborHours: 775, lastUnitCost: { 'M-1001': 18.9, 'M-1002': 41.2 } },
  productionOrders: [
    { id: 'MO-202612-001', no: '生产订单-202612-001', materialCode: 'M-1001', qty: 2000, completedQty: 2000, status: 'completed', costed: false, directMaterial: 25600, directLabor: 9800, overhead: 7400, machineHours: 420, laborHours: 260, startDate: '2026-12-08', dueDate: '2026-12-22' },
    { id: 'MO-202612-002', no: '生产订单-202612-002', materialCode: 'M-1002', qty: 600, completedQty: 600, status: 'completed', costed: false, directMaterial: 27600, directLabor: 7200, overhead: 6600, machineHours: 360, laborHours: 180, startDate: '2026-12-12', dueDate: '2026-12-25' },
  ],
};

// ---------- 通用字段构造 ----------
const f = (id, label, rule, example, required = true) => ({ id, label, required, rule, example });

export const SEED_EMPLOYEES = [
  // ======================= 往来会计 =======================
  {
    id: 'ar-ap-accountant',
    name: '往来会计',
    role: '应收应付往来核算',
    department: '财务部',
    initials: '往来',
    tone: 'teal',
    summary: '盯银行流水和发票，把收付款、核销、对账做准。录一遍收款单，就学会一张单据的每个栏目怎么填。',
    tags: ['应收', '应付', '银行流水', '收款单', '付款单', '对账'],
    responsibilities: [
      '每日核对银行流水与应收应付台账，识别未匹配的收款与付款',
      '根据银行流水、销售订单/采购订单生成收款单、付款单草稿并提交审批',
      '负责客户/供应商往来对账，跟进差异与逾期账款',
      '月末核对银行余额调节表，完成往来科目结账前的检查',
    ],
    boundaries: [
      '收款单、付款单只生成草稿并提交审批，付款指令必须在网银由授权人复核后执行',
      '不得修改客户档案、供应商档案与银行账户信息',
      '金额、客户、币种任何一项与银行流水不一致时，停止录入并升级财务主管',
    ],
    sop: [
      { id: 'sop-1', title: '一、班前准备', content: '1. 打开企业网银，导出前一交易日全部银行流水（含收款、付款）。\n2. 打开 ERP「应收管理 → 收款单」与「应付管理 → 付款单」列表。\n3. 检查上日未匹配流水与待审批单据，优先处理。' },
      { id: 'sop-2', title: '二、识别收款并匹配来源', content: '1. 收款流水：看「付款方名称」「附言/摘要」「金额」「交易日期」。\n2. 附言里有销售订单号或合同号的，按单号找到对应销售订单；只有客户名称的，按客户名称+金额匹配未收款的销售发票。\n3. 无法匹配的流水先挂「待查」，不要随意选客户。' },
      { id: 'sop-3', title: '三、录入收款单', content: '1. 在 ERP 收款单列表点「新增」。\n2. 按「单据栏目填写规则」逐栏填写：单据日期、客户、结算方式、收款金额、源单编号、摘要、币种。\n3. 保存后点「核销」勾选对应销售发票/预收款，核对核销金额=收款金额。\n4. 提交审批，记录单据编号与流水号对应关系。' },
      { id: 'sop-4', title: '四、付款业务', content: '1. 付款流水按供应商名称和发票号匹配应付发票或采购订单。\n2. 生成付款单草稿，付款方式默认「银行转账」，付款账户按流水对应的公司账户选择。\n3. 付款单必须由财务主管复核后，方可在网银执行；数字员工只准备单据。' },
      { id: 'sop-5', title: '五、异常升级', content: '出现以下情况停止并通知财务主管：\n· 流水金额与发票/订单不一致；\n· 客户或供应商名称在档案中查不到；\n· 同一笔流水可能重复入账；\n· 付款方要求变更收款账户。' },
    ],
    systems: [
      { id: 'sys-ar-erp', name: '用友 U8+（应收应付）', kind: 'ERP', vendor: '用友网络', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', server: '192.168.10.20', accountSet: '恒锐精密 2026', operator: 'ar_ai', loginMode: '账号密码', module: '应收应付', username: 'ar_ai', authType: '账号密码', note: '账套：恒锐精密 2026；操作员：往来会计数字员工（C/S 客户端）', hasSecret: false },
      { id: 'sys-ar-bank', name: '招商银行企业网银', kind: '网银', vendor: '招商银行', url: 'https://u.ebank.cmbchina.com', loginUrl: 'https://u.ebank.cmbchina.com', username: 'hr-finance', authType: 'U 盾 + 密码', note: '只读导出流水；付款需授权人复核', hasSecret: false },
      { id: 'sys-ar-etax', name: '电子税务局（发票查验）', kind: '税局', vendor: '国家税务总局', url: 'https://etax.chinatax.gov.cn', loginUrl: 'https://etax.chinatax.gov.cn', username: '', authType: '实名登录', note: '用于发票真伪与状态查验', hasSecret: false },
    ],
    skills: [
      {
        id: 'skill-ar-receipt',
        name: '银行流水生成收款单',
        scenario: '收到客户货款 → 按银行流水在 ERP 新增收款单并核销应收',
        description: '根据一条银行收款流水，逐栏填写 ERP 收款单，保留与流水、销售订单的追溯关系，提交审批。',
        trigger: '银行流水 direction=in 且 status=unmatched',
        status: 'template',
        system: '用友 U8+（应收应付）',
        document: {
          name: '收款单',
          fields: [
            f('docDate', '单据日期', '取银行流水的「交易日期」，格式 YYYY-MM-DD；不得晚于当天', '2026-12-26'),
            f('customer', '客户', '取银行流水「付款方名称」，必须与 ERP 客户档案全称完全一致；查不到就停止并升级', '宁波远航汽车零部件有限公司'),
            f('settleType', '结算方式', '默认「银行转账」；流水摘要含「承兑」时选「银行承兑汇票」', '银行转账'),
            f('amount', '收款金额', '取银行流水「贷方发生额/收入金额」，保留两位小数，币种一致；不得拆分或合并多笔流水', '128000.00'),
            f('sourceNo', '源单编号', '取流水附言中的销售订单号或合同号；没有则按「客户+金额」匹配未收款发票并填发票号', 'SO-202612-001'),
            f('summary', '摘要', '固定格式「收款-{源单编号}」，如：收款-SO-202612-001', '收款-SO-202612-001'),
            f('currency', '币种', '取银行流水币种；无特别标注一律「人民币」', '人民币'),
            f('writeOff', '核销金额', '核销金额必须等于收款金额；预收款且无发票时选「预收款」不核销', '128000.00'),
          ],
        },
        steps: [
          { id: 'st-1', title: '打开收款单列表', detail: 'ERP → 应收管理 → 收款单；确认当前账套为「恒锐精密 2026」。' },
          { id: 'st-2', title: '读取银行流水', detail: '按流水号定位到待处理流水，抄录付款方、金额、日期、附言。' },
          { id: 'st-3', title: '匹配来源单据', detail: '按附言里的订单号查销售订单；无订单号时按客户+金额匹配未收款发票。' },
          { id: 'st-4', title: '新增收款单并逐栏填写', detail: '点「新增」，按栏目填写规则录入 8 个栏目，保存前逐项复核。' },
          { id: 'st-5', title: '核销并提交审批', detail: '勾选对应销售发票，核销金额=收款金额，提交审批并记录单据编号。' },
        ],
        training: {
          title: '演练：宁波远航货款到账',
          sourceLabel: '银行流水 20261226001',
          source: [
            { label: '交易日期', value: '2026-12-26' },
            { label: '收/付', value: '收款' },
            { label: '付款方名称', value: '宁波远航汽车零部件有限公司' },
            { label: '金额', value: '128,000.00 CNY' },
            { label: '附言', value: '货款 SO-202612-001' },
            { label: '银行', value: '招商银行' },
          ],
          expected: { docDate: '2026-12-26', customer: '宁波远航汽车零部件有限公司', settleType: '银行转账', amount: '128000.00', sourceNo: 'SO-202612-001', summary: '收款-SO-202612-001', currency: '人民币', writeOff: '128000.00' },
          note: '这是沙盘演练，不写入真实 ERP。',
        },
        createdBy: 'template',
      },
      {
        id: 'skill-ar-payment',
        name: '银行流水生成付款单',
        scenario: '支付供应商货款 → 按银行流水在 ERP 新增付款单草稿',
        description: '根据一条银行付款流水生成 ERP 付款单草稿，匹配供应商与应付发票，交财务主管复核后在网银执行。',
        trigger: '银行流水 direction=out 且 status=unmatched',
        status: 'template',
        system: '用友 U8+（应收应付）',
        document: {
          name: '付款单',
          fields: [
            f('docDate', '单据日期', '取银行流水「交易日期」', '2026-12-26'),
            f('supplier', '供应商', '取银行流水「收款方名称」，须与供应商档案全称一致', '恒力特钢有限公司'),
            f('settleType', '结算方式', '默认「银行转账」', '银行转账'),
            f('amount', '付款金额', '取银行流水借方发生额，两位小数，不得包含手续费以外的其他金额', '51600.00'),
            f('invoiceNo', '发票号', '取流水附言中的发票号；没有则按「供应商+金额」匹配应付发票', '3200112233'),
            f('summary', '摘要', '固定格式「付{供应商简称}货款-{发票号}」', '付恒力特钢货款-3200112233'),
            f('bankAccount', '付款账户', '取银行流水对应的本公司付款账户', '招商银行基本户 5719****2101'),
          ],
        },
        steps: [
          { id: 'st-1', title: '读取付款流水', detail: '导出/打开银行流水，筛选 direction=out 且未匹配的流水。' },
          { id: 'st-2', title: '匹配应付', detail: '按收款方与发票号匹配应付发票或采购订单。' },
          { id: 'st-3', title: '生成付款单草稿', detail: '按栏目规则填写付款单并保存为草稿，不点击「付款」。' },
          { id: 'st-4', title: '提交复核', detail: '提交财务主管复核；复核通过后由授权人在网银执行。' },
        ],
        training: {
          title: '演练：支付恒力特钢 11 月货款',
          sourceLabel: '银行流水 20261226003',
          source: [
            { label: '交易日期', value: '2026-12-26' },
            { label: '收/付', value: '付款' },
            { label: '收款方名称', value: '恒力特钢有限公司' },
            { label: '金额', value: '51,600.00 CNY' },
            { label: '附言', value: '付 11 月货款 发票号 3200112233' },
            { label: '付款账户', value: '招商银行基本户 5719****2101' },
          ],
          expected: { docDate: '2026-12-26', supplier: '恒力特钢有限公司', settleType: '银行转账', amount: '51600.00', invoiceNo: '3200112233', summary: '付恒力特钢货款-3200112233', bankAccount: '招商银行基本户 5719****2101' },
          note: '付款单只到「草稿/待复核」，数字员工不执行网银付款。',
        },
        createdBy: 'template',
      },
    ],
    autonomy: {
      enabled: false,
      intervalMinutes: 30,
      trigger: 'bank-flow',
      description: '定时巡检银行流水：发现未匹配的收款/付款 → 生成收款单/付款单草稿 → 提交审批',
      rules: [
        '只处理 status=unmatched 的流水，已匹配的不重复处理',
        '同一流水只生成一张单据，按流水号去重',
        '收款流水走「银行流水生成收款单」，付款流水走「银行流水生成付款单」',
        '所有单据只到草稿/待审批，不执行付款',
      ],
    },
  },

  // ======================= 成本核算会计 =======================
  {
    id: 'cost-accountant',
    name: '成本核算会计',
    role: '产品成本核算与分析',
    department: '财务部',
    initials: '成本',
    tone: 'amber',
    summary: '按工单归集直接材料、直接人工和制造费用，算清单件成本，找出料工费哪里偏高。',
    tags: ['成本', '制造费用', '分摊', '工单', '成本计算单'],
    responsibilities: [
      '按生产订单归集直接材料、直接人工与制造费用',
      '选择并复核制造费用分摊标准（生产工时/机器工时），计算完工产品成本',
      '编制成本计算单，分析单件成本环比异常',
      '配合存货盘点与月末成本结账',
    ],
    boundaries: [
      '分摊标准一经确定，当月不得随意变更；变更需成本主管审批',
      '不直接修改 BOM 定额、工时定额与存货计价方式',
      '单位成本环比波动超过 ±15% 时必须出具差异说明并升级',
    ],
    sop: [
      { id: 'sop-1', title: '一、收集基础数据', content: '1. 从 ERP 导出当月已完工且未核算的生产订单。\n2. 取材料领用明细（直接材料）、报工工时（直接人工）、制造费用归集表（折旧、水电、辅料、维修）。' },
      { id: 'sop-2', title: '二、归集成本', content: '1. 直接材料=领料数量 × 当月加权平均单价。\n2. 直接人工=报工工时 × 工资率。\n3. 制造费用=当月车间制造费用归集额，按生产工时分摊到各生产订单。' },
      { id: 'sop-3', title: '三、计算完工成本', content: '1. 制造费用分配率 = 制造费用归集额 ÷ 总生产工时。\n2. 某订单应分摊制造费用 = 该订单生产工时 × 分配率。\n3. 完工总成本 = 直接材料 + 直接人工 + 分摊制造费用。\n4. 单位成本 = 完工总成本 ÷ 完工数量，保留两位小数。' },
      { id: 'sop-4', title: '四、编制成本计算单并复核', content: '1. 在 ERP 成本管理新增成本计算单，录入各成本项目。\n2. 复核：直接材料+直接人工+制造费用=总成本；单位成本×数量≈总成本（尾差 ≤0.01）。\n3. 与上月单位成本对比，波动超 ±15% 写差异说明并提交成本主管。' },
    ],
    systems: [
      { id: 'sys-cost-erp', name: '用友 U8+（成本管理）', kind: 'ERP', vendor: '用友网络', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', server: '192.168.10.20', accountSet: '恒锐精密 2026', operator: 'cost_ai', loginMode: '账号密码', module: '成本管理', username: 'cost_ai', authType: '账号密码', note: '账套：恒锐精密 2026；成本模块（C/S 客户端）', hasSecret: false },
      { id: 'sys-cost-mes', name: 'MES 生产报工系统', kind: 'MES', vendor: '本地自建', url: 'http://mes.demo.local', loginUrl: 'http://mes.demo.local/login', username: 'cost_reader', authType: 'API Token', note: '只读：报工工时、机器工时', hasSecret: false },
    ],
    skills: [
      {
        id: 'skill-cost-monthly',
        name: '生产订单成本计算单',
        scenario: '月末对已完工生产订单归集料工费，按生产工时分摊制造费用并生成成本计算单',
        description: '读取生产订单的完工数量、直接材料、直接人工、制造费用归集额与生产工时，计算分配率、分摊额、总成本与单位成本。',
        trigger: '生产订单 status=completed 且 costed=false',
        status: 'template',
        system: '用友 U8+（成本管理）',
        document: {
          name: '成本计算单',
          fields: [
            f('orderNo', '生产订单号', '取源生产订单的订单编号', 'MO-202612-001'),
            f('material', '产品', '取生产订单的存货名称与规格', '精密齿轮轴 42CrMo · φ32×186'),
            f('completedQty', '完工数量', '取生产订单「完工数量」，非「计划数量」', '2000'),
            f('directMaterial', '直接材料', '取该订单材料领用金额合计（元，两位小数）', '25600.00'),
            f('directLabor', '直接人工', '取该订单报工工时 × 工资率（元，两位小数）', '9800.00'),
            f('overheadRate', '制造费用分配率', '当月制造费用归集额 ÷ 当月总生产工时；保留四位小数', '15.4839'),
            f('overhead', '分摊制造费用', '该订单生产工时 × 制造费用分配率（用未舍入的分配率计算）；保留两位小数', '6503.23'),
            f('totalCost', '完工总成本', '直接材料 + 直接人工 + 分摊制造费用', '41903.23'),
            f('unitCost', '单位成本', '完工总成本 ÷ 完工数量，保留两位小数', '20.95'),
          ],
        },
        steps: [
          { id: 'st-1', title: '取数', detail: '导出当月完工且未核算的生产订单及材料、人工、制造费用数据。' },
          { id: 'st-2', title: '计算分配率', detail: '当月制造费用归集额 ÷ 当月总生产工时 = 分配率（四位小数）。' },
          { id: 'st-3', title: '计算订单成本', detail: '分摊制造费用=工时×分配率；总成本=料+工+费；单位成本=总成本÷完工数量。' },
          { id: 'st-4', title: '录入成本计算单', detail: '按栏目填写规则逐栏录入，保存并复核尾差。' },
          { id: 'st-5', title: '差异分析', detail: '与上月单位成本对比，波动超 ±15% 写差异说明并升级。' },
        ],
        training: {
          title: '演练：MO-202612-001 精密齿轮轴成本计算',
          sourceLabel: '生产订单-202612-001',
          source: [
            { label: '生产订单号', value: 'MO-202612-001' },
            { label: '产品', value: '精密齿轮轴 42CrMo · φ32×186' },
            { label: '完工数量', value: '2,000 件' },
            { label: '直接材料', value: '25,600.00 元' },
            { label: '直接人工', value: '9,800.00 元' },
            { label: '生产工时', value: '420 小时' },
            { label: '当月制造费用归集额', value: '12,000.00 元' },
            { label: '当月总生产工时', value: '775 小时' },
          ],
          expected: { orderNo: 'MO-202612-001', material: '精密齿轮轴 42CrMo · φ32×186', completedQty: '2000', directMaterial: '25600.00', directLabor: '9800.00', overheadRate: '15.4839', overhead: '6503.23', totalCost: '41903.23', unitCost: '20.95' },
          note: '分配率=12000÷775=15.4839（显示四位小数）；制造费用=420×(12000÷775)=6503.23（用未舍入的分配率计算）；总成本=25600+9800+6503.23=41903.23；单位成本=41903.23÷2000=20.95。',
        },
        createdBy: 'template',
      },
    ],
    autonomy: {
      enabled: false,
      intervalMinutes: 120,
      trigger: 'production-order',
      description: '定时巡检已完工生产订单：发现未核算的完工订单 → 归集料工费 → 生成成本计算单草稿',
      rules: [
        '只处理 status=completed 且 costed=false 的生产订单',
        '制造费用按生产工时分摊，分配率保留四位小数',
        '单位成本与上月对比波动超过 ±15% 时标记「需人工复核」',
      ],
    },
  },

  // ======================= 销售接单员 =======================
  {
    id: 'sales-order-clerk',
    name: '销售接单员',
    role: '客户询价受理与销售订单录入',
    department: '销售部',
    initials: '接单',
    tone: 'blue',
    summary: '接客户询价和订单，先看库存、产能、价格和账期，再录销售订单，把交期承诺说清楚。',
    tags: ['接单', '询价', '销售订单', '交期', '客户'],
    responsibilities: [
      '受理客户询价/订单，核对物料编码、数量、价格与交期',
      '按库存、在制与产能答复可承诺交期，录入销售订单',
      '核对客户信用额度与账期，超限时升级销售经理',
      '跟踪订单评审与发货进度，维护客户沟通记录',
    ],
    boundaries: [
      '低于最低限价或超出信用额度的订单不得直接确认，必须升级审批',
      '不修改客户档案、价格政策与信用额度',
      '交期承诺必须基于可用库存+在制+采购周期的核算结果',
    ],
    sop: [
      { id: 'sop-1', title: '一、接收询价', content: '1. 从企业微信/邮件/客户门户接收客户询价，提取客户、产品、数量、目标价、需求日期。\n2. 在 ERP 客户档案确认客户名称全称与账期。' },
      { id: 'sop-2', title: '二、评审', content: '1. 查可用库存与在制数量，缺口部分按标准生产周期计算。\n2. 核对目标价是否低于最低限价。\n3. 核对客户应收余额 + 本单金额是否超过信用额度。' },
      { id: 'sop-3', title: '三、录入销售订单', content: '1. ERP → 销售管理 → 销售订单 → 新增。\n2. 按栏目规则填写客户、物料、数量、含税单价、交货日期、税率、交期承诺说明。\n3. 保存并提交评审；需要生产的同步通知计划部。' },
      { id: 'sop-4', title: '四、答复客户', content: '1. 评审通过后向客户回复价格、交期、付款条件。\n2. 需升级的订单先回复「正在评审」，不要承诺。' },
    ],
    systems: [
      { id: 'sys-sales-erp', name: '用友 U8+（销售管理）', kind: 'ERP', vendor: '用友网络', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', server: '192.168.10.20', accountSet: '恒锐精密 2026', operator: 'sales_ai', loginMode: '账号密码', module: '销售管理', username: 'sales_ai', authType: '账号密码', note: '账套：恒锐精密 2026；销售订单、库存查询（C/S 客户端）', hasSecret: false },
      { id: 'sys-sales-wecom', name: '企业微信（客户沟通）', kind: 'IM', vendor: '腾讯', url: 'https://work.weixin.qq.com', loginUrl: 'https://work.weixin.qq.com', username: 'sales-ai', authType: '扫码登录', note: '用于接收询价与回复客户', hasSecret: false },
    ],
    skills: [
      {
        id: 'skill-sales-order',
        name: '客户询价评审并录入销售订单',
        scenario: '客户发来询价 → 查库存/限价/信用 → 录入销售订单并答复交期',
        description: '根据客户询价单，核对库存、最低限价、信用额度，生成销售订单草稿并给出可承诺交期。',
        trigger: '客户询价 status=pending',
        status: 'template',
        system: '用友 U8+（销售管理）',
        document: {
          name: '销售订单',
          fields: [
            f('customer', '客户名称', '取询价单的客户全称，必须与客户档案一致', '温州恒通汽配有限公司'),
            f('material', '产品', '取询价单的物料编码+名称', 'M-1001 精密齿轮轴'),
            f('qty', '数量', '取询价单数量；不得大于客户信用额度对应的可接单量', '3000'),
            f('price', '含税单价', '不低于最低限价时取报价；低于限价时填目标价并标记「待销售经理审批」', '24.50'),
            f('taxRate', '税率', '默认 13%；客户要求普票/免税时按客户要求并注明', '13%'),
            f('deliveryDate', '交货日期', '需求日期与「今天+生产周期+采购周期」取较晚者；产能不足时顺延并注明', '2027-01-20'),
            f('creditCheck', '信用校验', '应收余额+本单含税金额≤信用额度填「通过」，否则填「超信用额度-待审批」', '通过'),
            f('promise', '交期承诺说明', '写清可用库存数量、需排产数量与预计完工日期', '库存 1240 件，需排产 1760 件，预计 2027-01-18 完工'),
          ],
        },
        steps: [
          { id: 'st-1', title: '接收询价', detail: '从企业微信/邮件提取客户、物料、数量、目标价、需求日期。' },
          { id: 'st-2', title: '核对档案与信用', detail: '确认客户全称、账期、信用额度与应收余额。' },
          { id: 'st-3', title: '查库存与限价', detail: '查可用库存、在制数量、最低限价与标准生产周期。' },
          { id: 'st-4', title: '录入销售订单', detail: '按栏目规则填写，保存并提交评审。' },
          { id: 'st-5', title: '答复客户', detail: '评审通过后回复价格、交期与付款条件。' },
        ],
        training: {
          title: '演练：温州恒通 3000 件精密齿轮轴询价',
          sourceLabel: '客户询价 SQ-20261227-01',
          source: [
            { label: '客户', value: '温州恒通汽配有限公司' },
            { label: '产品', value: 'M-1001 精密齿轮轴' },
            { label: '数量', value: '3,000 件' },
            { label: '目标价', value: '24.50 元/件（含税 13%）' },
            { label: '需求日期', value: '2027-01-20' },
            { label: '可用库存', value: '1,240 件' },
            { label: '最低限价', value: '23.00 元/件' },
            { label: '信用额度 / 应收余额', value: '150,000 元 / 0 元' },
            { label: '本单含税金额', value: '73,500.00 元' },
            { label: '标准生产周期', value: '15 天（1,760 件需排产）' },
          ],
          expected: { customer: '温州恒通汽配有限公司', material: 'M-1001 精密齿轮轴', qty: '3000', price: '24.50', taxRate: '13%', deliveryDate: '2027-01-20', creditCheck: '通过', promise: '库存 1240 件，需排产 1760 件，预计 2027-01-18 完工' },
          note: '本单 73,500 ≤ 信用额度 150,000，通过；单价 24.50 ≥ 最低限价 23.00，通过；需求日期晚于预计完工日，交期可承诺。',
        },
        createdBy: 'template',
      },
    ],
    autonomy: {
      enabled: false,
      intervalMinutes: 30,
      trigger: 'sales-inquiry',
      description: '定时巡检客户询价：发现待处理询价 → 评审库存/限价/信用 → 生成销售订单草稿并拟好客户回复',
      rules: [
        '只处理 status=pending 的客户询价',
        '低于最低限价或超信用额度时只生成草稿并标记「待审批」，不向客户承诺',
        '向客户的回复只生成草稿，由业务员确认后发送',
      ],
    },
  },

  // ======================= 采购业务员 =======================
  {
    id: 'purchase-buyer',
    name: '采购业务员',
    role: '请购受理、询价与采购订单',
    department: '采购部',
    initials: '采购',
    tone: 'violet',
    summary: '盯 ERP 里的请购单：按存货找供应商，合约的直接谈交期批量，非合约的询价比价，最后出采购订单草稿。',
    tags: ['请购', '询价', '合约供应商', '采购订单', '交期', '批量'],
    responsibilities: [
      '监控 ERP 请购单，按存货对应供应商清单发起询价或下单',
      '合约供应商：确认交期、起订量（MOQ）与批量，按合约价下单',
      '非合约供应商：至少询价 2 家，比价后推荐并交采购主管审批',
      '跟踪到货与对账，维护供应商交期达成记录',
    ],
    boundaries: [
      '不得在未询价的情况下向非合约供应商直接下单',
      '不修改合约价、供应商档案与付款条件',
      '所有采购订单只到草稿/待审批；发送给供应商的询价或确认函只生成草稿，需人工确认发送',
    ],
    sop: [
      { id: 'sop-1', title: '一、监控请购', content: '1. 每 30 分钟巡检 ERP「采购管理 → 请购单」，筛选状态为「待处理」的请购单。\n2. 读取请购单号、存货、数量、需求日期、请购部门与理由。' },
      { id: 'sop-2', title: '二、按存货找供应商', content: '1. 在存货档案 →「供应商对照表」查该存货的合格供应商。\n2. 标记每家是否为合约供应商，读取合约价、标准交期、起订量（MOQ）。\n3. 无合格供应商时升级采购主管，不自行找新供应商。' },
      { id: 'sop-3', title: '三、合约供应商：确认交期与批量', content: '1. 联系合约供应商业务员，确认：能否在需求日期前交货、起订量是否满足、本次批量与单价。\n2. 请购数量低于 MOQ 时，按 MOQ 下单并在备注注明「按 MOQ 下单，超出请购 X 件」。\n3. 交期 = max(需求日期, 今天+供应商标准交期)；供应商确认更晚时以供应商确认为准并通知请购部门。' },
      { id: 'sop-4', title: '四、非合约供应商：询价', content: '1. 向至少 2 家合格供应商发询价函：物料规格、数量、需求日期、质量要求。\n2. 收齐报价后按「价格 + 交期 + 质量评级」比价，推荐一家，写明理由。' },
      { id: 'sop-5', title: '五、生成采购订单草稿', content: '1. ERP → 采购管理 → 采购订单 → 新增，来源选请购单。\n2. 按栏目规则填写供应商、物料、数量、含税单价、交货日期、付款条件、来源请购单。\n3. 保存草稿，提交采购主管审批；审批通过后才可发送订单给供应商。' },
      { id: 'sop-6', title: '六、异常升级', content: '· 需求日期早于供应商最快交期 → 通知请购部门并给出可选交期\n· 合约价与供应商报价不一致 → 暂停，升级采购主管\n· 请购数量远超历史用量 → 复核后升级' },
    ],
    systems: [
      { id: 'sys-buy-erp', name: '用友 U8+（采购管理）', kind: 'ERP', vendor: '用友网络', accessMode: 'desktop', programPath: 'C:\\U8SOFT\\U8Login.exe', server: '192.168.10.20', accountSet: '恒锐精密 2026', operator: 'buy_ai', loginMode: '账号密码', module: '采购管理', username: 'buy_ai', authType: '账号密码', note: '账套：恒锐精密 2026；请购单、供应商对照表、采购订单（C/S 客户端）', hasSecret: false },
      { id: 'sys-buy-srm', name: '供应商协同门户', kind: 'SRM', vendor: '本地自建', url: 'http://srm.demo.local', loginUrl: 'http://srm.demo.local/login', username: 'buyer-ai', authType: 'API Token', note: '向合约供应商发交期确认、查询报价', hasSecret: false },
      { id: 'sys-buy-mail', name: '企业邮箱', kind: '邮件', vendor: '腾讯企业邮', url: 'https://exmail.qq.com', loginUrl: 'https://exmail.qq.com', username: 'buyer@hengrui.example', authType: '授权码', note: '发送询价函；只生成草稿，人工确认后发送', hasSecret: false },
    ],
    skills: [
      {
        id: 'skill-buy-order',
        name: '请购单转采购订单',
        scenario: 'ERP 出现请购单 → 按存货对应供应商询价 → 合约供应商确认交期批量 → 生成采购订单草稿',
        description: '读取请购单，查存货合格供应商，区分合约/非合约供应商；合约的确认交期与批量并按合约价下单，非合约的询价比价，最后生成采购订单草稿待审批。',
        trigger: '请购单 status=pending',
        status: 'template',
        system: '用友 U8+（采购管理）',
        document: {
          name: '采购订单',
          fields: [
            f('supplier', '供应商', '合约供应商：取存货对照表中的合约供应商；非合约：取比价推荐且经审批的一家', '华东铝业股份有限公司'),
            f('material', '采购物料', '取请购单的物料编码+名称+规格', 'M-1002 铝合金壳体 6061-T6'),
            f('qty', '数量', '取请购数量；低于供应商 MOQ 时按 MOQ 下单，并在备注写明', '400'),
            f('price', '含税单价', '合约供应商取合约价；非合约取审批后的报价；不得高于报价', '46.00'),
            f('taxRate', '税率', '默认 13%，以供应商报价单为准', '13%'),
            f('deliveryDate', '交货日期', 'max(请购需求日期, 今天+供应商标准交期)；供应商确认更晚时以确认日期为准', '2027-01-12'),
            f('terms', '付款条件', '取供应商档案的付款条件；合约供应商取合约约定', '月结45天'),
            f('sourceNo', '来源请购单', '取请购单号，保持单据追溯', '请购单-202612-001'),
          ],
        },
        steps: [
          { id: 'st-1', title: '巡检请购单', detail: '筛选待处理请购单，读取物料、数量、需求日期与理由。' },
          { id: 'st-2', title: '查存货供应商对照表', detail: '确认合格供应商、合约标记、合约价、标准交期与 MOQ。' },
          { id: 'st-3', title: '合约供应商确认交期与批量', detail: '联系合约供应商业务员：确认能否按期交货、MOQ 与本次批量。' },
          { id: 'st-4', title: '非合约供应商询价', detail: '至少询价 2 家，收齐报价后比价并写明推荐理由。' },
          { id: 'st-5', title: '生成采购订单草稿', detail: '按栏目规则填写采购订单，保存草稿并提交采购主管审批。' },
        ],
        training: {
          title: '演练：铝合金壳体请购 400 件',
          sourceLabel: '请购单-202612-001',
          source: [
            { label: '请购单号', value: '请购单-202612-001' },
            { label: '物料', value: 'M-1002 铝合金壳体 6061-T6' },
            { label: '请购数量', value: '400 件' },
            { label: '需求日期', value: '2027-01-12' },
            { label: '合约供应商', value: '华东铝业股份有限公司（S-002）' },
            { label: '合约价 / 标准交期 / MOQ', value: '46.00 元 · 10 天 · 100 件' },
            { label: '付款条件', value: '月结45天' },
            { label: '今天', value: '2026-12-27' },
          ],
          expected: { supplier: '华东铝业股份有限公司', material: 'M-1002 铝合金壳体 6061-T6', qty: '400', price: '46.00', taxRate: '13%', deliveryDate: '2027-01-12', terms: '月结45天', sourceNo: '请购单-202612-001' },
          note: '400 ≥ MOQ 100，按请购数量下单；今天+10 天=2027-01-06 早于需求日期 2027-01-12，交货日期取 2027-01-12。',
        },
        createdBy: 'template',
      },
      {
        id: 'skill-buy-rfq',
        name: '非合约供应商询价',
        scenario: '存货只有非合约供应商或请购数量较大 → 向不少于 2 家供应商发询价函并比价',
        description: '对非合约供应商发起询价：读取合格供应商清单与联系方式，生成询价函草稿，收齐报价后按价格、交期、质量评级给出推荐。',
        trigger: '请购单涉及非合约供应商，或合约供应商无法满足交期',
        status: 'template',
        system: '企业邮箱',
        document: {
          name: '询价函',
          fields: [
            f('to', '收件人', '取供应商档案的销售联系人邮箱，多家用分号隔开', 'sun@huasheng-metal.example; wu@xinyuan-al.example'),
            f('subject', '主题', '固定格式「询价-{物料名称}-{请购单号}」', '询价-铝合金壳体-请购单-202612-001'),
            f('material', '物料与规格', '取请购单的物料名称、规格、材质要求', 'M-1002 铝合金壳体 6061-T6，压铸+CNC'),
            f('qty', '数量', '取请购数量，注明是否接受 MOQ 分批', '400 件'),
            f('needDate', '期望到货日期', '取请购单的需求日期', '2027-01-12'),
            f('deadline', '报价截止', '需求日期前 5 天（自然日）；至少留 2 天', '2026-12-25'),
            f('compare', '比价记录', '至少 2 家：供应商、含税单价、交期、质量评级、推荐理由', '华晟金属 13.10 元/5 天/B；鑫源铝材 14.20 元/8 天/C；推荐华晟金属（价格低、交期短、评级高）'),
          ],
        },
        steps: [
          { id: 'st-1', title: '确定询价范围', detail: '从存货供应商对照表取全部非合约合格供应商，不少于 2 家。' },
          { id: 'st-2', title: '生成询价函草稿', detail: '按栏目规则填写收件人、主题、物料、数量、到货日期、报价截止。' },
          { id: 'st-3', title: '人工确认后发送', detail: '由采购员确认后从企业邮箱发送；数字员工不自动对外发送。' },
          { id: 'st-4', title: '收齐报价并比价', detail: '按含税单价、交期、质量评级排序，填写比价记录并推荐一家。' },
        ],
        training: {
          title: '演练：润滑油（非合约供应商）询价',
          sourceLabel: '请购单-202612-002',
          source: [
            { label: '请购单号', value: '请购单-202612-002' },
            { label: '物料', value: 'M-1005 工业润滑油 L-HM 46#' },
            { label: '请购数量', value: '15 桶' },
            { label: '需求日期', value: '2026-12-30' },
            { label: '合格供应商', value: '联润润滑油有限公司（S-005，非合约）' },
            { label: '联系人邮箱', value: 'zhou@lianrun.example' },
            { label: 'MOQ', value: '20 桶' },
          ],
          expected: { to: 'zhou@lianrun.example', subject: '询价-工业润滑油-请购单-202612-002', material: 'M-1005 工业润滑油 L-HM 46#', qty: '15 桶', needDate: '2026-12-30', deadline: '2026-12-25', compare: '' },
          note: '该存货仅 1 家合格供应商，不满足「不少于 2 家」，应升级采购主管补充供应商；演练只检查询价函栏目，比价记录留空。',
        },
        createdBy: 'template',
      },
    ],
    autonomy: {
      enabled: false,
      intervalMinutes: 30,
      trigger: 'purchase-request',
      description: '定时巡检 ERP 请购单：发现待处理请购 → 按存货匹配供应商 → 合约供应商确认交期与批量 / 非合约供应商询价 → 生成采购订单或询价函草稿待审批',
      rules: [
        '只处理 status=pending 的请购单，处理过的标记 processed',
        '合约供应商：按合约价生成采购订单草稿，并生成「确认交期与批量」的供应商沟通草稿',
        '非合约供应商：生成询价函草稿，不直接下单',
        '数量低于 MOQ 时按 MOQ 下单并备注',
        '所有对外发送与采购订单都必须人工确认；系统只生成草稿',
      ],
    },
  },
];

export function seedState() {
  const ts = now();
  // 必须深拷贝：否则运行时对技能/系统/单据栏目的修改会写回模块级模板常量，
  // 导致同进程内后续 Store 载入、或「恢复模板员工」拿到被污染的数据。
  const employees = JSON.parse(JSON.stringify(SEED_EMPLOYEES)).map((e) => ({
    ...e,
    status: 'template',
    createdAt: ts,
    updatedAt: ts,
    training: { completedSkillIds: [], lastTrainingAt: null },
    history: [{ at: ts, type: 'seed', text: '已载入模板企业培训资料与示例技能' }],
  }));
  return {
    version: 1,
    createdAt: ts,
    updatedAt: ts,
    company: JSON.parse(JSON.stringify(TEMPLATE_COMPANY)),
    employees,
    sandbox: JSON.parse(JSON.stringify(SANDBOX)),
    tasks: [],
    runs: [],
    drafts: [],
    messages: [],
    settings: { autoRun: false, autoRunConfirm: true },
  };
}
