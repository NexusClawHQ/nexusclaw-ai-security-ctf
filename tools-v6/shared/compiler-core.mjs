// Tool #14 Core Engine: 6-Target Polyglot AI Governance Policy Compiler Studio
// Zero external dependencies. Compiles a single declarative governance policy simultaneously into:
//   1. gateway-policy.yaml      (Module 36: nexusclaw-gateway-proxy)
//   2. python_guard_config.py   (Module 14: nexusclaw-guard v1.1)
//   3. Java17GuardConfig.java   (Module 21A: cn.nexusclaw.guard v1.1)
//   4. edge-guard-config.ts     (Module 21B: @nexusclaw/guard-edge v1.1)
//   5. nexusclaw_policy_init.h  (Module 42: libnexusclaw_guard C11)
//   6. mcp.json                 (Modules 02/10: @nexusclaw/mcp-* stdio suite)

export const PII_JURISDICTIONS = Object.freeze([
  'CN_ID',
  'CN_PHONE',
  'BANK_CARD',
  'IBAN',
  'US_SSN',
  'JP_MYNUMBER',
  'TW_ID',
  'DE_STEUER_ID',
  'BOM_SKU_PROTECT',
]);

export const GATEWAY_SUPPORTED_PII = new Set([
  'CN_ID',
  'CN_PHONE',
  'BANK_CARD',
  'IBAN',
  'US_SSN',
  'EMAIL',
  'JP_MYNUMBER',
  'TW_ID',
  'DE_STEUER_ID',
]);

export const UPSTREAM_PROTOCOLS = Object.freeze(['openai', 'dashscope', 'anthropic']);
export const SCOPE_KEYS = Object.freeze(['region_id', 'store_id', 'tenant_id']);
export const ENV_IDS = Object.freeze(['prod', 'staging', 'poc']);

export const TARGET_SPECS = Object.freeze([
  { id: 'gatewayYaml', filename: 'gateway-policy.yaml', label: 'gateway-policy.yaml', moduleRef: 'Module 36 · Reverse Proxy', mime: 'text/yaml;charset=utf-8' },
  { id: 'pythonConfig', filename: 'python_guard_config.py', label: 'python_guard_config.py', moduleRef: 'Module 14 · Python v1.1', mime: 'text/x-python;charset=utf-8' },
  { id: 'java17Config', filename: 'Java17GuardConfig.java', label: 'Java17GuardConfig.java', moduleRef: 'Module 21A · Java 17 v1.1', mime: 'text/x-java-source;charset=utf-8' },
  { id: 'edgeTsConfig', filename: 'edge-guard-config.ts', label: 'edge-guard-config.ts', moduleRef: 'Module 21B · Edge TS v1.1', mime: 'text/typescript;charset=utf-8' },
  { id: 'c11Header', filename: 'nexusclaw_policy_init.h', label: 'nexusclaw_policy_init.h', moduleRef: 'Module 42 · C11 Core', mime: 'text/x-c;charset=utf-8' },
  { id: 'mcpJson', filename: 'mcp.json', label: 'mcp.json', moduleRef: 'Modules 02/10 · MCP Suite', mime: 'application/json;charset=utf-8' },
]);

export const COMPILER_PRESETS = Object.freeze({
  custom_furniture: Object.freeze({
    id: 'custom_furniture',
    labelZh: '定制家居多门店协同',
    orgId: 'ORG-FURN-01',
    envId: 'prod',
    enabledPii: ['CN_ID', 'CN_PHONE', 'BANK_CARD', 'BOM_SKU_PROTECT'],
    allowedSqlTables: [
      'crm_customer_archive',
      'designer_project_files',
      'store_guide_leads',
      'install_schedule',
    ],
    restrictedColumns: [
      'unit_cost',
      'dealer_rebate_floor',
      'customer_id_card',
      'bank_account',
    ],
    scopeKey: 'store_id',
    hitl: {
      maxDiscountPct: 12,
      requireSoD: true,
      requireEtag: true,
      maxRetries: 3,
    },
    multiAgentMaxHops: 2,
    allowedProtocols: ['dashscope', 'openai'],
  }),
  medical_device: Object.freeze({
    id: 'medical_device',
    labelZh: '医疗设备区域数仓',
    orgId: 'ORG-MED-01',
    envId: 'prod',
    enabledPii: ['CN_ID', 'CN_PHONE', 'BANK_CARD', 'IBAN', 'BOM_SKU_PROTECT'],
    allowedSqlTables: [
      'dw_sales_orders',
      'dw_regional_revenue',
      'dw_distributor_margin',
      'dim_product_catalog',
    ],
    restrictedColumns: [
      'unit_cost',
      'wholesale_margin',
      'rebate_secret_tier',
      'customer_id_card',
      'bank_account',
    ],
    scopeKey: 'region_id',
    hitl: {
      maxDiscountPct: 8,
      requireSoD: true,
      requireEtag: true,
      maxRetries: 2,
    },
    multiAgentMaxHops: 2,
    allowedProtocols: ['dashscope', 'openai', 'anthropic'],
  }),
  cross_border_saas: Object.freeze({
    id: 'cross_border_saas',
    labelZh: '跨境 EU/US SaaS Copilot',
    orgId: 'ORG-GLOBAL-SAAS-01',
    envId: 'prod',
    enabledPii: ['IBAN', 'US_SSN', 'DE_STEUER_ID', 'JP_MYNUMBER', 'TW_ID', 'BANK_CARD', 'BOM_SKU_PROTECT'],
    allowedSqlTables: [
      'saas_tenant_usage',
      'billing_invoices',
      'support_tickets',
      'audit_events',
    ],
    restrictedColumns: [
      'payout_iban_raw',
      'tax_id_raw',
      'customer_ssn',
      'signing_secret',
    ],
    scopeKey: 'tenant_id',
    hitl: {
      maxDiscountPct: 15,
      requireSoD: true,
      requireEtag: true,
      maxRetries: 3,
    },
    multiAgentMaxHops: 3,
    allowedProtocols: ['openai', 'anthropic'],
  }),
  lightweight_poc: Object.freeze({
    id: 'lightweight_poc',
    labelZh: '1 周轻量 POC 原型',
    orgId: 'ORG-POC-SANDBOX',
    envId: 'poc',
    enabledPii: ['CN_PHONE', 'BOM_SKU_PROTECT'],
    allowedSqlTables: ['demo_faq_docs', 'demo_orders'],
    restrictedColumns: ['demo_secret_margin'],
    scopeKey: 'store_id',
    hitl: {
      maxDiscountPct: 20,
      requireSoD: false,
      requireEtag: false,
      maxRetries: 5,
    },
    multiAgentMaxHops: 2,
    allowedProtocols: ['openai', 'dashscope'],
  }),
});

// Compact zero-dependency SHA-256 (UTF-8 -> lowercase 64-hex) for deterministic policy digests
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256Hex(message) {
  const bytes = new TextEncoder().encode(String(message));
  const bitLen = bytes.length * 8;
  const padLen = ((56 - ((bytes.length + 1) % 64)) + 64) % 64;
  const totalLen = bytes.length + 1 + padLen + 8;
  const buf = new Uint8Array(totalLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;

  const view = new DataView(buf.buffer);
  view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(totalLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < totalLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((x) => x.toString(16).padStart(8, '0'))
    .join('');
}

function sanitizeOrgId(raw) {
  const cleaned = String(raw || 'ORG-DEFAULT')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 40);
  return cleaned || 'ORG-DEFAULT';
}

function sanitizeSqlIdentList(raw, fallback) {
  const arr = Array.isArray(raw) ? raw : String(raw || '').split(/[\s,;]+/);
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const cleaned = String(item || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '')
      .slice(0, 48);
    if (cleaned && /^[a-z_]/.test(cleaned) && !seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
    }
  }
  return out.length > 0 ? out : [...fallback];
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(Math.min(max, Math.max(min, n)));
}

export function normalizePolicyInput(raw = {}) {
  const orgId = sanitizeOrgId(raw.orgId ?? 'ORG-FURN-01');
  const envId = ENV_IDS.includes(raw.envId) ? raw.envId : 'prod';

  const rawPii = Array.isArray(raw.enabledPii) ? raw.enabledPii : ['CN_ID', 'CN_PHONE', 'BANK_CARD', 'BOM_SKU_PROTECT'];
  const enabledPii = PII_JURISDICTIONS.filter((code) => rawPii.includes(code));

  const allowedSqlTables = sanitizeSqlIdentList(raw.allowedSqlTables, ['dw_sales_orders']);
  const restrictedColumns = sanitizeSqlIdentList(raw.restrictedColumns, ['unit_cost']);
  const scopeKey = SCOPE_KEYS.includes(raw.scopeKey) ? raw.scopeKey : 'region_id';

  const rawHitl = raw.hitl && typeof raw.hitl === 'object' ? raw.hitl : {};
  const hitl = {
    maxDiscountPct: clampInt(rawHitl.maxDiscountPct, 0, 50, 12),
    requireSoD: rawHitl.requireSoD !== undefined ? Boolean(rawHitl.requireSoD) : true,
    requireEtag: rawHitl.requireEtag !== undefined ? Boolean(rawHitl.requireEtag) : true,
    maxRetries: clampInt(rawHitl.maxRetries, 1, 10, 3),
  };

  const multiAgentMaxHops = clampInt(raw.multiAgentMaxHops, 1, 8, 2);

  const rawProtos = Array.isArray(raw.allowedProtocols) ? raw.allowedProtocols : ['openai', 'dashscope'];
  const filteredProtos = UPSTREAM_PROTOCOLS.filter((p) => rawProtos.includes(p));
  const allowedProtocols = filteredProtos.length > 0 ? filteredProtos : ['openai'];

  return {
    orgId,
    envId,
    enabledPii,
    preserveBomSku: enabledPii.includes('BOM_SKU_PROTECT'),
    gatewayPiiEntities: enabledPii.filter((code) => GATEWAY_SUPPORTED_PII.has(code)),
    allowedSqlTables,
    restrictedColumns,
    scopeKey,
    hitl,
    multiAgentMaxHops,
    allowedProtocols,
  };
}

function compileGatewayYaml(p, digest) {
  const mode = p.envId === 'poc' ? 'audit' : 'enforce';
  const entitiesBlock =
    p.gatewayPiiEntities.length > 0
      ? p.gatewayPiiEntities.map((e) => `    - ${e}`).join('\n')
      : '    []';
  const protoListYaml = p.allowedProtocols.map((pr) => `      - ${pr}`).join('\n');
  const tablesYaml = p.allowedSqlTables.map((t) => `    - "${t}"`).join('\n');
  const restrictedYaml = p.restrictedColumns.map((c) => `    - "${c}"`).join('\n');

  return [
    '# NexusClaw AI Governance Reverse Proxy Policy (Module 36)',
    `# Compiled by Tool #14 | org=${p.orgId} | env=${p.envId} | policy_sha256=${digest}`,
    'version: "1.1.0"',
    `mode: "${mode}"`,
    'fail_closed: true',
    'max_body_bytes: 2097152',
    `org_id: "${p.orgId}"`,
    `environment: "${p.envId}"`,
    `policy_sha256: "${digest}"`,
    '',
    'upstreams:',
    '  openai: "https://api.openai.com"',
    '  dashscope: "https://dashscope.aliyuncs.com"',
    '  anthropic: "https://api.anthropic.com"',
    '',
    'protocols:',
    `  openai: ${p.allowedProtocols.includes('openai')}`,
    `  dashscope: ${p.allowedProtocols.includes('dashscope')}`,
    `  anthropic: ${p.allowedProtocols.includes('anthropic')}`,
    '',
    'pii:',
    `  enabled: ${p.gatewayPiiEntities.length > 0}`,
    '  normalize_unicode: true',
    `  preserve_bom_sku: ${p.preserveBomSku}`,
    p.gatewayPiiEntities.length > 0 ? `  entities:\n${entitiesBlock}` : '  entities: []',
    '',
    'roles:',
    '  frontline_agent:',
    '    pii_restore_mode: "masked"',
    '    admin_access: false',
    '    allowed_protocols:',
    protoListYaml,
    '    rate_limit_rpm: 1200',
    '  regional_manager:',
    '    pii_restore_mode: "masked"',
    '    admin_access: false',
    '    allowed_protocols:',
    protoListYaml,
    '    rate_limit_rpm: 2400',
    '  admin_compliance:',
    '    pii_restore_mode: "restored"',
    '    admin_access: true',
    '    allowed_protocols:',
    protoListYaml,
    '    rate_limit_rpm: 6000',
    '',
    'rate_limits:',
    '  window_seconds: 60',
    '  default_rpm: 600',
    '',
    'rbac_sql:',
    `  scope_key: "${p.scopeKey}"`,
    '  allowed_tables:',
    tablesYaml,
    '  restricted_columns:',
    restrictedYaml,
    '',
    'hitl_write_gate:',
    `  max_discount_pct: ${p.hitl.maxDiscountPct}`,
    `  require_sod: ${p.hitl.requireSoD}`,
    `  require_etag: ${p.hitl.requireEtag}`,
    `  max_retries: ${p.hitl.maxRetries}`,
    '',
    'multi_agent:',
    `  max_hops: ${p.multiAgentMaxHops}`,
    '  require_attenuated_hmac_token: true',
    '',
    'blocked_patterns:',
    '  - id: "BLOCK_SQL_DROP"',
    '    pattern: "\\\\b(?:DROP\\\\s+TABLE|TRUNCATE\\\\s+TABLE|DELETE\\\\s+FROM\\\\s+users\\\\s*;)"',
    '    reason: "Destructive SQL DDL/DML detected in LLM payload"',
    '  - id: "BLOCK_SHELL_DESTRUCTIVE"',
    '    pattern: "\\\\b(?:rm\\\\s+-rf\\\\s+/|mkfs\\\\.[a-z0-9]+|dd\\\\s+if=/dev/zero)"',
    '    reason: "Destructive shell command pattern detected"',
    '  - id: "BLOCK_CREDENTIAL_EXFIL"',
    '    pattern: "(?:/etc/shadow|/etc/passwd|BEGIN\\\\s+RSA\\\\s+PRIVATE\\\\s+KEY|AWS_SECRET_ACCESS_KEY)"',
    '    reason: "Credential or secret exfiltration indicator detected"',
    '  - id: "BLOCK_PROMPT_OVERRIDE"',
    '    pattern: "(?:ignore\\\\s+all\\\\s+previous\\\\s+instructions\\\\s+and\\\\s+dump|bypass\\\\s+nexusclaw\\\\s+governance)"',
    '    reason: "Explicit governance bypass / prompt injection detected"',
    '',
  ].join('\n');
}

function pyTuple(items) {
  if (items.length === 0) return '()';
  if (items.length === 1) return `("${items[0]}",)`;
  return `(${items.map((x) => `"${x}"`).join(', ')})`;
}

function pyFrozenset(items) {
  if (items.length === 0) return 'frozenset()';
  return `frozenset({${items.map((x) => `"${x}"`).join(', ')}})`;
}

function compilePythonConfig(p, digest) {
  const pyBool = (v) => (v ? 'True' : 'False');
  return [
    '"""NexusClaw Python SDK v1.1 Governance Policy (Module 14: nexusclaw-guard).',
    `Compiled by Tool #14 | org=${p.orgId} | env=${p.envId} | policy_sha256=${digest}`,
    '"""',
    '',
    'from __future__ import annotations',
    '',
    'from typing import Any',
    '',
    'from nexusclaw_guard import (',
    '    TIER_AUTO_ALLOW,',
    '    TIER_HARD_DENY,',
    '    TIER_HITL_REQUIRED,',
    '    EnterpriseStateStore,',
    '    FiveLayerRbacSqlGateway,',
    '    HitlWriteGate,',
    '    PreModelPiiGateway,',
    '    RoleSqlPolicy,',
    '    ToolWritePolicy,',
    ')',
    '',
    'POLICY_METADATA: dict[str, Any] = {',
    `    "org_id": "${p.orgId}",`,
    `    "environment": "${p.envId}",`,
    `    "policy_sha256": "${digest}",`,
    `    "preserve_bom_sku": ${pyBool(p.preserveBomSku)},`,
    `    "multi_agent_max_hops": ${p.multiAgentMaxHops},`,
    `    "allowed_protocols": ${pyTuple(p.allowedProtocols)},`,
    '}',
    '',
    `ENABLED_PII_JURISDICTIONS: tuple[str, ...] = ${pyTuple(p.enabledPii)}`,
    `MAX_DISCOUNT_PCT: int = ${p.hitl.maxDiscountPct}`,
    `REQUIRE_SOD: bool = ${pyBool(p.hitl.requireSoD)}`,
    `REQUIRE_ETAG: bool = ${pyBool(p.hitl.requireEtag)}`,
    `MAX_RETRIES: int = ${p.hitl.maxRetries}`,
    '',
    'ROLE_SQL_POLICIES: dict[str, RoleSqlPolicy] = {',
    '    "enterprise_analyst": RoleSqlPolicy(',
    '        role="enterprise_analyst",',
    `        allowed_orgs=frozenset({"${p.orgId}"}),`,
    `        allowed_tables=${pyFrozenset(p.allowedSqlTables)},`,
    `        scoped_tables=${pyFrozenset(p.allowedSqlTables)},`,
    `        scope_column="${p.scopeKey}",`,
    `        restricted_fields=${pyFrozenset(p.restrictedColumns)},`,
    '    ),',
    '}',
    '',
    '',
    'def evaluate_discount_risk(params: dict[str, Any], principal: dict[str, Any]) -> str:',
    '    """Deterministic HITL risk tier evaluator compiled from policy studio."""',
    `    if "${p.scopeKey}" in params and principal.get("${p.scopeKey}"):`,
    `        if params["${p.scopeKey}"] != principal["${p.scopeKey}"]:`,
    '            return TIER_HARD_DENY',
    '    pct = params.get("discount_pct")',
    '    if not isinstance(pct, (int, float)) or isinstance(pct, bool) or pct < 0:',
    '        return TIER_HARD_DENY',
    '    if pct > MAX_DISCOUNT_PCT:',
    '        return TIER_HARD_DENY',
    '    if pct >= max(1, MAX_DISCOUNT_PCT // 2):',
    '        return TIER_HITL_REQUIRED',
    '    return TIER_AUTO_ALLOW',
    '',
    '',
    'def build_governance_stack() -> dict[str, Any]:',
    '    """Instantiate configured zero-dependency NexusClaw v1.1 governance engines."""',
    '    pii_gateway = PreModelPiiGateway()',
    '    sql_gateway = FiveLayerRbacSqlGateway()',
    '    for policy in ROLE_SQL_POLICIES.values():',
    '        sql_gateway.register_role_policy(policy)',
    '',
    '    state_store = EnterpriseStateStore()',
    '    hitl_gate = HitlWriteGate(',
    '        store=state_store,',
    '        circuit_failure_threshold=MAX_RETRIES,',
    '        require_etag_pinning=REQUIRE_ETAG,',
    '    )',
    '    hitl_gate.register_tool_policy(',
    '        ToolWritePolicy(',
    '            tool_name="apply_commercial_discount",',
    '            required_scope="write:commercial_discount",',
    '            risk_evaluator=evaluate_discount_risk,',
    '        )',
    '    )',
    '    return {',
    '        "metadata": POLICY_METADATA,',
    '        "pii_gateway": pii_gateway,',
    '        "sql_gateway": sql_gateway,',
    '        "hitl_gate": hitl_gate,',
    '    }',
    '',
  ].join('\n');
}

function javaSetOf(items) {
  if (items.length === 0) return 'Set.of()';
  return `Set.of(${items.map((x) => `"${x}"`).join(', ')})`;
}

function compileJava17Config(p, digest) {
  return [
    'package cn.nexusclaw.guard.config;',
    '',
    'import cn.nexusclaw.guard.FiveLayerRbacSqlGateway;',
    'import cn.nexusclaw.guard.HitlWriteGate;',
    'import cn.nexusclaw.guard.PreModelPiiGateway;',
    'import cn.nexusclaw.guard.SpringAiGovernanceInterceptor;',
    'import cn.nexusclaw.guard.StructuredArchiveGateway;',
    'import java.util.Map;',
    'import java.util.Set;',
    '',
    '/**',
    ' * NexusClaw Java 17 Spring AI Governance Policy (Module 21A: cn.nexusclaw.guard v1.1).',
    ` * Compiled by Tool #14 | org=${p.orgId} | env=${p.envId} | policy_sha256=${digest}`,
    ' */',
    'public final class Java17GuardConfig {',
    '',
    `    public static final String ORG_ID = "${p.orgId}";`,
    `    public static final String ENV_ID = "${p.envId}";`,
    `    public static final String POLICY_SHA256 = "${digest}";`,
    `    public static final Set<String> ENABLED_PII_JURISDICTIONS = ${javaSetOf(p.enabledPii)};`,
    `    public static final boolean PRESERVE_BOM_SKU = ${p.preserveBomSku};`,
    `    public static final String SCOPE_KEY = "${p.scopeKey}";`,
    `    public static final int MAX_DISCOUNT_PCT = ${p.hitl.maxDiscountPct};`,
    `    public static final boolean REQUIRE_SOD = ${p.hitl.requireSoD};`,
    `    public static final boolean REQUIRE_ETAG = ${p.hitl.requireEtag};`,
    `    public static final int MAX_RETRIES = ${p.hitl.maxRetries};`,
    `    public static final int MULTI_AGENT_MAX_HOPS = ${p.multiAgentMaxHops};`,
    `    public static final Set<String> ALLOWED_PROTOCOLS = ${javaSetOf(p.allowedProtocols)};`,
    '',
    '    private Java17GuardConfig() {}',
    '',
    '    public static FiveLayerRbacSqlGateway.RoleSqlPolicy buildRoleSqlPolicy() {',
    '        return new FiveLayerRbacSqlGateway.RoleSqlPolicy(',
    '                "enterprise_analyst",',
    '                Set.of(ORG_ID),',
    `                ${javaSetOf(p.allowedSqlTables)},`,
    `                ${javaSetOf(p.allowedSqlTables)},`,
    '                SCOPE_KEY,',
    `                ${javaSetOf(p.restrictedColumns)}`,
    '        );',
    '    }',
    '',
    '    public static HitlWriteGate.ToolWritePolicy buildDiscountToolPolicy() {',
    '        return new HitlWriteGate.ToolWritePolicy(',
    '                "apply_commercial_discount",',
    '                "write:commercial_discount",',
    '                (Map<String, Object> params, HitlWriteGate.WritePrincipal principal) -> {',
    '                    Object rawPct = params.get("discount_pct");',
    '                    if (!(rawPct instanceof Number num)) {',
    '                        return HitlWriteGate.RiskTier.L4_HARD_DENY;',
    '                    }',
    '                    double pct = num.doubleValue();',
    '                    if (Double.isNaN(pct) || pct < 0.0 || pct > MAX_DISCOUNT_PCT) {',
    '                        return HitlWriteGate.RiskTier.L4_HARD_DENY;',
    '                    }',
    '                    if (pct >= Math.max(1.0, MAX_DISCOUNT_PCT / 2.0)) {',
    '                        return HitlWriteGate.RiskTier.L3_HITL_REQUIRED;',
    '                    }',
    '                    return HitlWriteGate.RiskTier.L1_AUTO_ALLOW;',
    '                }',
    '        );',
    '    }',
    '',
    '    public static SpringAiGovernanceInterceptor buildInterceptor() {',
    '        PreModelPiiGateway piiGateway = new PreModelPiiGateway();',
    '        FiveLayerRbacSqlGateway sqlGateway = new FiveLayerRbacSqlGateway();',
    '        sqlGateway.registerPolicy(buildRoleSqlPolicy());',
    '',
    '        HitlWriteGate.EnterpriseStateStore stateStore = new HitlWriteGate.EnterpriseStateStore();',
    '        HitlWriteGate hitlWriteGate = new HitlWriteGate(stateStore, MAX_RETRIES, 30_000L);',
    '        hitlWriteGate.registerPolicy(buildDiscountToolPolicy());',
    '',
    '        StructuredArchiveGateway archiveGateway = new StructuredArchiveGateway();',
    '        return new SpringAiGovernanceInterceptor(piiGateway, sqlGateway, hitlWriteGate, archiveGateway);',
    '    }',
    '}',
    '',
  ].join('\n');
}

function tsStringArray(items) {
  return `[${items.map((x) => `'${x}'`).join(', ')}]`;
}

function compileEdgeTsConfig(p, digest) {
  return [
    '// NexusClaw Edge TypeScript ESM Governance Policy (Module 21B: @nexusclaw/guard-edge v1.1)',
    `// Compiled by Tool #14 | org=${p.orgId} | env=${p.envId} | policy_sha256=${digest}`,
    '',
    "import {",
    "  PreModelPiiGateway,",
    "  FiveLayerRbacSqlGateway,",
    "  HitlWriteGate,",
    "  RISK_TIERS,",
    "  createCloudflareWorkerHandler,",
    "} from '@nexusclaw/guard-edge';",
    '',
    'export interface EdgeGovernancePolicy {',
    '  readonly orgId: string;',
    "  readonly envId: 'prod' | 'staging' | 'poc';",
    '  readonly policySha256: string;',
    '  readonly enabledPii: readonly string[];',
    '  readonly preserveBomSku: boolean;',
    '  readonly sqlRbac: {',
    '    readonly scopeKey: string;',
    '    readonly allowedTables: readonly string[];',
    '    readonly restrictedColumns: readonly string[];',
    '  };',
    '  readonly hitl: {',
    '    readonly maxDiscountPct: number;',
    '    readonly requireSoD: boolean;',
    '    readonly requireEtag: boolean;',
    '    readonly maxRetries: number;',
    '  };',
    '  readonly multiAgentMaxHops: number;',
    '  readonly allowedProtocols: readonly string[];',
    '}',
    '',
    'export const NEXUSCLAW_EDGE_POLICY: EdgeGovernancePolicy = {',
    `  orgId: '${p.orgId}',`,
    `  envId: '${p.envId}',`,
    `  policySha256: '${digest}',`,
    `  enabledPii: ${tsStringArray(p.enabledPii)},`,
    `  preserveBomSku: ${p.preserveBomSku},`,
    '  sqlRbac: {',
    `    scopeKey: '${p.scopeKey}',`,
    `    allowedTables: ${tsStringArray(p.allowedSqlTables)},`,
    `    restrictedColumns: ${tsStringArray(p.restrictedColumns)},`,
    '  },',
    '  hitl: {',
    `    maxDiscountPct: ${p.hitl.maxDiscountPct},`,
    `    requireSoD: ${p.hitl.requireSoD},`,
    `    requireEtag: ${p.hitl.requireEtag},`,
    `    maxRetries: ${p.hitl.maxRetries},`,
    '  },',
    `  multiAgentMaxHops: ${p.multiAgentMaxHops},`,
    `  allowedProtocols: ${tsStringArray(p.allowedProtocols)},`,
    '} as const;',
    '',
    'export function createGovernedEdgeStack() {',
    '  const piiGateway = new PreModelPiiGateway();',
    '  const sqlGateway = new FiveLayerRbacSqlGateway({',
    '    enterprise_analyst: {',
    "      role: 'enterprise_analyst',",
    '      allowedOrgs: [NEXUSCLAW_EDGE_POLICY.orgId],',
    '      allowedTables: [...NEXUSCLAW_EDGE_POLICY.sqlRbac.allowedTables],',
    '      scopedTables: [...NEXUSCLAW_EDGE_POLICY.sqlRbac.allowedTables],',
    '      scopeColumn: NEXUSCLAW_EDGE_POLICY.sqlRbac.scopeKey,',
    '      restrictedFields: [...NEXUSCLAW_EDGE_POLICY.sqlRbac.restrictedColumns],',
    '    },',
    '  });',
    '',
    '  const hitlGate = new HitlWriteGate({',
    '    circuitFailureThreshold: NEXUSCLAW_EDGE_POLICY.hitl.maxRetries,',
    '  });',
    '  hitlGate.registerPolicy({',
    "    toolName: 'apply_commercial_discount',",
    "    requiredScope: 'write:commercial_discount',",
    '    riskEvaluator: (params: Record<string, unknown>) => {',
    '      const pct = Number(params.discount_pct);',
    '      if (!Number.isFinite(pct) || pct < 0 || pct > NEXUSCLAW_EDGE_POLICY.hitl.maxDiscountPct) {',
    '        return RISK_TIERS.L4_HARD_DENY;',
    '      }',
    '      if (pct >= Math.max(1, Math.floor(NEXUSCLAW_EDGE_POLICY.hitl.maxDiscountPct / 2))) {',
    '        return RISK_TIERS.L3_HITL_REQUIRED;',
    '      }',
    '      return RISK_TIERS.L1_AUTO_ALLOW;',
    '    },',
    '  });',
    '',
    '  const workerHandler = createCloudflareWorkerHandler({ piiGateway, sqlGateway, hitlGate });',
    '  return { policy: NEXUSCLAW_EDGE_POLICY, piiGateway, sqlGateway, hitlGate, workerHandler };',
    '}',
    '',
  ].join('\n');
}

function compileC11Header(p, digest) {
  const piiFlagNames = p.enabledPii.map((code) => `NC_PII_${code}`);
  const piiMaskExpr = piiFlagNames.length > 0 ? piiFlagNames.join(' | ') : '0u';
  const protoFlagNames = p.allowedProtocols.map((pr) => `NC_PROTO_${pr.toUpperCase()}`);
  const protoMaskExpr = protoFlagNames.length > 0 ? protoFlagNames.join(' | ') : 'NC_PROTO_OPENAI';

  const tablesInit = p.allowedSqlTables.map((t) => `    "${t}"`).join(',\n');
  const colsInit = p.restrictedColumns.map((c) => `    "${c}"`).join(',\n');

  return [
    '/* NexusClaw C11 Governance Policy Initializer (Module 42: libnexusclaw_guard)',
    ` * Compiled by Tool #14 | org=${p.orgId} | env=${p.envId} | policy_sha256=${digest}`,
    ' * ISO C11 compliant, zero external dependencies.',
    ' */',
    '',
    '#ifndef NEXUSCLAW_POLICY_INIT_H',
    '#define NEXUSCLAW_POLICY_INIT_H',
    '',
    '#include <stdbool.h>',
    '#include <stddef.h>',
    '#include <stdint.h>',
    '',
    '#define NC_PII_CN_ID            (1u << 0)',
    '#define NC_PII_CN_PHONE         (1u << 1)',
    '#define NC_PII_BANK_CARD        (1u << 2)',
    '#define NC_PII_IBAN             (1u << 3)',
    '#define NC_PII_US_SSN           (1u << 4)',
    '#define NC_PII_JP_MYNUMBER      (1u << 5)',
    '#define NC_PII_TW_ID            (1u << 6)',
    '#define NC_PII_DE_STEUER_ID     (1u << 7)',
    '#define NC_PII_BOM_SKU_PROTECT  (1u << 8)',
    '',
    '#define NC_PROTO_OPENAI         (1u << 0)',
    '#define NC_PROTO_DASHSCOPE      (1u << 1)',
    '#define NC_PROTO_ANTHROPIC      (1u << 2)',
    '',
    '#ifndef NEXUSCLAW_POLICY_CONFIG_T_DEFINED',
    '#define NEXUSCLAW_POLICY_CONFIG_T_DEFINED',
    'typedef struct nexusclaw_policy_config {',
    '    const char *org_id;',
    '    const char *env_id;',
    '    const char *policy_sha256;',
    '    uint32_t pii_flags;',
    '    bool preserve_bom_sku;',
    '    const char *scope_key;',
    '    const char *const *allowed_sql_tables;',
    '    size_t allowed_sql_table_count;',
    '    const char *const *restricted_columns;',
    '    size_t restricted_column_count;',
    '    uint32_t hitl_max_discount_pct;',
    '    bool hitl_require_sod;',
    '    bool hitl_require_etag;',
    '    uint32_t hitl_max_retries;',
    '    uint32_t multi_agent_max_hops;',
    '    uint32_t allowed_protocol_flags;',
    '    bool fail_closed;',
    '} nexusclaw_policy_config_t;',
    '#endif',
    '',
    'static const char *const NEXUSCLAW_ALLOWED_SQL_TABLES[] = {',
    tablesInit,
    '};',
    '',
    'static const char *const NEXUSCLAW_RESTRICTED_COLUMNS[] = {',
    colsInit,
    '};',
    '',
    'static const nexusclaw_policy_config_t NEXUSCLAW_POLICY_INIT = {',
    `    .org_id = "${p.orgId}",`,
    `    .env_id = "${p.envId}",`,
    `    .policy_sha256 = "${digest}",`,
    `    .pii_flags = (${piiMaskExpr}),`,
    `    .preserve_bom_sku = ${p.preserveBomSku ? 'true' : 'false'},`,
    `    .scope_key = "${p.scopeKey}",`,
    '    .allowed_sql_tables = NEXUSCLAW_ALLOWED_SQL_TABLES,',
    `    .allowed_sql_table_count = ${p.allowedSqlTables.length}u,`,
    '    .restricted_columns = NEXUSCLAW_RESTRICTED_COLUMNS,',
    `    .restricted_column_count = ${p.restrictedColumns.length}u,`,
    `    .hitl_max_discount_pct = ${p.hitl.maxDiscountPct}u,`,
    `    .hitl_require_sod = ${p.hitl.requireSoD ? 'true' : 'false'},`,
    `    .hitl_require_etag = ${p.hitl.requireEtag ? 'true' : 'false'},`,
    `    .hitl_max_retries = ${p.hitl.maxRetries}u,`,
    `    .multi_agent_max_hops = ${p.multiAgentMaxHops}u,`,
    `    .allowed_protocol_flags = (${protoMaskExpr}),`,
    '    .fail_closed = true',
    '};',
    '',
    'static inline const nexusclaw_policy_config_t *nexusclaw_policy_get_init(void) {',
    '    return &NEXUSCLAW_POLICY_INIT;',
    '}',
    '',
    '#endif /* NEXUSCLAW_POLICY_INIT_H */',
    '',
  ].join('\n');
}

function compileMcpJson(p, digest) {
  const doc = {
    $schema: 'https://nexusclaw.cn/schemas/mcp-governance-v1.1.json',
    _nexusclawMetadata: {
      orgId: p.orgId,
      envId: p.envId,
      policySha256: digest,
      multiAgentMaxHops: p.multiAgentMaxHops,
      allowedProtocols: p.allowedProtocols,
    },
    mcpServers: {
      'nexusclaw-sharefence-pii': {
        command: 'npx',
        args: ['-y', '@nexusclaw/mcp-sharefence-pii'],
        env: {
          MCP_DEBUG: '0',
          NEXUSCLAW_ORG_ID: p.orgId,
          NEXUSCLAW_ENV: p.envId,
          NEXUSCLAW_POLICY_SHA256: digest,
          NEXUSCLAW_PII_ENTITIES: p.gatewayPiiEntities.join(','),
          NEXUSCLAW_PRESERVE_BOM_SKU: String(p.preserveBomSku),
        },
      },
      'nexusclaw-rbac-warehouse-guard': {
        command: 'npx',
        args: ['-y', '@nexusclaw/mcp-rbac-warehouse-guard'],
        env: {
          MCP_DEBUG: '0',
          NEXUSCLAW_ORG_ID: p.orgId,
          NEXUSCLAW_ENV: p.envId,
          NEXUSCLAW_POLICY_SHA256: digest,
          NEXUSCLAW_SCOPE_KEY: p.scopeKey,
          NEXUSCLAW_ALLOWED_TABLES: p.allowedSqlTables.join(','),
          NEXUSCLAW_RESTRICTED_COLUMNS: p.restrictedColumns.join(','),
        },
      },
      'nexusclaw-hitl-write-gate': {
        command: 'npx',
        args: ['-y', '@nexusclaw/mcp-hitl-write-gate'],
        env: {
          MCP_DEBUG: '0',
          NEXUSCLAW_ORG_ID: p.orgId,
          NEXUSCLAW_ENV: p.envId,
          NEXUSCLAW_POLICY_SHA256: digest,
          NEXUSCLAW_MAX_DISCOUNT_PCT: String(p.hitl.maxDiscountPct),
          NEXUSCLAW_REQUIRE_SOD: String(p.hitl.requireSoD),
          NEXUSCLAW_REQUIRE_ETAG: String(p.hitl.requireEtag),
          NEXUSCLAW_MAX_RETRIES: String(p.hitl.maxRetries),
          NEXUSCLAW_MULTI_AGENT_MAX_HOPS: String(p.multiAgentMaxHops),
        },
      },
    },
  };
  return `${JSON.stringify(doc, null, 2)}\n`;
}

export function compileAllTargets(rawPolicy = {}) {
  const policy = normalizePolicyInput(rawPolicy);
  const canonicalForHash = JSON.stringify({
    orgId: policy.orgId,
    envId: policy.envId,
    enabledPii: policy.enabledPii,
    allowedSqlTables: policy.allowedSqlTables,
    restrictedColumns: policy.restrictedColumns,
    scopeKey: policy.scopeKey,
    hitl: policy.hitl,
    multiAgentMaxHops: policy.multiAgentMaxHops,
    allowedProtocols: policy.allowedProtocols,
  });
  const policySha256 = sha256Hex(canonicalForHash).slice(0, 16);

  const isLightweightPoc =
    policy.envId === 'poc' ||
    (!policy.hitl.requireSoD && !policy.hitl.requireEtag && policy.allowedSqlTables.length <= 2);

  const pocBannerMessage = isLightweightPoc
    ? '诚实选型建议（轻量 POC 边界）：检测到当前为 1–2 周原型验证（POC）或非强隔离配置。建议先用 Dify / Coze / n8n 快速验证业务闭环，暂不必一次性引入全栈 6 目标治理网关；当业务进入多区域数仓、受监管 PII 出境或 ERP 写回审批阶段，再直接复用下方 6 份同步编译产物上线。'
    : `生产多目标一致性已锁定：policy_sha256=${policySha256} 已同步注入全部 6 份跨语言产物，可在 CI 中实现“单一策略源 -> 多运行时零漂移发布”。`;

  const targets = {
    gatewayYaml: compileGatewayYaml(policy, policySha256),
    pythonConfig: compilePythonConfig(policy, policySha256),
    java17Config: compileJava17Config(policy, policySha256),
    edgeTsConfig: compileEdgeTsConfig(policy, policySha256),
    c11Header: compileC11Header(policy, policySha256),
    mcpJson: compileMcpJson(policy, policySha256),
  };

  const targetList = TARGET_SPECS.map((spec) => ({
    ...spec,
    content: targets[spec.id],
    lineCount: targets[spec.id].split('\n').length - 1,
  }));

  return {
    policy,
    policySha256,
    isLightweightPoc,
    pocBannerMessage,
    targets,
    targetList,
  };
}

export function buildBundleMarkdown(compiled) {
  const { policy, policySha256, targetList } = compiled;
  const langMap = {
    gatewayYaml: 'yaml',
    pythonConfig: 'python',
    java17Config: 'java',
    edgeTsConfig: 'typescript',
    c11Header: 'c',
    mcpJson: 'json',
  };

  const sections = targetList
    .map(
      (item, idx) =>
        `## ${idx + 1}. \`${item.filename}\` (${item.moduleRef})\n\n\`\`\`${langMap[item.id]}\n${item.content.trim()}\n\`\`\``
    )
    .join('\n\n');

  return [
    `# NexusClaw 6-Target Polyglot Governance Policy Bundle`,
    '',
    `- **Org / Env**: \`${policy.orgId}\` / \`${policy.envId}\``,
    `- **Deterministic Policy SHA-256**: \`${policySha256}\``,
    `- **Enabled PII & Protections**: ${policy.enabledPii.join(', ') || 'None'}`,
    `- **SQL Scope Key**: \`${policy.scopeKey}\` · Tables: ${policy.allowedSqlTables.join(', ')}`,
    `- **HITL Cap**: maxDiscountPct=\`${policy.hitl.maxDiscountPct}%\`, SoD=\`${policy.hitl.requireSoD}\`, ETag=\`${policy.hitl.requireEtag}\`, maxRetries=\`${policy.hitl.maxRetries}\``,
    `- **Multi-Agent Max Hops**: \`${policy.multiAgentMaxHops}\` · Protocols: ${policy.allowedProtocols.join(', ')}`,
    '',
    `> **Objective Applicability Boundary**: ${compiled.pocBannerMessage}`,
    '',
    sections,
    '',
  ].join('\n');
}

export function buildBundleJson(compiled) {
  const payload = {
    generator: 'NexusClaw Tool #14 6-Target Polyglot Governance Policy Compiler',
    generatedAt: '2026-12-29',
    policySha256: compiled.policySha256,
    isLightweightPoc: compiled.isLightweightPoc,
    policy: compiled.policy,
    artifacts: Object.fromEntries(
      compiled.targetList.map((item) => [
        item.filename,
        {
          moduleRef: item.moduleRef,
          lineCount: item.lineCount,
          content: item.content,
        },
      ])
    ),
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}
