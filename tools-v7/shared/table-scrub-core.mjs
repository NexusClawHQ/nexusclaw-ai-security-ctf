// NexusClaw Tool #16: Offline Browser CSV / JSON / Email Pre-Model PII Scrubber Core
// 100% browser-local & Node ESM compatible, zero external dependencies, deterministic SHA-256 tokens.
// Real statutory validators: CN_ID (GB 11643), CN_PHONE, BANK_CARD (Luhn+IIN), IBAN (ISO 7064 Mod-97), US_SSN, EMAIL.

import { sha256Hex } from '../../shared/boardroom-core.mjs';

export const SCRUB_ENTITY_SPECS = Object.freeze([
  { id: 'CN_ID', label: '中国居民身份证', validator: 'GB 11643-1999 (省码 + 日期 + Mod-11)' },
  { id: 'CN_PHONE', label: '中国大陆手机号', validator: '1[3-9]xxxxxxxxx (边界隔离 + 零宽剥离)' },
  { id: 'BANK_CARD', label: '银行卡号', validator: 'Luhn Mod-10 + 主流卡组织 IIN 前缀' },
  { id: 'IBAN', label: '国际银行账号 IBAN', validator: 'ISO 7064 Mod-97-10 + 国家长度校验' },
  { id: 'US_SSN', label: '美国社会保障号 SSN', validator: 'SSA 区段规则 (排除 000/666/9xx)' },
  { id: 'EMAIL', label: '电子邮箱', validator: 'RFC 结构邮箱匹配 (排除连续点)' },
]);

export const ALL_ENTITY_IDS = Object.freeze(SCRUB_ENTITY_SPECS.map((s) => s.id));

// Invisible / BiDi / soft-hyphen evasion characters
const STRIP_CHAR_RE = /[\u00AD\u061C\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/;

// Unicode dash homoglyphs mapped to ASCII '-'
const DASH_HOMOGLYPH_RE = /[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D]/;

// Leading \b ensures "SSN: 123-45-6789" is NEVER suppressed by "SN"
const BOM_SKU_PREFIX_RE =
  /\b(?:BOM|SKU|PN|SN|S\/N|PART(?:[-_\s]*(?:NO\.?|NUM|CODE|ID))?|MODEL|MAT(?:_?CODE|ERIAL)?|BATCH|LOT|ITEM(?:[-_\s]*CODE)?|ORDER|PO|WO|INV(?:OICE)?|REF|DRAWING|DWG|SPEC|CAD|ERP|MES|ASSET|TAG|BARCODE|EAN|UPC|GTIN)[-_:#/\s]{1,4}(?:[A-Z]{1,6}[-_/])?(?:\d{2,4}[-_/])?$/i;

const BOM_SKU_SUFFIX_RE = /^-(?:REV\w*|V\d+|BOM|SKU|MM|CM|KG|PCS|UNIT)\b/i;

const CN_PROVINCES = new Set([
  11, 12, 13, 14, 15, 21, 22, 23, 31, 32, 33, 34, 35, 36, 37,
  41, 42, 43, 44, 45, 46, 50, 51, 52, 53, 54, 61, 62, 63, 64, 65,
  71, 81, 82, 91,
]);

const CN_ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CN_ID_CHECK_DIGITS = '10X98765432';

const IBAN_LENGTHS = {
  AT: 20, BE: 16, BG: 22, CH: 21, CY: 28, CZ: 24, DE: 22, DK: 18,
  EE: 20, ES: 24, FI: 18, FR: 27, GB: 22, GR: 27, HR: 21, HU: 28,
  IE: 22, IS: 26, IT: 27, LI: 21, LT: 20, LU: 20, LV: 21, MC: 27,
  MT: 31, NL: 18, NO: 15, PL: 28, PT: 25, RO: 24, SE: 24, SI: 19,
  SK: 24, SM: 27, TR: 26, AE: 23, SA: 24, SG: 20,
};

export function normalizeWithMap(text) {
  let normalized = '';
  const origIdx = [];
  let strippedObfuscationChars = 0;
  let foldedHomoglyphChars = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (STRIP_CHAR_RE.test(ch)) {
      strippedObfuscationChars += 1;
      continue;
    }
    const code = ch.charCodeAt(0);
    let out = ch;
    if (code >= 0xff01 && code <= 0xff5e) {
      out = String.fromCharCode(code - 0xfee0);
      foldedHomoglyphChars += 1;
    } else if (code === 0x3000) {
      out = ' ';
      foldedHomoglyphChars += 1;
    } else if (DASH_HOMOGLYPH_RE.test(ch)) {
      out = '-';
      foldedHomoglyphChars += 1;
    }
    normalized += out;
    origIdx.push(i);
  }
  return { normalized, origIdx, strippedObfuscationChars, foldedHomoglyphChars };
}

export function isValidCnId(raw) {
  const s = raw.toUpperCase();
  if (!/^[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dX]$/.test(s)) {
    return false;
  }
  const prov = Number(s.slice(0, 2));
  if (!CN_PROVINCES.has(prov)) return false;

  const year = Number(s.slice(6, 10));
  const month = Number(s.slice(10, 12));
  const day = Number(s.slice(12, 14));
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() + 1 !== month ||
    dt.getUTCDate() !== day
  ) {
    return false;
  }

  let sum = 0;
  for (let i = 0; i < 17; i += 1) {
    sum += Number(s[i]) * CN_ID_WEIGHTS[i];
  }
  return CN_ID_CHECK_DIGITS[sum % 11] === s[17];
}

export function isValidCnPhone(raw) {
  return /^1[3-9]\d{9}$/.test(raw);
}

export function isValidLuhnBankCard(raw) {
  const digits = raw.replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(digits)) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  const p2 = Number(digits.slice(0, 2));
  const p4 = Number(digits.slice(0, 4));
  const p3 = Number(digits.slice(0, 3));
  const validIin =
    digits[0] === '4' ||
    (p2 >= 51 && p2 <= 55) ||
    (p4 >= 2221 && p4 <= 2720) ||
    p2 === 62 ||
    p2 === 34 ||
    p2 === 37 ||
    p4 === 6011 ||
    p2 === 65 ||
    (p4 >= 3528 && p4 <= 3589) ||
    p2 === 36 ||
    p2 === 38 ||
    (p3 >= 300 && p3 <= 305);
  if (!validIin) return false;

  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = digits.charCodeAt(i) - 48;
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function isValidIban(raw) {
  const compact = raw.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(compact)) return false;
  const cc = compact.slice(0, 2);
  if (Object.prototype.hasOwnProperty.call(IBAN_LENGTHS, cc)) {
    if (compact.length !== IBAN_LENGTHS[cc]) return false;
  } else if (compact.length < 15 || compact.length > 34) {
    return false;
  }

  const rearranged = compact.slice(4) + compact.slice(0, 4);
  let remainder = 0;
  for (let i = 0; i < rearranged.length; i += 1) {
    const code = rearranged.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      remainder = (remainder * 10 + (code - 48)) % 97;
    } else if (code >= 65 && code <= 90) {
      remainder = (remainder * 100 + (code - 55)) % 97;
    } else {
      return false;
    }
  }
  return remainder === 1;
}

export function isValidUsSsn(raw) {
  const m = /^(\d{3})-(\d{2})-(\d{4})$/.exec(raw);
  if (!m) return false;
  const area = Number(m[1]);
  const group = Number(m[2]);
  const serial = Number(m[3]);
  return area !== 0 && area !== 666 && area < 900 && group !== 0 && serial !== 0;
}

export function isValidEmail(raw) {
  return (
    /^[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(raw) &&
    !raw.includes('..')
  );
}

function maskOriginal(entity, value) {
  if (entity === 'EMAIL') {
    const parts = value.split('@');
    const local = parts[0] || '';
    const domain = parts[1] || '';
    return `${local.slice(0, 2)}***@${domain}`;
  }
  if (value.length <= 6) return '***';
  return `${value.slice(0, 3)}****${value.slice(-3)}`;
}

// Strict RFC-4180 CSV parser (handles quoted commas, escaped "", CRLF & LF)
export function parseRfc4180Csv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let fieldWasQuoted = false;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        fieldWasQuoted = true;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }

    if (ch === '"' && field.length === 0) {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === ',') {
      row.push(field);
      field = '';
      fieldWasQuoted = false;
      i += 1;
      continue;
    }
    if (ch === '\r' && text[i + 1] === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      fieldWasQuoted = false;
      i += 2;
      continue;
    }
    if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      fieldWasQuoted = false;
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }

  if (field.length > 0 || row.length > 0 || fieldWasQuoted) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function serializeRfc4180Csv(rows) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const str = String(cell ?? '');
          if (/[",\r\n]/.test(str) || (row.length === 1 && str === '')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(',')
    )
    .join('\n');
}

function scrubStringFragment(text, ctx) {
  const input = String(text ?? '');
  if (!input) return input;

  const { normalized, origIdx, strippedObfuscationChars, foldedHomoglyphChars } = ctx.stripObfuscation
    ? normalizeWithMap(input)
    : {
        normalized: input,
        origIdx: Array.from({ length: input.length }, (_, idx) => idx),
        strippedObfuscationChars: 0,
        foldedHomoglyphChars: 0,
      };

  ctx.strippedObfuscationChars += strippedObfuscationChars;
  ctx.foldedHomoglyphChars += foldedHomoglyphChars;

  const detectors = [
    {
      entity: 'EMAIL',
      re: /\b[a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+\b/g,
      validate: isValidEmail,
      allowBomSkip: false,
      priority: 1,
    },
    {
      entity: 'IBAN',
      re: /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){2,7}(?:\s?[A-Z0-9]{1,4})?\b/gi,
      validate: isValidIban,
      allowBomSkip: true,
      priority: 2,
    },
    {
      entity: 'CN_ID',
      re: /(?<![A-Za-z0-9])[1-9]\d{16}[\dXx](?![A-Za-z0-9])/g,
      validate: isValidCnId,
      allowBomSkip: true,
      priority: 3,
    },
    {
      entity: 'BANK_CARD',
      re: /(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g,
      validate: (raw) => {
        const trimmed = raw.trim();
        if (!/^\d[\d -]*\d$/.test(trimmed)) return false;
        return isValidLuhnBankCard(trimmed);
      },
      allowBomSkip: true,
      priority: 4,
    },
    {
      entity: 'US_SSN',
      re: /(?<!\d)\d{3}-\d{2}-\d{4}(?!\d)/g,
      validate: isValidUsSsn,
      allowBomSkip: true,
      priority: 5,
    },
    {
      entity: 'CN_PHONE',
      re: /(?<!\d)1[3-9]\d{9}(?!\d)/g,
      validate: isValidCnPhone,
      allowBomSkip: true,
      priority: 6,
    },
  ];

  const candidates = [];

  for (const det of detectors) {
    if (!ctx.enabledEntities.has(det.entity)) continue;
    det.re.lastIndex = 0;
    let m;
    while ((m = det.re.exec(normalized)) !== null) {
      let matchStr = m[0];
      let normStart = m.index;
      // Trim leading/trailing whitespace if regex captured boundary space
      while (matchStr.length > 0 && /\s/.test(matchStr[0])) {
        matchStr = matchStr.slice(1);
        normStart += 1;
      }
      while (matchStr.length > 0 && /\s/.test(matchStr[matchStr.length - 1])) {
        matchStr = matchStr.slice(0, -1);
      }
      if (!matchStr || !det.validate(matchStr)) continue;

      const normEnd = normStart + matchStr.length;
      if (ctx.preserveBomSku && det.allowBomSkip) {
        const prefixWindow = normalized.slice(Math.max(0, normStart - 24), normStart);
        const suffixWindow = normalized.slice(normEnd, Math.min(normalized.length, normEnd + 14));
        if (BOM_SKU_PREFIX_RE.test(prefixWindow) || BOM_SKU_SUFFIX_RE.test(suffixWindow)) {
          const leadMatch = prefixWindow.match(/([A-Za-z0-9/_-]{2,18}[-_:#/\s]{1,4})$/);
          const codeLabel = `${leadMatch ? leadMatch[1].trim() : ''}${matchStr}`;
          ctx.preservedIndustrialCodes.add(codeLabel);
          continue;
        }
      }

      const origStart = origIdx[normStart];
      const origEnd = origIdx[normEnd - 1] + 1;
      candidates.push({
        entity: det.entity,
        value: matchStr,
        origStart,
        origEnd,
        length: origEnd - origStart,
        priority: det.priority,
      });
    }
  }

  candidates.sort(
    (a, b) => a.origStart - b.origStart || b.length - a.length || a.priority - b.priority
  );

  const accepted = [];
  let cursor = -1;
  for (const c of candidates) {
    if (c.origStart < cursor) continue;
    accepted.push(c);
    cursor = c.origEnd;
  }

  if (accepted.length === 0) return input;

  let out = '';
  let lastIdx = 0;
  for (const item of accepted) {
    out += input.slice(lastIdx, item.origStart);
    const canonicalVal = item.entity === 'EMAIL' ? item.value.toLowerCase() : item.value.replace(/[\s-]+/g, '');
    const key = `${item.entity}:${canonicalVal}`;
    let entry = ctx.vault.get(key);
    if (!entry) {
      const hash8 = sha256Hex(`${ctx.sessionSalt}:${key}`).slice(0, 8);
      entry = {
        token: `[${item.entity}_${hash8}]`,
        entity: item.entity,
        maskedPreview: maskOriginal(item.entity, item.value),
        occurrences: 0,
      };
      ctx.vault.set(key, entry);
    }
    entry.occurrences += 1;
    ctx.entityCounts[item.entity] = (ctx.entityCounts[item.entity] || 0) + 1;
    ctx.totalRedacted += 1;

    out += entry.token;
    lastIdx = item.origEnd;
  }
  out += input.slice(lastIdx);
  return out;
}

export function detectFormat(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) return 'text';
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      JSON.parse(trimmed);
      return 'json';
    } catch {
      // fall through
    }
  }
  if (/^(?:From|To|Subject|Date|Message-ID|MIME-Version):/im.test(trimmed.slice(0, 400))) {
    return 'email';
  }
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length >= 2 && lines[0].includes(',')) {
    const parsed = parseRfc4180Csv(trimmed);
    if (parsed.length >= 2 && parsed[0].length >= 2 && parsed.every((r) => r.length === parsed[0].length)) {
      return 'csv';
    }
  }
  return 'text';
}

const SCRUBBABLE_EMAIL_HEADERS = new Set(['from', 'to', 'cc', 'bcc', 'reply-to', 'subject', 'return-path']);

function scrubEmailDocument(input, ctx) {
  const sepMatch = input.match(/\r?\n\r?\n/);
  if (!sepMatch) {
    return {
      output: scrubStringFragment(input, ctx),
      validityBadge: 'VALID_TEXT',
      structureSummary: 'Plain text fallback (no RFC-5322 header/body separator)',
    };
  }
  const splitIdx = sepMatch.index;
  const sepStr = sepMatch[0];
  const rawHeaders = input.slice(0, splitIdx);
  const rawBody = input.slice(splitIdx + sepStr.length);

  const headerLines = rawHeaders.split(/\r?\n/);
  let scrubbedHeadersCount = 0;
  const newHeaderLines = headerLines.map((line) => {
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) return line;
    const headerName = line.slice(0, colonIdx);
    const headerValue = line.slice(colonIdx + 1);
    if (SCRUBBABLE_EMAIL_HEADERS.has(headerName.trim().toLowerCase())) {
      scrubbedHeadersCount += 1;
      return `${headerName}:${scrubStringFragment(headerValue, ctx)}`;
    }
    return line;
  });

  const scrubbedBody = scrubStringFragment(rawBody, ctx);
  return {
    output: `${newHeaderLines.join('\n')}\n\n${scrubbedBody}`,
    validityBadge: 'VALID_EML',
    structureSummary: `${headerLines.length} headers (${scrubbedHeadersCount} PII-scanned) + body preserved`,
  };
}

function scrubJsonValue(val, ctx, stats) {
  if (typeof val === 'string') {
    stats.stringNodes += 1;
    return scrubStringFragment(val, ctx);
  }
  if (Array.isArray(val)) {
    stats.arrayNodes += 1;
    return val.map((item) => scrubJsonValue(item, ctx, stats));
  }
  if (val !== null && typeof val === 'object') {
    stats.objectNodes += 1;
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = scrubJsonValue(v, ctx, stats);
    }
    return out;
  }
  return val;
}

export function scrubDocument(input, options = {}) {
  const rawText = String(input ?? '');
  const requestedFormat = options.format || 'auto';
  const format = requestedFormat === 'auto' ? detectFormat(rawText) : requestedFormat;

  const enabledList = Array.isArray(options.enabledEntities) && options.enabledEntities.length > 0
    ? options.enabledEntities.filter((e) => ALL_ENTITY_IDS.includes(e))
    : [...ALL_ENTITY_IDS];

  const ctx = {
    enabledEntities: new Set(enabledList),
    preserveBomSku: options.preserveBomSku !== false,
    stripObfuscation: options.stripObfuscation !== false,
    sessionSalt: String(options.sessionSalt || 'nexusclaw-local-vault-v7'),
    vault: new Map(),
    entityCounts: Object.fromEntries(ALL_ENTITY_IDS.map((id) => [id, 0])),
    preservedIndustrialCodes: new Set(),
    strippedObfuscationChars: 0,
    foldedHomoglyphChars: 0,
    totalRedacted: 0,
  };

  let output = '';
  let validityBadge = 'VALID_TEXT';
  let structureValid = true;
  let structureSummary = '';
  let fileExtension = 'txt';
  let mimeType = 'text/plain;charset=utf-8';

  if (format === 'csv') {
    fileExtension = 'csv';
    mimeType = 'text/csv;charset=utf-8';
    const parsedRows = parseRfc4180Csv(rawText);
    const expectedCols = parsedRows.length > 0 ? parsedRows[0].length : 0;
    const scrubbedRows = parsedRows.map((row, rowIdx) =>
      row.map((cell) => {
        if (rowIdx === 0 && options.skipCsvHeader) return cell;
        return scrubStringFragment(cell, ctx);
      })
    );
    output = serializeRfc4180Csv(scrubbedRows);
    const reparsed = parseRfc4180Csv(output);
    const sameRowCount = reparsed.length === parsedRows.length;
    const sameColCounts = reparsed.every((r, idx) => r.length === parsedRows[idx].length);
    structureValid = sameRowCount && sameColCounts && expectedCols > 0;
    validityBadge = structureValid ? 'VALID_CSV' : 'CSV_COLUMN_WARNING';
    structureSummary = `${reparsed.length} rows x ${expectedCols} columns (RFC-4180 quote-preserved)`;
  } else if (format === 'json') {
    fileExtension = 'json';
    mimeType = 'application/json;charset=utf-8';
    try {
      const parsed = JSON.parse(rawText);
      const stats = { objectNodes: 0, arrayNodes: 0, stringNodes: 0 };
      const scrubbedObj = scrubJsonValue(parsed, ctx, stats);
      output = JSON.stringify(scrubbedObj, null, 2);
      // Verify output remains strictly JSON.parse()-valid
      JSON.parse(output);
      validityBadge = 'VALID_JSON';
      structureValid = true;
      structureSummary = `JSON.parse() verified (${stats.objectNodes} objects, ${stats.arrayNodes} arrays, ${stats.stringNodes} strings)`;
    } catch {
      output = scrubStringFragment(rawText, ctx);
      validityBadge = 'INVALID_JSON_FALLBACK';
      structureValid = false;
      structureSummary = 'Input is not valid JSON; fell back to plain-text scrubbing';
    }
  } else if (format === 'email') {
    fileExtension = 'eml';
    mimeType = 'message/rfc822;charset=utf-8';
    const res = scrubEmailDocument(rawText, ctx);
    output = res.output;
    validityBadge = res.validityBadge;
    structureValid = res.validityBadge === 'VALID_EML';
    structureSummary = res.structureSummary;
  } else {
    output = scrubStringFragment(rawText, ctx);
    validityBadge = 'VALID_TEXT';
    structureValid = true;
    structureSummary = `${rawText.split(/\r?\n/).length} lines plain-text scrubbed`;
  }

  const vaultEntries = [...ctx.vault.values()];
  const breakdown = SCRUB_ENTITY_SPECS.map((spec) => ({
    entity: spec.id,
    label: spec.label,
    validator: spec.validator,
    count: ctx.entityCounts[spec.id] || 0,
  }));

  const receiptDigest = sha256Hex(`${format}:${validityBadge}:${output}`).slice(0, 16);

  return {
    format,
    fileExtension,
    mimeType,
    validityBadge,
    structureValid,
    structureSummary,
    output,
    totalRedacted: ctx.totalRedacted,
    uniqueTokens: vaultEntries.length,
    strippedObfuscationChars: ctx.strippedObfuscationChars,
    foldedHomoglyphChars: ctx.foldedHomoglyphChars,
    preservedIndustrialCodes: [...ctx.preservedIndustrialCodes],
    entityCounts: ctx.entityCounts,
    breakdown,
    vaultEntries,
    receiptDigest,
  };
}

export const SCRUB_PRESETS = Object.freeze({
  furniture_bom_csv: {
    id: 'furniture_bom_csv',
    titleZh: '定制家居 BOM 订单 CSV（含引号逗号 + 零宽混淆）',
    format: 'csv',
    content: [
      'order_id,store_code,bom_code,sku_code,customer_note,contact_phone,national_id,settlement_card,email',
      'ORD-2026-101,STORE-03,BOM-13800138000,SKU-6222021001123456789,"Walnut cabinet, 2400mm, ""matte finish""",13912345678,110105199001011232,6222021001123456789,buyer.east@example.com',
      'ORD-2026-102,STORE-03,PART-13912345678,LOT-4532015112830366,"Urgent delivery, call 138\u200B8765\u200B4321 or SSN: 123-45-6789",18600001234,310104198805152416,4532-0151-1283-0366,ops.store03@example.org',
    ].join('\n'),
  },
  medical_ticket_json: {
    id: 'medical_ticket_json',
    titleZh: '医疗设备远程排查工单 JSON（含 SSN: 前缀 + IBAN）',
    format: 'json',
    content: JSON.stringify(
      {
        ticket_id: 'TKT-MED-2026-4409',
        region: 'CN-EAST',
        enterprise_profile: 'a medical device manufacturer',
        hardware: {
          device_sn: 'SN-4532015112830366',
          model_code: 'MODEL-13912345678',
          bom_ref: 'BOM-13800138000',
          calibration_ok: true,
          voltage_mv: 3300,
        },
        field_contact: {
          engineer_phone: '137\u202E1234\u202C5678',
          backup_mobile: '13912345678',
          id_number: '440305199208203511',
          tax_notice: 'SSN: 123-45-6789',
          payout_iban: 'DE89370400440532013000',
          email: 'field.service@med-example.net',
        },
        notes: [
          'Verified BOM-13800138000 sensor board replacement.',
          'Refund card 5412 7512 3456 7898 requested by buyer.east@example.com.',
        ],
      },
      null,
      2
    ),
  },
  support_email_eml: {
    id: 'support_email_eml',
    titleZh: '跨境售后支持邮件 (.eml)（含邮件头 + 正文 BiDi 隐藏）',
    format: 'email',
    content: [
      'From: "Customer Desk" <client.vip@example.com>',
      'To: support.desk@enterprise-example.org',
      'Cc: billing.audit@enterprise-example.org',
      'Date: Tue, 29 Dec 2026 09:15:00 +0800',
      'Subject: Warranty claim PO-13700001111 for SSN: 123-45-6789',
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      '',
      'Hello Support Team,',
      '',
      'Please inspect assembly BOM-13988887777 under purchase order PO-13700001111.',
      'My mobile is 13912345678 and ID is 1101\u200B0519\u200B9001011232.',
      'Refund wire IBAN: GB29 NWBK 6016 1331 9268 19 or card 4532015112830366.',
      'You can also reach our coordinator at ops.coord@example.net.',
    ].join('\n'),
  },
  mixed_ocr_note: {
    id: 'mixed_ocr_note',
    titleZh: '现场巡检与发票 OCR 混排文本（含全角数字 + 长破折号）',
    format: 'text',
    content: [
      '=== FIELD INSPECTION OCR DUMP ===',
      'Drawing Ref: CAD-13500135000 | Batch: LOT-18600186000',
      'Customer Mobile (Fullwidth OCR): \uFF11\uFF13\uFF19\uFF11\uFF12\uFF13\uFF14\uFF15\uFF16\uFF17\uFF18',
      'Obfuscated Contact: 138\u200B1111\u200B2222 | Email: inspector.cn@example.org',
      'Cross-Border Tax ID (En-Dash): SSN: 123\u201345\u20136789',
      'Settlement Account: IBAN DE89370400440532013000 / Card 6222021001123456789',
    ].join('\n'),
  },
});
