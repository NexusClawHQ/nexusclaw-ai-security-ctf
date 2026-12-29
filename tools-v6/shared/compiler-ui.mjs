// Interactive Controller for Tool #14: 6-Target Polyglot AI Governance Policy Compiler Studio
// Zero external dependencies, zero inline styles, strict CSP safe.

import {
  COMPILER_PRESETS,
  PII_JURISDICTIONS,
  UPSTREAM_PROTOCOLS,
  buildBundleJson,
  buildBundleMarkdown,
  compileAllTargets,
} from './compiler-core.mjs';

function triggerDownload(filename, mimeType, content) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const els = {
  presetFurniture: document.getElementById('preset-comp-furniture'),
  presetMedical: document.getElementById('preset-comp-medical'),
  presetSaas: document.getElementById('preset-comp-saas'),
  presetPoc: document.getElementById('preset-comp-poc'),
  inpOrgId: document.getElementById('inp-org-id'),
  inpEnvId: document.getElementById('inp-env-id'),
  inpSqlTables: document.getElementById('inp-sql-tables'),
  inpRestrictedCols: document.getElementById('inp-restricted-cols'),
  inpScopeKey: document.getElementById('inp-scope-key'),
  inpMaxDiscount: document.getElementById('inp-max-discount'),
  valMaxDiscount: document.getElementById('val-max-discount'),
  inpRequireSod: document.getElementById('inp-require-sod'),
  inpRequireEtag: document.getElementById('inp-require-etag'),
  inpMaxRetries: document.getElementById('inp-max-retries'),
  inpMaxHops: document.getElementById('inp-max-hops'),
  valMaxHops: document.getElementById('val-max-hops'),
  kpiPolicyHash: document.getElementById('kpi-policy-hash'),
  kpiTargetCount: document.getElementById('kpi-target-count'),
  kpiPiiCount: document.getElementById('kpi-pii-count'),
  kpiProtoList: document.getElementById('kpi-proto-list'),
  pocBanner: document.getElementById('compiler-poc-banner'),
  tabGatewayYaml: document.getElementById('tab-gatewayYaml'),
  tabPythonConfig: document.getElementById('tab-pythonConfig'),
  tabJava17Config: document.getElementById('tab-java17Config'),
  tabEdgeTsConfig: document.getElementById('tab-edgeTsConfig'),
  tabC11Header: document.getElementById('tab-c11Header'),
  tabMcpJson: document.getElementById('tab-mcpJson'),
  activeTargetLabel: document.getElementById('active-target-label'),
  codeOutput: document.getElementById('compiler-code-output'),
  summaryTableBody: document.getElementById('compiler-summary-tbody'),
  btnCopyActive: document.getElementById('btn-copy-active'),
  btnDownloadActive: document.getElementById('btn-download-active'),
  btnDownloadBundleMd: document.getElementById('btn-download-bundle-md'),
  btnDownloadBundleJson: document.getElementById('btn-download-bundle-json'),
  btnPrintSpec: document.getElementById('btn-print-spec'),
  actionStatus: document.getElementById('compiler-action-status'),
};

const piiInputs = {
  CN_ID: document.getElementById('pii-CN_ID'),
  CN_PHONE: document.getElementById('pii-CN_PHONE'),
  BANK_CARD: document.getElementById('pii-BANK_CARD'),
  IBAN: document.getElementById('pii-IBAN'),
  US_SSN: document.getElementById('pii-US_SSN'),
  JP_MYNUMBER: document.getElementById('pii-JP_MYNUMBER'),
  TW_ID: document.getElementById('pii-TW_ID'),
  DE_STEUER_ID: document.getElementById('pii-DE_STEUER_ID'),
  BOM_SKU_PROTECT: document.getElementById('pii-BOM_SKU_PROTECT'),
};

const protoInputs = {
  openai: document.getElementById('proto-openai'),
  dashscope: document.getElementById('proto-dashscope'),
  anthropic: document.getElementById('proto-anthropic'),
};

const tabButtons = {
  gatewayYaml: els.tabGatewayYaml,
  pythonConfig: els.tabPythonConfig,
  java17Config: els.tabJava17Config,
  edgeTsConfig: els.tabEdgeTsConfig,
  c11Header: els.tabC11Header,
  mcpJson: els.tabMcpJson,
};

let activeTargetId = 'gatewayYaml';
let latestCompiled = null;

function setStatus(msg) {
  els.actionStatus.textContent = msg;
}

function readPolicyFromDom() {
  const enabledPii = PII_JURISDICTIONS.filter((code) => piiInputs[code] && piiInputs[code].checked);
  const allowedProtocols = UPSTREAM_PROTOCOLS.filter((pr) => protoInputs[pr] && protoInputs[pr].checked);
  return {
    orgId: els.inpOrgId.value,
    envId: els.inpEnvId.value,
    enabledPii,
    allowedSqlTables: els.inpSqlTables.value,
    restrictedColumns: els.inpRestrictedCols.value,
    scopeKey: els.inpScopeKey.value,
    hitl: {
      maxDiscountPct: Number(els.inpMaxDiscount.value),
      requireSoD: els.inpRequireSod.checked,
      requireEtag: els.inpRequireEtag.checked,
      maxRetries: Number(els.inpMaxRetries.value),
    },
    multiAgentMaxHops: Number(els.inpMaxHops.value),
    allowedProtocols,
  };
}

function applyPreset(preset) {
  els.inpOrgId.value = preset.orgId;
  els.inpEnvId.value = preset.envId;
  for (const code of PII_JURISDICTIONS) {
    piiInputs[code].checked = preset.enabledPii.includes(code);
  }
  els.inpSqlTables.value = preset.allowedSqlTables.join(', ');
  els.inpRestrictedCols.value = preset.restrictedColumns.join(', ');
  els.inpScopeKey.value = preset.scopeKey;
  els.inpMaxDiscount.value = String(preset.hitl.maxDiscountPct);
  els.inpRequireSod.checked = preset.hitl.requireSoD;
  els.inpRequireEtag.checked = preset.hitl.requireEtag;
  els.inpMaxRetries.value = String(preset.hitl.maxRetries);
  els.inpMaxHops.value = String(preset.multiAgentMaxHops);
  for (const pr of UPSTREAM_PROTOCOLS) {
    protoInputs[pr].checked = preset.allowedProtocols.includes(pr);
  }
  renderAll();
  setStatus(`已载入行业预设：${preset.labelZh}`);
}

function selectTab(targetId) {
  activeTargetId = targetId;
  for (const [id, btn] of Object.entries(tabButtons)) {
    btn.setAttribute('aria-selected', id === activeTargetId ? 'true' : 'false');
  }
  if (!latestCompiled) return;
  const activeItem = latestCompiled.targetList.find((t) => t.id === activeTargetId) || latestCompiled.targetList[0];
  els.activeTargetLabel.textContent = `${activeItem.filename} · ${activeItem.moduleRef} · ${activeItem.lineCount} 行`;
  els.codeOutput.textContent = activeItem.content;
}

function renderAll() {
  const compiled = compileAllTargets(readPolicyFromDom());
  latestCompiled = compiled;

  els.valMaxDiscount.textContent = `${compiled.policy.hitl.maxDiscountPct}%`;
  els.valMaxHops.textContent = `${compiled.policy.multiAgentMaxHops} 跳`;

  els.kpiPolicyHash.textContent = compiled.policySha256;
  els.kpiTargetCount.textContent = `${compiled.targetList.length} / 6`;
  els.kpiPiiCount.textContent = `${compiled.policy.enabledPii.length} / 9`;
  els.kpiProtoList.textContent = compiled.policy.allowedProtocols.join(' · ');

  els.pocBanner.className = compiled.isLightweightPoc ? 'poc-banner' : 'disclaimer-note';
  els.pocBanner.textContent = compiled.pocBannerMessage;

  els.summaryTableBody.textContent = '';
  for (const item of compiled.targetList) {
    const tr = document.createElement('tr');
    const tdFile = document.createElement('td');
    tdFile.className = 'num-cell';
    tdFile.textContent = item.filename;
    const tdMod = document.createElement('td');
    tdMod.textContent = item.moduleRef;
    const tdLines = document.createElement('td');
    tdLines.className = 'num-cell';
    tdLines.textContent = `${item.lineCount} lines`;
    const tdHash = document.createElement('td');
    tdHash.className = 'num-cell';
    tdHash.textContent = compiled.policySha256;

    tr.appendChild(tdFile);
    tr.appendChild(tdMod);
    tr.appendChild(tdLines);
    tr.appendChild(tdHash);
    els.summaryTableBody.appendChild(tr);
  }

  selectTab(activeTargetId);
}

els.presetFurniture.addEventListener('click', () => applyPreset(COMPILER_PRESETS.custom_furniture));
els.presetMedical.addEventListener('click', () => applyPreset(COMPILER_PRESETS.medical_device));
els.presetSaas.addEventListener('click', () => applyPreset(COMPILER_PRESETS.cross_border_saas));
els.presetPoc.addEventListener('click', () => applyPreset(COMPILER_PRESETS.lightweight_poc));

for (const [id, btn] of Object.entries(tabButtons)) {
  btn.addEventListener('click', () => selectTab(id));
}

const formControls = [
  els.inpOrgId,
  els.inpEnvId,
  els.inpSqlTables,
  els.inpRestrictedCols,
  els.inpScopeKey,
  els.inpMaxDiscount,
  els.inpRequireSod,
  els.inpRequireEtag,
  els.inpMaxRetries,
  els.inpMaxHops,
  ...Object.values(piiInputs),
  ...Object.values(protoInputs),
];

for (const ctrl of formControls) {
  ctrl.addEventListener('input', renderAll);
  ctrl.addEventListener('change', renderAll);
}

els.btnCopyActive.addEventListener('click', async () => {
  if (!latestCompiled) return;
  const activeItem = latestCompiled.targetList.find((t) => t.id === activeTargetId);
  try {
    await navigator.clipboard.writeText(activeItem.content);
    setStatus(`已复制 ${activeItem.filename} 到剪贴板。`);
  } catch {
    setStatus('当前环境限制剪贴板访问，请直接从代码框复制。');
  }
});

els.btnDownloadActive.addEventListener('click', () => {
  if (!latestCompiled) return;
  const activeItem = latestCompiled.targetList.find((t) => t.id === activeTargetId);
  triggerDownload(activeItem.filename, activeItem.mime, activeItem.content);
  setStatus(`已下载 ${activeItem.filename}。`);
});

els.btnDownloadBundleMd.addEventListener('click', () => {
  if (!latestCompiled) return;
  const slug = latestCompiled.policy.orgId.toLowerCase();
  triggerDownload(
    `nexusclaw-policy-bundle-${slug}.md`,
    'text/markdown;charset=utf-8',
    buildBundleMarkdown(latestCompiled)
  );
  setStatus('已导出 6 目标全量 Markdown 策略合集。');
});

els.btnDownloadBundleJson.addEventListener('click', () => {
  if (!latestCompiled) return;
  const slug = latestCompiled.policy.orgId.toLowerCase();
  triggerDownload(
    `nexusclaw-policy-bundle-${slug}.json`,
    'application/json;charset=utf-8',
    buildBundleJson(latestCompiled)
  );
  setStatus('已导出 6 目标全量 JSON 策略合集。');
});

els.btnPrintSpec.addEventListener('click', () => {
  setStatus('正在呼出系统打印窗口（A4 PDF）。');
  window.print();
});

applyPreset(COMPILER_PRESETS.custom_furniture);
