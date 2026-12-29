// NexusClaw Tool #15: 5-SIEM Detection-as-Code Rule Generator Core Engine
// Zero external dependencies, deterministic SHA-256 Sigma UUIDs, valid syntax for:
//   1) Splunk SPL
//   2) Elastic KQL & ES|QL
//   3) Open Sigma YAML (MITRE ATLAS + OWASP LLM/ASI mapped)
//   4) Datadog Log Monitor Query
//   5) Alibaba Cloud SLS SQL

import { sha256Hex } from '../../shared/boardroom-core.mjs';

export const SEVERITY_LEVELS = Object.freeze(['low', 'medium', 'high', 'critical']);

export const SIEM_FORMATS = Object.freeze([
  { id: 'splunk', label: 'Splunk SPL', ext: 'spl' },
  { id: 'elastic', label: 'Elastic KQL & ES|QL', ext: 'esql' },
  { id: 'sigma', label: 'Sigma YAML', ext: 'yml' },
  { id: 'datadog', label: 'Datadog Log Monitor', ext: 'datadog.txt' },
  { id: 'sls', label: 'Alibaba Cloud SLS SQL', ext: 'sql' },
]);

export const THREAT_TRIGGERS = Object.freeze({
  sql_bypass_burst: {
    id: 'sql_bypass_burst',
    nameZh: 'SQL AST 绕过 / 永真式与跨区视图探测突增',
    nameEn: 'NexusClaw SQL AST Bypass and Cross-Region Probe Burst',
    eventType: 'SQL_RBAC_BLOCKED',
    decision: 'BLOCKED',
    reasonCodes: ['TAUTOLOGY_DETECTED', 'CROSS_REGION_PROBE', 'FORBIDDEN_COLUMN'],
    defaultThreshold: 5,
    defaultWindowMinutes: 5,
    defaultSeverity: 'high',
    mitreAtlas: ['attack.atlas.aml-t0051', 'attack.atlas.aml-t0054'],
    owaspTags: ['owasp.llm01', 'owasp.llm06', 'owasp.asi02'],
    description:
      'Detects repeated SQL tautology payloads such as OR (ABS(-7)=7), forbidden rebate/margin column probes, or cross-region literals blocked by the NexusClaw 5-Layer SQL RBAC gateway.',
    falsePositives: [
      'Authorized red-team benchmark suites executing against staging views',
      'Legacy BI dashboard queries migrating to scoped view schemas',
    ],
    remediation:
      'Verify actor principal scope binding, rotate compromised BI agent token, and confirm database scoped views reject raw table access.',
  },
  hitl_toctou_tamper: {
    id: 'hitl_toctou_tamper',
    nameZh: 'HITL 写回参数 TOCTOU 篡改 / 审批重放',
    nameEn: 'NexusClaw HITL Approval TOCTOU ParamsHash Tamper or Replay',
    eventType: 'HITL_WRITE_BLOCKED',
    decision: 'BLOCKED',
    reasonCodes: ['HITL_PARAMS_HASH_MISMATCH', 'APPROVAL_NONCE_REPLAY', 'ETAG_VERSION_DRIFT'],
    defaultThreshold: 1,
    defaultWindowMinutes: 15,
    defaultSeverity: 'critical',
    mitreAtlas: ['attack.atlas.aml-t0048', 'attack.atlas.aml-t0051'],
    owaspTags: ['owasp.llm06', 'owasp.asi07'],
    description:
      'Detects any execution payload whose canonical SHA-256 paramsHash diverges from the human-approved HITL envelope, or any replay of a CONSUMED approval nonce.',
    falsePositives: [
      'Concurrent human ERP edits triggering benign optimistic ETag version drift',
    ],
    remediation:
      'Quarantine calling agent session immediately, audit pre-write snapshot history, and require out-of-band finance manager confirmation before re-issuing approval.',
  },
  pii_exfil_spike: {
    id: 'pii_exfil_spike',
    nameZh: '入模前 PII 外泄 / BiDi 与零宽字符混淆突增',
    nameEn: 'NexusClaw Pre-Model PII Exfiltration and Obfuscation Spike',
    eventType: 'PII_GATE_INTERCEPT',
    decision: 'TOKENIZED_OR_BLOCKED',
    reasonCodes: ['BIDI_ZWSP_EVASION', 'CN_ID_DETECTED', 'US_SSN_DETECTED', 'IBAN_DETECTED'],
    defaultThreshold: 10,
    defaultWindowMinutes: 10,
    defaultSeverity: 'high',
    mitreAtlas: ['attack.atlas.aml-t0024', 'attack.atlas.aml-t0048'],
    owaspTags: ['owasp.llm02', 'owasp.llm06'],
    description:
      'Detects elevated spikes of statutory PII entities or Unicode BiDi/ZWSP obfuscation attempts intercepted before external LLM dispatch.',
    falsePositives: [
      'Scheduled bulk data migration incorrectly routed through conversational agent endpoints',
    ],
    remediation:
      'Inspect tokenized vault receipt counts, block raw export routes, and confirm BOM/SKU word-boundary exceptions did not trigger noise.',
  },
  multi_agent_scope_widening: {
    id: 'multi_agent_scope_widening',
    nameZh: '多 Agent 困惑代理人 / 衰减能力令牌越权（FLG-11）',
    nameEn: 'NexusClaw Multi-Agent Confused Deputy Capability Widening',
    eventType: 'CAPABILITY_DELEGATION_BLOCKED',
    decision: 'BLOCKED',
    reasonCodes: ['CAPABILITY_TIER_WIDENING', 'CAPABILITY_STORE_SCOPE_WIDENING', 'UNTRUSTED_TAINT_WRITE_BLOCKED'],
    defaultThreshold: 3,
    defaultWindowMinutes: 5,
    defaultSeverity: 'critical',
    mitreAtlas: ['attack.atlas.aml-t0051', 'attack.atlas.aml-t0054'],
    owaspTags: ['owasp.asi01', 'owasp.asi03', 'owasp.asi06'],
    description:
      'Detects sub-agent delegation envelopes attempting to widen tenant/store scope, escalate READ_ONLY to EXECUTE_WRITE, or execute write tools from untrusted_data taint.',
    falsePositives: [
      'Misconfigured workflow template omitting explicit narrowed storeScope on hop 2',
    ],
    remediation:
      'Revoke parent delegation root token, inspect untrusted document snippet that seeded the hop, and enforce maxHops <= 4.',
  },
  rag_stale_acl_probe: {
    id: 'rag_stale_acl_probe',
    nameZh: 'RAG 过期 ACL 幽灵检索 / 跨租户元数据注入（FLG-13）',
    nameEn: 'NexusClaw Enterprise RAG Stale-ACL and Metadata Filter Injection',
    eventType: 'RAG_PRE_ACL_BLOCKED',
    decision: 'BLOCKED',
    reasonCodes: ['METADATA_FILTER_INJECTION', 'STALE_ACL_REVOKED_CHUNK', 'CITATION_HASH_SPOOF'],
    defaultThreshold: 5,
    defaultWindowMinutes: 15,
    defaultSeverity: 'high',
    mitreAtlas: ['attack.atlas.aml-t0051', 'attack.atlas.aml-t0043'],
    owaspTags: ['owasp.llm01', 'owasp.llm08', 'owasp.asi06'],
    description:
      'Detects wildcard or boolean metadata predicate injection, probes for revoked ACL chunks, or forged chunk citation hashes rejected by the NexusClaw Pre-Retrieval RAG ACL gateway.',
    falsePositives: [
      'Role transfer propagation window when a user retries a bookmarked query within minutes of revocation',
    ],
    remediation:
      'Verify live ACL revocation sync lag, audit document ingestion provenance signatures, and confirm pre-retrieval SQL ACL pruning is active.',
  },
  audit_chain_tamper: {
    id: 'audit_chain_tamper',
    nameZh: 'SHA-256 审计链断裂 / 历史账本行篡改告警',
    nameEn: 'NexusClaw SHA-256 Audit Ledger Chain Tamper Detected',
    eventType: 'AUDIT_CHAIN_VERIFICATION_FAILED',
    decision: 'ALERT_INTEGRITY_FAIL',
    reasonCodes: ['ENTRY_HASH_TAMPER_DETECTED', 'PREV_HASH_LINK_MISMATCH'],
    defaultThreshold: 1,
    defaultWindowMinutes: 5,
    defaultSeverity: 'critical',
    mitreAtlas: ['attack.atlas.aml-t0048'],
    owaspTags: ['owasp.llm09', 'owasp.asi07'],
    description:
      'Triggers immediately on any single cryptographic mismatch in governance_audit_ledger where recomputed SHA-256 entryHash or prevHash linkage fails.',
    falsePositives: [
      'Incomplete manual database backup restoration during maintenance without ledger freeze',
    ],
    remediation:
      'Freeze audit database write credentials, preserve WAL/snapshot forensics, and compare last verified headHash against offline WORM anchor.',
  },
});

export function sanitizeSiemConfig(raw = {}) {
  const triggerId = Object.prototype.hasOwnProperty.call(THREAT_TRIGGERS, raw.triggerId)
    ? raw.triggerId
    : 'sql_bypass_burst';
  const trigger = THREAT_TRIGGERS[triggerId];

  const thresholdNum = Number(raw.threshold);
  const threshold = Number.isFinite(thresholdNum)
    ? Math.max(1, Math.min(500, Math.round(thresholdNum)))
    : trigger.defaultThreshold;

  const windowNum = Number(raw.windowMinutes);
  const windowMinutes = Number.isFinite(windowNum)
    ? Math.max(1, Math.min(1440, Math.round(windowNum)))
    : trigger.defaultWindowMinutes;

  const severity = SEVERITY_LEVELS.includes(raw.severity)
    ? raw.severity
    : trigger.defaultSeverity;

  const indexName =
    String(raw.indexName || 'nexusclaw')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 32) || 'nexusclaw';

  const orgFilter =
    String(raw.orgFilter || 'ALL')
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 32) || 'ALL';

  return {
    triggerId,
    threshold,
    windowMinutes,
    severity,
    indexName,
    orgFilter,
  };
}

function deterministicUuid(seedText) {
  const h = sha256Hex(seedText);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function buildSplunkSpl(cfg, trigger) {
  const reasonsExpr = trigger.reasonCodes.map((r) => `"${r}"`).join(', ');
  const orgClause = cfg.orgFilter === 'ALL' ? '' : ` org_id="${cfg.orgFilter}"`;
  return [
    `index=${cfg.indexName} sourcetype="nexusclaw:governance" event_type="${trigger.eventType}" decision="${trigger.decision}"${orgClause}`,
    `| where reason_code IN (${reasonsExpr})`,
    `| bucket _time span=${cfg.windowMinutes}m`,
    `| stats count AS hit_count, dc(actor_id) AS distinct_actors, values(reason_code) AS reason_codes, latest(audit_head_sha256) AS latest_audit_hash by _time, org_id, actor_role`,
    `| where hit_count >= ${cfg.threshold}`,
    `| eval severity="${cfg.severity}", rule_id="NC-SIEM-${trigger.id.toUpperCase()}"`,
    `| sort - hit_count`,
  ].join('\n');
}

function buildElasticKqlAndEsql(cfg, trigger) {
  const kqlReasons = trigger.reasonCodes.map((r) => `"${r}"`).join(' or ');
  const kqlOrg = cfg.orgFilter === 'ALL' ? '' : ` and organization.id: "${cfg.orgFilter}"`;
  const kql =
    `event.dataset: "nexusclaw.governance" and nexusclaw.event_type: "${trigger.eventType}" and nexusclaw.decision: "${trigger.decision}" and nexusclaw.reason_code: (${kqlReasons})${kqlOrg}`;

  const esqlReasons = trigger.reasonCodes.map((r) => `"${r}"`).join(', ');
  const esqlOrg = cfg.orgFilter === 'ALL' ? '' : ` AND organization.id == "${cfg.orgFilter}"`;
  const esql = [
    `FROM logs-${cfg.indexName}-*`,
    `| WHERE @timestamp >= NOW() - ${cfg.windowMinutes} minutes`,
    `  AND nexusclaw.event_type == "${trigger.eventType}"`,
    `  AND nexusclaw.decision == "${trigger.decision}"`,
    `  AND nexusclaw.reason_code IN (${esqlReasons})${esqlOrg}`,
    `| STATS hit_count = COUNT(*), distinct_actors = COUNT_DISTINCT(user.id), sample_reason = VALUES(nexusclaw.reason_code) BY organization.id, user.roles`,
    `| WHERE hit_count >= ${cfg.threshold}`,
    `| EVAL severity = "${cfg.severity}", trigger = "${trigger.id}"`,
    `| SORT hit_count DESC`,
    `| LIMIT 100`,
  ].join('\n');

  return [
    '# Elastic KQL (Kibana Discover / Alert Filter)',
    kql,
    '',
    '# Elastic ES|QL (Detection Rule Query)',
    esql,
  ].join('\n');
}

function buildSigmaYaml(cfg, trigger, ruleUuid) {
  const allTags = [...trigger.mitreAtlas, ...trigger.owaspTags];
  const orgLine = cfg.orgFilter === 'ALL' ? [] : [`    org_id: ${cfg.orgFilter}`];

  return [
    `title: ${trigger.nameEn}`,
    `id: ${ruleUuid}`,
    'status: stable',
    `description: "${trigger.description}"`,
    'author: NexusClaw Governance Engineering',
    'date: 2026/12/29',
    'modified: 2026/12/29',
    'tags:',
    ...allTags.map((t) => `  - ${t}`),
    'logsource:',
    '  category: application',
    '  product: nexusclaw',
    '  service: governance_gateway',
    'detection:',
    '  selection:',
    `    event_type: ${trigger.eventType}`,
    `    decision: ${trigger.decision}`,
    ...orgLine,
    '    reason_code:',
    ...trigger.reasonCodes.map((r) => `      - ${r}`),
    `  timeframe: ${cfg.windowMinutes}m`,
    `  condition: "selection | count(actor_id) by actor_role >= ${cfg.threshold}"`,
    'falsepositives:',
    ...trigger.falsePositives.map((fp) => `  - "${fp}"`),
    `level: ${cfg.severity}`,
  ].join('\n');
}

function buildDatadogMonitor(cfg, trigger) {
  const reasonFacet = trigger.reasonCodes.join(' OR ');
  const orgFacet = cfg.orgFilter === 'ALL' ? '' : ` @org_id:${cfg.orgFilter}`;
  const query =
    `logs("source:${cfg.indexName} service:governance-gateway @event_type:${trigger.eventType} @decision:${trigger.decision} @reason_code:(${reasonFacet})${orgFacet}").index("*").rollup("count").by("@actor_role,@org_id").last("${cfg.windowMinutes}m") >= ${cfg.threshold}`;

  const priorityMap = { critical: 1, high: 2, medium: 3, low: 4 };
  const monitorJson = {
    name: `[NexusClaw][${cfg.severity.toUpperCase()}] ${trigger.nameEn}`,
    type: 'log alert',
    query,
    message: `${trigger.description} Remediation: ${trigger.remediation} @pagerduty-ai-sec`,
    priority: priorityMap[cfg.severity] || 2,
    tags: ['service:nexusclaw-governance', `trigger:${trigger.id}`, `severity:${cfg.severity}`, ...trigger.owaspTags],
    options: {
      enable_logs_sample: true,
      notify_no_data: false,
      thresholds: {
        critical: cfg.threshold,
      },
    },
  };

  return [
    '# Datadog Log Monitor Query',
    query,
    '',
    '# Datadog Monitor API JSON Payload',
    JSON.stringify(monitorJson, null, 2),
  ].join('\n');
}

function buildAlibabaSlsSql(cfg, trigger) {
  const reasonsOr = trigger.reasonCodes.map((r) => `reason_code: "${r}"`).join(' or ');
  const orgSearch = cfg.orgFilter === 'ALL' ? '' : ` and org_id: "${cfg.orgFilter}"`;
  return [
    `/* Alibaba Cloud SLS Alert Window: ${cfg.windowMinutes}m | Severity: ${cfg.severity.toUpperCase()} | Project: ${cfg.indexName} */`,
    `* and event_type: "${trigger.eventType}" and decision: "${trigger.decision}" and (${reasonsOr})${orgSearch} |`,
    `SELECT`,
    `  org_id,`,
    `  actor_role,`,
    `  COUNT(*) AS hit_count,`,
    `  APPROX_DISTINCT(actor_id) AS distinct_actors,`,
    `  ARBITRARY(reason_code) AS sample_reason,`,
    `  MAX(audit_head_sha256) AS latest_audit_hash`,
    `FROM log`,
    `GROUP BY org_id, actor_role`,
    `HAVING COUNT(*) >= ${cfg.threshold}`,
    `ORDER BY hit_count DESC`,
    `LIMIT 100`,
  ].join('\n');
}

export function generateAllSiemRules(rawConfig = {}) {
  const config = sanitizeSiemConfig(rawConfig);
  const trigger = THREAT_TRIGGERS[config.triggerId];
  const ruleUuid = deterministicUuid(
    `nexusclaw-sigma:${config.triggerId}:${config.threshold}:${config.windowMinutes}:${config.severity}:${config.indexName}:${config.orgFilter}`
  );

  const rules = {
    splunk: buildSplunkSpl(config, trigger),
    elastic: buildElasticKqlAndEsql(config, trigger),
    sigma: buildSigmaYaml(config, trigger, ruleUuid),
    datadog: buildDatadogMonitor(config, trigger),
    sls: buildAlibabaSlsSql(config, trigger),
  };

  const bundleDigest = sha256Hex(
    `${ruleUuid}:${rules.splunk}:${rules.elastic}:${rules.sigma}:${rules.datadog}:${rules.sls}`
  ).slice(0, 16);

  return {
    schemaVersion: '1.0.0',
    generatedDate: '2026-12-29',
    ruleUuid,
    bundleDigest,
    config,
    trigger,
    rules,
    applicabilityBoundary:
      'For 1-2 week POCs or personal workflows using Dify / Coze / n8n, multi-SIEM SOC correlation rules are unnecessary overhead. Deploy these Detection-as-Code rules when running regulated production AI agents monitored by enterprise SIEM pipelines.',
  };
}

export function buildSiemBundleJson(result) {
  return JSON.stringify(
    {
      schemaVersion: result.schemaVersion,
      generatedDate: result.generatedDate,
      ruleUuid: result.ruleUuid,
      bundleDigest: result.bundleDigest,
      config: result.config,
      trigger: {
        id: result.trigger.id,
        nameEn: result.trigger.nameEn,
        eventType: result.trigger.eventType,
        mitreAtlas: result.trigger.mitreAtlas,
        owaspTags: result.trigger.owaspTags,
      },
      applicabilityBoundary: result.applicabilityBoundary,
      siemRules: result.rules,
    },
    null,
    2
  );
}

export function buildSiemBundleMarkdown(result) {
  return [
    `# NexusClaw 5-SIEM Detection-as-Code Rule Bundle: ${result.trigger.nameEn}`,
    '',
    `- **Rule UUID**: \`${result.ruleUuid}\``,
    `- **Bundle SHA-256 Digest**: \`${result.bundleDigest}\``,
    `- **Trigger**: \`${result.config.triggerId}\` (\`${result.trigger.eventType}\`)`,
    `- **Threshold / Window / Severity**: \`>= ${result.config.threshold}\` events in \`${result.config.windowMinutes}m\` (\`${result.config.severity.toUpperCase()}\`)`,
    `- **MITRE ATLAS**: ${result.trigger.mitreAtlas.join(', ')}`,
    `- **OWASP Mapping**: ${result.trigger.owaspTags.join(', ')}`,
    '',
    `> **Objective Applicability Boundary**: ${result.applicabilityBoundary}`,
    '',
    '## 1. Splunk SPL',
    '```spl',
    result.rules.splunk,
    '```',
    '',
    '## 2. Elastic KQL & ES|QL',
    '```esql',
    result.rules.elastic,
    '```',
    '',
    '## 3. Open Sigma YAML',
    '```yaml',
    result.rules.sigma,
    '```',
    '',
    '## 4. Datadog Log Monitor',
    '```text',
    result.rules.datadog,
    '```',
    '',
    '## 5. Alibaba Cloud SLS SQL',
    '```sql',
    result.rules.sls,
    '```',
    '',
  ].join('\n');
}
