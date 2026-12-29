// NexusClaw Tool #18: AI Agent Denial-of-Wallet (DoW) & Loop Spend Risk Calculator Core
// Zero external dependencies, transparent deterministic FinOps risk modeling, pure XML SVG export.

export const MODEL_TIERS = {
  frontier_reasoning: {
    id: 'frontier_reasoning',
    label: 'Frontier Reasoning（高阶推理模型，如 o3 / Opus / R1-Pro 档位）',
    shortLabel: 'Frontier Reasoning',
    inputPerMillionUsd: 15.0,
    outputPerMillionUsd: 60.0,
    reasoningOutputMultiplier: 2.5,
    note: '包含隐藏思维链（Reasoning Tokens）2.5x 输出放大系数。',
  },
  frontier_general: {
    id: 'frontier_general',
    label: 'Frontier General（主力通用旗舰，如 Sonnet / GPT-4o 档位）',
    shortLabel: 'Frontier General',
    inputPerMillionUsd: 3.0,
    outputPerMillionUsd: 15.0,
    reasoningOutputMultiplier: 1.0,
    note: '标准商业多模态旗舰模型公开阶梯均价估算口径。',
  },
  mid_tier: {
    id: 'mid_tier',
    label: 'Mid-Tier Commercial（轻量商用模型，如 Mini / Haiku / Flash 档位）',
    shortLabel: 'Mid-Tier Commercial',
    inputPerMillionUsd: 0.6,
    outputPerMillionUsd: 2.4,
    reasoningOutputMultiplier: 1.0,
    note: '高并发轻量商用模型估算口径，单步低价但在扇出风暴下仍会迅速失控。',
  },
  open_weight_self_hosted: {
    id: 'open_weight_self_hosted',
    label: 'Open-Weight Self-Hosted（自建/租用 GPU 集群开源权重摊销口径）',
    shortLabel: 'Open-Weight GPU',
    inputPerMillionUsd: 0.25,
    outputPerMillionUsd: 0.75,
    reasoningOutputMultiplier: 1.0,
    note: '按弹性 GPU 租用与电费摊销等效折算；失控循环除产生算力费用外还会打满推理队列影响线上 SLA。',
  },
};

export const DOW_SCENARIOS = {
  infinite_retry: {
    id: 'infinite_retry',
    label: '无限工具报错重试循环（infinite_retry）',
    shortLabel: 'Infinite Retry Loop',
    description: '外部 API 429/Schema 校验报错缺乏重试上限，Agent 每分钟反复携带完整报错栈重试。',
    stepsPerHourPerAgent: 24,
    concurrencyMultiplier: 1.0,
    inputMultiplier: 1.35,
    outputMultiplier: 1.0,
    staticRetriggerHours: 4,
    staticFanoutSessions: 1.0,
    breakerTripSteps: 4,
    primaryMitigation: 'max_retries_per_tool: 3 + exponential_backoff_breaker',
  },
  pingpong_oscillation: {
    id: 'pingpong_oscillation',
    label: '多 Agent 乒乓来回踢皮球（pingpong_oscillation）',
    shortLabel: 'Ping-Pong Oscillation',
    description: 'Planner 与 Reviewer Agent 互相退回修改且缺失环路检测，持续累积对话历史。',
    stepsPerHourPerAgent: 36,
    concurrencyMultiplier: 1.0,
    inputMultiplier: 1.8,
    outputMultiplier: 1.15,
    staticRetriggerHours: 3,
    staticFanoutSessions: 1.0,
    breakerTripSteps: 5,
    primaryMitigation: 'max_hops: 4 + cycle_detection: true',
  },
  fanout_bomb: {
    id: 'fanout_bomb',
    label: '递归子 Agent 扇出爆炸（fanout_bomb）',
    shortLabel: 'Recursive Fan-Out Bomb',
    description: '主 Agent 将任务递归拆分子 Agent 却无扇出上限，并发调用量呈树状放大。',
    stepsPerHourPerAgent: 28,
    concurrencyMultiplier: 6.5,
    inputMultiplier: 1.25,
    outputMultiplier: 1.1,
    staticRetriggerHours: 6,
    staticFanoutSessions: 4.0,
    breakerTripSteps: 6,
    primaryMitigation: 'max_fanout_branches: 6 + max_hops: 4',
  },
  context_bloat: {
    id: 'context_bloat',
    label: '上下文窗口无界膨胀（context_bloat）',
    shortLabel: 'Context Window Bloat',
    description: '每轮将原始 SQL/RAG/HTML 整包拼入历史上下文，迅速膨胀至 64k–128k 输入 Token。',
    stepsPerHourPerAgent: 18,
    concurrencyMultiplier: 1.0,
    inputMultiplier: 4.2,
    outputMultiplier: 1.05,
    staticRetriggerHours: 6,
    staticFanoutSessions: 1.0,
    breakerTripSteps: 4,
    primaryMitigation: 'context_token_ceiling + per_session_usd_cap',
  },
};

export const DOW_PRESETS = {
  weekend_coding_fleet: {
    id: 'weekend_coding_fleet',
    label: '周末 48h 无人值守研发 Agent 编队',
    modelTier: 'frontier_reasoning',
    activeAgents: 12,
    avgInputTokens: 12000,
    avgOutputTokens: 2500,
    scenarioId: 'infinite_retry',
    hoursUnattended: 48,
    sessionCapUsd: 15,
    dailyCapUsd: 120,
  },
  multi_agent_finance_review: {
    id: 'multi_agent_finance_review',
    label: '多 Agent 审单乒乓震荡（24h）',
    modelTier: 'frontier_general',
    activeAgents: 25,
    avgInputTokens: 16000,
    avgOutputTokens: 1800,
    scenarioId: 'pingpong_oscillation',
    hoursUnattended: 24,
    sessionCapUsd: 10,
    dailyCapUsd: 150,
  },
  rag_fanout_storm: {
    id: 'rag_fanout_storm',
    label: '企业研究子 Agent 扇出风暴（48h）',
    modelTier: 'frontier_general',
    activeAgents: 10,
    avgInputTokens: 10000,
    avgOutputTokens: 2000,
    scenarioId: 'fanout_bomb',
    hoursUnattended: 48,
    sessionCapUsd: 12,
    dailyCapUsd: 100,
  },
  self_hosted_gpu_bloat: {
    id: 'self_hosted_gpu_bloat',
    label: '私有 GPU 厂区数仓上下文膨胀（72h）',
    modelTier: 'open_weight_self_hosted',
    activeAgents: 40,
    avgInputTokens: 20000,
    avgOutputTokens: 1500,
    scenarioId: 'context_bloat',
    hoursUnattended: 72,
    sessionCapUsd: 8,
    dailyCapUsd: 90,
  },
};

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function formatUsd(amount) {
  const v = Number(amount) || 0;
  if (v >= 1000) {
    return `$${v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${v.toFixed(2)}`;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function calculateDowRisk(raw = {}) {
  const tier = MODEL_TIERS[raw.modelTier] || MODEL_TIERS.frontier_reasoning;
  const scenario = DOW_SCENARIOS[raw.scenarioId] || DOW_SCENARIOS.infinite_retry;

  const activeAgents = Math.round(clampNum(raw.activeAgents, 1, 500, 12));
  const avgInputTokens = Math.round(clampNum(raw.avgInputTokens, 500, 128000, 12000));
  const avgOutputTokens = Math.round(clampNum(raw.avgOutputTokens, 100, 32000, 2500));
  const hoursUnattended = clampNum(raw.hoursUnattended, 1, 168, 48);
  const sessionCapUsd = clampNum(raw.sessionCapUsd, 1, 1000, 15);
  const dailyCapUsd = clampNum(raw.dailyCapUsd, 5, 50000, 120);

  const effectiveInputTokensPerStep = Math.round(avgInputTokens * scenario.inputMultiplier);
  const effectiveOutputTokensPerStep = Math.round(
    avgOutputTokens * tier.reasoningOutputMultiplier * scenario.outputMultiplier
  );

  const inputCostPerStepUsd = (effectiveInputTokensPerStep / 1_000_000) * tier.inputPerMillionUsd;
  const outputCostPerStepUsd = (effectiveOutputTokensPerStep / 1_000_000) * tier.outputPerMillionUsd;
  const perStepCostUsd = inputCostPerStepUsd + outputCostPerStepUsd;

  const unguardedTotalSteps = Math.round(
    activeAgents * scenario.stepsPerHourPerAgent * scenario.concurrencyMultiplier * hoursUnattended
  );
  const unguardedBillUsd = Number((unguardedTotalSteps * perStepCostUsd).toFixed(2));

  const retriggers = Math.max(1, Math.ceil(hoursUnattended / scenario.staticRetriggerHours));
  const staticRawSteps = Math.round(activeAgents * 50 * retriggers * scenario.staticFanoutSessions);
  const staticTotalSteps = Math.min(unguardedTotalSteps, staticRawSteps);
  const staticMaxStepsBillUsd = Number((staticTotalSteps * perStepCostUsd).toFixed(2));

  const daysWindow = Math.max(1, hoursUnattended / 24);
  const perSessionAggregateCapUsd = activeAgents * sessionCapUsd;
  const tenantWindowCapUsd = dailyCapUsd * daysWindow;
  const hardPolicyCeilingUsd = Math.min(perSessionAggregateCapUsd, tenantWindowCapUsd);

  const nexusclawCappedBillUsd = Number(
    Math.min(unguardedBillUsd, staticMaxStepsBillUsd, hardPolicyCeilingUsd).toFixed(2)
  );

  const earlyBreakerEstimateUsd = Number(
    Math.min(nexusclawCappedBillUsd, activeAgents * scenario.breakerTripSteps * perStepCostUsd).toFixed(2)
  );

  const modeledSavingsUsd = Number(Math.max(0, unguardedBillUsd - nexusclawCappedBillUsd).toFixed(2));
  const modeledSavingsPct =
    unguardedBillUsd > 0 ? Number(((modeledSavingsUsd / unguardedBillUsd) * 100).toFixed(1)) : 0;
  const vsStaticSavingsUsd = Number(Math.max(0, staticMaxStepsBillUsd - nexusclawCappedBillUsd).toFixed(2));

  let riskSeverity = 'LOW';
  if (unguardedBillUsd >= 10000) {
    riskSeverity = 'CRITICAL';
  } else if (unguardedBillUsd >= 2500) {
    riskSeverity = 'HIGH';
  } else if (unguardedBillUsd >= 500) {
    riskSeverity = 'MODERATE';
  }

  return {
    input: {
      modelTier: tier.id,
      activeAgents,
      avgInputTokens,
      avgOutputTokens,
      scenarioId: scenario.id,
      hoursUnattended,
      sessionCapUsd,
      dailyCapUsd,
    },
    tier,
    scenario,
    effectiveInputTokensPerStep,
    effectiveOutputTokensPerStep,
    perStepCostUsd: Number(perStepCostUsd.toFixed(6)),
    unguardedTotalSteps,
    staticTotalSteps,
    retriggers,
    unguardedBillUsd,
    staticMaxStepsBillUsd,
    hardPolicyCeilingUsd: Number(hardPolicyCeilingUsd.toFixed(2)),
    nexusclawCappedBillUsd,
    earlyBreakerEstimateUsd,
    modeledSavingsUsd,
    modeledSavingsPct,
    vsStaticSavingsUsd,
    riskSeverity,
    contextTokenCeiling: Math.min(128000, Math.max(16000, Math.round(avgInputTokens * 2.5))),
  };
}

export function renderCostComparisonSvg(result) {
  const maxVal = Math.max(result.unguardedBillUsd, result.staticMaxStepsBillUsd, result.nexusclawCappedBillUsd, 10);
  const chartLeft = 186;
  const maxBarWidth = 370;

  const bars = [
    {
      label: 'Unguarded Runaway',
      sub: `${result.unguardedTotalSteps.toLocaleString('en-US')} steps`,
      val: result.unguardedBillUsd,
      fill: '#be123c',
      textFill: '#9f1239',
      y: 94,
    },
    {
      label: 'Static max_steps=50',
      sub: `${result.staticTotalSteps.toLocaleString('en-US')} steps (${result.retriggers}x runs)`,
      val: result.staticMaxStepsBillUsd,
      fill: '#b45309',
      textFill: '#92400e',
      y: 164,
    },
    {
      label: 'NexusClaw Hard Cap',
      sub: `Cap ${formatUsd(result.hardPolicyCeilingUsd)} / Cycle Breaker`,
      val: result.nexusclawCappedBillUsd,
      fill: '#047857',
      textFill: '#065f46',
      y: 234,
    },
  ];

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const x = Math.round(chartLeft + frac * maxBarWidth);
    const tickLabel = formatUsd(maxVal * frac);
    return [
      `<line x1="${x}" y1="78" x2="${x}" y2="288" stroke="#e2e8f0" stroke-width="1" />`,
      `<text x="${x}" y="304" font-family="monospace" font-size="9.5" fill="#64748b" text-anchor="middle">${escapeXml(tickLabel)}</text>`,
    ].join('\n    ');
  });

  const barRows = bars.map((b) => {
    const rawW = (b.val / maxVal) * maxBarWidth;
    const width = Math.max(b.val > 0 ? 6 : 2, Math.round(rawW));
    const valueX = chartLeft + width + 8;
    return [
      `<text x="${chartLeft - 10}" y="${b.y + 15}" font-family="sans-serif" font-size="11.5" font-weight="700" fill="#0f172a" text-anchor="end">${escapeXml(b.label)}</text>`,
      `<text x="${chartLeft - 10}" y="${b.y + 30}" font-family="monospace" font-size="9.5" fill="#64748b" text-anchor="end">${escapeXml(b.sub)}</text>`,
      `<rect x="${chartLeft}" y="${b.y}" width="${width}" height="34" rx="5" fill="${b.fill}" />`,
      `<text x="${valueX}" y="${b.y + 22}" font-family="monospace" font-size="12" font-weight="700" fill="${b.textFill}">${escapeXml(formatUsd(b.val))}</text>`,
    ].join('\n    ');
  });

  const title = `AI Agent DoW Exposure: ${result.scenario.shortLabel} (${result.input.hoursUnattended}h, ${result.input.activeAgents} Agents)`;
  const subtitle = `Model: ${result.tier.shortLabel} | Est. Step: ${formatUsd(result.perStepCostUsd)} | Modeled Savings: ${formatUsd(result.modeledSavingsUsd)} (${result.modeledSavingsPct}%)`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 340" width="700" height="340" role="img" aria-label="${escapeXml(title)}">`,
    '  <rect x="0" y="0" width="700" height="340" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1" />',
    '  <rect x="0" y="0" width="700" height="62" rx="8" fill="#0f172a" />',
    `  <text x="20" y="27" font-family="sans-serif" font-size="14" font-weight="700" fill="#ffffff">${escapeXml(title)}</text>`,
    `  <text x="20" y="48" font-family="monospace" font-size="10.5" fill="#5eead4">${escapeXml(subtitle)}</text>`,
    '  <g>',
    `    ${gridLines.join('\n    ')}`,
    '  </g>',
    '  <g>',
    `    ${barRows.join('\n    ')}`,
    '  </g>',
    `  <text x="20" y="328" font-family="sans-serif" font-size="9.5" fill="#475569">Modeled scenario estimate (illustrative API/GPU unit rates). Early cycle/hop breaker est.: ${escapeXml(formatUsd(result.earlyBreakerEstimateUsd))}</text>`,
    '</svg>',
  ].join('\n');
}

export function generateFinopsBreakerYaml(result) {
  const { input, scenario, tier } = result;
  return [
    '# NexusClaw FinOps Denial-of-Wallet (DoW) & Loop Circuit Breaker Policy',
    `# Generated by Tool #18 | Scenario: ${scenario.id} | Model Tier: ${tier.id}`,
    'policy_version: "1.0"',
    'breaker_profile: "enterprise-agent-finops-dow-guard"',
    'fail_closed: true',
    '',
    'budget_limits:',
    `  model_tier: "${tier.id}"`,
    `  active_agent_fleet_baseline: ${input.activeAgents}`,
    `  per_session_usd_cap: ${input.sessionCapUsd.toFixed(2)}`,
    `  daily_tenant_usd_cap: ${input.dailyCapUsd.toFixed(2)}`,
    `  unattended_window_hours: ${input.hoursUnattended}`,
    `  context_token_ceiling: ${result.contextTokenCeiling}`,
    '',
    'cascade_circuit_breakers:',
    '  max_hops: 4',
    '  max_retries_per_tool: 3',
    '  max_fanout_branches: 6',
    '  cycle_detection: true',
    '  duplicate_error_trip_threshold: 3',
    '  exponential_backoff_ms: [500, 1500, 4500]',
    '',
    'alerting_and_siem:',
    '  warn_at_budget_pct: 70',
    '  hard_trip_at_budget_pct: 100',
    '  on_trip_action: "fail_closed_and_page_soc"',
    '  siem_event_code: "FINOPS_DOW_BREAKER_TRIPPED"',
    '  redact_raw_pii_in_telemetry: true',
    '',
  ].join('\n');
}

export function generateCfoMemoMarkdown(result) {
  const { input, tier, scenario } = result;
  return [
    '# CFO / VP Engineering Brief: AI Agent Denial-of-Wallet (DoW) Spend Risk & Circuit Breaker Sizing',
    '',
    '> **Objective Applicability Boundary (Read First)**: If your team is running a **1–2 week single-user POC**, personal playground, or low-volume internal demo on **Dify, Coze, or n8n** with a low prepaid API key limit, provider-side credit limits are simpler and sufficient. Deploy deterministic per-session USD caps, hop/cycle breakers, and SIEM telemetry when autonomous or multi-agent fleets run unattended across weekends or shared enterprise API keys.',
    '',
    '## 1. Modeled Runaway Scenario Parameters',
    `- **Model Tier**: ${tier.shortLabel} (Input $${tier.inputPerMillionUsd}/1M, Output $${tier.outputPerMillionUsd}/1M, Reasoning Multiplier ${tier.reasoningOutputMultiplier}x)`,
    `- **Failure Mode**: ${scenario.shortLabel} (\`${scenario.id}\`) — ${scenario.description}`,
    `- **Fleet Size & Window**: ${input.activeAgents} active agents × ${input.hoursUnattended} hours unattended`,
    `- **Avg Tokens / Step**: ${input.avgInputTokens.toLocaleString('en-US')} input / ${input.avgOutputTokens.toLocaleString('en-US')} output (effective scenario-amplified cost: **${formatUsd(result.perStepCostUsd)} / step**)`,
    `- **Configured NexusClaw Caps**: Per-session **${formatUsd(input.sessionCapUsd)}** · Daily tenant **${formatUsd(input.dailyCapUsd)}** · \`max_hops <= 4\` · \`max_retries <= 3\` · \`max_fanout <= 6\``,
    '',
    '## 2. Modeled Financial Exposure Comparison (Transparent Arithmetic)',
    '',
    '| Governance Posture | Modeled Steps | Worst-Case Exposure (USD) | Delta vs. Unguarded |',
    '| :--- | ---: | ---: | ---: |',
    `| **Unguarded Runaway Loop** | ${result.unguardedTotalSteps.toLocaleString('en-US')} | **${formatUsd(result.unguardedBillUsd)}** | Baseline (${result.riskSeverity}) |`,
    `| **Static \`max_steps = 50\` Only** (${result.retriggers}x re-triggers) | ${result.staticTotalSteps.toLocaleString('en-US')} | **${formatUsd(result.staticMaxStepsBillUsd)}** | -${formatUsd(Math.max(0, result.unguardedBillUsd - result.staticMaxStepsBillUsd))} |`,
    `| **NexusClaw Hard-Capped Exposure** | Hard USD Ceiling | **${formatUsd(result.nexusclawCappedBillUsd)}** | **-${formatUsd(result.modeledSavingsUsd)} (${result.modeledSavingsPct}%)** |`,
    '',
    `- **Early Deterministic Cycle/Retry Trip Estimate**: ~**${formatUsd(result.earlyBreakerEstimateUsd)}** (assuming \`${scenario.primaryMitigation}\` trips within ${scenario.breakerTripSteps} steps/agent).`,
    '',
    '## 3. Honest Modeling Disclaimer',
    '- Unit token rates above are illustrative commercial/GPU amortized reference tiers, not vendor price quotes; actual billing depends on provider prompt-caching discounts, batch APIs, and contract commitments.',
    '- Budget circuit breakers bound spend and runaway loops, but do not replace application correctness testing or provider-level hard account spend alerts (use both in defense-in-depth).',
    '',
    '## 4. Ready-to-Deploy Policy (`finops-budget-breaker.yaml`)',
    '```yaml',
    generateFinopsBreakerYaml(result).trim(),
    '```',
    '',
  ].join('\n');
}
