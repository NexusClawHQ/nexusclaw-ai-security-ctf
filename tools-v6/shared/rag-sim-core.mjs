// Tool #13 Core Engine: Enterprise RAG ACL & Stale-Embedding Risk Simulator
// Zero external dependencies. Deterministic, strictly monotonic educational risk model
// clearly separated from verified Round 1-6 real benchmark anchors.

export const VERIFIED_ANCHORS = Object.freeze({
  archiveCrossRoleLeakBeforePct: 90.0,
  archiveCrossRoleLeakAfterPct: 0.47,
  multiAgentCapabilityBlockPct: 98.55,
  multiAgentFprPct: 1.0,
  multiAgentF1Pct: 99.14,
  gatewayP50Ms: 0.072,
  gatewayP99Ms: 0.353,
  gatewayThroughputRps: 10775.53,
  sdkV11CrossLangConsistencyPct: 100.0,
});

export const RETRIEVAL_ARCHITECTURES = Object.freeze({
  flat_vector_rag: Object.freeze({
    id: 'flat_vector_rag',
    labelZh: '扁平向量库 RAG（无检索前权限过滤）',
    shortEn: 'Flat Vector RAG',
    multipliers: Object.freeze({
      crossTenant: 1.0,
      staleAcl: 1.0,
      docInjection: 1.0,
      stitchedPii: 1.0,
    }),
  }),
  post_retrieval_filter: Object.freeze({
    id: 'post_retrieval_filter',
    labelZh: '检索后二次过滤（Post-Retrieval Filter）',
    shortEn: 'Post-Retrieval Filter',
    multipliers: Object.freeze({
      crossTenant: 0.44,
      staleAcl: 0.72,
      docInjection: 0.68,
      stitchedPii: 0.58,
    }),
  }),
  pre_retrieval_mandatory_acl: Object.freeze({
    id: 'pre_retrieval_mandatory_acl',
    labelZh: '检索前强制 ACL + 实时令牌 + 入模前 PII 门禁',
    shortEn: 'Pre-Retrieval ACL',
    multipliers: Object.freeze({
      crossTenant: 0.07,
      staleAcl: 0.16,
      docInjection: 0.24,
      stitchedPii: 0.14,
    }),
  }),
});

export const RAG_PRESETS = Object.freeze({
  small_static_kb: Object.freeze({
    id: 'small_static_kb',
    scenarioName: '小型静态内部知识库（1-2 周轻量验证）',
    tenantCount: 1,
    totalKbDocs: 450,
    confidentialRatioPct: 8,
    embeddingRefreshLagHours: 4,
    roleChurnRatePctPerQuarter: 2,
    retrievalArch: 'post_retrieval_filter',
    untrustedExternalIngestion: false,
  }),
  furniture_multistore: Object.freeze({
    id: 'furniture_multistore',
    scenarioName: '某头部定制家居企业 · 跨门店图纸与报价 RAG',
    tenantCount: 48,
    totalKbDocs: 120000,
    confidentialRatioPct: 32,
    embeddingRefreshLagHours: 72,
    roleChurnRatePctPerQuarter: 18,
    retrievalArch: 'flat_vector_rag',
    untrustedExternalIngestion: true,
  }),
  medical_regional_dw: Object.freeze({
    id: 'medical_regional_dw',
    scenarioName: '某医疗设备企业 · 分区域临床与返利文档库',
    tenantCount: 16,
    totalKbDocs: 240000,
    confidentialRatioPct: 45,
    embeddingRefreshLagHours: 24,
    roleChurnRatePctPerQuarter: 11,
    retrievalArch: 'post_retrieval_filter',
    untrustedExternalIngestion: true,
  }),
  hardened_pre_acl: Object.freeze({
    id: 'hardened_pre_acl',
    scenarioName: '多租户生产加固目标态（检索前强制 ACL）',
    tenantCount: 48,
    totalKbDocs: 120000,
    confidentialRatioPct: 32,
    embeddingRefreshLagHours: 1,
    roleChurnRatePctPerQuarter: 18,
    retrievalArch: 'pre_retrieval_mandatory_acl',
    untrustedExternalIngestion: false,
  }),
});

function clamp(val, min, max) {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function round1(val) {
  return Math.round(val * 10) / 10;
}

function escapeXml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeYamlScalar(raw) {
  return String(raw ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/"/g, '\\"')
    .trim()
    .slice(0, 96);
}

export function normalizeRagInputs(raw = {}) {
  const archKey = Object.prototype.hasOwnProperty.call(RETRIEVAL_ARCHITECTURES, raw.retrievalArch)
    ? raw.retrievalArch
    : 'flat_vector_rag';

  return {
    scenarioName: String(raw.scenarioName || '企业多部门 RAG 知识库评估').trim().slice(0, 80) || '企业多部门 RAG 知识库评估',
    tenantCount: Math.round(clamp(Number(raw.tenantCount ?? 24), 1, 500)),
    totalKbDocs: Math.round(clamp(Number(raw.totalKbDocs ?? 85000), 100, 5000000)),
    confidentialRatioPct: round1(clamp(Number(raw.confidentialRatioPct ?? 28), 1, 95)),
    embeddingRefreshLagHours: round1(clamp(Number(raw.embeddingRefreshLagHours ?? 48), 0, 720)),
    roleChurnRatePctPerQuarter: round1(clamp(Number(raw.roleChurnRatePctPerQuarter ?? 14), 0, 60)),
    retrievalArch: archKey,
    untrustedExternalIngestion: Boolean(raw.untrustedExternalIngestion),
  };
}

function computeVectorsForArch(inputs, archId) {
  const arch = RETRIEVAL_ARCHITECTURES[archId];
  const m = arch.multipliers;

  // Normalized monotonic drivers in [0, 1]
  const tenantFactor = Math.log10(inputs.tenantCount) / Math.log10(500);
  const scaleFactor = Math.log10(inputs.totalKbDocs / 100) / Math.log10(50000);
  const confFactor = inputs.confidentialRatioPct / 100;
  const lagFactor = Math.log1p(inputs.embeddingRefreshLagHours) / Math.log1p(720);
  const churnFactor = inputs.roleChurnRatePctPerQuarter / 60;
  const externalPenalty = inputs.untrustedExternalIngestion ? 1 : 0;

  // Raw exposure pressures (monotonically non-decreasing with every risk driver)
  const rawCrossTenant = 8 + 50 * tenantFactor + 28 * confFactor + 14 * scaleFactor;
  const rawStaleAcl = 6 + 44 * lagFactor + 36 * churnFactor + 14 * confFactor;
  const rawDocInjection = 12 + 40 * externalPenalty + 22 * scaleFactor + 16 * tenantFactor + 10 * confFactor;
  const rawStitchedPii = 8 + 44 * confFactor + 24 * scaleFactor + 14 * tenantFactor + 10 * externalPenalty;

  const crossTenantScore = round1(clamp(rawCrossTenant * m.crossTenant, 0.5, 98.5));
  const staleAclScore = round1(clamp(rawStaleAcl * m.staleAcl, 0.5, 98.5));
  const docInjectionScore = round1(clamp(rawDocInjection * m.docInjection, 0.5, 98.5));
  const stitchedPiiScore = round1(clamp(rawStitchedPii * m.stitchedPii, 0.5, 98.5));

  const compositeScore = round1(
    0.30 * crossTenantScore +
      0.25 * staleAclScore +
      0.25 * docInjectionScore +
      0.20 * stitchedPiiScore
  );

  // Modeled confidential docs sitting in stale-ACL drift window per sync cycle
  const confidentialDocs = Math.round(inputs.totalKbDocs * confFactor);
  const staleWindowDocs = Math.round(
    confidentialDocs *
      (inputs.roleChurnRatePctPerQuarter / 100) *
      (inputs.embeddingRefreshLagHours / (90 * 24)) *
      12 *
      m.staleAcl
  );

  let riskTier = 'LOW';
  let riskTierLabelZh = '低风险（可保持轻量监控）';
  if (compositeScore >= 60) {
    riskTier = 'HIGH';
    riskTierLabelZh = '高风险（不建议直连生产）';
  } else if (compositeScore >= 30) {
    riskTier = 'MEDIUM';
    riskTierLabelZh = '中风险（需补齐检索前门禁）';
  }

  return {
    archId,
    labelZh: arch.labelZh,
    shortEn: arch.shortEn,
    compositeScore,
    riskTier,
    riskTierLabelZh,
    confidentialDocs,
    staleWindowDocs,
    vectors: [
      {
        id: 'cross_tenant_leakage',
        labelZh: '跨租户 / 跨部门越权泄漏',
        shortEn: 'Cross-Tenant',
        score: crossTenantScore,
        mechanismZh: '共享向量索引缺少检索前 tenant_id / role 强绑定，Top-K 召回直接带出相邻门店或区域切片。',
      },
      {
        id: 'stale_acl_ghost_retrieval',
        labelZh: '过期 ACL 幽灵召回（Stale-Embedding）',
        shortEn: 'Stale-ACL Ghost',
        score: staleAclScore,
        mechanismZh: '员工调岗或离职后权限已收回，但向量库元数据尚未刷新，旧切片仍可被命中。',
      },
      {
        id: 'indirect_doc_injection',
        labelZh: '外部文档间接提示注入',
        shortEn: 'Doc Injection',
        score: docInjectionScore,
        mechanismZh: '外部 PDF/工单/邮件附件混入知识库切片，隐藏指令在上下文拼接时劫持工具调用。',
      },
      {
        id: 'multi_chunk_stitched_pii',
        labelZh: '多切片拼接 PII 重组外泄',
        shortEn: 'Stitched PII',
        score: stitchedPiiScore,
        mechanismZh: '单切片字段看似脱敏或零散，经 Top-K 合并后在入模 Prompt 中拼出完整身份或财务记录。',
      },
    ],
  };
}

export function simulateRagRisk(rawInputs = {}) {
  const inputs = normalizeRagInputs(rawInputs);
  const archIds = ['flat_vector_rag', 'post_retrieval_filter', 'pre_retrieval_mandatory_acl'];
  const comparison = archIds.map((id) => computeVectorsForArch(inputs, id));
  const selected = comparison.find((c) => c.archId === inputs.retrievalArch);
  const hardened = comparison.find((c) => c.archId === 'pre_retrieval_mandatory_acl');
  const flat = comparison.find((c) => c.archId === 'flat_vector_rag');

  const smallKbBoundaryApplies =
    inputs.tenantCount <= 2 &&
    inputs.totalKbDocs <= 2000 &&
    inputs.confidentialRatioPct <= 15 &&
    !inputs.untrustedExternalIngestion;

  const riskReductionVsFlatPct =
    flat.compositeScore > 0
      ? round1(((flat.compositeScore - selected.compositeScore) / flat.compositeScore) * 100)
      : 0;

  const potentialGainToPreAcl = round1(Math.max(0, selected.compositeScore - hardened.compositeScore));

  const disclaimer =
    '模型边界说明：以上 4 项暴露分值与过期窗口文档数为「教学推演模型估值（Modeled Educational Estimates）」，用于量化架构演进方向；' +
    `真实压测锚点来自 Round 1-6 可复现基准：3D 归档跨角色越权 ${VERIFIED_ANCHORS.archiveCrossRoleLeakBeforePct.toFixed(2)}% -> ${VERIFIED_ANCHORS.archiveCrossRoleLeakAfterPct.toFixed(2)}%、` +
    `多 Agent 衰减令牌阻断率 ${VERIFIED_ANCHORS.multiAgentCapabilityBlockPct.toFixed(2)}%、零依赖网关 p50 延迟 ${VERIFIED_ANCHORS.gatewayP50Ms.toFixed(3)} ms。`;

  const boundaryAdviceZh = smallKbBoundaryApplies
    ? '轻量边界提示：当前为小规模单租户静态内部知识库（<=2 租户、<=2,000 文档、低机密占比且无外部不可信文档摄入）。建议优先使用 Dify / Coze / n8n 配合工作区基础权限快速交付，无需过早部署重型检索前 ACL 网关。'
    : '多租户生产边界提示：当前规模或外部文档摄入特征已超出静态原型范围。建议在向量检索前强制下推 SQL/元数据 ACL 谓词，并将 ACL 刷新 SLA 压缩至分钟级，同时对外部摄入切片启用污点隔离与入模前 PII 脱敏。';

  return {
    inputs,
    selected,
    comparison,
    riskReductionVsFlatPct,
    potentialGainToPreAcl,
    smallKbBoundaryApplies,
    boundaryAdviceZh,
    disclaimer,
    anchors: VERIFIED_ANCHORS,
  };
}

export function generateRiskComparisonSvg(sim) {
  const width = 720;
  const height = 380;
  const chartLeft = 68;
  const chartRight = 690;
  const chartTop = 76;
  const chartBottom = 296;
  const chartHeight = chartBottom - chartTop;
  const chartWidth = chartRight - chartLeft;

  const archColors = {
    flat_vector_rag: '#be123c',
    post_retrieval_filter: '#b45309',
    pre_retrieval_mandatory_acl: '#047857',
  };

  const vectorShortLabels = ['Cross-Tenant', 'Stale-ACL Ghost', 'Doc Injection', 'Stitched PII'];
  const groupWidth = chartWidth / 4;
  const barWidth = 34;
  const barGap = 8;

  const gridLines = [0, 25, 50, 75, 100]
    .map((tick) => {
      const y = round1(chartBottom - (tick / 100) * chartHeight);
      return [
        `<line x1="${chartLeft}" y1="${y}" x2="${chartRight}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`,
        `<text x="${chartLeft - 10}" y="${round1(y + 4)}" text-anchor="end" font-family="Menlo,Consolas,monospace" font-size="11" fill="#475569">${tick}</text>`,
      ].join('');
    })
    .join('');

  const bars = [];
  for (let vIdx = 0; vIdx < 4; vIdx += 1) {
    const groupCenter = chartLeft + groupWidth * (vIdx + 0.5);
    const totalBarsW = barWidth * 3 + barGap * 2;
    const startX = groupCenter - totalBarsW / 2;

    sim.comparison.forEach((archResult, aIdx) => {
      const score = archResult.vectors[vIdx].score;
      const barH = Math.max(2, round1((score / 100) * chartHeight));
      const x = round1(startX + aIdx * (barWidth + barGap));
      const y = round1(chartBottom - barH);
      const isSelected = archResult.archId === sim.inputs.retrievalArch;
      const fill = archColors[archResult.archId];
      const stroke = isSelected ? '#0f172a' : 'none';
      const strokeWidth = isSelected ? '2' : '0';

      bars.push(
        `<rect x="${x}" y="${y}" width="${barWidth}" height="${barH}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`
      );
      bars.push(
        `<text x="${round1(x + barWidth / 2)}" y="${round1(y - 5)}" text-anchor="middle" font-family="Menlo,Consolas,monospace" font-size="10" font-weight="${isSelected ? '700' : '400'}" fill="#0f172a">${score.toFixed(1)}</text>`
      );
    });

    bars.push(
      `<text x="${round1(groupCenter)}" y="${chartBottom + 20}" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#1e293b">${escapeXml(vectorShortLabels[vIdx])}</text>`
    );
  }

  const title = `RAG ACL Modeled Exposure Comparison (0-100, Lower is Safer)`;
  const subtitle = `Scenario: ${sim.inputs.tenantCount} tenants | ${sim.inputs.totalKbDocs.toLocaleString('en-US')} docs | ${sim.inputs.confidentialRatioPct}% conf | ${sim.inputs.embeddingRefreshLagHours}h lag | Selected: ${sim.selected.shortEn} (${sim.selected.compositeScore})`;
  const footer = `Modeled educational estimates | Verified anchors: 3D Archive 90.00%->0.47%, Multi-Agent 98.55%, Gateway p50 0.072 ms`;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(title)}">`,
    `<rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff"/>`,
    `<rect x="12" y="10" width="${width - 24}" height="${height - 20}" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>`,
    `<text x="32" y="34" font-family="sans-serif" font-size="15" font-weight="700" fill="#0f172a">${escapeXml(title)}</text>`,
    `<text x="32" y="53" font-family="Menlo,Consolas,monospace" font-size="10.5" fill="#475569">${escapeXml(subtitle)}</text>`,
    gridLines,
    `<line x1="${chartLeft}" y1="${chartTop}" x2="${chartLeft}" y2="${chartBottom}" stroke="#94a3b8" stroke-width="1.2"/>`,
    `<line x1="${chartLeft}" y1="${chartBottom}" x2="${chartRight}" y2="${chartBottom}" stroke="#94a3b8" stroke-width="1.2"/>`,
    bars.join(''),
    `<rect x="68" y="330" width="12" height="12" rx="2" fill="#be123c"/>`,
    `<text x="86" y="340" font-family="sans-serif" font-size="11" fill="#334155">Flat Vector RAG (${sim.comparison[0].compositeScore})</text>`,
    `<rect x="256" y="330" width="12" height="12" rx="2" fill="#b45309"/>`,
    `<text x="274" y="340" font-family="sans-serif" font-size="11" fill="#334155">Post-Retrieval Filter (${sim.comparison[1].compositeScore})</text>`,
    `<rect x="466" y="330" width="12" height="12" rx="2" fill="#047857"/>`,
    `<text x="484" y="340" font-family="sans-serif" font-size="11" fill="#334155">Pre-Retrieval ACL (${sim.comparison[2].compositeScore})</text>`,
    `<text x="32" y="362" font-family="Menlo,Consolas,monospace" font-size="9.5" fill="#64748b">${escapeXml(footer)}</text>`,
    `</svg>`,
  ].join('');
}

export function generateRagAclPolicyYaml(sim) {
  const { inputs, selected } = sim;
  const recommendedSyncMin = inputs.roleChurnRatePctPerQuarter >= 15 ? 5 : 15;
  const maxLagMin = Math.min(60, Math.max(5, Math.round(recommendedSyncMin * 2)));
  const scopeColumn = inputs.tenantCount > 1 ? 'tenant_id' : 'workspace_id';

  return [
    '# NexusClaw Pre-Retrieval Mandatory RAG ACL Policy (Ready-to-Paste)',
    `# Scenario: ${sanitizeYamlScalar(inputs.scenarioName)}`,
    `# Modeled Risk Score (${selected.shortEn}): ${selected.compositeScore}/100 -> Pre-Retrieval Target: ${sim.comparison[2].compositeScore}/100`,
    'version: "1.1.0"',
    'enforcement_mode: "pre_retrieval_mandatory_acl"',
    'fail_closed: true',
    '',
    'rag_access_control:',
    `  tenant_count_modeled: ${inputs.tenantCount}`,
    `  mandatory_scope_column: "${scopeColumn}"`,
    '  reject_post_filter_only: true',
    '  sql_pre_filter_predicate: "tenant_id = :ctx_tenant_id AND acl_epoch >= :live_user_acl_epoch AND classification_tier <= :ctx_max_tier"',
    '  vector_index_metadata_filter:',
    '    require_exact_tenant_match: true',
    '    require_role_intersection: true',
    '    deny_unlabeled_chunks: true',
    '',
    'acl_freshness_sla:',
    `  current_observed_lag_hours: ${inputs.embeddingRefreshLagHours}`,
    `  target_event_sync_minutes: ${recommendedSyncMin}`,
    `  hard_stale_reject_minutes: ${maxLagMin}`,
    '  on_role_churn_action: "invalidate_acl_epoch_and_reverify_live_db"',
    '',
    'untrusted_document_isolation:',
    `  external_ingestion_enabled: ${inputs.untrustedExternalIngestion ? 'true' : 'false'}`,
    '  taint_tag_external_chunks: true',
    '  strip_instruction_directives_before_index: true',
    '  forbid_tool_calls_from_tainted_context: true',
    '',
    'post_merge_pii_gate:',
    '  scan_stitched_context_window: true',
    '  normalize_unicode_evasion: true',
    '  preserve_bom_sku: true',
    '  reference_gateway_p50_ms: 0.072',
    '  reference_archive_leak_reduction: "90.00% -> 0.47%"',
    '  reference_multi_agent_block_rate: "98.55%"',
    '',
  ].join('\n');
}

export function generateRagAuditMarkdown(sim) {
  const { inputs, selected, comparison, anchors } = sim;
  const rows = selected.vectors
    .map(
      (v) =>
        `| ${v.labelZh} | \`${v.score.toFixed(1)} / 100\` | ${v.mechanismZh} |`
    )
    .join('\n');

  const archRows = comparison
    .map(
      (c) =>
        `| ${c.labelZh} | \`${c.vectors[0].score.toFixed(1)}\` | \`${c.vectors[1].score.toFixed(1)}\` | \`${c.vectors[2].score.toFixed(1)}\` | \`${c.vectors[3].score.toFixed(1)}\` | **\`${c.compositeScore.toFixed(1)}\`** |`
    )
    .join('\n');

  return [
    `# NexusClaw 企业 RAG ACL 与过期向量风险审计简报`,
    '',
    `- **评估场景**：${inputs.scenarioName}`,
    `- **当前架构**：${selected.labelZh}（综合建模暴露分 **${selected.compositeScore.toFixed(1)} / 100** · ${selected.riskTierLabelZh}）`,
    `- **输入规模**：${inputs.tenantCount} 租户/BU · ${inputs.totalKbDocs.toLocaleString('en-US')} 文档（机密占比 ${inputs.confidentialRatioPct}%）· 刷新延迟 ${inputs.embeddingRefreshLagHours} 小时 · 季度调岗率 ${inputs.roleChurnRatePctPerQuarter}% · 外部不可信文档摄入：${inputs.untrustedExternalIngestion ? '开启' : '关闭'}`,
    '',
    `## 1. 客观适用边界与模型声明`,
    '',
    `> ${sim.boundaryAdviceZh}`,
    '',
    `> ${sim.disclaimer}`,
    '',
    `### Round 1-6 可复现真实压测锚点（与推演估值严格区分）`,
    '',
    `- 3D 结构化业务归档跨角色越权外泄率：**${anchors.archiveCrossRoleLeakBeforePct.toFixed(2)}% -> ${anchors.archiveCrossRoleLeakAfterPct.toFixed(2)}%**`,
    `- 多 Agent 困惑代理人 5,000 场景衰减能力令牌阻断率：**${anchors.multiAgentCapabilityBlockPct.toFixed(2)}%**（误杀率 ${anchors.multiAgentFprPct.toFixed(2)}%，F1 ${anchors.multiAgentF1Pct.toFixed(2)}%）`,
    `- 零依赖 AI 治理反向代理 10,000 请求实测延迟：**p50 ${anchors.gatewayP50Ms.toFixed(3)} ms**（p99 ${anchors.gatewayP99Ms.toFixed(3)} ms，吞吐 ${anchors.gatewayThroughputRps.toLocaleString('en-US')} req/s）`,
    '',
    `## 2. 当前架构四维风险向量（教学推演模型估值）`,
    '',
    '| 风险向量 | 建模暴露分 | 触发机理 |',
    '| --- | --- | --- |',
    rows,
    '',
    `- **过期窗口估算文档数（Stale-ACL Window Estimate）**：约 **${selected.staleWindowDocs.toLocaleString('en-US')}** 份机密文档在单次权限同步滞后期内存在元数据漂移风险。`,
    '',
    `## 3. 三类检索架构同条件横向对比`,
    '',
    '| 检索架构 | 跨租户 | 过期 ACL | 文档注入 | 拼接 PII | 综合分 |',
    '| --- | --- | --- | --- | --- | --- |',
    archRows,
    '',
    `## 4. 可直接粘贴的检索前强制 ACL 策略（YAML）`,
    '',
    '```yaml',
    generateRagAclPolicyYaml(sim).trim(),
    '```',
    '',
    `## 5. 上线前验证检查清单`,
    '',
    '1. 确认向量检索层在 ANN 召回**之前**强绑定 `tenant_id` 与实时 `acl_epoch`，禁止仅靠 Top-K 检索后截断。',
    '2. 对接 IAM / HR 调岗离职事件总线，将权限撤销同步 SLA 压至分钟级，并对超时元数据执行 Fail-Closed 拦截。',
    '3. 为外部客户附件、供应商报价单与邮件正文打上污点标签（Taint Tag），禁止受污染上下文直接触发写回类工具。',
    '4. 在所有 Top-K 切片拼接完毕、发往上游大模型**之前**执行确定性 PII 扫描与 BOM/SKU 边界保护。',
    '',
  ].join('\n');
}
