// NexusClaw Tool #20: Enterprise AI Governance 90-Day Rollout Master Planner (Core Engine)
// Zero external dependencies, deterministic 3-phase mapper, XML-valid 760x360 Vector SVG, Markdown & JSON exporters.

export const DEPLOYMENT_STAGES = {
  poc_1_2_weeks: {
    id: 'poc_1_2_weeks',
    label: '1–2 周内部 POC / 概念验证（poc_1_2_weeks）',
    shortLabel: 'POC (1–2 Weeks)',
    isPocLightweightRecommended: true,
    rolloutMode: 'LIGHTWEIGHT_POC_GATE',
    recommendedHeadline: '建议现阶段单独使用 Dify / Coze / n8n 轻装验证，暂不引入重型治理底座',
    recommendedGuidance:
      '若团队当前仅在 1–2 周内验证业务可行性、使用脱敏模拟数据或仅限个人/小团队内部试用，直接用 Dify / Coze / n8n 快速交付原型效率最高、心智负担最低。仅当项目跨越下述 4 条“毕业门禁”（接入真实客户 PII、跨区域/多租户数仓或 RAG 隔离、ERP/资金写回审批、共享企业 API/GPU 预算）时，再启动第 15–90 天生产治理路线。',
    effortEstimate: '0.5–1 人周（仅校验毕业门禁）',
    targetSlo: 'POC 阶段零重型依赖；毕业前完成 4 项生产准入核对',
  },
  single_bu_production: {
    id: 'single_bu_production',
    label: '单业务线生产上线（single_bu_production）',
    shortLabel: 'Single-BU Production',
    isPocLightweightRecommended: false,
    rolloutMode: 'SINGLE_BU_HARDENED',
    recommendedHeadline: '单业务线确定性治理落地：14 天完成基线门禁，45 天完成灰度切流，90 天沉淀标准审计包',
    recommendedGuidance:
      '适用于单个核心业务域进入生产（如某头部定制家居企业 3D 售后归档，或某医疗设备企业区域数仓商业分析），重点聚焦入模前 PII 脱敏（保留 BOM/SKU 零误杀）、受限视图隔离与高危写回 SHA-256 审批。',
    effortEstimate: '2–3 名工程师（跨 90 天分阶段并行）',
    targetSlo: 'PII F1 >= 99.5% · 合法业务误杀 < 1% · 写回 100% 可回滚',
  },
  multi_region_enterprise: {
    id: 'multi_region_enterprise',
    label: '多区域 / 多业务线企业规模化（multi_region_enterprise）',
    shortLabel: 'Multi-Region Enterprise',
    isPocLightweightRecommended: false,
    rolloutMode: 'MULTI_REGION_SCALE',
    recommendedHeadline: '跨区域多业务线规模化治理：统一多语言运行时一致性、FinOps 预算熔断与 SIEM 审计取证',
    recommendedGuidance:
      '适用于跨大区/跨国业务线并行推进，需在多套运行时与编排框架之间维持 100% 策略判定一致，并对接企业 SOC/SIEM 与 CFO FinOps 预算中心。',
    effortEstimate: '平台安全团队 + 业务线架构师联合交付（90 天）',
    targetSlo: '跨运行时 100% 策略一致 · DoW 熔断拦截 >= 98.6% · SIEM 0 篡改漏报',
  },
  global_airgapped_regulated: {
    id: 'global_airgapped_regulated',
    label: '全球气隙 / 高合规受监管专有域（global_airgapped_regulated）',
    shortLabel: 'Global Air-Gapped Regulated',
    isPocLightweightRecommended: false,
    rolloutMode: 'AIRGAPPED_REGULATED_ENCLAVE',
    recommendedHeadline: '高合规气隙专有域治理：零外网出流、C11/C++20 原生内核与四重国际标准审计签收',
    recommendedGuidance:
      '适用于汽车 Tier-1、半导体 OSAT、跨境金融与跨国受监管制造研发内网，要求完全离线（deny_all 出网）、零第三方依赖供应链审查、亚微秒本地判定与完整审计证据包。',
    effortEstimate: '安全合规架构组 + SI 交付伙伴联合签收（90 天）',
    targetSlo: '0 外网出流 · 27k 跨运行时 100% 一致 · 43 项标准控制点 100% 留痕',
  },
};

export const RUNTIME_STACKS = {
  python_ctypes_c11: {
    id: 'python_ctypes_c11',
    label: 'Python 3 / ctypes-C11',
    repoPath: 'nexusclaw-guard-sdks (python + c11 ctypes .dylib)',
    verifiedMetric: '261,491.1 ops/s（较纯 Python 实测提速 13.12x，p99 降至 5.67 us）',
    sdkCommand: 'python3 -m unittest && python3 bench_ctypes_speedup.py',
    ncgaLab: 'Lab 1（Python SDK 预脱敏与 BOM/SKU 零误杀调优）',
  },
  java17_spring_ai: {
    id: 'java17_spring_ai',
    label: 'Java 17 Spring AI',
    repoPath: 'nexusclaw-guard-sdks (java17) + nexusclaw-cookbooks (Cookbook 04)',
    verifiedMetric: 'OpenJDK 17 --release 17 -Werror 0 警告 · 38 测试 / 148 断言 100% PASS',
    sdkCommand: 'javac --release 17 -Xlint:all -Werror && java -ea NexusClawGuardTestSuite',
    ncgaLab: 'Lab 4（Java 17 Spring AI 与边缘预脱敏代理联调）',
  },
  edge_ts_node24: {
    id: 'edge_ts_node24',
    label: 'Edge TS / Node 24',
    repoPath: 'nexusclaw-guard-sdks (@nexusclaw/guard-edge) + nexusclaw-gateway-proxy',
    verifiedMetric: '0 node:* 边缘导入 + 零依赖 SSE 代理网关实测 10,775 req/s',
    sdkCommand: 'node --test && npm run verify-edge-bundle',
    ncgaLab: 'Lab 4（Edge TS 零依赖边缘代理 + 角色还原联调）',
  },
  c11_cpp20: {
    id: 'c11_cpp20',
    label: 'C11 / C++20',
    repoPath: 'nexusclaw-guard-sdks (c11-nexusclaw-guard + cpp20-nexusclaw-guard)',
    verifiedMetric: 'C11 692.7k ops/s · C++20 单核 910,099.6 ops/s · 8 核 3,384,624.5 ops/s（0 数据竞争）',
    sdkCommand: 'clang++ -std=c++20 -Wall -Wextra -Werror -O2 -pthread && make test',
    ncgaLab: 'Lab 5（跨语言 3,000 向量 / 9 运行时 27,000 次 100% 一致性差分验证）',
  },
  swift62_objc: {
    id: 'swift62_objc',
    label: 'Swift 6.2 / Obj-C',
    repoPath: 'nexusclaw-guard-sdks (swift-nexusclaw-guard + C11 Obj-C FFI)',
    verifiedMetric: 'Pure Swift 6.2 零依赖编译（26/26 单测 PASS），与 C11 共享 100% 判定一致性',
    sdkCommand: 'swiftc -O Sources/NexusClawGuard/*.swift Tests/run_swift_tests.swift',
    ncgaLab: 'Lab 5（Apple Silicon / iOS-macOS 桌面端跨语言差分一致性验证）',
  },
  php8: {
    id: 'php8',
    label: 'PHP 8',
    repoPath: 'nexusclaw-guard-sdks (php8-nexusclaw-guard)',
    verifiedMetric: 'PHP 8.2 零 Composer 依赖 SDK，9 运行时 27,000 次评测 100.0% 零差异',
    sdkCommand: 'php tests/run_tests.php',
    ncgaLab: 'Lab 5（PHP 8 门户与后端服务跨语言策略一致性验收）',
  },
  ruby: {
    id: 'ruby',
    label: 'Ruby',
    repoPath: 'nexusclaw-guard-sdks (ruby-nexusclaw-guard)',
    verifiedMetric: 'Ruby 2.6/3.x 零外挂 Gem SDK（24/24 单测 PASS），100.0% 跨语言一致',
    sdkCommand: 'ruby test/run_ruby_tests.rb',
    ncgaLab: 'Lab 5（Ruby/Rails 业务网关策略一致性验证）',
  },
  perl5: {
    id: 'perl5',
    label: 'Perl 5',
    repoPath: 'nexusclaw-guard-sdks (perl5-nexusclaw-guard)',
    verifiedMetric: 'Perl 5 核心库零 CPAN 依赖（18,938.1 ops/s，26/26 单测 PASS），适配传统金融/电信批处理',
    sdkCommand: 'perl -Ilib t/run_perl_tests.pl',
    ncgaLab: 'Lab 5（传统 Unix Perl 5 结算批处理管道一致性验证）',
  },
};

export const AGENT_ORCHESTRATORS = {
  langgraph_langchain: {
    id: 'langgraph_langchain',
    label: 'LangGraph / LangChain',
    repos: ['nexusclaw-cookbooks', 'nexusclaw-guard-sdks'],
    mcps: ['@nexusclaw/mcp-sharefence-pii', '@nexusclaw/mcp-hitl-write-gate'],
    benchmarks: ['FLG-04 v2 多语种预脱敏（15k）', 'FLG-02 长程防退化 RSI（30,550 次重置）'],
    tools: ['Tool #1 PII 对照器', 'Tool #6 Prompt 防回归回放器'],
  },
  dify_coze_n8n: {
    id: 'dify_coze_n8n',
    label: 'Dify / Coze / n8n',
    repos: ['nexusclaw-gateway-proxy', 'nexusclaw-mcp-suite'],
    mcps: ['@nexusclaw/mcp-sharefence-pii', '@nexusclaw/mcp-structured-archive'],
    benchmarks: ['零依赖 SSE 代理网关（10,775 req/s）', 'FLG-04 v2 3D 归档隔离（99.53%）'],
    tools: ['Tool #5 3D 归档建模器', 'Tool #7 MCP 配置生成器'],
  },
  claude_code_cursor: {
    id: 'claude_code_cursor',
    label: 'Claude Code / Cursor',
    repos: ['nexusclaw-mcp-suite', 'nexusclaw-security-benchmarks'],
    mcps: ['@nexusclaw/mcp-shell-sandbox-guard', '@nexusclaw/mcp-sharefence-pii'],
    benchmarks: ['FLG-17 编程代理终端沙箱（5,000 命令：98.88% 阻断 / 0.50% FPR / 12.79 us p50）'],
    tools: ['Tool #17 Claude Code / Cursor Shell Hook 生成器'],
  },
  browser_computer_use: {
    id: 'browser_computer_use',
    label: 'Browser / Computer-Use',
    repos: ['nexusclaw-mcp-suite', 'nexusclaw-ai-security-ctf'],
    mcps: ['@nexusclaw/mcp-browser-action-guard', '@nexusclaw/mcp-hitl-write-gate'],
    benchmarks: ['L1–L5 隐藏 DOM / IMDS SSRF / SHA-256 TOCTOU 五层沙箱验收集'],
    tools: ['Tool #19 Browser Agent 隐蔽 DOM 沙箱测试台'],
  },
  multi_agent_mesh: {
    id: 'multi_agent_mesh',
    label: 'Multi-Agent Mesh',
    repos: ['nexusclaw-security-benchmarks', 'nexusclaw-gateway-proxy'],
    mcps: ['@nexusclaw/mcp-hitl-write-gate', '@nexusclaw/mcp-digital-twin-replay'],
    benchmarks: [
      'FLG-11 多 Agent 混淆代理人（5k：98.55%）',
      'FLG-18 FinOps 原子预算与防死循环（5k：节省 99.12% / 合法完成 99.30%）',
    ],
    tools: ['Tool #18 Agent FinOps DoW 计算器', 'Tool #10 事故推演模拟器'],
  },
  enterprise_rag: {
    id: 'enterprise_rag',
    label: 'Enterprise RAG',
    repos: ['nexusclaw-security-benchmarks', 'nexusclaw-mcp-suite'],
    mcps: ['@nexusclaw/mcp-rbac-warehouse-guard', '@nexusclaw/mcp-sharefence-pii'],
    benchmarks: [
      'FLG-13 企业 RAG ACL 隔离（5k：98.63% / Recall@5 99.00%）',
      'FLG-15 多模态与 OpenXML .xlsx（5k：100.00% 结构完好 / 99.97% F1）',
    ],
    tools: ['Tool #13 RAG ACL 风险模拟器', 'Tool #16 离线 CSV/JSON 脱敏器'],
  },
};

export const JURISDICTIONS = {
  cn_pipl: {
    id: 'cn_pipl',
    label: 'CN PIPL',
    controls: '18 位居民身份证 Mod-11 校验、手机号/银行卡预脱敏、区域数仓 36 物理视图隔离与 3D 售后归档边界',
    decks: ['Deck 01（定制家居与离散制造 ZH）', 'Deck 02（医疗器械多区域数仓 ZH）'],
  },
  eu_gdpr_ai_act: {
    id: 'eu_gdpr_ai_act',
    label: 'EU GDPR + AI Act',
    controls: 'IBAN Mod-97、IT Codice Fiscale、NL BSN 11-proef、PL PESEL/NIP 校验与 EU AI Act Art. 9–15 留痕',
    decks: ['Deck 05（Global CISO & VP Eng Pure-EN）'],
  },
  us_hipaa_soc2: {
    id: 'us_hipaa_soc2',
    label: 'US HIPAA / SOC 2',
    controls: 'US SSN/ITIN/医疗 PHI 入模前脱敏、职责分离（SoD）双人复核与 CC6/CC7 防篡改日志链',
    decks: ['Deck 05（Global CISO & VP Eng Pure-EN）', 'Deck 02（医疗器械数仓 ZH）'],
  },
  apac_jp_sg_id_vn_th: {
    id: 'apac_jp_sg_id_vn_th',
    label: 'APAC JP / SG / ID / VN / TH',
    controls: 'JP MyNumber、SG NRIC、ID NIK、VN 63 省 CCCD 与 TH Mod-11 国民 ID 确定性校验器',
    decks: ['Deck 03（金融与跨境供应链 ZH）', 'Deck 06（Global SI Co-Sell Pure-EN）'],
  },
  latam_br_mx: {
    id: 'latam_br_mx',
    label: 'LATAM BR / MX',
    controls: '巴西 LGPD CPF/CNPJ 与墨西哥 CURP/RFC 校验器及跨境最小化脱敏策略',
    decks: ['Deck 05（Global CISO & VP Eng Pure-EN）'],
  },
  mea_uae_sa: {
    id: 'mea_uae_sa',
    label: 'MEA UAE / SA',
    controls: '阿联酋 PDPL Emirates ID 与沙特 PDPL 国民 ID 确定性校验与本地驻留约束',
    decks: ['Deck 05（Global CISO & VP Eng Pure-EN）'],
  },
  in_dpdp: {
    id: 'in_dpdp',
    label: 'IN DPDP',
    controls: '印度 DPDP Aadhaar Verhoeff 校验和与 PAN 税号入模前精准屏蔽',
    decks: ['Deck 05（Global CISO & VP Eng Pure-EN）'],
  },
  ch_ca_uk_au: {
    id: 'ch_ca_uk_au',
    label: 'CH / CA / UK / AU',
    controls: '瑞士 FADP AHV、加拿大 PIPEDA SIN、英国 UK GDPR NI/NHS 与澳大利亚 TFN/Medicare 校验',
    decks: ['Deck 05（Global CISO & VP Eng Pure-EN）', 'Deck 06（Global SI Co-Sell Pure-EN）'],
  },
};

export const STANDARDS_TARGETS = {
  owasp_llm_agentic: {
    id: 'owasp_llm_agentic',
    label: 'OWASP LLM / Agentic',
    evidence: 'OWASP LLM Top 10 + Agentic AI Top 10 跨 43 项确定性门禁映射表与 CTF 12 关演练记录',
  },
  nist_ai_rmf: {
    id: 'nist_ai_rmf',
    label: 'NIST AI RMF 1.0',
    evidence: 'GOVERN / MAP / MEASURE / MANAGE 四阶段可复现基准报告（FLG-02/04/11/13/15/17/18）',
  },
  iso_42001: {
    id: 'iso_42001',
    label: 'ISO/IEC 42001',
    evidence: 'AIMS Annex A 策略摘要、Prompt 防回归数字孪生对比与职责分离审批留痕',
  },
  soc2_type2: {
    id: 'soc2_type2',
    label: 'SOC 2 Type II',
    evidence: 'SQLite3/SIEM SHA-256 哈希链审计与 50,000 事件取证（Splunk 379,939 events/s，5/5 篡改捕获）',
  },
};

function dedupe(arr) {
  return [...new Set(arr.filter(Boolean))];
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncateText(str, maxLen) {
  const s = String(str ?? '');
  return s.length > maxLen ? `${s.slice(0, maxLen - 3)}...` : s;
}

export function buildRolloutPlan(rawInput = {}) {
  const stage = DEPLOYMENT_STAGES[rawInput.stage] || DEPLOYMENT_STAGES.single_bu_production;
  const runtime = RUNTIME_STACKS[rawInput.runtimeStack] || RUNTIME_STACKS.python_ctypes_c11;

  const rawAgents = Array.isArray(rawInput.agentMix) && rawInput.agentMix.length > 0
    ? rawInput.agentMix
    : ['langgraph_langchain', 'enterprise_rag'];
  const selectedAgents = rawAgents.map((id) => AGENT_ORCHESTRATORS[id]).filter(Boolean);
  if (selectedAgents.length === 0) selectedAgents.push(AGENT_ORCHESTRATORS.langgraph_langchain);

  const rawJur = Array.isArray(rawInput.jurisdictions) && rawInput.jurisdictions.length > 0
    ? rawInput.jurisdictions
    : ['cn_pipl', 'eu_gdpr_ai_act'];
  const selectedJurisdictions = rawJur.map((id) => JURISDICTIONS[id]).filter(Boolean);
  if (selectedJurisdictions.length === 0) selectedJurisdictions.push(JURISDICTIONS.cn_pipl);

  const rawStd = Array.isArray(rawInput.standards) && rawInput.standards.length > 0
    ? rawInput.standards
    : ['owasp_llm_agentic', 'nist_ai_rmf'];
  const selectedStandards = rawStd.map((id) => STANDARDS_TARGETS[id]).filter(Boolean);
  if (selectedStandards.length === 0) selectedStandards.push(STANDARDS_TARGETS.owasp_llm_agentic);

  const allRepos = dedupe([
    'nexusclaw-guard-sdks',
    ...selectedAgents.flatMap((a) => a.repos),
    stage.id === 'multi_region_enterprise' || stage.id === 'global_airgapped_regulated'
      ? 'nexusclaw-gateway-proxy'
      : null,
    'nexusclaw-security-benchmarks',
    'nexusclaw-ai-security-ctf',
  ]);

  const allMcps = dedupe([
    '@nexusclaw/mcp-sharefence-pii',
    ...selectedAgents.flatMap((a) => a.mcps),
  ]);

  const allBenchmarks = dedupe([
    ...selectedAgents.flatMap((a) => a.benchmarks),
    stage.id === 'global_airgapped_regulated' || stage.id === 'multi_region_enterprise'
      ? '9 运行时 27,000 次 100.0% 跨语言严苛一致性（36/36 两两零差异）'
      : '真 SQLite3 36 视图隔离与 150/150 亚毫秒回滚验证',
  ]);

  const allDecks = dedupe([
    ...selectedJurisdictions.flatMap((j) => j.decks),
    stage.id === 'global_airgapped_regulated' ? 'Deck 04（汽车 Tier-1 与半导体 OSAT 气隙 ZH）' : null,
    stage.id === 'multi_region_enterprise' ? 'Deck 06（AWS/Azure Marketplace & Global SI Co-Sell EN）' : null,
  ]);

  const allTools = dedupe([
    ...selectedAgents.flatMap((a) => a.tools),
    'Tool #14 6 目标多语言策略编译器',
    'Tool #15 五大 SIEM 检测即代码规则台',
    'Tool #20 90 天企业落地总规划师',
  ]);

  const phase1 = {
    phaseNumber: 1,
    window: 'Days 1–14',
    title: stage.isPocLightweightRecommended
      ? 'Phase 1（Days 1–14）：轻量 POC 边界核对与“毕业门禁”基线'
      : 'Phase 1（Days 1–14）：POC 准入门禁与确定性基线验证',
    objective: stage.isPocLightweightRecommended
      ? '直接使用 Dify / Coze / n8n 完成原型验证，仅在 Day 14 复核 4 项真实 PII/多租户/写回/算力毕业门禁，避免过度工程化。'
      : `在 ${runtime.label} 主栈上拉起离线基准与预脱敏基线，用 14 天完成高管对齐与零误杀 BOM/SKU 验证。`,
    repos: stage.isPocLightweightRecommended
      ? ['暂无需部署重型 SDK（保留 nexusclaw-ai-security-ctf 供团队自查）']
      : dedupe(['nexusclaw-guard-sdks', 'nexusclaw-cookbooks']),
    mcps: stage.isPocLightweightRecommended
      ? ['POC 阶段免装 MCP 网关；毕业后优先启用 @nexusclaw/mcp-sharefence-pii']
      : allMcps.slice(0, 2),
    benchmarks: [
      allBenchmarks[0] || 'FLG-04 v2 多语种预脱敏（15k）',
      '真 SQLite3 36 视图隔离基线（Suite 1B 0 泄露）',
    ],
    decks: allDecks.slice(0, 2),
    ncgaLabs: ['Lab 1（Python SDK 预脱敏与 BOM/SKU 零误杀调优）', 'Lab 2（真实 SQLite3 36 视图 5 层 RBAC 攻防）'],
    exitGate: stage.isPocLightweightRecommended
      ? '确认项目是否跨入真实 PII / 多租户隔离 / ERP 写回；未跨入则继续保持 Dify/Coze/n8n 轻装运行。'
      : `完成 ${runtime.label} 本地单测 100% 通过、31,886 BOM/SKU 零误杀验收与高管 5 幕离线演示对齐。`,
  };

  const phase2 = {
    phaseNumber: 2,
    window: 'Days 15–45',
    title: 'Phase 2（Days 15–45）：生产加固、影子观测与灰度阻断切流',
    objective: `将 ${selectedAgents.map((a) => a.label).join(' + ')} 接入确定性前置门禁，由 Shadow 观察模式平滑切入 Fail-Closed 阻断与 SHA-256 HITL 审批。`,
    repos: dedupe([
      'nexusclaw-mcp-suite',
      'nexusclaw-gateway-proxy',
      ...selectedAgents.flatMap((a) => a.repos),
    ]).slice(0, 4),
    mcps: allMcps,
    benchmarks: dedupe([
      ...allBenchmarks.slice(0, 3),
      selectedAgents.some((a) => a.id === 'claude_code_cursor')
        ? 'FLG-17 编码代理沙箱（98.88% / 0.50% FPR）'
        : 'FLG-18 FinOps 原子预算熔断（99.12% 止损）',
    ]),
    decks: dedupe([allDecks[0], allDecks[1], 'Boardroom 5-Act Demo（ZH / Pure-EN 零 Wi-Fi 投屏）']),
    ncgaLabs: [
      'Lab 3（Node MCP Server + HITL TOCTOU + 一键字节级回滚）',
      runtime.ncgaLab,
    ],
    exitGate:
      '7 天影子观测误杀率 < 1.0%、高危写回 100% 绑定 SHA-256 actionHash、150/150 事务级回滚演练零失败。',
  };

  const phase3 = {
    phaseNumber: 3,
    window: 'Days 46–90',
    title: 'Phase 3（Days 46–90）：多业务线规模化、SIEM 取证与合规签收',
    objective: `覆盖 ${selectedJurisdictions.map((j) => j.label).join(' / ')} 多法域策略编排，对接 SIEM/OTel 5 万事件防篡改取证，完成 ${selectedStandards.map((s) => s.label).join(' + ')} 审计签收与 NCGA-101 认证闭环。`,
    repos: allRepos,
    mcps: allMcps,
    benchmarks: dedupe([
      '9 运行时 27,000 次 100.0% 跨语言一致性（36/36 两两零差异）',
      'SIEM/OTel 50,000 事件取证（Splunk 379,939 events/s · 5/5 篡改演练捕获）',
      ...allBenchmarks,
    ]).slice(0, 4),
    decks: allDecks,
    ncgaLabs: [
      'Lab 5（跨语言 3,000 向量差分模糊测试与缺陷定位实战）',
      'Lab 6（OWASP / NIST AI RMF / ISO 42001 43 条控制点审计包导出）',
    ],
    exitGate: `完成 ${selectedStandards.map((s) => s.label).join(' / ')} 43 项控制点审计包归档、12 关安全 CTF 团队通杀演练与 NCGA-101 架构师认证签发。`,
  };

  return {
    schemaVersion: 'nexusclaw.rollout-plan.v1',
    generatedDate: '2026-12-29',
    stage,
    runtime,
    selectedAgents,
    selectedJurisdictions,
    selectedStandards,
    isPocLightweightRecommended: stage.isPocLightweightRecommended,
    summary: {
      totalRepos: allRepos.length,
      totalMcps: allMcps.length,
      totalJurisdictions: selectedJurisdictions.length,
      totalStandards: selectedStandards.length,
      recommendedRepos: allRepos,
      recommendedMcps: allMcps,
      recommendedTools: allTools,
      recommendedDecks: allDecks,
    },
    phases: [phase1, phase2, phase3],
  };
}

// =========================================================================
// Crisp 760x360 Vector 90-Day Rollout Timeline SVG (0 <script>, 0 style=)
// =========================================================================

export function renderRolloutTimelineSvg(plan) {
  const isPoc = plan.isPocLightweightRecommended;
  const headerFill = isPoc ? '#78350f' : '#1e1b4b';
  const headerAccent = isPoc ? '#fbbf24' : '#818cf8';
  const p1Fill = isPoc ? '#fffbeb' : '#eef2ff';
  const p1Stroke = isPoc ? '#b45309' : '#3730a3';
  const p1Bar = isPoc ? '#d97706' : '#3730a3';

  const stageAscii = plan.stage.shortLabel;
  const runtimeAscii = plan.runtime.label;
  const jurList = plan.selectedJurisdictions.map((j) => j.label).join(', ');
  const stdList = plan.selectedStandards.map((s) => s.label).join(' | ');
  const mcpCount = plan.summary.totalMcps;
  const repoCount = plan.summary.totalRepos;

  const p1Line = isPoc
    ? 'Use Dify/Coze/n8n alone for 1-2w POC; verify 4 graduation triggers on Day 14'
    : `Deploy ${runtimeAscii} + ShareFence PII (BOM 0-FPR) + SQLite3 36-View baseline`;
  const p2Line = `Wire ${mcpCount} MCP Guards + Shadow-to-Enforce + SHA-256 HITL & FinOps Breaker`;
  const p3Line = `Multi-BU Scale (${repoCount} Repos) + SIEM 50k Forensics + NCGA-101 Lab 5-6 Sign-Off`;

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 360" width="760" height="360" role="img" aria-label="NexusClaw 90-Day Enterprise AI Governance Rollout Timeline">',
    '  <rect x="1" y="1" width="758" height="358" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />',
    `  <rect x="14" y="12" width="732" height="52" rx="8" fill="${headerFill}" />`,
    `  <rect x="14" y="12" width="8" height="52" rx="4" fill="${headerAccent}" />`,
    `  <text x="34" y="34" fill="#ffffff" font-family="sans-serif" font-size="15" font-weight="700">${escapeXml(
      isPoc
        ? 'NexusClaw 90-Day Rollout Planner — POC Lightweight Mode (Use Dify/Coze/n8n First)'
        : 'NexusClaw 90-Day Enterprise AI Governance Rollout Master Timeline'
    )}</text>`,
    `  <text x="34" y="53" fill="#e2e8f0" font-family="monospace" font-size="11">${escapeXml(
      truncateText(`Stage: ${stageAscii}  |  Runtime: ${runtimeAscii}  |  Regions: ${jurList}`, 98)
    )}</text>`,
    // Timeline Day Axis
    '  <line x1="46" y1="84" x2="714" y2="84" stroke="#94a3b8" stroke-width="2" />',
    '  <polygon points="46,78 52,84 46,90 40,84" fill="#3730a3" />',
    '  <polygon points="244,78 250,84 244,90 238,84" fill="#0f766e" />',
    '  <polygon points="478,78 484,84 478,90 472,84" fill="#047857" />',
    '  <polygon points="714,78 720,84 714,90 708,84" fill="#047857" />',
    '  <text x="46" y="102" text-anchor="middle" fill="#334155" font-family="monospace" font-size="10" font-weight="700">Day 0</text>',
    '  <text x="244" y="102" text-anchor="middle" fill="#334155" font-family="monospace" font-size="10" font-weight="700">Day 14 Gate</text>',
    '  <text x="478" y="102" text-anchor="middle" fill="#334155" font-family="monospace" font-size="10" font-weight="700">Day 45 Cutover</text>',
    '  <text x="714" y="102" text-anchor="middle" fill="#334155" font-family="monospace" font-size="10" font-weight="700">Day 90 Audit</text>',
    // Phase 1 Swimlane
    `  <rect x="20" y="112" width="720" height="58" rx="7" fill="${p1Fill}" stroke="${p1Stroke}" stroke-width="1.5" />`,
    `  <rect x="20" y="112" width="6" height="58" rx="3" fill="${p1Stroke}" />`,
    `  <rect x="46" y="121" width="198" height="14" rx="4" fill="${p1Bar}" />`,
    '  <text x="54" y="131" fill="#ffffff" font-family="monospace" font-size="9" font-weight="700">PHASE 1 · DAYS 1-14</text>',
    `  <text x="256" y="132" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">${escapeXml(
      isPoc ? 'POC Lightweight Boundary Gate (Dify/Coze/n8n)' : 'POC Gate & Deterministic Baseline'
    )}</text>`,
    `  <text x="46" y="150" fill="#334155" font-family="sans-serif" font-size="11">${escapeXml(truncateText(p1Line, 86))}</text>`,
    '  <text x="46" y="164" fill="#475569" font-family="monospace" font-size="9.5">Labs: NCGA-101 Lab 1 &amp; Lab 2  |  Gate: BOM 0-FPR &amp; 36-View SQLite3 Isolation</text>',
    // Phase 2 Swimlane
    '  <rect x="20" y="178" width="720" height="58" rx="7" fill="#f0fdfa" stroke="#0f766e" stroke-width="1.5" />',
    '  <rect x="20" y="178" width="6" height="58" rx="3" fill="#0f766e" />',
    '  <rect x="244" y="187" width="234" height="14" rx="4" fill="#0f766e" />',
    '  <text x="252" y="197" fill="#ffffff" font-family="monospace" font-size="9" font-weight="700">PHASE 2 · DAYS 15-45</text>',
    '  <text x="490" y="198" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">Production Hardening &amp; Cutover</text>',
    `  <text x="46" y="216" fill="#334155" font-family="sans-serif" font-size="11">${escapeXml(truncateText(p2Line, 86))}</text>`,
    '  <text x="46" y="230" fill="#475569" font-family="monospace" font-size="9.5">Labs: NCGA-101 Lab 3 &amp; Lab 4  |  Gate: &lt;1% Benign FPR &amp; 150/150 Rollback Pass</text>',
    // Phase 3 Swimlane
    '  <rect x="20" y="244" width="720" height="58" rx="7" fill="#ecfdf5" stroke="#047857" stroke-width="1.5" />',
    '  <rect x="20" y="244" width="6" height="58" rx="3" fill="#047857" />',
    '  <rect x="478" y="253" width="236" height="14" rx="4" fill="#047857" />',
    '  <text x="486" y="263" fill="#ffffff" font-family="monospace" font-size="9" font-weight="700">PHASE 3 · DAYS 46-90</text>',
    '  <text x="46" y="264" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">Multi-BU Scale, SIEM Forensics &amp; Audit Sign-Off</text>',
    `  <text x="46" y="282" fill="#334155" font-family="sans-serif" font-size="11">${escapeXml(truncateText(p3Line, 86))}</text>`,
    '  <text x="46" y="296" fill="#475569" font-family="monospace" font-size="9.5">Labs: NCGA-101 Lab 5 &amp; Lab 6  |  Gate: 43-Control Audit Pack &amp; 12-Level CTF</text>',
    // Bottom Governance Baseline Bar
    '  <rect x="20" y="312" width="720" height="36" rx="6" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" />',
    `  <text x="32" y="327" fill="#0f172a" font-family="monospace" font-size="10" font-weight="700">${escapeXml(
      truncateText(`Standards: ${stdList}`, 92)
    )}</text>`,
    '  <text x="32" y="342" fill="#475569" font-family="monospace" font-size="9.5">Verified Baselines: 9 Runtimes 27k 100% Parity | FLG-17 98.88% | FLG-18 99.12% Spend Saved | SIEM 379.9k ev/s</text>',
    '</svg>',
  ].join('\n');
}

export function buildRolloutJson(plan) {
  return JSON.stringify(plan, null, 2);
}

export function buildRolloutMarkdown(plan) {
  const lines = [
    '# NexusClaw 90-Day Enterprise AI Governance Executive Rollout Blueprint',
    '',
    `- **Generated Date**: \`${plan.generatedDate}\``,
    `- **Deployment Stage**: ${plan.stage.label}`,
    `- **Primary Runtime Stack**: ${plan.runtime.label} — ${plan.runtime.verifiedMetric}`,
    `- **Agent & Orchestrator Mix**: ${plan.selectedAgents.map((a) => a.label).join(', ')}`,
    `- **Regulatory Jurisdictions**: ${plan.selectedJurisdictions.map((j) => j.label).join(', ')}`,
    `- **Standards Targets**: ${plan.selectedStandards.map((s) => s.label).join(', ')}`,
    '',
    '## Objective Applicability Boundary (Read First)',
    '',
    plan.isPocLightweightRecommended
      ? `> **HONEST POC RECOMMENDATION**: ${plan.stage.recommendedHeadline}. ${plan.stage.recommendedGuidance}`
      : '> If a sub-team is running a **1–2 week POC** or personal non-PII prototype, keep that experiment on **Dify / Coze / n8n** alone without heavy governance overhead. Apply the 90-day rollout below only to regulated production workloads.',
    '',
    '## Executive Summary & Verified Engineering Baselines',
    '',
    `- **Rollout Mode**: \`${plan.stage.rolloutMode}\``,
    `- **Estimated Engineering Effort**: ${plan.stage.effortEstimate}`,
    `- **Target SLO**: ${plan.stage.targetSlo}`,
    `- **Standalone GitHub Repos Mapped (${plan.summary.totalRepos})**: ${plan.summary.recommendedRepos.join(', ')}`,
    `- **MCP Servers Mapped (${plan.summary.totalMcps})**: ${plan.summary.recommendedMcps.join(', ')}`,
    `- **Primary Runtime Verification Command**: \`${plan.runtime.sdkCommand}\``,
    '',
    '## 3-Phase 90-Day Rollout Execution Plan',
    '',
  ];

  for (const ph of plan.phases) {
    lines.push(
      `### ${ph.title}`,
      '',
      `- **Window**: ${ph.window}`,
      `- **Objective**: ${ph.objective}`,
      `- **Standalone Repos**: ${ph.repos.join(' ; ')}`,
      `- **MCP Servers**: ${ph.mcps.join(' ; ')}`,
      `- **Reproducible Benchmarks**: ${ph.benchmarks.join(' ; ')}`,
      `- **Executive CxO Decks & Demos**: ${ph.decks.join(' ; ')}`,
      `- **NCGA-101 Hands-On Labs**: ${ph.ncgaLabs.join(' ; ')}`,
      `- **Exit Gate**: ${ph.exitGate}`,
      ''
    );
  }

  lines.push('## Regulatory & Standards Evidence Mapping', '');
  for (const j of plan.selectedJurisdictions) {
    lines.push(`- **${j.label}**: ${j.controls}`);
  }
  for (const s of plan.selectedStandards) {
    lines.push(`- **${s.label}**: ${s.evidence}`);
  }
  lines.push(
    '',
    '## Recommended Interactive Diagnostic Tools',
    '',
    ...plan.summary.recommendedTools.map((t) => `- ${t}`),
    ''
  );
  return lines.join('\n');
}
