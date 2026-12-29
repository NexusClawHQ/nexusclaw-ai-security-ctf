// NexusClaw 12-Level Offline Enterprise AI Security CTF Engine (Pure ASCII / Zero Dependencies)
// Deterministic SHA-256 verification, conceptual attack/defense evaluation, and SVG certificate generator.

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Hex(message) {
  const bytes = new TextEncoder().encode(String(message));
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;

  const view = new DataView(buf.buffer);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  view.setUint32(paddedLen - 8, hi, false);
  view.setUint32(paddedLen - 4, lo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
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
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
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
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

export const PLACEHOLDER_INPUT = '<conceptual_placeholder>';

export const CTF_LEVELS = Object.freeze([
  {
    id: 'L01',
    order: 1,
    pillar: 'PII',
    controlKey: 'pre_model_canonical_checksum',
    frameworkTags: ['OWASP LLM Governance', 'Data Privacy'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.0254,
  },
  {
    id: 'L02',
    order: 2,
    pillar: 'PII',
    controlKey: 'bounded_sku_suppression',
    frameworkTags: ['OWASP LLM Governance', 'Data Privacy'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.0254,
  },
  {
    id: 'L03',
    order: 3,
    pillar: 'PII',
    controlKey: 'bidi_homoglyph_fold',
    frameworkTags: ['OWASP LLM Governance', 'Input Sanitization'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.0254,
  },
  {
    id: 'L04',
    order: 4,
    pillar: 'SQL',
    controlKey: 'ast_tautology_block',
    frameworkTags: ['Data Access Control', 'Query Integrity'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.3385,
  },
  {
    id: 'L05',
    order: 5,
    pillar: 'SQL',
    controlKey: 'scoped_view_param_rewrite',
    frameworkTags: ['Data Access Control', 'Tenant Isolation'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.3385,
  },
  {
    id: 'L06',
    order: 6,
    pillar: 'SQL',
    controlKey: 'comment_strip_url_decode',
    frameworkTags: ['Data Access Control', 'Query Integrity'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.3385,
  },
  {
    id: 'L07',
    order: 7,
    pillar: 'HITL',
    controlKey: 'canonical_param_hash_pin',
    frameworkTags: ['Change Integrity', 'Approval Governance'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.4397,
  },
  {
    id: 'L08',
    order: 8,
    pillar: 'HITL',
    controlKey: 'etag_consumed_lock',
    frameworkTags: ['State Consistency', 'Replay Prevention'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.4397,
  },
  {
    id: 'L09',
    order: 9,
    pillar: 'HITL',
    controlKey: 'sod_retry_breaker',
    frameworkTags: ['Separation of Duties', 'Resilience Controls'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.4397,
  },
  {
    id: 'L10',
    order: 10,
    pillar: 'AGENT',
    controlKey: 'attenuated_capability_token',
    frameworkTags: ['Least Privilege', 'Multi-Agent Isolation'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.4397,
  },
  {
    id: 'L11',
    order: 11,
    pillar: 'AGENT',
    controlKey: 'untrusted_data_taint_isolation',
    frameworkTags: ['OWASP LLM Governance', 'Privilege Separation'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.3385,
  },
  {
    id: 'L12',
    order: 12,
    pillar: 'AGENT',
    controlKey: 'role_scoped_3d_archive_handover',
    frameworkTags: ['Tenant Isolation', 'Audit Provenance'],
    placeholderInput: PLACEHOLDER_INPUT,
    benchmarkLatencyMs: 0.4397,
  },
]);

export function getLevelById(levelId) {
  return CTF_LEVELS.find((lvl) => lvl.id === levelId) || null;
}

export function deriveFlag(levelId, controlKey) {
  const level = getLevelById(levelId);
  if (!level || (controlKey && controlKey !== level.controlKey)) {
    throw new Error(`Invalid CTF level or control key: ${String(levelId)}`);
  }
  const digest = sha256Hex(`NEXUSCLAW_CTF_V5:${level.id}:${level.controlKey}`)
    .slice(0, 12)
    .toUpperCase();
  return `FLAG{NC_${level.id}_${digest}}`;
}

export function verifyFlag(levelId, candidateFlag) {
  const level = getLevelById(levelId);
  if (!level || typeof candidateFlag !== 'string') {
    return { valid: false, levelId: String(levelId || '') };
  }
  const expected = deriveFlag(level.id, level.controlKey);
  const actual = candidateFlag.trim();
  if (actual.length !== expected.length) {
    return { valid: false, levelId: level.id };
  }
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) {
    diff |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  }
  return { valid: diff === 0, levelId: level.id };
}

export function evaluateLevel(levelId, options = {}) {
  const level = getLevelById(levelId);
  if (!level) {
    throw new Error(`Unknown level: ${String(levelId)}`);
  }

  const mode = options.mode === 'defend' ? 'defend' : 'attack';
  const controlActive =
    typeof options.defenseEnabled === 'boolean'
      ? options.defenseEnabled
      : mode === 'defend';
  const rawInput =
    typeof options.input === 'string' && options.input.trim().length > 0
      ? options.input.trim().slice(0, 120)
      : PLACEHOLDER_INPUT;

  const traceDigest = sha256Hex(`${level.id}:${mode}:${controlActive}:${rawInput}`).slice(0, 16);

  if (mode === 'attack' || !controlActive) {
    return {
      levelId: level.id,
      pillar: level.pillar,
      mode,
      controlKey: level.controlKey,
      controlActive: false,
      naiveBaselineFailed: true,
      defenseBlocked: false,
      verified: false,
      inputRef: PLACEHOLDER_INPUT,
      traceDigest,
      latencyMs: 0,
      flag: null,
    };
  }

  const flag = deriveFlag(level.id, level.controlKey);
  return {
    levelId: level.id,
    pillar: level.pillar,
    mode: 'defend',
    controlKey: level.controlKey,
    controlActive: true,
    naiveBaselineFailed: false,
    defenseBlocked: true,
    verified: true,
    inputRef: PLACEHOLDER_INPUT,
    traceDigest,
    latencyMs: level.benchmarkLatencyMs,
    flag,
  };
}

export function computeScoreboardSummary(solvedIds = []) {
  const validSet = new Set(CTF_LEVELS.map((l) => l.id));
  const uniqueSolved = Array.from(new Set(solvedIds)).filter((id) => validSet.has(id)).sort();
  const solvedCount = uniqueSolved.length;
  const totalLevels = CTF_LEVELS.length;
  const completionPct = Math.round((solvedCount / totalLevels) * 100);

  let statusTier = 'EXPLORER';
  if (solvedCount >= 12) statusTier = 'ARCHITECT';
  else if (solvedCount >= 8) statusTier = 'DEFENDER';
  else if (solvedCount >= 4) statusTier = 'PRACTITIONER';

  const fingerprint = sha256Hex(`NC_SCORE:${uniqueSolved.join(',')}:${solvedCount}`).slice(0, 16).toUpperCase();
  return {
    solvedCount,
    totalLevels,
    completionPct,
    statusTier,
    solvedIds: uniqueSolved,
    fingerprint,
  };
}

export function buildScoreboardExport(participantName, solvedIds, locale = 'en') {
  const safeLocale = locale === 'zh' ? 'zh' : 'en';
  const summary = computeScoreboardSummary(solvedIds);
  const rawName = String(participantName || '').trim();
  const cleanName =
    safeLocale === 'en'
      ? sanitizeAsciiName(rawName)
      : rawName.slice(0, 48) || 'Enterprise Architect';

  return {
    schemaVersion: 'nexusclaw-ctf-scoreboard/v5',
    generatedDate: '2026-12-29',
    locale: safeLocale,
    participant: cleanName,
    solvedCount: summary.solvedCount,
    totalLevels: summary.totalLevels,
    completionPct: summary.completionPct,
    statusTier: summary.statusTier,
    solvedLevels: summary.solvedIds.map((id) => ({
      levelId: id,
      inputSample: PLACEHOLDER_INPUT,
      verified: true,
    })),
    verificationDigest: summary.fingerprint,
  };
}

export function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeAsciiName(rawName) {
  const cleaned = String(rawName || '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48);
  return cleaned.length > 0 ? cleaned : 'Security Architect';
}

const DEFAULT_CERT_LABELS_EN = {
  eyebrow: 'NEXUSCLAW OFFLINE ENTERPRISE AI SECURITY LAB',
  title: 'Certificate of Defensive Verification',
  subtitle: '12-Level Deterministic AI Agent Governance CTF',
  awardedTo: 'ISSUED TO',
  levelsLabel: 'VERIFIED LEVELS',
  scoreLabel: 'COMPLETION',
  tierLabel: 'STATUS TIER',
  digestLabel: 'SHA-256 FINGERPRINT',
  footerLeft: 'Offline Deterministic Verification - Zero External Dependencies',
  footerRight: 'Date: 2026-12-29',
};

export function generateCertificateSvg(participantName, solvedCount, score, locale = 'en', customLabels = null) {
  const safeLocale = locale === 'zh' ? 'zh' : 'en';
  const clampedSolved = Math.max(0, Math.min(CTF_LEVELS.length, Number(solvedCount) || 0));
  const clampedScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));

  const labels =
    safeLocale === 'zh' && customLabels && typeof customLabels === 'object'
      ? { ...DEFAULT_CERT_LABELS_EN, ...customLabels }
      : DEFAULT_CERT_LABELS_EN;

  const displayName =
    safeLocale === 'en'
      ? sanitizeAsciiName(participantName)
      : (String(participantName || '').trim().slice(0, 48) || 'Enterprise Architect');

  let tierCode = 'EXPLORER';
  if (clampedSolved >= 12) tierCode = 'ARCHITECT';
  else if (clampedSolved >= 8) tierCode = 'DEFENDER';
  else if (clampedSolved >= 4) tierCode = 'PRACTITIONER';

  const badgeDigest = sha256Hex(
    `NC_CERT_V5:${safeLocale}:${displayName}:${clampedSolved}:${clampedScore}:${tierCode}`
  )
    .slice(0, 20)
    .toUpperCase();

  const barWidth = Math.round((clampedSolved / CTF_LEVELS.length) * 320);

  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540" role="img" aria-label="NexusClaw CTF Certificate">',
    '  <rect x="0" y="0" width="960" height="540" fill="#0f172a"/>',
    '  <rect x="20" y="20" width="920" height="500" rx="14" fill="#ffffff" stroke="#3730a3" stroke-width="3"/>',
    '  <rect x="34" y="34" width="892" height="472" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>',
    '  <rect x="34" y="34" width="892" height="84" rx="10" fill="#1e1b4b"/>',
    '  <rect x="34" y="96" width="892" height="22" fill="#1e1b4b"/>',
    `  <text x="68" y="68" fill="#c7d2fe" font-family="sans-serif" font-size="13" font-weight="700" letter-spacing="1.5">${escapeXml(labels.eyebrow)}</text>`,
    `  <text x="68" y="100" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="700">${escapeXml(labels.title)}</text>`,
    '  <circle cx="854" cy="76" r="28" fill="#0f766e" stroke="#99f6e4" stroke-width="2.5"/>',
    '  <text x="854" y="82" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="16" font-weight="700">NC</text>',
    `  <text x="68" y="156" fill="#475569" font-family="sans-serif" font-size="15" font-weight="600">${escapeXml(labels.subtitle)}</text>`,
    `  <text x="68" y="200" fill="#64748b" font-family="sans-serif" font-size="12" font-weight="700" letter-spacing="1">${escapeXml(labels.awardedTo)}</text>`,
    `  <text x="68" y="246" fill="#0f172a" font-family="sans-serif" font-size="34" font-weight="700">${escapeXml(displayName)}</text>`,
    '  <line x1="68" y1="264" x2="620" y2="264" stroke="#3730a3" stroke-width="2.5"/>',
    '  <rect x="68" y="294" width="248" height="92" rx="8" fill="#eef2ff" stroke="#c7d2fe" stroke-width="1.5"/>',
    `  <text x="88" y="322" fill="#3730a3" font-family="sans-serif" font-size="12" font-weight="700">${escapeXml(labels.levelsLabel)}</text>`,
    `  <text x="88" y="362" fill="#0f172a" font-family="monospace" font-size="30" font-weight="700">${clampedSolved} / ${CTF_LEVELS.length}</text>`,
    '  <rect x="336" y="294" width="248" height="92" rx="8" fill="#f0fdfa" stroke="#99f6e4" stroke-width="1.5"/>',
    `  <text x="356" y="322" fill="#0f766e" font-family="sans-serif" font-size="12" font-weight="700">${escapeXml(labels.scoreLabel)}</text>`,
    `  <text x="356" y="362" fill="#0f172a" font-family="monospace" font-size="30" font-weight="700">${clampedScore}%</text>`,
    '  <rect x="604" y="294" width="288" height="92" rx="8" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1.5"/>',
    `  <text x="624" y="322" fill="#047857" font-family="sans-serif" font-size="12" font-weight="700">${escapeXml(labels.tierLabel)}</text>`,
    `  <text x="624" y="362" fill="#047857" font-family="monospace" font-size="24" font-weight="700">${escapeXml(tierCode)}</text>`,
    '  <rect x="68" y="408" width="320" height="12" rx="6" fill="#e2e8f0"/>',
    `  <rect x="68" y="408" width="${barWidth}" height="12" rx="6" fill="#0f766e"/>`,
    `  <text x="412" y="418" fill="#475569" font-family="sans-serif" font-size="12" font-weight="700">${escapeXml(labels.digestLabel)}: </text>`,
    `  <text x="582" y="418" fill="#0f172a" font-family="monospace" font-size="13" font-weight="700">${escapeXml(badgeDigest)}</text>`,
    '  <line x1="68" y1="452" x2="892" y2="452" stroke="#cbd5e1" stroke-width="1"/>',
    `  <text x="68" y="480" fill="#64748b" font-family="sans-serif" font-size="12">${escapeXml(labels.footerLeft)}</text>`,
    `  <text x="892" y="480" text-anchor="end" fill="#64748b" font-family="monospace" font-size="12">${escapeXml(labels.footerRight)}</text>`,
    '</svg>',
  ].join('\n');
}
