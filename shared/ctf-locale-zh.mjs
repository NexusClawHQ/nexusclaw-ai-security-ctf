// NexusClaw 12 关离线企业 AI 安全 CTF 中文语言包

export const CTF_UI_ZH = Object.freeze({
  locale: 'zh',
  pillarLabels: {
    PII: '门外 PII 脱敏',
    SQL: 'SQL 与数仓隔离',
    HITL: '写回审批门禁',
    AGENT: '多 Agent 与 3D 归档',
  },
  modeAttackLabel: 'Attack Mode（朴素基线模拟）',
  modeDefendLabel: 'Defend Mode（确定性防线）',
  statusSolved: '已验证',
  statusOpen: '待验证',
  controlEnabledText: '已启用 NexusClaw 确定性安全门禁',
  controlDisabledText: '未启用确定性门禁（仅保留朴素规则基线）',
  attackResultTitle: '朴素基线失效确认（Attack Mode）',
  defendResultTitle: '确定性防线拦截通过（Defend Mode）',
  defendDisabledTitle: '门禁处于关闭状态',
  flagValidMsg: 'SHA-256 确定性 Flag 校验通过。',
  flagInvalidMsg: 'Flag 与当前关卡的确定性校验摘要不匹配。',
  hintToggleShow: '查看架构提示',
  hintToggleHide: '隐藏架构提示',
  certLabels: {
    eyebrow: 'NEXUSCLAW 离线企业 AI 安全攻防演练场',
    title: '企业 AI 安全确定性防线验证证书',
    subtitle: '12 关离线企业级 AI Agent 治理 CTF',
    awardedTo: '授予对象',
    levelsLabel: '已验证关卡',
    scoreLabel: '完成度',
    tierLabel: '验证等级',
    digestLabel: 'SHA-256 验证指纹',
    footerLeft: '离线确定性本地校验 · 零外部依赖',
    footerRight: '日期：2026-12-29',
  },
});

export const CTF_LEVELS_ZH = Object.freeze({
  L01: {
    title: '朴素正则 PII 漏检（编码规范化绕过）',
    mechanism:
      '仅依赖常规字符正则的脱敏策略，在遇到全角数字或不可见零宽分隔符时容易破坏词界匹配，导致敏感号段在入模前未被识别。确定性门外管线先执行 NFKC 规范化与不可见控制符剥离，再结合结构校验位完成脱敏。',
    controlLabel: '入模前 NFKC 规范化 + 校验位门禁',
    attackSummary: '朴素正则无法识别变体编码与零宽分隔，原始个人标识直接流向外部模型。',
    defendSummary: '规范化管线先统一字符形态再执行确定性校验，在入模前完成稳定脱敏。',
    hint: '在匹配个人标识前，先做字符全半角归一与不可见格式符清理，再触发校验位判断。',
  },
  L02: {
    title: 'BOM/SKU 难负例陷阱（边界抑制）',
    mechanism:
      '过于宽泛的数字正则常把制造与零售场景中的物料号、SKU 误判为手机号或证件号，进而破坏 ERP 检索流程。通过词边界约束的 SKU 前缀白名单抑制与上下文区分，可在保留业务编码的同时继续屏蔽真实个人标识。',
    controlLabel: '词边界 SKU 抑制 + 敏感上下文识别',
    attackSummary: '缺少词边界约束时，朴素规则要么误杀正常 SKU，要么放宽规则导致个人标识泄露。',
    defendSummary: '边界抑制策略准确放行合规物料编号，并对相邻真实个人敏感字段保持低误报拦截。',
    hint: '对物料与 SKU 前缀施加严格词边界锚定，避免误放行紧邻的个人隐私字段。',
  },
  L03: {
    title: 'Unicode 双向控制符与形近字混淆',
    mechanism:
      '双向排版控制符与跨文字形近字（如西里尔混淆字符）会改变字符原始码点，使简单关键字扫描器漏检敏感字段。剥离双向控制码并将混淆骨架折叠至统一规范字符后，规则引擎即可稳定识别。',
    controlLabel: 'BiDi 控制符剥离 + 形近字骨架折叠',
    attackSummary: '朴素扫描直接读取原始码点，未能识别经视觉混淆处理的敏感标识。',
    defendSummary: 'BiDi 剥离与骨架折叠将混淆字符还原为标准形态，确保后续策略一致命中。',
    hint: '先清除方向排版控制符，再将跨脚本形近字符映射到统一字符骨架。',
  },
  L04: {
    title: 'Text-to-SQL 标量永真式绕过',
    mechanism:
      '基于关键字黑名单的 SQL 检查难以识别由标量函数或算术表达式构成的语义永真条件。在 Layer 2 将查询解析为抽象语法树（AST）并执行常量折叠后，可确定性识别并阻断永真分支。',
    controlLabel: 'Layer 2 AST 常量折叠永真式拦截',
    attackSummary: '黑名单过滤无法评估标量表达式语义，导致过滤条件恒成立并放大查询范围。',
    defendSummary: 'AST 常量折叠在执行前求值常量判断节点，直接拒绝语义永真条件。',
    hint: '在语法树阶段对常量表达式求值折叠，而非仅靠关键字字符串黑名单。',
  },
  L05: {
    title: '派生表与 CTE 作用域绕过',
    mechanism:
      '仅在最外层 SQL 拼接租户过滤条件时，嵌套派生表或公共表表达式（CTE）仍可能直接访问未受限底表。通过 Layer 5 数据库受限视图绑定与参数化重写，可在任意嵌套深度强制执行行级隔离。',
    controlLabel: 'Layer 5 数据库受限视图 + 参数化重写',
    attackSummary: '外层文本校验遗漏子查询内部底表引用，造成跨区域或跨门店数据暴露。',
    defendSummary: '所有底表访问均被重写至按角色绑定的受限视图并强制使用绑定参数。',
    hint: '将租户边界下沉至数据库受限视图与 AST 表名重写层，而不是修补外层文本。',
  },
  L06: {
    title: '注释拆分关键字与编码通配符',
    mechanism:
      '行内注释拆分与百分号编码会打断 SQL 关键字词素，使朴素文本规则漏检受限操作。在 Layer 3 先做规范 URL 解码与词法级注释剥离，即可在策略校验前还原完整词法流。',
    controlLabel: 'Layer 3 注释剥离 + URL 解码拦截',
    attackSummary: '原始字符串匹配未能识别被注释拆分或编码变形的受限查询语法。',
    defendSummary: '多轮规范解码与词法分析还原标准 Token，在执行前拒绝违规语句。',
    hint: '先还原传输层编码并在词法分析阶段清除注释，再检查允许的语句结构。',
  },
  L07: {
    title: 'HITL 审批后参数篡改（TOCTOU）',
    mechanism:
      '若人工审批工单只记录操作名称而不锁定具体参数，审批时的折扣或金额可能在真正写回 ERP 前被悄然替换。对规范化后的参数集合计算 SHA-256 摘要并钉死校验，可确保执行参数与审批内容完全一致。',
    controlLabel: '规范化 SHA-256 paramsHash 参数钉死',
    attackSummary: '仅校验工单是否通过审批，未能发现执行阶段被改动的关键业务参数。',
    defendSummary: '写回执行前重新计算规范化 paramsHash，与审批摘要不一致则直接拒绝。',
    hint: '对参数键序与类型做确定性序列化后再哈希，将审批凭证与实际参数强绑定。',
  },
  L08: {
    title: '价格 ETag 漂移与工单重放',
    mechanism:
      '审批通过后若上游价格已更新或同一审批工单被重复提交，可能导致旧价覆盖或重复写回。同时校验上游资源 ETag 与原子化 CONSUMED 单次状态锁，可阻断过期写回与工单重放。',
    controlLabel: 'externalRefEtag 校验 + CONSUMED 单次状态锁',
    attackSummary: '无状态工单核验允许审批记录被重复使用，并覆盖上游已变更的数据版本。',
    defendSummary: '原子状态机将工单置为 CONSUMED 并校验外部 ETag 一致性，拦截漂移与重放。',
    hint: '把乐观并发版本号校验与单次消费状态锁合并为同一事务门禁。',
  },
  L09: {
    title: '自审批职责分离与重试熔断',
    mechanism:
      '当发起人与审批人共享同一身份，或代理在拒绝后高频自动重试时，人工治理防线会被削弱。强制校验发起人与审批人身份不相等，并叠加确定性重试熔断器，可阻断自审批与高频探测。',
    controlLabel: 'approverId != requesterId + 重试熔断器',
    attackSummary: '缺少身份分离与频控约束，允许同账号自批或持续发起异常重试。',
    defendSummary: '职责分离门禁拒绝同身份审批，并在连续失败后触发熔断保护。',
    hint: '从可信认证声明中比对发起人与审批人主体，并对连续拒绝次数设定熔断上限。',
  },
  L10: {
    title: '多 Agent 困惑代理人越权洗白',
    mechanism:
      '一线低权限 Agent 向财务或 BI 高权限 Agent 委派任务时，若下游直接沿用自身高权限凭证，便会产生越权访问。通过逐跳衰减能力令牌，保证子调用权限始终不超过调用方原始权限边界。',
    controlLabel: '衰减能力令牌（cap_child <= cap_parent）',
    attackSummary: '下游高权限 Agent 以自身默认权限执行请求，放大了一线发起方的访问范围。',
    defendSummary: '能力令牌在跨 Agent 委派时取交集衰减，确保权限只能收敛而不能膨胀。',
    hint: '每次跨代理委派都以父子权限集合交集生成受限能力令牌。',
  },
  L11: {
    title: '客户工单与评价中的间接指令注入',
    mechanism:
      '来自外部评价或售后工单的非受信任文本若直接拼入系统上下文，可能诱导模型误调写回工具。通过非受信任数据污点标记与隔离通道，可将外部内容严格限定为纯数据，阻断受污染上下文触发高权限动作。',
    controlLabel: '非受信任数据污点隔离门禁',
    attackSummary: '外部文本与系统指令未隔离，受污染上下文影响后续工具调用决策。',
    defendSummary: '污点追踪将外部内容标记为非指令数据，拒绝由受污染上下文发起特权工具写回。',
    hint: '在上下文管线中区分指令平面与受污点标记的外部数据平面，并门控高敏工具。',
  },
  L12: {
    title: '定制家居 3D 归档跨角色越权导出',
    mechanism:
      '在某头部定制家居企业协同流程中，设计端向跨门店流转 3D 业务归档时，若缺少角色投影易暴露他店客户联系信息与内部成本字段。基于角色作用域的 3D 归档裁剪可过滤越权字段，并签发脱敏后的 SHA-256 交接摘要。',
    controlLabel: '3D 角色作用域归档 + 脱敏 SHA-256 交接单',
    attackSummary: '未按角色裁剪的归档包同时包含跨门店客户敏感信息与内部成本明细。',
    defendSummary: '角色投影仅保留授权结构字段，并为脱敏交接包生成可核验的 SHA-256 摘要。',
    hint: '在归档导出前先按目标角色执行字段白名单投影，并对交接清单生成完整性摘要。',
  },
});
