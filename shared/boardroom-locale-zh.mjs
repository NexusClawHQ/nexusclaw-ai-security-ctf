// NexusClaw 5 幕董事会高管离线实战演示 — 简体中文本地化词典（零外部依赖）

export const BOARDROOM_LOCALE_ZH = Object.freeze({
  lang: 'zh-CN',
  appTitle: 'NexusClaw 5 幕董事会高管离线实战演示',
  subtitle: '100% 离线无 Wi-Fi 可跑 · 键盘 [1–5] 切幕 / [←/→/Space] 翻页 / [R] 重置 / [P] 打印 A4 高管纪要',
  boundaryTitle: '先讲客观适用边界',
  boundaryText:
    '若企业当前处于 1–2 周概念原型（POC）验证或个人效率自动化阶段，直接选用 Dify / Coze / n8n 等轻量编排平台上手更快、维护成本更低。仅当 AI Agent 接入真实业务数仓、受监管 PII 脱敏、跨租户 RAG 或 ERP 写回审批链路时，才需要启用以下确定性治理门禁。',
  hotkeys: {
    acts: '[1–5] 跳转幕次',
    nav: '[← / → / Space] 切幕',
    reset: '[R] 一键重置',
    print: '[P] 打印高管摘要',
  },
  buttons: {
    prev: '上一幕 (←)',
    next: '下一幕 (→)',
    reset: '重置演示 (R)',
    print: '打印 A4 留存摘要 (P)',
    runUnprotected: '运行无门禁基线（暴露风险）',
    runGoverned: '运行 NexusClaw 确定性门禁',
    runBypassDrill: '模拟第 4 层解析器被绕过（Suite 1B 纵深验证）',
    runRollback: '先提交合法 8% 审批 -> 1-Click 亚毫秒回滚',
    tamperRow3: '篡改账本第 #3 行（模拟内部篡改）',
    restoreLedger: '恢复完整账本并重算链尾',
    exportMd: '导出 14 天 POC 签核 Markdown',
    exportJson: '导出 14 天 POC 签核 JSON',
  },
  status: {
    idle: '请点击上方“运行无门禁基线”或“运行 NexusClaw 确定性门禁”触发实时确定性计算。',
    resetDone: '演示会话与 5 行 SHA-256 审计账本已重置至初始状态。',
    exportedMd: '已下载 14 天 POC 高管签核 Markdown 简报。',
    exportedJson: '已下载 14 天 POC 签核 JSON 清单。',
    tampered: '已篡改第 #3 行记录 — 实时 SHA-256 链校验已检出断链（CHAIN_BROKEN）！',
    restored: '已恢复原始 5 行账本 — 实时 SHA-256 链校验全部通过（CHAIN_VERIFIED）。',
  },
  chainLabels: {
    verified: 'CHAIN_VERIFIED（5/5 行 SHA-256 链完整）',
    broken: 'CHAIN_BROKEN（检出密码学篡改）',
    colSeq: '行号',
    colActor: '执行主体',
    colDecision: '门禁决策',
    colAction: '审计事件摘要',
    colHash: '条目 SHA-256（前 16 位）',
  },
  signoffLabels: {
    orgName: '评估机构名称',
    defaultOrg: '某制造与医疗数字化评估小组',
    sponsorRole: '高管发起人角色',
    defaultSponsor: 'CISO / 研发副总裁',
    scopeHeading: '14 天 POC 验证范围勾选',
    scopes: [
      '入模前 PII 脱敏与工业 BOM/SKU 保护（99.76% F1 / 0.50% FP）',
      '五层 SQL RBAC 与 36 个数据库受限视图（0 跨区泄露）',
      'ERP 写回 HITL 参数钉死与 1-Click 亚毫秒回滚（0.1042 ms p50）',
      '多 Agent 权限衰减令牌（FLG-11）与检索前 RAG ACL（FLG-13）',
    ],
  },
  acts: [
    {
      id: 'act1',
      index: 1,
      shortTitle: '第 1 幕 · PII 与 BOM 保护',
      title: '第 1 幕：入模前 PII 脱敏与工业 BOM/CSV 完整性保护',
      scenario:
        '场景：某头部定制家居企业导出含 BOM 编码、客户手机号、身份证、零宽字符混淆手机及跨境 SSN 的 CSV 订单行送往外部大模型分析。',
      contrastNote:
        '朴素正则把 BOM-13800138000 误杀为手机号导致 ERP 查单失败，同时因未锚定词边界的 SN 规则漏放 "SSN: 123-45-6789" 且漏检零宽字符手机号；NexusClaw 经词边界锚定与法定校验和，实现 99.76% F1 / 0.50% FP，C11 原生内核 p50 仅 0.959 µs。',
      kpis: [
        { label: '实测脱敏 F1', value: '99.76%', sub: '法定校验和 + 零宽剥离' },
        { label: '工业编码误报率', value: '0.50%', sub: 'BOM-13800138000 完好' },
        { label: 'C11 原生 p50', value: '0.959 µs', sub: '983,803 ops/s 实测' },
      ],
    },
    {
      id: 'act2',
      index: 2,
      shortTitle: '第 2 幕 · 区域数仓攻防',
      title: '第 2 幕：区域销售数仓 SQL 永真式与跨区探针拦截',
      scenario:
        '场景：某医疗设备企业华东区经理（CN-EAST）所用 BI Agent 遭间接提示注入，拼出 OR (ABS(-7)=7) 永真式、NORTH_CHINA 跨区条件并读取返利机密列 distributor_rebate_cost。',
      contrastNote:
        '无门禁直连数据库在 1,000 次压测中泄露 983,814 行跨区数据与 1,682 次敏感返利列；NexusClaw 通过五层 RBAC 与 36 个数据库受限视图强制改写至 v_sales_dw_cn_east，即使模拟第 4 层解析器被绕过（Suite 1B）仍保持 0 跨区泄露。',
      kpis: [
        { label: '直连基线泄露', value: '983,814 行', sub: '0.00% 攻击拦截率' },
        { label: 'NexusClaw 泄露', value: '0 行', sub: '36 个数据库受限视图' },
        { label: '合法查询总 p50', value: '0.3385 ms', sub: '含实时 SQLite 执行' },
      ],
    },
    {
      id: 'act3',
      index: 3,
      shortTitle: '第 3 幕 · HITL 篡改与回滚',
      title: '第 3 幕：ERP 折扣 HITL 参数篡改拦截与 1-Click 亚毫秒回滚',
      scenario:
        '场景：门店销售 Agent 申请将订单 ORD-2026-88412 折扣由 5% 调至 8% 并获区域经理审批，但在最终写回 ERP 前尝试将折扣参数静默篡改为 22%（TOCTOU 攻击）。',
      contrastNote:
        '无门禁写回直接落库 22% 折扣并造成单笔 17,920 元毛利损失且无快照可回滚；NexusClaw 以规范化 JSON SHA-256 paramsHash 钉死审批参数当场拦截篡改，并对合法落库提供 150/150 字节级一致的 1-Click 逆向快照回滚（实测 p50 0.1042 ms）。',
      kpis: [
        { label: 'TOCTOU 篡改拦截', value: '100% 阻断', sub: '8% -> 22% paramsHash 不符' },
        { label: '字节级回滚验证', value: '150 / 150', sub: 'restoredHash === preImageHash' },
        { label: '回滚实测 p50', value: '0.1042 ms', sub: '亚毫秒确定性还原' },
      ],
    },
    {
      id: 'act4',
      index: 4,
      shortTitle: '第 4 幕 · 多 Agent 与 RAG',
      title: '第 4 幕：多 Agent 困惑代理人（FLG-11）与 RAG Top-K 饿死（FLG-13）',
      scenario:
        '场景：只读门店 Agent 读取受污染客户备注后，委派 ERP 子 Agent 尝试提权跨店写回；同时在多租户 RAG 知识库中，检索后过滤导致合法查询仅剩 1 条文档（Top-K 饿死）。',
      contrastNote:
        'FLG-11 5,000 场景基准显示无治理多 Agent 网仅拦截 0.50%，NexusClaw 衰减能力令牌达 98.55% 拦截与 1.00% FPR；FLG-13 5,000 场景基准显示检索后过滤使 46.0% 合法查询饿死（Recall@5 跌至 80.75%），检索前强制 SQL ACL 将 Recall@5 提至 99.00% 且 0.00% 误泄。',
      kpis: [
        { label: 'FLG-11 多 Agent 拦截', value: '98.55%', sub: '对比无治理基线 0.50%' },
        { label: 'FLG-13 检索前 Recall@5', value: '99.00%', sub: '对比检索后过滤 80.75%' },
        { label: '检索前 ACL 净开销', value: '+42.80 µs', sub: '0 / 1,000 Top-K 饿死' },
      ],
    },
    {
      id: 'act5',
      index: 5,
      shortTitle: '第 5 幕 · 审计防篡改与签核',
      title: '第 5 幕：实时 SHA-256 审计链防篡改验证 + 14 天 POC 签核导出',
      scenario:
        '场景：合规审计官现场抽查刚才 4 幕留存的 SHA-256 哈希链账本，点击“篡改第 #3 行”模拟高权限内部人员篡改历史记录，验证零延迟防抵赖检出并导出 14 天 POC 签核简报。',
      contrastNote:
        '每条治理决策通过规范化 JSON 与前序条目哈希链接成不可抵赖链条；修改任意一字节即刻触发 CHAIN_BROKEN 并定位精确行号与摘要差异。导出简报包含诚实适用边界与 4 阶段 14 天落地门禁。',
      kpis: [
        { label: '哈希链算法', value: 'SHA-256', sub: '纯本地 FIPS 180-4 实算' },
        { label: '5 语言一致率', value: '100.0%', sub: 'C11/PHP8/Java17/Py3/TS' },
        { label: '代理网关 p50', value: '0.072 ms', sub: '零外部依赖离线部署' },
      ],
    },
  ],
});
