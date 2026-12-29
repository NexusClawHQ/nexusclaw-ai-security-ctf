// Interactive Controller for Tool #12: Multi-Cloud vs Private LLM Privacy & Token-Cost Comparator
import {
  COST_PRESETS,
  compareDeploymentProfiles,
  generateCfoCtoMemoMarkdown,
  generateCostChartSvg,
} from './cost-core.mjs';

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
  scenarioName: document.getElementById('scenario-name'),
  presetPoc: document.getElementById('preset-poc-cost'),
  presetFurniture: document.getElementById('preset-furniture'),
  presetMedical: document.getElementById('preset-medical'),
  inpRequests: document.getElementById('inp-requests'),
  inpInputTokens: document.getElementById('inp-input-tokens'),
  inpOutputTokens: document.getElementById('inp-output-tokens'),
  inpPiiDensity: document.getElementById('inp-pii-density'),
  valPiiDensity: document.getElementById('val-pii-density'),
  inpTier: document.getElementById('inp-tier'),
  inpCloudIn: document.getElementById('inp-cloud-in'),
  inpCloudOut: document.getElementById('inp-cloud-out'),
  inpGpuNode: document.getElementById('inp-gpu-node'),
  kpiTokens: document.getElementById('kpi-tokens'),
  kpiRecommended: document.getElementById('kpi-recommended'),
  kpiGatewayLatency: document.getElementById('kpi-gateway-latency'),
  kpiPiiReduction: document.getElementById('kpi-pii-reduction'),
  selfhostBoundaryBox: document.getElementById('selfhost-boundary-box'),
  disclaimerBox: document.getElementById('disclaimer-box'),
  costChartImg: document.getElementById('cost-chart-img'),
  profileTableBody: document.getElementById('profile-table-body'),
  memoPreview: document.getElementById('memo-preview'),
  btnDownloadChart: document.getElementById('btn-download-chart'),
  btnDownloadMemo: document.getElementById('btn-download-memo'),
  btnCopyMemo: document.getElementById('btn-copy-memo'),
  btnPrintMemo: document.getElementById('btn-print-memo'),
  actionStatus: document.getElementById('cost-action-status'),
};

function readInputs() {
  return {
    monthlyRequests: Number(els.inpRequests.value),
    avgInputTokens: Number(els.inpInputTokens.value),
    avgOutputTokens: Number(els.inpOutputTokens.value),
    piiDensityPct: Number(els.inpPiiDensity.value),
    regulatedTier: els.inpTier.value,
    cloudInputRatePer1M: Number(els.inpCloudIn.value),
    cloudOutputRatePer1M: Number(els.inpCloudOut.value),
    gpuNodeMonthlyUsd: Number(els.inpGpuNode.value),
  };
}

function applyPreset(preset) {
  els.scenarioName.value = preset.name;
  els.inpRequests.value = String(preset.monthlyRequests);
  els.inpInputTokens.value = String(preset.avgInputTokens);
  els.inpOutputTokens.value = String(preset.avgOutputTokens);
  els.inpPiiDensity.value = String(preset.piiDensityPct);
  els.inpTier.value = preset.regulatedTier;
  els.inpCloudIn.value = String(preset.cloudInputRatePer1M);
  els.inpCloudOut.value = String(preset.cloudOutputRatePer1M);
  els.inpGpuNode.value = String(preset.gpuNodeMonthlyUsd);
  renderAll();
}

function renderAll() {
  const comparison = compareDeploymentProfiles(readInputs());
  els.valPiiDensity.textContent = `${comparison.inputs.piiDensityPct.toFixed(1)}%`;
  els.kpiTokens.textContent = `${comparison.totalTokensM.toLocaleString('en-US')} M`;
  els.kpiRecommended.textContent = `Profile ${comparison.recommendedProfileId}`;
  els.kpiGatewayLatency.textContent = `${comparison.metrics.totalGatewayLatencyMs} ms`;
  els.kpiPiiReduction.textContent = `${comparison.metrics.baselinePiiLeakPct}% -> ${comparison.metrics.gatewayPiiLeakPct}%`;
  els.disclaimerBox.textContent = comparison.disclaimer;

  if (comparison.selfHostUnjustified) {
    els.selfhostBoundaryBox.textContent =
      `自建 GPU 边界提醒：当前规模下全离线私有部署（约 $${Math.round(comparison.profiles[3].monthlyCostUsd).toLocaleString('en-US')}/月，需 ${comparison.requiredPrivateNodes} 节点）显著高于 Profile B（约 $${Math.round(comparison.profiles[1].monthlyCostUsd).toLocaleString('en-US')}/月），且非强隔离分级；不建议过早自建私有 GPU 集群。`;
  } else {
    els.selfhostBoundaryBox.textContent =
      `部署边界说明：当前数据隔离级别或月度 Token 规模已接近混合保险库/私有部署拐点；若仍处于 1–2 周 POC 阶段，建议先用 Dify / Coze / n8n 验证业务流程后再扩容。`;
  }

  const svg = generateCostChartSvg(comparison);
  els.costChartImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  els.profileTableBody.textContent = '';
  for (const p of comparison.profiles) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = p.name;
    const tdCost = document.createElement('td');
    tdCost.className = 'num-cell';
    tdCost.textContent = `$${p.monthlyCostUsd.toLocaleString('en-US')}`;
    const tdLat = document.createElement('td');
    tdLat.className = 'num-cell';
    tdLat.textContent = `${p.gatewayLatencyMs} ms`;
    const tdLeak = document.createElement('td');
    tdLeak.className = 'num-cell';
    tdLeak.textContent = `${p.modeledLeakRatePct}%`;
    const tdRisk = document.createElement('td');
    tdRisk.className = 'num-cell';
    tdRisk.textContent = `${p.privacyRiskIndex.toFixed(1)}`;

    tr.appendChild(tdName);
    tr.appendChild(tdCost);
    tr.appendChild(tdLat);
    tr.appendChild(tdLeak);
    tr.appendChild(tdRisk);
    els.profileTableBody.appendChild(tr);
  }

  els.memoPreview.textContent = generateCfoCtoMemoMarkdown(comparison, els.scenarioName.value);
}

for (const ctrl of [
  els.scenarioName,
  els.inpRequests,
  els.inpInputTokens,
  els.inpOutputTokens,
  els.inpPiiDensity,
  els.inpTier,
  els.inpCloudIn,
  els.inpCloudOut,
  els.inpGpuNode,
]) {
  ctrl.addEventListener('input', renderAll);
  ctrl.addEventListener('change', renderAll);
}

els.presetPoc.addEventListener('click', () => applyPreset(COST_PRESETS.poc_low));
els.presetFurniture.addEventListener('click', () => applyPreset(COST_PRESETS.furniture_retail));
els.presetMedical.addEventListener('click', () => applyPreset(COST_PRESETS.medical_device));

els.btnDownloadChart.addEventListener('click', () => {
  const comparison = compareDeploymentProfiles(readInputs());
  const svg = generateCostChartSvg(comparison);
  triggerDownload('nexusclaw-llm-privacy-cost-comparison.svg', 'image/svg+xml;charset=utf-8', svg);
  els.actionStatus.textContent = '已下载成本与隐私对比 SVG。';
});

els.btnDownloadMemo.addEventListener('click', () => {
  const comparison = compareDeploymentProfiles(readInputs());
  const memo = generateCfoCtoMemoMarkdown(comparison, els.scenarioName.value);
  triggerDownload('nexusclaw-cfo-cto-llm-memo.md', 'text/markdown;charset=utf-8', memo);
  els.actionStatus.textContent = '已下载 CFO/CTO 备忘录 Markdown。';
});

els.btnCopyMemo.addEventListener('click', async () => {
  const comparison = compareDeploymentProfiles(readInputs());
  const memo = generateCfoCtoMemoMarkdown(comparison, els.scenarioName.value);
  try {
    await navigator.clipboard.writeText(memo);
    els.actionStatus.textContent = '已复制备忘录到剪贴板。';
  } catch {
    els.actionStatus.textContent = '当前浏览器限制剪贴板写入，请点击下载按钮保存。';
  }
});

els.btnPrintMemo.addEventListener('click', () => {
  window.print();
});

renderAll();
