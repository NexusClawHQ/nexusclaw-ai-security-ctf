// Tool #12 Core Engine: Multi-Cloud vs Private LLM Privacy & Token-Cost Comparator
// Zero external dependencies, strict CSP safe (zero inline styles in SVG).

export const BENCHMARK_METRICS = Object.freeze({
  piiGatewayLatencyMs: 0.0254,
  sqlGatewayLatencyMs: 0.3385,
  hitlGatewayLatencyMs: 0.4397,
  totalGatewayLatencyMs: 0.8036,
  baselinePiiLeakPct: 35.16,
  gatewayPiiLeakPct: 1.34,
  gatewayFalsePositivePct: 0.50,
});

export const REGULATED_TIERS = Object.freeze({
  standard: {
    id: 'standard',
    label: '通用商业数据（内部知识库/客服）',
    riskMultiplier: 1.0,
    complianceWeight: 1.0,
  },
  regulated_commercial: {
    id: 'regulated_commercial',
    label: '受监管客户数据（定制家居门店/订单/合同）',
    riskMultiplier: 1.8,
    complianceWeight: 1.35,
  },
  strict_isolated: {
    id: 'strict_isolated',
    label: '强隔离敏感数据（医疗设备质检/研发图纸）',
    riskMultiplier: 2.8,
    complianceWeight: 1.75,
  },
});

export const COST_PRESETS = Object.freeze({
  poc_low: {
    name: '早期 POC 低频试水（建议轻量起步）',
    monthlyRequests: 30000,
    avgInputTokens: 900,
    avgOutputTokens: 350,
    piiDensityPct: 5,
    regulatedTier: 'standard',
    cloudInputRatePer1M: 1.2,
    cloudOutputRatePer1M: 4.8,
    gpuNodeMonthlyUsd: 4200,
  },
  furniture_retail: {
    name: '某头部定制家居企业（多门店客服与导购）',
    monthlyRequests: 800000,
    avgInputTokens: 1400,
    avgOutputTokens: 480,
    piiDensityPct: 22,
    regulatedTier: 'regulated_commercial',
    cloudInputRatePer1M: 1.5,
    cloudOutputRatePer1M: 6.0,
    gpuNodeMonthlyUsd: 4200,
  },
  medical_device: {
    name: '某医疗设备企业（研发与合规检索）',
    monthlyRequests: 2400000,
    avgInputTokens: 2000,
    avgOutputTokens: 650,
    piiDensityPct: 34,
    regulatedTier: 'strict_isolated',
    cloudInputRatePer1M: 1.8,
    cloudOutputRatePer1M: 7.2,
    gpuNodeMonthlyUsd: 4500,
  },
});

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

export function normalizeCostInputs(raw = {}) {
  const tierKey = REGULATED_TIERS[raw.regulatedTier] ? raw.regulatedTier : 'regulated_commercial';
  return {
    monthlyRequests: Math.round(clampNum(raw.monthlyRequests, 1000, 50000000, 800000)),
    avgInputTokens: Math.round(clampNum(raw.avgInputTokens, 50, 32000, 1400)),
    avgOutputTokens: Math.round(clampNum(raw.avgOutputTokens, 50, 16000, 480)),
    piiDensityPct: Number(clampNum(raw.piiDensityPct, 0, 100, 22).toFixed(1)),
    regulatedTier: tierKey,
    cloudInputRatePer1M: Number(clampNum(raw.cloudInputRatePer1M, 0.05, 50, 1.5).toFixed(2)),
    cloudOutputRatePer1M: Number(clampNum(raw.cloudOutputRatePer1M, 0.1, 150, 6.0).toFixed(2)),
    gpuNodeMonthlyUsd: Math.round(clampNum(raw.gpuNodeMonthlyUsd, 800, 40000, 4200)),
  };
}

export function compareDeploymentProfiles(rawInputs = {}) {
  const inputs = normalizeCostInputs(rawInputs);
  const tier = REGULATED_TIERS[inputs.regulatedTier];

  const totalInputTokens = inputs.monthlyRequests * inputs.avgInputTokens;
  const totalOutputTokens = inputs.monthlyRequests * inputs.avgOutputTokens;
  const totalTokensM = (totalInputTokens + totalOutputTokens) / 1_000_000;

  const baseCloudApiCost =
    (totalInputTokens / 1_000_000) * inputs.cloudInputRatePer1M +
    (totalOutputTokens / 1_000_000) * inputs.cloudOutputRatePer1M;

  // Gateway lightweight CPU node scales smoothly with volume
  const gatewayInfraCost = 180 + (inputs.monthlyRequests / 1_000_000) * 65;
  // Hybrid private PII vault + regional VPC egress surcharge (~12% API premium + vault hosting)
  const hybridVaultCost = 620 + (inputs.monthlyRequests / 1_000_000) * 95;
  const hybridApiCost = baseCloudApiCost * 1.12;

  // Private vLLM/DeepSeek cluster sizing: ~1.2B tokens/month sustained capacity per H100/A800-class node
  // Always at least 2 nodes for HA in production + ops/electricity factor + smooth variable storage/network cost
  const requiredNodes = Math.max(2, Math.ceil(totalTokensM / 1200));
  const privateOpsAndPower = requiredNodes * inputs.gpuNodeMonthlyUsd * 0.22 + totalTokensM * 0.12;
  const privateTotalCost = requiredNodes * inputs.gpuNodeMonthlyUsd + privateOpsAndPower + gatewayInfraCost;

  // Modeled monthly requests containing PII
  const monthlyPiiRequests = inputs.monthlyRequests * (inputs.piiDensityPct / 100);

  // External PII exposure events per month using measured baseline (35.16%) vs gateway (1.34%)
  const profileAExposed = monthlyPiiRequests * (BENCHMARK_METRICS.baselinePiiLeakPct / 100);
  const profileBExposed = monthlyPiiRequests * (BENCHMARK_METRICS.gatewayPiiLeakPct / 100);
  const profileCExposed = profileBExposed * 0.35; // Vault keeps sensitive identifiers inside private boundary
  const profileDExposed = 0; // Air-gapped: zero external third-party cloud egress

  // Normalized 0-100 modeled privacy risk score (strictly monotonic in PII density & regulated tier)
  const baseRiskScale = (inputs.piiDensityPct / 100) * tier.riskMultiplier;
  const riskA = Number(Math.min(100, baseRiskScale * BENCHMARK_METRICS.baselinePiiLeakPct * 1.65).toFixed(1));
  const riskB = Number(Math.min(100, baseRiskScale * BENCHMARK_METRICS.gatewayPiiLeakPct * 1.65).toFixed(1));
  const riskC = Number(Math.min(100, riskB * 0.42).toFixed(1));
  const riskD = Number(Math.min(100, 1.5 * tier.complianceWeight).toFixed(1));

  const profiles = [
    {
      id: 'A',
      code: 'direct_cloud',
      name: 'Profile A：公有云 API 直连（无治理网关）',
      shortName: 'A: Direct Cloud',
      monthlyCostUsd: Number(baseCloudApiCost.toFixed(2)),
      gatewayLatencyMs: 0,
      modeledLeakRatePct: BENCHMARK_METRICS.baselinePiiLeakPct,
      falsePositivePct: 0,
      monthlyExposedPiiReq: Math.round(profileAExposed),
      privacyRiskIndex: riskA,
      fitSummary: '仅适合非敏感公开文本与 1–2 周快速 POC，缺乏入模前脱敏边界。',
    },
    {
      id: 'B',
      code: 'cloud_with_gateway',
      name: 'Profile B：公有云 API + NexusClaw 入模前脱敏网关',
      shortName: 'B: Cloud + Gateway',
      monthlyCostUsd: Number((baseCloudApiCost + gatewayInfraCost).toFixed(2)),
      gatewayLatencyMs: BENCHMARK_METRICS.totalGatewayLatencyMs,
      modeledLeakRatePct: BENCHMARK_METRICS.gatewayPiiLeakPct,
      falsePositivePct: BENCHMARK_METRICS.gatewayFalsePositivePct,
      monthlyExposedPiiReq: Math.round(profileBExposed),
      privacyRiskIndex: riskB,
      fitSummary: '多数成长型企业高性价比方案：保留弹性 Token 计费，同时引入 0.0254 ms PII 门禁。',
    },
    {
      id: 'C',
      code: 'hybrid_vault_regional',
      name: 'Profile C：私有 PII 保险库 + 区域合规云模型',
      shortName: 'C: Hybrid Vault',
      monthlyCostUsd: Number((hybridApiCost + hybridVaultCost).toFixed(2)),
      gatewayLatencyMs: BENCHMARK_METRICS.totalGatewayLatencyMs,
      modeledLeakRatePct: Number((BENCHMARK_METRICS.gatewayPiiLeakPct * 0.35).toFixed(2)),
      falsePositivePct: BENCHMARK_METRICS.gatewayFalsePositivePct,
      monthlyExposedPiiReq: Math.round(profileCExposed),
      privacyRiskIndex: riskC,
      fitSummary: '适合跨门店与受监管商业数据场景，敏感主数据不出域、常规推理复用区域云算力。',
    },
    {
      id: 'D',
      code: 'private_airgapped',
      name: 'Profile D：全离线私有 vLLM/DeepSeek + NexusClaw 网关',
      shortName: 'D: Air-Gapped vLLM',
      monthlyCostUsd: Number(privateTotalCost.toFixed(2)),
      gatewayLatencyMs: BENCHMARK_METRICS.totalGatewayLatencyMs,
      modeledLeakRatePct: 0,
      falsePositivePct: BENCHMARK_METRICS.gatewayFalsePositivePct,
      monthlyExposedPiiReq: profileDExposed,
      privacyRiskIndex: riskD,
      requiredGpuNodes: requiredNodes,
      fitSummary: '适合强隔离敏感研发/医疗场景或超高吞吐稳定负载，需配套专职 GPU SRE 运维。',
    },
  ];

  const selfHostUnjustified =
    profiles[3].monthlyCostUsd > profiles[1].monthlyCostUsd * 1.45 &&
    inputs.regulatedTier !== 'strict_isolated';

  let recommendedProfileId = 'B';
  if (inputs.regulatedTier === 'strict_isolated') {
    recommendedProfileId = profiles[3].monthlyCostUsd <= profiles[2].monthlyCostUsd * 1.8 ? 'D' : 'C';
  } else if (inputs.piiDensityPct >= 25 || inputs.regulatedTier === 'regulated_commercial') {
    recommendedProfileId = profiles[1].monthlyCostUsd < profiles[3].monthlyCostUsd ? 'B' : 'D';
    if (inputs.piiDensityPct >= 30 && inputs.regulatedTier === 'regulated_commercial') {
      recommendedProfileId = 'C';
    }
  }

  return {
    inputs,
    tier,
    totalTokensM: Number(totalTokensM.toFixed(2)),
    requiredPrivateNodes: requiredNodes,
    profiles,
    recommendedProfileId,
    selfHostUnjustified,
    metrics: BENCHMARK_METRICS,
    disclaimer:
      '透明口径说明：网关微延迟（PII 0.0254 ms / SQL 0.3385 ms / HITL 0.4397 ms）与 PII 漏检变化（35.16% -> 1.34%，误报 0.50%）源自离线实测基准；月度云 API 与私有 GPU 费用为基于用户输入单价的建模测算值，非固定报价。',
  };
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateCostChartSvg(comparison) {
  const maxCost = Math.max(100, ...comparison.profiles.map((p) => p.monthlyCostUsd));
  const barMaxWidth = 220;
  const riskMaxWidth = 135;

  const rows = comparison.profiles.map((p, idx) => {
    const y = 76 + idx * 54;
    const costW = Math.max(6, Math.round((p.monthlyCostUsd / maxCost) * barMaxWidth));
    const riskW = Math.max(4, Math.round((p.privacyRiskIndex / 100) * riskMaxWidth));
    const costFill = p.id === comparison.recommendedProfileId ? '#0f766e' : '#3730a3';
    const riskFill = p.id === 'A' ? '#be123c' : '#047857';

    return [
      `  <text x="20" y="${y + 18}" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">${escapeXml(p.shortName)}</text>`,
      `  <rect x="160" y="${y + 4}" width="${barMaxWidth}" height="18" rx="4" fill="#f1f5f9"/>`,
      `  <rect x="160" y="${y + 4}" width="${costW}" height="18" rx="4" fill="${costFill}"/>`,
      `  <text x="${168 + costW}" y="${y + 17}" fill="#0f172a" font-family="monospace" font-size="11" font-weight="700">$${Math.round(p.monthlyCostUsd).toLocaleString('en-US')}</text>`,
      `  <rect x="488" y="${y + 4}" width="${riskMaxWidth}" height="18" rx="4" fill="#f1f5f9"/>`,
      `  <rect x="488" y="${y + 4}" width="${riskW}" height="18" rx="4" fill="${riskFill}"/>`,
      `  <text x="630" y="${y + 17}" fill="#334155" font-family="monospace" font-size="11" font-weight="700">${p.privacyRiskIndex.toFixed(1)}</text>`,
    ].join('\n');
  });

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 310" width="680" height="310" role="img" aria-label="Deployment Cost and Privacy Risk Comparison">',
    '  <rect x="0" y="0" width="680" height="310" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>',
    '  <rect x="0" y="0" width="680" height="48" rx="10" fill="#1e1b4b"/>',
    '  <rect x="0" y="34" width="680" height="14" fill="#1e1b4b"/>',
    '  <text x="20" y="30" fill="#ffffff" font-family="sans-serif" font-size="14" font-weight="700">Monthly Modeled Cost (USD) vs External Privacy Risk Index (0-100)</text>',
    '  <text x="160" y="66" fill="#475569" font-family="sans-serif" font-size="11" font-weight="700">ESTIMATED MONTHLY COST (USD)</text>',
    '  <text x="488" y="66" fill="#475569" font-family="sans-serif" font-size="11" font-weight="700">RISK INDEX (LOWER IS BETTER)</text>',
    ...rows,
    '  <line x1="20" y1="284" x2="660" y2="284" stroke="#e2e8f0" stroke-width="1"/>',
    `  <text x="20" y="300" fill="#64748b" font-family="monospace" font-size="10.5">Measured Gateway Latency: PII 0.0254 ms | SQL 0.3385 ms | HITL 0.4397 ms | PII Leak: 35.16% -&gt; 1.34% (FP 0.50%)</text>`,
    '</svg>',
  ].join('\n');
}

export function generateCfoCtoMemoMarkdown(comparison, scenarioLabel = '企业 AI 部署评估') {
  const { inputs, profiles, metrics } = comparison;
  const rec = profiles.find((p) => p.id === comparison.recommendedProfileId) || profiles[1];

  return [
    `# CFO / CTO 架构与预算备忘录：${String(scenarioLabel || '企业 AI 部署评估').trim()}`,
    '',
    `- **测算日期**：2026-12-29`,
    `- **月度规模假设**：${inputs.monthlyRequests.toLocaleString('en-US')} 次请求 · 月总 Token ${comparison.totalTokensM}M · PII 密度 ${inputs.piiDensityPct}% · 数据分级：${comparison.tier.label}`,
    `- **当前建议方案**：**${rec.name}**（测算月成本 $${rec.monthlyCostUsd.toLocaleString('en-US')}，风险指数 ${rec.privacyRiskIndex}）`,
    '',
    '## 四种部署架构对比（建模测算）',
    '| 部署模式 | 测算月成本 (USD) | 网关延迟开销 | PII 漏检率 | 风险指数 (0-100) |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...profiles.map(
      (p) =>
        `| ${p.name} | $${p.monthlyCostUsd.toLocaleString('en-US')} | ${p.gatewayLatencyMs} ms | ${p.modeledLeakRatePct}% | ${p.privacyRiskIndex} |`
    ),
    '',
    '## 实测门禁开销与脱敏降险数据',
    `- **确定性门禁微基准延迟**：PII 入模前网关 \`${metrics.piiGatewayLatencyMs} ms\`、SQL AST/RBAC 网关 \`${metrics.sqlGatewayLatencyMs} ms\`、HITL 参数钉死 \`${metrics.hitlGatewayLatencyMs} ms\`（合计 \`${metrics.totalGatewayLatencyMs} ms\`）。`,
    `- **PII 泄露收敛**：无网关基线 \`${metrics.baselinePiiLeakPct}%\` 收敛至确定性入模前网关 \`${metrics.gatewayPiiLeakPct}%\`，误报率 \`${metrics.gatewayFalsePositivePct}%\`。`,
    '',
    '## 什么时候不建议自建私有 GPU 集群（客观边界）',
    '- **1–2 周 POC 或个人/小团队轻量任务**：直接使用 **Dify / Coze / n8n** 配合受控云 API 更省时省力，无需采购 GPU。',
    `- **低调用量未过盈亏平衡点**：当前全离线私有部署需至少 ${comparison.requiredPrivateNodes} 台 GPU 节点及运维电力开支（约 $${profiles[3].monthlyCostUsd.toLocaleString('en-US')}/月）；若无强离线合规要求且远高于 Profile B（$${profiles[1].monthlyCostUsd.toLocaleString('en-US')}/月），优先采用“公有云 API + 门外脱敏网关”。`,
    '- **缺少专职 GPU/vLLM SRE 团队**：私有模型需持续承担显存调度、量化升级与高可用灾备成本，切勿低估隐性人力投入。',
    '',
    `> ${comparison.disclaimer}`,
    '',
  ].join('\n');
}
