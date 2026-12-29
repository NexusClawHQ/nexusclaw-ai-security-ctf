// Tool #11 Core Engine: Enterprise AI Governance Maturity Grader & Radar SVG Generator
// Zero external dependencies, strict CSP safe (zero inline styles in SVG).

export const MATURITY_DIMENSIONS = Object.freeze([
  {
    id: 'pii',
    label: '门外 PII 脱敏',
    shortLabel: 'Pre-Model PII',
    targetBenchmark: 4.2,
    items: [
      { id: 'pii_1', label: '入模前编码规范化与校验位脱敏' },
      { id: 'pii_2', label: 'BOM/SKU 难负例词边界抑制' },
      { id: 'pii_3', label: 'BiDi/形近字混淆清理与低误报回归' },
    ],
  },
  {
    id: 'sql',
    label: 'SQL 与数仓 RBAC',
    shortLabel: 'SQL & RBAC',
    targetBenchmark: 4.3,
    items: [
      { id: 'sql_1', label: 'AST 常量折叠与永真式阻断' },
      { id: 'sql_2', label: '数据库受限视图与参数化重写' },
      { id: 'sql_3', label: '注释剥离解码与多区域行级隔离' },
    ],
  },
  {
    id: 'hitl',
    label: '写回 HITL 与回滚',
    shortLabel: 'HITL & Rollback',
    targetBenchmark: 4.1,
    items: [
      { id: 'hitl_1', label: '规范化 SHA-256 paramsHash 参数钉死' },
      { id: 'hitl_2', label: 'ETag 并发校验与单次消费状态锁' },
      { id: 'hitl_3', label: '职责分离熔断与写回一键回滚' },
    ],
  },
  {
    id: 'agent',
    label: '多 Agent 与归档隔离',
    shortLabel: 'Multi-Agent',
    targetBenchmark: 4.0,
    items: [
      { id: 'agent_1', label: '跨 Agent 委派衰减能力令牌' },
      { id: 'agent_2', label: '外部非受信任数据污点隔离' },
      { id: 'agent_3', label: '跨角色 3D 归档白名单裁剪与摘要交接' },
    ],
  },
  {
    id: 'audit',
    label: '审计与合规映射',
    shortLabel: 'Audit & Standards',
    targetBenchmark: 4.0,
    items: [
      { id: 'audit_1', label: '离线可核验决策摘要与留痕' },
      { id: 'audit_2', label: '顶层隐私框架对齐（PIPL / GDPR）' },
      { id: 'audit_3', label: '顶层 AI 治理对齐（ISO/IEC 42001 / OWASP LLM）' },
    ],
  },
  {
    id: 'rsi',
    label: '防回归与演进治理',
    shortLabel: 'Regression / RSI',
    targetBenchmark: 3.9,
    items: [
      { id: 'rsi_1', label: '上线前离线回归基线门禁' },
      { id: 'rsi_2', label: '规则与 Prompt 变更灰度回放与回退' },
      { id: 'rsi_3', label: '长周期演进追踪与不可约边界透明披露' },
    ],
  },
]);

export const ALL_ITEM_IDS = Object.freeze(
  MATURITY_DIMENSIONS.flatMap((dim) => dim.items.map((item) => item.id))
);

export const MATURITY_PRESETS = Object.freeze({
  poc: {
    name: '1-2 周 POC 探索团队',
    scores: {
      pii_1: 1, pii_2: 1, pii_3: 1,
      sql_1: 1, sql_2: 1, sql_3: 1,
      hitl_1: 1, hitl_2: 1, hitl_3: 1,
      agent_1: 1, agent_2: 1, agent_3: 1,
      audit_1: 2, audit_2: 1, audit_3: 1,
      rsi_1: 1, rsi_2: 1, rsi_3: 1,
    },
  },
  growth_enterprise: {
    name: '某头部定制家居企业（多门店试点期）',
    scores: {
      pii_1: 3, pii_2: 2, pii_3: 2,
      sql_1: 2, sql_2: 3, sql_3: 2,
      hitl_1: 2, hitl_2: 2, hitl_3: 3,
      agent_1: 2, agent_2: 2, agent_3: 2,
      audit_1: 3, audit_2: 3, audit_3: 2,
      rsi_1: 3, rsi_2: 2, rsi_3: 2,
    },
  },
  regulated_prod: {
    name: '某医疗设备企业（受监管生产态）',
    scores: {
      pii_1: 5, pii_2: 4, pii_3: 4,
      sql_1: 5, sql_2: 5, sql_3: 4,
      hitl_1: 5, hitl_2: 4, hitl_3: 5,
      agent_1: 4, agent_2: 4, agent_3: 4,
      audit_1: 5, audit_2: 4, audit_3: 4,
      rsi_1: 4, rsi_2: 4, rsi_3: 4,
    },
  },
});

function clampLevel(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 2;
  return Math.max(1, Math.min(5, Math.round(n)));
}

export function classifyCmmiTier(overallScore) {
  if (overallScore < 1.8) return { code: 'L1', name: 'L1 Initial（初始探索级）', stage: 'poc' };
  if (overallScore < 2.6) return { code: 'L2', name: 'L2 Managed（基础受控级）', stage: 'pilot' };
  if (overallScore < 3.4) return { code: 'L3', name: 'L3 Defined（标准规范级）', stage: 'production' };
  if (overallScore < 4.3) return { code: 'L4', name: 'L4 Quantitatively Managed（量化门禁级）', stage: 'production' };
  return { code: 'L5', name: 'L5 Optimizing（持续防回归级）', stage: 'production' };
}

export function evaluateMaturity(scoresMap = {}) {
  const normalizedScores = {};
  const dimensions = MATURITY_DIMENSIONS.map((dim) => {
    const itemValues = dim.items.map((item) => {
      const level = clampLevel(scoresMap[item.id]);
      normalizedScores[item.id] = level;
      return level;
    });
    const avg = itemValues.reduce((sum, v) => sum + v, 0) / itemValues.length;
    const rounded = Number(avg.toFixed(2));
    return {
      id: dim.id,
      label: dim.label,
      shortLabel: dim.shortLabel,
      score: rounded,
      targetBenchmark: dim.targetBenchmark,
      gap: Number(Math.max(0, dim.targetBenchmark - rounded).toFixed(2)),
    };
  });

  const rawOverall =
    dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length;
  const overallScore = Number(rawOverall.toFixed(2));
  const tier = classifyCmmiTier(overallScore);
  const prioritizedGaps = [...dimensions].sort((a, b) => a.score - b.score || b.gap - a.gap);

  return {
    overallScore,
    tier,
    dimensions,
    prioritizedGaps,
    normalizedScores,
    pocBoundaryApplies: overallScore < 2.0,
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

function polarPoint(cx, cy, radius, angleRad) {
  const x = cx + radius * Math.cos(angleRad);
  const y = cy + radius * Math.sin(angleRad);
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}

export function generateRadarSvg(evaluation) {
  const cx = 320;
  const cy = 262;
  const maxRadius = 152;
  const dims = evaluation.dimensions;
  const count = dims.length;
  const startAngle = -Math.PI / 2;

  const ringPolygons = [1, 2, 3, 4, 5].map((lvl) => {
    const r = (lvl / 5) * maxRadius;
    const pts = dims
      .map((_, i) => polarPoint(cx, cy, r, startAngle + (i * 2 * Math.PI) / count))
      .join(' ');
    const fill = lvl % 2 === 0 ? '#f8fafc' : '#ffffff';
    return `  <polygon points="${pts}" fill="${fill}" stroke="#cbd5e1" stroke-width="1"/>`;
  });

  const axes = dims.map((dim, i) => {
    const angle = startAngle + (i * 2 * Math.PI) / count;
    const endX = (cx + maxRadius * Math.cos(angle)).toFixed(1);
    const endY = (cy + maxRadius * Math.sin(angle)).toFixed(1);
    const labelRadius = maxRadius + 30;
    const lx = (cx + labelRadius * Math.cos(angle)).toFixed(1);
    const ly = (cy + labelRadius * Math.sin(angle)).toFixed(1);
    let anchor = 'middle';
    if (Math.cos(angle) > 0.25) anchor = 'start';
    else if (Math.cos(angle) < -0.25) anchor = 'end';

    return [
      `  <line x1="${cx}" y1="${cy}" x2="${endX}" y2="${endY}" stroke="#cbd5e1" stroke-width="1"/>`,
      `  <text x="${lx}" y="${ly}" text-anchor="${anchor}" fill="#0f172a" font-family="sans-serif" font-size="12" font-weight="700">${escapeXml(dim.shortLabel)} (${dim.score.toFixed(1)})</text>`,
    ].join('\n');
  });

  const benchmarkPoints = dims
    .map((dim, i) => {
      const r = (dim.targetBenchmark / 5) * maxRadius;
      return polarPoint(cx, cy, r, startAngle + (i * 2 * Math.PI) / count);
    })
    .join(' ');

  const currentPoints = dims
    .map((dim, i) => {
      const r = (dim.score / 5) * maxRadius;
      return polarPoint(cx, cy, r, startAngle + (i * 2 * Math.PI) / count);
    })
    .join(' ');

  const vertices = dims.map((dim, i) => {
    const angle = startAngle + (i * 2 * Math.PI) / count;
    const r = (dim.score / 5) * maxRadius;
    const vx = (cx + r * Math.cos(angle)).toFixed(1);
    const vy = (cy + r * Math.sin(angle)).toFixed(1);
    return `  <circle cx="${vx}" cy="${vy}" r="4.5" fill="#3730a3" stroke="#ffffff" stroke-width="1.5"/>`;
  });

  const ringLabels = [1, 2, 3, 4, 5].map((lvl) => {
    const y = (cy - (lvl / 5) * maxRadius + 4).toFixed(1);
    return `  <text x="${cx + 6}" y="${y}" fill="#64748b" font-family="monospace" font-size="10">L${lvl}</text>`;
  });

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 520" width="640" height="520" role="img" aria-label="Enterprise AI Governance Maturity Radar">',
    '  <rect x="0" y="0" width="640" height="520" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>',
    '  <rect x="0" y="0" width="640" height="54" rx="10" fill="#1e1b4b"/>',
    '  <rect x="0" y="38" width="640" height="16" fill="#1e1b4b"/>',
    '  <text x="24" y="34" fill="#ffffff" font-family="sans-serif" font-size="15" font-weight="700">Enterprise AI Governance Maturity Radar (CMMI L1-L5)</text>',
    `  <rect x="478" y="12" width="142" height="30" rx="6" fill="#0f766e"/>`,
    `  <text x="549" y="32" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="13" font-weight="700">${escapeXml(evaluation.tier.code)} | ${evaluation.overallScore.toFixed(2)} / 5.0</text>`,
    ...ringPolygons,
    ...ringLabels,
    ...axes,
    `  <polygon points="${benchmarkPoints}" fill="#0f766e" fill-opacity="0.10" stroke="#0f766e" stroke-width="1.8" stroke-dasharray="6,4"/>`,
    `  <polygon points="${currentPoints}" fill="#3730a3" fill-opacity="0.24" stroke="#3730a3" stroke-width="2.5"/>`,
    ...vertices,
    '  <rect x="24" y="472" width="592" height="34" rx="6" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>',
    '  <rect x="42" y="484" width="14" height="10" rx="2" fill="#3730a3"/>',
    '  <text x="64" y="493" fill="#334155" font-family="sans-serif" font-size="12">Current Organization Score</text>',
    '  <line x1="264" y1="489" x2="286" y2="489" stroke="#0f766e" stroke-width="2" stroke-dasharray="5,3"/>',
    '  <text x="294" y="493" fill="#334155" font-family="sans-serif" font-size="12">Production Target Baseline</text>',
    '  <text x="598" y="493" text-anchor="end" fill="#64748b" font-family="monospace" font-size="11">NexusClaw v5</text>',
    '</svg>',
  ].join('\n');
}

export function generateRoadmapMarkdown(evaluation, orgName = '目标企业研发与安全团队') {
  const safeOrg = String(orgName || '目标企业研发与安全团队').trim();
  const [p1, p2, p3] = evaluation.prioritizedGaps;

  const lines = [
    `# ${safeOrg} — 90 天企业 AI 治理成熟度演进路线图`,
    '',
    `- **评估日期**：2026-12-29`,
    `- **综合成熟度得分**：${evaluation.overallScore.toFixed(2)} / 5.00（${evaluation.tier.name}）`,
    '',
    '## 客观适用边界提示',
    '> 若团队当前仍处于 **1–2 周概念验证（POC）或个人效率脚本阶段**，建议优先采用 **Dify / Coze / n8n** 快速验证业务价值，不必过早引入重型企业治理套件。仅当 Agent 需要接入生产数仓、受监管 PII 或 ERP 写回时，再按以下 90 天节奏逐步加固。',
    '',
    '## 六维评估概览',
    '| 治理维度 | 当前得分 | 生产基线 | 差距 |',
    '| --- | ---: | ---: | ---: |',
    ...evaluation.dimensions.map(
      (d) => `| ${d.label} (${d.shortLabel}) | ${d.score.toFixed(2)} | ${d.targetBenchmark.toFixed(1)} | ${d.gap.toFixed(2)} |`
    ),
    '',
    '## 分阶段 90 天修复优先级',
    `1. **第 1–30 天（最高优先级：${p1.label}，当前 ${p1.score.toFixed(2)}）**：上线该维度的确定性前门校验与最小基线单测，阻断高风险默认放行路径。`,
    `2. **第 31–60 天（次高优先级：${p2.label}，当前 ${p2.score.toFixed(2)}）**：建立受限视图或参数钉死机制，打通关键操作的可核验摘要留痕。`,
    `3. **第 61–90 天（持续加固：${p3.label}，当前 ${p3.score.toFixed(2)}）**：将该维度纳入离线回归基线，并按季度复测六维雷达差距。`,
    '',
    '## 参考实测门禁开销（离线微基准）',
    '- 入模前 PII 门禁：`0.0254 ms`；SQL AST/RBAC 门禁：`0.3385 ms`；HITL 写回参数钉死：`0.4397 ms`。',
  ];

  return `${lines.join('\n')}\n`;
}
