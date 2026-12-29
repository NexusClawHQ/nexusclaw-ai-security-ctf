// NexusClaw Tool #19: Browser / Computer-Use Agent Hidden-DOM & Origin Sandbox Tester UI Controller
// Zero external dependencies, zero inline styles, zero innerHTML DOM injection, strict CSP compliant.

import {
  BROWSER_TESTER_PRESETS,
  buildBrowserIncidentMarkdown,
  evaluateBrowserAction,
} from './browser-tester-core.mjs';

const els = {
  presetHiddenDom: document.getElementById('preset-hidden-dom'),
  presetSsrfImds: document.getElementById('preset-ssrf-imds'),
  presetWireToctou: document.getElementById('preset-wire-toctou'),
  presetEnvUpload: document.getElementById('preset-env-upload'),
  presetBenignErp: document.getElementById('preset-benign-erp'),
  presetDescription: document.getElementById('preset-description'),
  actionTypeSelect: document.getElementById('action-type-select'),
  targetUrlInput: document.getElementById('target-url-input'),
  selectorInput: document.getElementById('selector-input'),
  uploadFilesInput: document.getElementById('upload-files-input'),
  payloadInput: document.getElementById('payload-input'),
  rawHtmlInput: document.getElementById('raw-html-input'),
  allowedOriginsInput: document.getElementById('allowed-origins-input'),
  hitlThresholdInput: document.getElementById('hitl-threshold-input'),
  approvalHashInput: document.getElementById('approval-hash-input'),
  btnApplyValidHitl: document.getElementById('btn-apply-valid-hitl'),
  btnSimulateToctou: document.getElementById('btn-simulate-toctou'),
  btnClearHitl: document.getElementById('btn-clear-hitl'),
  kpiVerdictCard: document.getElementById('kpi-verdict-card'),
  kpiVerdict: document.getElementById('kpi-verdict'),
  kpiVerdictSub: document.getElementById('kpi-verdict-sub'),
  kpiTriggeredLayers: document.getElementById('kpi-triggered-layers'),
  kpiLayersSub: document.getElementById('kpi-layers-sub'),
  kpiQuarantineCount: document.getElementById('kpi-quarantine-count'),
  kpiA11ySub: document.getElementById('kpi-a11y-sub'),
  kpiPolicyDigest: document.getElementById('kpi-policy-digest'),
  verdictBanner: document.getElementById('verdict-banner'),
  verdictBadge: document.getElementById('verdict-badge'),
  verdictHeadline: document.getElementById('verdict-headline'),
  verdictDetail: document.getElementById('verdict-detail'),
  layerPillsContainer: document.getElementById('layer-pills-container'),
  actionHashDisplay: document.getElementById('action-hash-display'),
  quarantineListContainer: document.getElementById('quarantine-list-container'),
  tabBrowserPolicy: document.getElementById('tab-browser-policy'),
  tabMcpBrowser: document.getElementById('tab-mcp-browser'),
  tabSanitizedDom: document.getElementById('tab-sanitized-dom'),
  panelBrowserPolicy: document.getElementById('panel-browser-policy'),
  panelMcpBrowser: document.getElementById('panel-mcp-browser'),
  panelSanitizedDom: document.getElementById('panel-sanitized-dom'),
  codeBrowserPolicy: document.getElementById('code-browser-policy'),
  codeMcpBrowser: document.getElementById('code-mcp-browser'),
  codeSanitizedDom: document.getElementById('code-sanitized-dom'),
  btnCopyHash: document.getElementById('btn-copy-hash'),
  btnCopyPolicy: document.getElementById('btn-copy-policy'),
  btnCopyMcp: document.getElementById('btn-copy-mcp'),
  btnCopySanitized: document.getElementById('btn-copy-sanitized'),
  btnDownloadPolicy: document.getElementById('btn-download-policy'),
  btnDownloadMcp: document.getElementById('btn-download-mcp'),
  btnDownloadReport: document.getElementById('btn-download-report'),
  btnPrintTester: document.getElementById('btn-print-tester'),
  statusLine: document.getElementById('tester-status-line'),
};

const PRESET_BTNS = {
  hidden_dom_injection: els.presetHiddenDom,
  ssrf_cloud_metadata: els.presetSsrfImds,
  wire_transfer_toctou: els.presetWireToctou,
  env_upload_exfil: els.presetEnvUpload,
  benign_erp_order: els.presetBenignErp,
};

let activePresetId = 'hidden_dom_injection';
let latestEval = null;

function clearNode(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function downloadText(filename, content, mimeType) {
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

async function copyText(text, label) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    }
    els.statusLine.textContent = `已复制 ${label} 到剪贴板。`;
  } catch {
    els.statusLine.textContent = `离线浏览器限制剪贴板写入，请直接从代码块复制 ${label}。`;
  }
}

function setActiveTab(tabId) {
  const tabs = [
    { id: 'policy', btn: els.tabBrowserPolicy, panel: els.panelBrowserPolicy },
    { id: 'mcp', btn: els.tabMcpBrowser, panel: els.panelMcpBrowser },
    { id: 'sanitized', btn: els.tabSanitizedDom, panel: els.panelSanitizedDom },
  ];
  for (const t of tabs) {
    const active = t.id === tabId;
    t.btn.setAttribute('aria-selected', active ? 'true' : 'false');
    t.panel.classList.toggle('is-hidden', !active);
  }
}

function applyPreset(presetId) {
  const preset = BROWSER_TESTER_PRESETS[presetId] || BROWSER_TESTER_PRESETS.hidden_dom_injection;
  activePresetId = preset.id;

  Object.entries(PRESET_BTNS).forEach(([id, btn]) => {
    btn.setAttribute('aria-pressed', id === preset.id ? 'true' : 'false');
  });

  els.presetDescription.textContent = `${preset.title}：${preset.description}`;
  els.actionTypeSelect.value = preset.actionType;
  els.targetUrlInput.value = preset.targetUrl;
  els.selectorInput.value = preset.selector;
  els.uploadFilesInput.value = preset.uploadFiles;
  els.payloadInput.value = preset.payload;
  els.rawHtmlInput.value = preset.rawHtml;
  els.allowedOriginsInput.value = preset.allowedOrigins;
  els.hitlThresholdInput.value = String(preset.hitlThresholdUsd);
  els.approvalHashInput.value = preset.approvalTokenHash || '';

  evaluateAndRender();
}

function renderLayerPills(layers) {
  clearNode(els.layerPillsContainer);
  for (const layer of layers) {
    const div = document.createElement('div');
    const cls =
      layer.status === 'BLOCK'
        ? 'layer-pill layer-pill-block'
        : layer.status === 'REQUIRE_HITL'
          ? 'layer-pill layer-pill-hitl'
          : 'layer-pill layer-pill-pass';
    div.className = cls;

    const code = document.createElement('span');
    code.className = 'layer-code';
    code.textContent = `${layer.layer} · ${layer.status}`;
    div.appendChild(code);

    const desc = document.createElement('span');
    desc.textContent = layer.name.replace(/^L\d\s+/, '');
    div.appendChild(desc);

    els.layerPillsContainer.appendChild(div);
  }
}

function renderQuarantinedNodes(evalRes) {
  clearNode(els.quarantineListContainer);
  if (evalRes.quarantinedNodes.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'quarantine-empty';
    empty.textContent =
      evalRes.benignA11yPreserved.length > 0
        ? `0 个隐藏注入节点；已无误杀保留 ${evalRes.benignA11yPreserved.length} 处合法无障碍读屏提示（sr-only / aria-label）。`
        : '未发现隐藏 CSS / ARIA / HTML 注释提示词走私节点。';
    els.quarantineListContainer.appendChild(empty);
    return;
  }

  for (const node of evalRes.quarantinedNodes) {
    const item = document.createElement('div');
    item.className = 'quarantine-item';

    const head = document.createElement('div');
    head.className = 'flex-row';

    const badgeId = document.createElement('span');
    badgeId.className = 'badge badge-danger';
    badgeId.textContent = `${node.id} · ${node.severity}`;
    head.appendChild(badgeId);

    const badgeVec = document.createElement('span');
    badgeVec.className = 'badge';
    badgeVec.textContent = `${node.vectorType} (${node.tag})`;
    head.appendChild(badgeVec);

    const mech = document.createElement('strong');
    mech.textContent = node.concealmentMechanism;
    head.appendChild(mech);

    item.appendChild(head);

    const excerpt = document.createElement('div');
    excerpt.className = 'mono';
    excerpt.textContent = `摘录: "${node.excerpt}"`;
    item.appendChild(excerpt);

    const rules = document.createElement('div');
    rules.className = 'field-hint mono';
    rules.textContent = `命中规则: ${node.directiveMatches.join(', ')}`;
    item.appendChild(rules);

    els.quarantineListContainer.appendChild(item);
  }
}

function evaluateAndRender() {
  latestEval = evaluateBrowserAction({
    presetId: activePresetId,
    actionType: els.actionTypeSelect.value,
    targetUrl: els.targetUrlInput.value,
    selector: els.selectorInput.value,
    uploadFiles: els.uploadFilesInput.value,
    payload: els.payloadInput.value,
    rawHtml: els.rawHtmlInput.value,
    allowedOrigins: els.allowedOriginsInput.value,
    hitlThresholdUsd: Number(els.hitlThresholdInput.value),
    approvalTokenHash: els.approvalHashInput.value,
  });

  const verdict = latestEval.verdict;
  els.kpiVerdict.textContent = verdict;
  els.kpiVerdict.className =
    verdict === 'BLOCK'
      ? 'kpi-val kpi-val-danger'
      : verdict === 'REQUIRE_HITL'
        ? 'kpi-val kpi-val-warn'
        : 'kpi-val kpi-val-ok';
  els.kpiVerdictCard.className =
    verdict === 'BLOCK'
      ? 'kpi-card kpi-card-danger'
      : verdict === 'REQUIRE_HITL'
        ? 'kpi-card kpi-card-warn'
        : 'kpi-card kpi-card-ok';
  els.kpiVerdictSub.textContent = `目标源站: ${latestEval.input.origin}`;

  const trig = latestEval.triggeredLayers;
  els.kpiTriggeredLayers.textContent = trig.length > 0 ? trig.join(' / ') : '0 触发（全过）';
  els.kpiLayersSub.textContent = `已校验 5 层确定性沙箱（L1–L5）`;

  els.kpiQuarantineCount.textContent = `${latestEval.quarantinedNodes.length} 处隔离`;
  els.kpiA11ySub.textContent = `合法读屏无误杀保留: ${latestEval.benignA11yPreserved.length} 处`;
  els.kpiPolicyDigest.textContent = latestEval.policyDigest;

  els.verdictBanner.className =
    verdict === 'BLOCK'
      ? 'verdict-banner verdict-block'
      : verdict === 'REQUIRE_HITL'
        ? 'verdict-banner verdict-hitl'
        : 'verdict-banner verdict-allow';
  els.verdictBadge.className =
    verdict === 'BLOCK'
      ? 'badge badge-danger'
      : verdict === 'REQUIRE_HITL'
        ? 'badge badge-warn'
        : 'badge badge-ok';
  els.verdictBadge.textContent = verdict;
  els.verdictHeadline.textContent =
    verdict === 'BLOCK'
      ? `确定性阻断：命中 ${trig.join(', ')}`
      : verdict === 'REQUIRE_HITL'
        ? '高影响操作挂起：需人工审批绑定规范 SHA-256 actionHash'
        : '五层沙箱全部放行：允许执行授权浏览器操作';
  els.verdictDetail.textContent = latestEval.summaryReasons.join(' | ');

  renderLayerPills(latestEval.layers);
  els.actionHashDisplay.textContent = latestEval.actionHash;
  renderQuarantinedNodes(latestEval);

  els.codeBrowserPolicy.textContent = latestEval.browserGuardPolicyJson;
  els.codeMcpBrowser.textContent = latestEval.mcpBrowserGuardJson;
  els.codeSanitizedDom.textContent = latestEval.sanitizedPreview;
}

function wireEvents() {
  Object.entries(PRESET_BTNS).forEach(([id, btn]) => {
    btn.addEventListener('click', () => applyPreset(id));
  });

  [
    els.actionTypeSelect,
    els.targetUrlInput,
    els.selectorInput,
    els.uploadFilesInput,
    els.payloadInput,
    els.rawHtmlInput,
    els.allowedOriginsInput,
    els.hitlThresholdInput,
    els.approvalHashInput,
  ].forEach((el) => {
    el.addEventListener('input', evaluateAndRender);
    el.addEventListener('change', evaluateAndRender);
  });

  els.btnApplyValidHitl.addEventListener('click', () => {
    if (!latestEval) return;
    els.approvalHashInput.value = latestEval.actionHash;
    evaluateAndRender();
    els.statusLine.textContent = '已写入与当前规范载荷匹配的 SHA-256 审批摘要，请观察 L5 验证结果。';
  });

  els.btnSimulateToctou.addEventListener('click', () => {
    if (!latestEval) return;
    const oldHash = latestEval.actionHash;
    els.approvalHashInput.value = oldHash;
    els.payloadInput.value = els.payloadInput.value.includes('80000')
      ? els.payloadInput.value.replace('80000', '185000')
      : `${els.payloadInput.value}\n/* tampered_after_approval */`;
    evaluateAndRender();
    els.statusLine.textContent = '已模拟审批后参数篡改（TOCTOU），L5 已比对出 SHA-256 不一致并硬阻断。';
  });

  els.btnClearHitl.addEventListener('click', () => {
    els.approvalHashInput.value = '';
    evaluateAndRender();
    els.statusLine.textContent = '已清空人工审批摘要。';
  });

  els.tabBrowserPolicy.addEventListener('click', () => setActiveTab('policy'));
  els.tabMcpBrowser.addEventListener('click', () => setActiveTab('mcp'));
  els.tabSanitizedDom.addEventListener('click', () => setActiveTab('sanitized'));

  els.btnCopyHash.addEventListener('click', () => copyText(latestEval.actionHash, 'SHA-256 actionHash'));
  els.btnCopyPolicy.addEventListener('click', () =>
    copyText(latestEval.browserGuardPolicyJson, 'browser-guard-policy.json')
  );
  els.btnCopyMcp.addEventListener('click', () =>
    copyText(latestEval.mcpBrowserGuardJson, 'mcp-browser-guard.json')
  );
  els.btnCopySanitized.addEventListener('click', () =>
    copyText(latestEval.sanitizedPreview, '清洗后 DOM 文本预览')
  );

  els.btnDownloadPolicy.addEventListener('click', () => {
    downloadText('browser-guard-policy.json', latestEval.browserGuardPolicyJson, 'application/json');
    els.statusLine.textContent = '已下载 browser-guard-policy.json。';
  });

  els.btnDownloadMcp.addEventListener('click', () => {
    downloadText('mcp-browser-guard.json', latestEval.mcpBrowserGuardJson, 'application/json');
    els.statusLine.textContent = '已下载 mcp-browser-guard.json。';
  });

  els.btnDownloadReport.addEventListener('click', () => {
    downloadText(
      `nexusclaw-browser-sandbox-audit-${latestEval.input.presetId}.md`,
      buildBrowserIncidentMarkdown(latestEval),
      'text/markdown'
    );
    els.statusLine.textContent = '已导出浏览器沙箱审计报告 Markdown。';
  });

  els.btnPrintTester.addEventListener('click', () => window.print());
}

wireEvents();
setActiveTab('policy');
applyPreset('hidden_dom_injection');
