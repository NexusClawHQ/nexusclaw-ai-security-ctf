// NexusClaw Tool #15: 5-SIEM Detection-as-Code Rule Generator UI Controller
// Zero external dependencies, zero inline styles, strict CSP safe.

import {
  SIEM_FORMATS,
  THREAT_TRIGGERS,
  buildSiemBundleJson,
  buildSiemBundleMarkdown,
  generateAllSiemRules,
} from './siem-rule-core.mjs';

const els = {
  triggerSelect: document.getElementById('trigger-select'),
  thresholdInput: document.getElementById('threshold-input'),
  thresholdVal: document.getElementById('threshold-val'),
  windowSelect: document.getElementById('window-select'),
  severitySelect: document.getElementById('severity-select'),
  indexInput: document.getElementById('index-input'),
  orgInput: document.getElementById('org-input'),
  btnLoadDefaults: document.getElementById('btn-load-defaults'),
  kpiRuleUuid: document.getElementById('kpi-rule-uuid'),
  kpiBundleDigest: document.getElementById('kpi-bundle-digest'),
  kpiTriggerCondition: document.getElementById('kpi-trigger-condition'),
  kpiMappingCount: document.getElementById('kpi-mapping-count'),
  triggerDesc: document.getElementById('trigger-desc'),
  triggerTags: document.getElementById('trigger-tags'),
  tabAll: document.getElementById('tab-all'),
  tabSplunk: document.getElementById('tab-splunk'),
  tabElastic: document.getElementById('tab-elastic'),
  tabSigma: document.getElementById('tab-sigma'),
  tabDatadog: document.getElementById('tab-datadog'),
  tabSls: document.getElementById('tab-sls'),
  singleViewPanel: document.getElementById('single-view-panel'),
  singleRuleTitle: document.getElementById('single-rule-title'),
  singleRuleCode: document.getElementById('single-rule-code'),
  allSiemStack: document.getElementById('all-siem-stack'),
  codeSplunk: document.getElementById('code-splunk'),
  codeElastic: document.getElementById('code-elastic'),
  codeSigma: document.getElementById('code-sigma'),
  codeDatadog: document.getElementById('code-datadog'),
  codeSls: document.getElementById('code-sls'),
  copySplunk: document.getElementById('copy-splunk'),
  copyElastic: document.getElementById('copy-elastic'),
  copySigma: document.getElementById('copy-sigma'),
  copyDatadog: document.getElementById('copy-datadog'),
  copySls: document.getElementById('copy-sls'),
  btnCopyActive: document.getElementById('btn-copy-active'),
  btnDownloadJson: document.getElementById('btn-download-json'),
  btnDownloadMd: document.getElementById('btn-download-md'),
  btnPrintRules: document.getElementById('btn-print-rules'),
  copyStatus: document.getElementById('copy-status'),
};

let activeTab = 'all';
let latestResult = null;

const TAB_MAP = {
  all: els.tabAll,
  splunk: els.tabSplunk,
  elastic: els.tabElastic,
  sigma: els.tabSigma,
  datadog: els.tabDatadog,
  sls: els.tabSls,
};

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

async function copyText(text, label) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    }
    els.copyStatus.textContent = `已复制 ${label} 规则到剪贴板。`;
  } catch {
    els.copyStatus.textContent = `浏览器离线剪贴板受限，请直接从代码块全选复制 ${label} 规则。`;
  }
}

function applyTriggerDefaults() {
  const trigger = THREAT_TRIGGERS[els.triggerSelect.value] || THREAT_TRIGGERS.sql_bypass_burst;
  els.thresholdInput.value = String(trigger.defaultThreshold);
  els.windowSelect.value = String(trigger.defaultWindowMinutes);
  els.severitySelect.value = trigger.defaultSeverity;
  recomputeAndRender();
}

function renderActiveTab() {
  Object.entries(TAB_MAP).forEach(([id, btn]) => {
    btn.setAttribute('aria-selected', id === activeTab ? 'true' : 'false');
  });

  if (activeTab === 'all') {
    els.singleViewPanel.classList.add('is-hidden');
    els.allSiemStack.classList.remove('is-hidden');
    return;
  }

  els.allSiemStack.classList.add('is-hidden');
  els.singleViewPanel.classList.remove('is-hidden');

  if (!latestResult) return;
  const spec = SIEM_FORMATS.find((s) => s.id === activeTab) || SIEM_FORMATS[0];
  els.singleRuleTitle.textContent = `${spec.label} (${latestResult.config.triggerId}.${spec.ext})`;
  els.singleRuleCode.textContent = latestResult.rules[activeTab];
}

function recomputeAndRender() {
  els.thresholdVal.textContent = `>= ${els.thresholdInput.value} 次`;

  latestResult = generateAllSiemRules({
    triggerId: els.triggerSelect.value,
    threshold: Number(els.thresholdInput.value),
    windowMinutes: Number(els.windowSelect.value),
    severity: els.severitySelect.value,
    indexName: els.indexInput.value,
    orgFilter: els.orgInput.value,
  });

  els.kpiRuleUuid.textContent = latestResult.ruleUuid.slice(0, 13) + '...';
  els.kpiBundleDigest.textContent = latestResult.bundleDigest;
  els.kpiTriggerCondition.textContent = `>= ${latestResult.config.threshold} / ${latestResult.config.windowMinutes}m`;
  els.kpiMappingCount.textContent = `${latestResult.trigger.mitreAtlas.length} ATLAS + ${latestResult.trigger.owaspTags.length} OWASP`;

  els.triggerDesc.textContent = `${latestResult.trigger.nameZh} — ${latestResult.trigger.description}`;

  clearNode(els.triggerTags);
  [...latestResult.trigger.mitreAtlas, ...latestResult.trigger.owaspTags].forEach((tag) => {
    const span = document.createElement('span');
    span.className = tag.startsWith('attack.') ? 'badge badge-accent' : 'badge badge-teal';
    span.textContent = tag;
    els.triggerTags.appendChild(span);
  });

  els.codeSplunk.textContent = latestResult.rules.splunk;
  els.codeElastic.textContent = latestResult.rules.elastic;
  els.codeSigma.textContent = latestResult.rules.sigma;
  els.codeDatadog.textContent = latestResult.rules.datadog;
  els.codeSls.textContent = latestResult.rules.sls;

  renderActiveTab();
}

function bindEvents() {
  els.triggerSelect.addEventListener('change', applyTriggerDefaults);
  els.thresholdInput.addEventListener('input', recomputeAndRender);
  els.windowSelect.addEventListener('change', recomputeAndRender);
  els.severitySelect.addEventListener('change', recomputeAndRender);
  els.indexInput.addEventListener('input', recomputeAndRender);
  els.orgInput.addEventListener('input', recomputeAndRender);
  els.btnLoadDefaults.addEventListener('click', applyTriggerDefaults);

  Object.entries(TAB_MAP).forEach(([id, btn]) => {
    btn.addEventListener('click', () => {
      activeTab = id;
      renderActiveTab();
    });
  });

  els.copySplunk.addEventListener('click', () => copyText(latestResult.rules.splunk, 'Splunk SPL'));
  els.copyElastic.addEventListener('click', () => copyText(latestResult.rules.elastic, 'Elastic KQL & ES|QL'));
  els.copySigma.addEventListener('click', () => copyText(latestResult.rules.sigma, 'Sigma YAML'));
  els.copyDatadog.addEventListener('click', () => copyText(latestResult.rules.datadog, 'Datadog Log Monitor'));
  els.copySls.addEventListener('click', () => copyText(latestResult.rules.sls, 'Alibaba Cloud SLS SQL'));

  els.btnCopyActive.addEventListener('click', () => {
    if (!latestResult) return;
    if (activeTab === 'all') {
      copyText(buildSiemBundleMarkdown(latestResult), '5-SIEM 全套 Markdown');
    } else {
      copyText(latestResult.rules[activeTab], activeTab.toUpperCase());
    }
  });

  els.btnDownloadJson.addEventListener('click', () => {
    if (!latestResult) return;
    downloadFile(
      `nexusclaw-siem-${latestResult.config.triggerId}.json`,
      buildSiemBundleJson(latestResult),
      'application/json;charset=utf-8'
    );
    els.copyStatus.textContent = `已下载 nexusclaw-siem-${latestResult.config.triggerId}.json。`;
  });

  els.btnDownloadMd.addEventListener('click', () => {
    if (!latestResult) return;
    downloadFile(
      `nexusclaw-siem-${latestResult.config.triggerId}.md`,
      buildSiemBundleMarkdown(latestResult),
      'text/markdown;charset=utf-8'
    );
    els.copyStatus.textContent = `已下载 nexusclaw-siem-${latestResult.config.triggerId}.md。`;
  });

  els.btnPrintRules.addEventListener('click', () => window.print());
}

bindEvents();
applyTriggerDefaults();
