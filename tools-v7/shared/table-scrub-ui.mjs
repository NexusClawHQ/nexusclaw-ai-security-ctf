// NexusClaw Tool #16: Offline Browser CSV / JSON / Email Pre-Model PII Scrubber UI Controller
// 100% browser-local, zero network calls, zero inline styles, strict CSP safe.

import {
  ALL_ENTITY_IDS,
  SCRUB_ENTITY_SPECS,
  SCRUB_PRESETS,
  scrubDocument,
} from './table-scrub-core.mjs';

const els = {
  presetFurnitureCsv: document.getElementById('preset-furniture-csv'),
  presetMedicalJson: document.getElementById('preset-medical-json'),
  presetSupportEml: document.getElementById('preset-support-eml'),
  presetMixedOcr: document.getElementById('preset-mixed-ocr'),
  formatSelect: document.getElementById('format-select'),
  toggleBomProtect: document.getElementById('toggle-bom-protect'),
  toggleStripObfuscation: document.getElementById('toggle-strip-obfuscation'),
  entityChecklist: document.getElementById('entity-checklist'),
  inputTextarea: document.getElementById('input-textarea'),
  btnRunScrub: document.getElementById('btn-run-scrub'),
  btnCopyOutput: document.getElementById('btn-copy-output'),
  btnDownloadScrubbed: document.getElementById('btn-download-scrubbed'),
  btnDownloadReceipt: document.getElementById('btn-download-receipt'),
  btnPrintScrubber: document.getElementById('btn-print-scrubber'),
  scrubStatus: document.getElementById('scrub-status'),
  validityBadge: document.getElementById('validity-badge'),
  structureSummary: document.getElementById('structure-summary'),
  kpiTotalRedacted: document.getElementById('kpi-total-redacted'),
  kpiBomPreserved: document.getElementById('kpi-bom-preserved'),
  kpiObfuscationCaught: document.getElementById('kpi-obfuscation-caught'),
  kpiReceiptDigest: document.getElementById('kpi-receipt-digest'),
  preservedCodesList: document.getElementById('preserved-codes-list'),
  scrubbedOutput: document.getElementById('scrubbed-output'),
  entityBreakdownTbody: document.getElementById('entity-breakdown-tbody'),
  vaultPreviewTbody: document.getElementById('vault-preview-tbody'),
};

let latestResult = null;
let activePresetId = 'furniture_bom_csv';

function clearNode(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function buildEntityCheckboxes() {
  clearNode(els.entityChecklist);
  SCRUB_ENTITY_SPECS.forEach((spec) => {
    const label = document.createElement('label');
    label.className = 'pill-check';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = spec.id;
    cb.checked = true;
    cb.addEventListener('change', executeScrub);

    const span = document.createElement('span');
    span.textContent = spec.id;

    label.appendChild(cb);
    label.appendChild(span);
    els.entityChecklist.appendChild(label);
  });
}

function getEnabledEntities() {
  const checked = [...els.entityChecklist.querySelectorAll('input[type="checkbox"]:checked')];
  return checked.map((el) => el.value);
}

function renderResult(res) {
  els.validityBadge.textContent = res.validityBadge;
  els.validityBadge.className = res.structureValid ? 'badge badge-ok' : 'badge badge-warn';
  els.structureSummary.textContent = res.structureSummary;

  els.kpiTotalRedacted.textContent = `${res.totalRedacted}（去重 ${res.uniqueTokens} 令牌）`;
  els.kpiBomPreserved.textContent = String(res.preservedIndustrialCodes.length);
  els.kpiObfuscationCaught.textContent = String(res.strippedObfuscationChars + res.foldedHomoglyphChars);
  els.kpiReceiptDigest.textContent = res.receiptDigest;

  clearNode(els.preservedCodesList);
  if (res.preservedIndustrialCodes.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'field-hint';
    empty.textContent = '当前输入未命中受保护工业编码前缀。';
    els.preservedCodesList.appendChild(empty);
  } else {
    res.preservedIndustrialCodes.forEach((code) => {
      const chip = document.createElement('span');
      chip.className = 'badge badge-teal';
      chip.textContent = code;
      els.preservedCodesList.appendChild(chip);
    });
  }

  els.scrubbedOutput.textContent = res.output;

  clearNode(els.entityBreakdownTbody);
  res.breakdown.forEach((row) => {
    const tr = document.createElement('tr');
    const c1 = document.createElement('td');
    c1.className = 'mono-cell';
    c1.textContent = row.entity;
    const c2 = document.createElement('td');
    c2.textContent = row.label;
    const c3 = document.createElement('td');
    c3.textContent = row.validator;
    const c4 = document.createElement('td');
    c4.className = 'mono-cell';
    c4.textContent = String(row.count);
    tr.appendChild(c1);
    tr.appendChild(c2);
    tr.appendChild(c3);
    tr.appendChild(c4);
    els.entityBreakdownTbody.appendChild(tr);
  });

  clearNode(els.vaultPreviewTbody);
  if (res.vaultEntries.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = '暂无脱敏令牌。';
    tr.appendChild(td);
    els.vaultPreviewTbody.appendChild(tr);
  } else {
    res.vaultEntries.forEach((entry) => {
      const tr = document.createElement('tr');
      const c1 = document.createElement('td');
      c1.className = 'mono-cell';
      c1.textContent = entry.token;
      const c2 = document.createElement('td');
      c2.className = 'mono-cell';
      c2.textContent = entry.entity;
      const c3 = document.createElement('td');
      c3.className = 'mono-cell';
      c3.textContent = entry.maskedPreview;
      const c4 = document.createElement('td');
      c4.className = 'mono-cell';
      c4.textContent = String(entry.occurrences);
      tr.appendChild(c1);
      tr.appendChild(c2);
      tr.appendChild(c3);
      tr.appendChild(c4);
      els.vaultPreviewTbody.appendChild(tr);
    });
  }
}

function executeScrub() {
  const enabled = getEnabledEntities();
  latestResult = scrubDocument(els.inputTextarea.value, {
    format: els.formatSelect.value,
    enabledEntities: enabled.length > 0 ? enabled : ALL_ENTITY_IDS,
    preserveBomSku: els.toggleBomProtect.checked,
    stripObfuscation: els.toggleStripObfuscation.checked,
  });
  renderResult(latestResult);
  els.scrubStatus.textContent =
    `本地离线脱敏完成：格式=${latestResult.format.toUpperCase()} · 状态=${latestResult.validityBadge} · 脱敏 ${latestResult.totalRedacted} 处 · 工业编码保留 ${latestResult.preservedIndustrialCodes.length} 处。`;
}

function loadPreset(presetId) {
  const preset = SCRUB_PRESETS[presetId];
  if (!preset) return;
  activePresetId = presetId;
  els.formatSelect.value = preset.format;
  els.inputTextarea.value = preset.content;
  executeScrub();
}

function bindEvents() {
  els.presetFurnitureCsv.addEventListener('click', () => loadPreset('furniture_bom_csv'));
  els.presetMedicalJson.addEventListener('click', () => loadPreset('medical_ticket_json'));
  els.presetSupportEml.addEventListener('click', () => loadPreset('support_email_eml'));
  els.presetMixedOcr.addEventListener('click', () => loadPreset('mixed_ocr_note'));

  els.formatSelect.addEventListener('change', executeScrub);
  els.toggleBomProtect.addEventListener('change', executeScrub);
  els.toggleStripObfuscation.addEventListener('change', executeScrub);
  els.inputTextarea.addEventListener('input', executeScrub);
  els.btnRunScrub.addEventListener('click', executeScrub);

  els.btnCopyOutput.addEventListener('click', async () => {
    if (!latestResult) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(latestResult.output);
      }
      els.scrubStatus.textContent = '已复制脱敏后安全文件到剪贴板。';
    } catch {
      els.scrubStatus.textContent = '离线剪贴板受限，请直接从右侧预览框复制或点击下载按钮。';
    }
  });

  els.btnDownloadScrubbed.addEventListener('click', () => {
    if (!latestResult) return;
    const filename = `nexusclaw-scrubbed-${activePresetId}.${latestResult.fileExtension}`;
    downloadFile(filename, latestResult.output, latestResult.mimeType);
    els.scrubStatus.textContent = `已下载脱敏文件 ${filename}（结构校验：${latestResult.validityBadge}）。`;
  });

  els.btnDownloadReceipt.addEventListener('click', () => {
    if (!latestResult) return;
    const receipt = {
      schemaVersion: '1.0.0',
      tool: 'NexusClaw Tool #16 Offline Browser PII Scrubber',
      format: latestResult.format,
      validityBadge: latestResult.validityBadge,
      structureSummary: latestResult.structureSummary,
      receiptDigest: latestResult.receiptDigest,
      totalRedacted: latestResult.totalRedacted,
      uniqueTokens: latestResult.uniqueTokens,
      preservedIndustrialCodes: latestResult.preservedIndustrialCodes,
      strippedObfuscationChars: latestResult.strippedObfuscationChars,
      foldedHomoglyphChars: latestResult.foldedHomoglyphChars,
      entityCounts: latestResult.entityCounts,
      redactedVaultPreview: latestResult.vaultEntries,
    };
    downloadFile(
      `nexusclaw-scrub-receipt-${latestResult.receiptDigest}.json`,
      JSON.stringify(receipt, null, 2),
      'application/json;charset=utf-8'
    );
    els.scrubStatus.textContent = `已下载离线脱敏审计回执（digest=${latestResult.receiptDigest}）。`;
  });

  els.btnPrintScrubber.addEventListener('click', () => window.print());
}

buildEntityCheckboxes();
bindEvents();
loadPreset('furniture_bom_csv');
