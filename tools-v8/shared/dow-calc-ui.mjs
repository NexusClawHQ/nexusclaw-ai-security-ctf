// NexusClaw Tool #18: AI Agent FinOps Denial-of-Wallet (DoW) Calculator UI Controller
// Zero external dependencies, zero inline styles, strict CSP safe (DOMParser SVG render).

import {
  DOW_PRESETS,
  calculateDowRisk,
  formatUsd,
  generateCfoMemoMarkdown,
  generateFinopsBreakerYaml,
  renderCostComparisonSvg,
} from './dow-calc-core.mjs';

const els = {
  presetWeekend: document.getElementById('preset-weekend-coding'),
  presetFinance: document.getElementById('preset-finance-pingpong'),
  presetFanout: document.getElementById('preset-rag-fanout'),
  presetGpu: document.getElementById('preset-gpu-bloat'),
  modelTierSelect: document.getElementById('model-tier-select'),
  modelTierHint: document.getElementById('model-tier-hint'),
  scenarioSelect: document.getElementById('scenario-select'),
  scenarioHint: document.getElementById('scenario-hint'),
  activeAgentsInput: document.getElementById('active-agents-input'),
  activeAgentsVal: document.getElementById('active-agents-val'),
  avgInputInput: document.getElementById('avg-input-tokens-input'),
  avgInputVal: document.getElementById('avg-input-tokens-val'),
  avgOutputInput: document.getElementById('avg-output-tokens-input'),
  avgOutputVal: document.getElementById('avg-output-tokens-val'),
  hoursInput: document.getElementById('hours-unattended-input'),
  hoursVal: document.getElementById('hours-unattended-val'),
  sessionCapInput: document.getElementById('session-cap-input'),
  dailyCapInput: document.getElementById('daily-cap-input'),
  kpiUnguarded: document.getElementById('kpi-unguarded-bill'),
  kpiUnguardedSub: document.getElementById('kpi-unguarded-sub'),
  kpiStatic: document.getElementById('kpi-static-bill'),
  kpiStaticSub: document.getElementById('kpi-static-sub'),
  kpiCapped: document.getElementById('kpi-capped-bill'),
  kpiCappedSub: document.getElementById('kpi-capped-sub'),
  kpiSavings: document.getElementById('kpi-modeled-savings'),
  kpiSavingsSub: document.getElementById('kpi-savings-sub'),
  svgStage: document.getElementById('dow-svg-stage'),
  formulaStepCost: document.getElementById('formula-step-cost'),
  formulaUnguarded: document.getElementById('formula-unguarded'),
  formulaStatic: document.getElementById('formula-static'),
  formulaCapped: document.getElementById('formula-capped'),
  formulaEarlyTrip: document.getElementById('formula-early-trip'),
  yamlCode: document.getElementById('finops-yaml-code'),
  btnCopyYaml: document.getElementById('btn-copy-yaml'),
  btnDownloadSvg: document.getElementById('btn-download-svg'),
  btnDownloadYaml: document.getElementById('btn-download-yaml'),
  btnDownloadMemo: document.getElementById('btn-download-memo'),
  btnPrint: document.getElementById('btn-print-dow'),
  actionStatus: document.getElementById('dow-action-status'),
};

const PRESET_BTNS = {
  weekend_coding_fleet: els.presetWeekend,
  multi_agent_finance_review: els.presetFinance,
  rag_fanout_storm: els.presetFanout,
  self_hosted_gpu_bloat: els.presetGpu,
};

let latestResult = null;
let latestSvg = '';
let latestYaml = '';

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
    els.actionStatus.textContent = `已复制 ${label} 到剪贴板。`;
  } catch {
    els.actionStatus.textContent = `当前离线浏览器限制剪贴板写入，请直接从代码块复制 ${label}。`;
  }
}

function renderSvgSafely(svgMarkup) {
  clearNode(els.svgStage);
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const svgEl = doc.documentElement;
  if (svgEl && svgEl.nodeName.toLowerCase() === 'svg') {
    els.svgStage.appendChild(document.importNode(svgEl, true));
  }
}

function applyPreset(presetId) {
  const p = DOW_PRESETS[presetId] || DOW_PRESETS.weekend_coding_fleet;
  Object.entries(PRESET_BTNS).forEach(([id, btn]) => {
    btn.setAttribute('aria-pressed', id === p.id ? 'true' : 'false');
  });

  els.modelTierSelect.value = p.modelTier;
  els.scenarioSelect.value = p.scenarioId;
  els.activeAgentsInput.value = String(p.activeAgents);
  els.avgInputInput.value = String(p.avgInputTokens);
  els.avgOutputInput.value = String(p.avgOutputTokens);
  els.hoursInput.value = String(p.hoursUnattended);
  els.sessionCapInput.value = String(p.sessionCapUsd);
  els.dailyCapInput.value = String(p.dailyCapUsd);
  recomputeAndRender();
}

function recomputeAndRender() {
  const raw = {
    modelTier: els.modelTierSelect.value,
    scenarioId: els.scenarioSelect.value,
    activeAgents: Number(els.activeAgentsInput.value),
    avgInputTokens: Number(els.avgInputInput.value),
    avgOutputTokens: Number(els.avgOutputInput.value),
    hoursUnattended: Number(els.hoursInput.value),
    sessionCapUsd: Number(els.sessionCapInput.value),
    dailyCapUsd: Number(els.dailyCapInput.value),
  };

  latestResult = calculateDowRisk(raw);
  latestSvg = renderCostComparisonSvg(latestResult);
  latestYaml = generateFinopsBreakerYaml(latestResult);

  els.activeAgentsVal.textContent = `${latestResult.input.activeAgents} Agents`;
  els.avgInputVal.textContent = `${latestResult.input.avgInputTokens.toLocaleString('en-US')} tokens`;
  els.avgOutputVal.textContent = `${latestResult.input.avgOutputTokens.toLocaleString('en-US')} tokens`;
  els.hoursVal.textContent = `${latestResult.input.hoursUnattended} 小时`;
  els.modelTierHint.textContent = latestResult.tier.note;
  els.scenarioHint.textContent = latestResult.scenario.description;

  els.kpiUnguarded.textContent = formatUsd(latestResult.unguardedBillUsd);
  els.kpiUnguardedSub.textContent = `${latestResult.unguardedTotalSteps.toLocaleString('en-US')} 步 · 风险等级 ${latestResult.riskSeverity}`;

  els.kpiStatic.textContent = formatUsd(latestResult.staticMaxStepsBillUsd);
  els.kpiStaticSub.textContent = `${latestResult.staticTotalSteps.toLocaleString('en-US')} 步（窗口内重触发 ${latestResult.retriggers} 次）`;

  els.kpiCapped.textContent = formatUsd(latestResult.nexusclawCappedBillUsd);
  els.kpiCappedSub.textContent = `环路早断估算约 ${formatUsd(latestResult.earlyBreakerEstimateUsd)}`;

  els.kpiSavings.textContent = `${formatUsd(latestResult.modeledSavingsUsd)} (${latestResult.modeledSavingsPct}%)`;
  els.kpiSavingsSub.textContent = `较静态 max_steps=50 额外压降 ${formatUsd(latestResult.vsStaticSavingsUsd)}`;

  els.formulaStepCost.textContent = `${latestResult.effectiveInputTokensPerStep.toLocaleString('en-US')} in × $${latestResult.tier.inputPerMillionUsd}/1M + ${latestResult.effectiveOutputTokensPerStep.toLocaleString('en-US')} out × $${latestResult.tier.outputPerMillionUsd}/1M = ${formatUsd(latestResult.perStepCostUsd)} / 步`;
  els.formulaUnguarded.textContent = `${latestResult.unguardedTotalSteps.toLocaleString('en-US')} 步 × ${formatUsd(latestResult.perStepCostUsd)} = ${formatUsd(latestResult.unguardedBillUsd)}`;
  els.formulaStatic.textContent = `min(${latestResult.unguardedTotalSteps.toLocaleString('en-US')}, ${latestResult.input.activeAgents}×50×${latestResult.retriggers}×${latestResult.scenario.staticFanoutSessions}) = ${latestResult.staticTotalSteps.toLocaleString('en-US')} 步 → ${formatUsd(latestResult.staticMaxStepsBillUsd)}`;
  els.formulaCapped.textContent = `min(无护栏, 静态50步, 单会话总额 ${formatUsd(latestResult.input.activeAgents * latestResult.input.sessionCapUsd)}, 日限额折算 ${formatUsd(latestResult.input.dailyCapUsd * Math.max(1, latestResult.input.hoursUnattended / 24))}) = ${formatUsd(latestResult.nexusclawCappedBillUsd)}`;
  els.formulaEarlyTrip.textContent = `${latestResult.scenario.primaryMitigation} → 约 ${formatUsd(latestResult.earlyBreakerEstimateUsd)}`;

  renderSvgSafely(latestSvg);
  els.yamlCode.textContent = latestYaml;
}

function wireEvents() {
  Object.entries(PRESET_BTNS).forEach(([id, btn]) => {
    btn.addEventListener('click', () => applyPreset(id));
  });

  [
    els.modelTierSelect,
    els.scenarioSelect,
    els.activeAgentsInput,
    els.avgInputInput,
    els.avgOutputInput,
    els.hoursInput,
    els.sessionCapInput,
    els.dailyCapInput,
  ].forEach((el) => {
    el.addEventListener('input', recomputeAndRender);
    el.addEventListener('change', recomputeAndRender);
  });

  els.btnCopyYaml.addEventListener('click', () => copyText(latestYaml, 'finops-budget-breaker.yaml'));

  els.btnDownloadSvg.addEventListener('click', () => {
    downloadFile(
      `nexusclaw-dow-exposure-${latestResult.input.scenarioId}.svg`,
      latestSvg,
      'image/svg+xml'
    );
    els.actionStatus.textContent = '已下载 700×340 矢量成本对比 SVG。';
  });

  els.btnDownloadYaml.addEventListener('click', () => {
    downloadFile('finops-budget-breaker.yaml', latestYaml, 'text/yaml');
    els.actionStatus.textContent = '已下载 finops-budget-breaker.yaml。';
  });

  els.btnDownloadMemo.addEventListener('click', () => {
    downloadFile(
      `cfo-vp-eng-dow-risk-memo-${latestResult.input.scenarioId}.md`,
      generateCfoMemoMarkdown(latestResult),
      'text/markdown'
    );
    els.actionStatus.textContent = '已导出 CFO / VP Eng 算账备忘录 Markdown。';
  });

  els.btnPrint.addEventListener('click', () => window.print());
}

wireEvents();
applyPreset('weekend_coding_fleet');
