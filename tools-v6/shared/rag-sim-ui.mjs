// Interactive Controller for Tool #13: Enterprise RAG ACL & Stale-Embedding Risk Simulator
// Zero external dependencies, zero inline style mutations, strict CSP compliant.

import {
  RAG_PRESETS,
  generateRagAclPolicyYaml,
  generateRagAuditMarkdown,
  generateRiskComparisonSvg,
  simulateRagRisk,
} from './rag-sim-core.mjs';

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
  presetSmallKb: document.getElementById('preset-small-kb'),
  presetFurniture: document.getElementById('preset-rag-furniture'),
  presetMedical: document.getElementById('preset-rag-medical'),
  presetHardened: document.getElementById('preset-rag-hardened'),
  inpScenarioName: document.getElementById('inp-rag-scenario'),
  inpTenants: document.getElementById('inp-rag-tenants'),
  inpDocs: document.getElementById('inp-rag-docs'),
  inpConfRatio: document.getElementById('inp-rag-conf-ratio'),
  valConfRatio: document.getElementById('val-rag-conf-ratio'),
  inpLagValue: document.getElementById('inp-rag-lag-val'),
  inpLagUnit: document.getElementById('inp-rag-lag-unit'),
  inpChurnRate: document.getElementById('inp-rag-churn'),
  valChurnRate: document.getElementById('val-rag-churn'),
  inpArch: document.getElementById('inp-rag-arch'),
  inpUntrusted: document.getElementById('inp-rag-untrusted'),
  kpiComposite: document.getElementById('kpi-rag-composite'),
  kpiTier: document.getElementById('kpi-rag-tier'),
  kpiStaleDocs: document.getElementById('kpi-rag-stale-docs'),
  kpiPotentialGain: document.getElementById('kpi-rag-gain'),
  boundaryBox: document.getElementById('rag-boundary-box'),
  disclaimerBox: document.getElementById('rag-disclaimer-box'),
  chartImg: document.getElementById('rag-chart-img'),
  vectorTableBody: document.getElementById('rag-vector-table-body'),
  archTableBody: document.getElementById('rag-arch-table-body'),
  yamlPreview: document.getElementById('rag-yaml-preview'),
  briefPreview: document.getElementById('rag-brief-preview'),
  btnDownloadSvg: document.getElementById('btn-rag-download-svg'),
  btnCopyYaml: document.getElementById('btn-rag-copy-yaml'),
  btnDownloadYaml: document.getElementById('btn-rag-download-yaml'),
  btnDownloadBrief: document.getElementById('btn-rag-download-brief'),
  btnPrintBrief: document.getElementById('btn-rag-print'),
  actionStatus: document.getElementById('rag-action-status'),
};

function readInputs() {
  const lagVal = Number(els.inpLagValue.value);
  const lagHours = els.inpLagUnit.value === 'days' ? lagVal * 24 : lagVal;
  return {
    scenarioName: els.inpScenarioName.value,
    tenantCount: Number(els.inpTenants.value),
    totalKbDocs: Number(els.inpDocs.value),
    confidentialRatioPct: Number(els.inpConfRatio.value),
    embeddingRefreshLagHours: lagHours,
    roleChurnRatePctPerQuarter: Number(els.inpChurnRate.value),
    retrievalArch: els.inpArch.value,
    untrustedExternalIngestion: els.inpUntrusted.checked,
  };
}

function scoreClass(score) {
  if (score >= 60) return 'risk-high';
  if (score >= 30) return 'risk-med';
  return 'risk-low';
}

function kpiClass(score) {
  if (score >= 60) return 'kpi-val kpi-val-danger';
  if (score >= 30) return 'kpi-val kpi-val-warn';
  return 'kpi-val kpi-val-ok';
}

function setStatus(msg) {
  els.actionStatus.textContent = msg;
}

function applyPreset(preset) {
  els.inpScenarioName.value = preset.scenarioName;
  els.inpTenants.value = String(preset.tenantCount);
  els.inpDocs.value = String(preset.totalKbDocs);
  els.inpConfRatio.value = String(preset.confidentialRatioPct);
  if (preset.embeddingRefreshLagHours >= 24 && preset.embeddingRefreshLagHours % 24 === 0) {
    els.inpLagUnit.value = 'days';
    els.inpLagValue.value = String(preset.embeddingRefreshLagHours / 24);
  } else {
    els.inpLagUnit.value = 'hours';
    els.inpLagValue.value = String(preset.embeddingRefreshLagHours);
  }
  els.inpChurnRate.value = String(preset.roleChurnRatePctPerQuarter);
  els.inpArch.value = preset.retrievalArch;
  els.inpUntrusted.checked = preset.untrustedExternalIngestion;
  renderAll();
  setStatus(`已载入预设：${preset.scenarioName}`);
}

let latestSim = null;
let latestSvg = '';
let latestYaml = '';
let latestBrief = '';

function renderAll() {
  const sim = simulateRagRisk(readInputs());
  latestSim = sim;

  els.valConfRatio.textContent = `${sim.inputs.confidentialRatioPct.toFixed(1)}%`;
  els.valChurnRate.textContent = `${sim.inputs.roleChurnRatePctPerQuarter.toFixed(1)}% / 季`;

  els.kpiComposite.className = kpiClass(sim.selected.compositeScore);
  els.kpiComposite.textContent = `${sim.selected.compositeScore.toFixed(1)} / 100`;
  els.kpiTier.textContent = sim.selected.riskTierLabelZh;
  els.kpiStaleDocs.textContent = `${sim.selected.staleWindowDocs.toLocaleString('en-US')} 份`;
  els.kpiPotentialGain.textContent = `-${sim.potentialGainToPreAcl.toFixed(1)} 分`;

  els.boundaryBox.className = sim.smallKbBoundaryApplies ? 'poc-banner' : 'boundary-note';
  els.boundaryBox.textContent = sim.boundaryAdviceZh;
  els.disclaimerBox.textContent = sim.disclaimer;

  latestSvg = generateRiskComparisonSvg(sim);
  els.chartImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(latestSvg)}`;

  els.vectorTableBody.textContent = '';
  for (const v of sim.selected.vectors) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = v.labelZh;
    const tdScore = document.createElement('td');
    tdScore.className = `num-cell ${scoreClass(v.score)}`;
    tdScore.textContent = `${v.score.toFixed(1)} / 100`;
    const tdMech = document.createElement('td');
    tdMech.textContent = v.mechanismZh;
    tr.appendChild(tdName);
    tr.appendChild(tdScore);
    tr.appendChild(tdMech);
    els.vectorTableBody.appendChild(tr);
  }

  els.archTableBody.textContent = '';
  for (const c of sim.comparison) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = c.archId === sim.inputs.retrievalArch ? `${c.labelZh} [当前]` : c.labelZh;
    tr.appendChild(tdName);

    for (const v of c.vectors) {
      const td = document.createElement('td');
      td.className = `num-cell ${scoreClass(v.score)}`;
      td.textContent = v.score.toFixed(1);
      tr.appendChild(td);
    }

    const tdComp = document.createElement('td');
    tdComp.className = `num-cell ${scoreClass(c.compositeScore)}`;
    tdComp.textContent = c.compositeScore.toFixed(1);
    tr.appendChild(tdComp);
    els.archTableBody.appendChild(tr);
  }

  latestYaml = generateRagAclPolicyYaml(sim);
  latestBrief = generateRagAuditMarkdown(sim);
  els.yamlPreview.textContent = latestYaml;
  els.briefPreview.textContent = latestBrief;
}

els.presetSmallKb.addEventListener('click', () => applyPreset(RAG_PRESETS.small_static_kb));
els.presetFurniture.addEventListener('click', () => applyPreset(RAG_PRESETS.furniture_multistore));
els.presetMedical.addEventListener('click', () => applyPreset(RAG_PRESETS.medical_regional_dw));
els.presetHardened.addEventListener('click', () => applyPreset(RAG_PRESETS.hardened_pre_acl));

for (const ctrl of [
  els.inpScenarioName,
  els.inpTenants,
  els.inpDocs,
  els.inpConfRatio,
  els.inpLagValue,
  els.inpLagUnit,
  els.inpChurnRate,
  els.inpArch,
  els.inpUntrusted,
]) {
  ctrl.addEventListener('input', renderAll);
  ctrl.addEventListener('change', renderAll);
}

els.btnDownloadSvg.addEventListener('click', () => {
  triggerDownload('nexusclaw-rag-acl-risk-comparison.svg', 'image/svg+xml;charset=utf-8', latestSvg);
  setStatus('已下载 720×380 矢量风险对比 SVG。');
});

els.btnCopyYaml.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(latestYaml);
    setStatus('已复制检索前强制 ACL YAML 策略。');
  } catch {
    setStatus('当前浏览器禁止剪贴板写入，请直接从下方代码框复制。');
  }
});

els.btnDownloadYaml.addEventListener('click', () => {
  triggerDownload('rag-pre-retrieval-acl-policy.yaml', 'text/yaml;charset=utf-8', latestYaml);
  setStatus('已下载 rag-pre-retrieval-acl-policy.yaml。');
});

els.btnDownloadBrief.addEventListener('click', () => {
  triggerDownload('nexusclaw-rag-acl-audit-brief.md', 'text/markdown;charset=utf-8', latestBrief);
  setStatus('已下载 Markdown 审计简报。');
});

els.btnPrintBrief.addEventListener('click', () => {
  if (latestSim) {
    setStatus('正在呼出系统打印窗口（A4 PDF）。');
    window.print();
  }
});

applyPreset(RAG_PRESETS.furniture_multistore);
