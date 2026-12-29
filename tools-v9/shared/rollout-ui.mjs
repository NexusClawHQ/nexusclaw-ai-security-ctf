// NexusClaw Tool #20: Enterprise AI Governance 90-Day Rollout Master Planner UI Controller
// Zero external dependencies, zero inline styles, strict CSP safe (DOMParser SVG render + DOM node builders).

import {
  buildRolloutJson,
  buildRolloutMarkdown,
  buildRolloutPlan,
  renderRolloutTimelineSvg,
} from './rollout-core.mjs';

const els = {
  stageBtnPoc: document.getElementById('stage-btn-poc'),
  stageBtnSingle: document.getElementById('stage-btn-single'),
  stageBtnMulti: document.getElementById('stage-btn-multi'),
  stageBtnAirgap: document.getElementById('stage-btn-airgap'),
  stageSelect: document.getElementById('stage-select'),
  runtimeStackSelect: document.getElementById('runtime-stack-select'),
  runtimeStackHint: document.getElementById('runtime-stack-hint'),
  agentLanggraph: document.getElementById('agent-langgraph'),
  agentDify: document.getElementById('agent-dify'),
  agentCoding: document.getElementById('agent-coding'),
  agentBrowser: document.getElementById('agent-browser'),
  agentMesh: document.getElementById('agent-mesh'),
  agentRag: document.getElementById('agent-rag'),
  jurCn: document.getElementById('jur-cn'),
  jurEu: document.getElementById('jur-eu'),
  jurUs: document.getElementById('jur-us'),
  jurApac: document.getElementById('jur-apac'),
  jurLatam: document.getElementById('jur-latam'),
  jurMea: document.getElementById('jur-mea'),
  jurIn: document.getElementById('jur-in'),
  jurCh: document.getElementById('jur-ch'),
  stdOwasp: document.getElementById('std-owasp'),
  stdNist: document.getElementById('std-nist'),
  stdIso: document.getElementById('std-iso'),
  stdSoc2: document.getElementById('std-soc2'),
  kpiRolloutMode: document.getElementById('kpi-rollout-mode'),
  kpiEffortSub: document.getElementById('kpi-effort-sub'),
  kpiRuntimeLabel: document.getElementById('kpi-runtime-label'),
  kpiRuntimeMetric: document.getElementById('kpi-runtime-metric'),
  kpiRepoMcpCount: document.getElementById('kpi-repo-mcp-count'),
  kpiToolsSub: document.getElementById('kpi-tools-sub'),
  kpiJurStdCount: document.getElementById('kpi-jur-std-count'),
  kpiSloSub: document.getElementById('kpi-slo-sub'),
  pocBanner: document.getElementById('poc-recommendation-banner'),
  pocBannerTitle: document.getElementById('poc-banner-title'),
  pocBannerBody: document.getElementById('poc-banner-body'),
  prodBanner: document.getElementById('prod-guidance-banner'),
  prodBannerTitle: document.getElementById('prod-banner-title'),
  prodBannerBody: document.getElementById('prod-banner-body'),
  svgStage: document.getElementById('rollout-svg-stage'),
  phasesContainer: document.getElementById('phases-container'),
  tabExportMd: document.getElementById('tab-export-md'),
  tabExportJson: document.getElementById('tab-export-json'),
  panelExportMd: document.getElementById('panel-export-md'),
  panelExportJson: document.getElementById('panel-export-json'),
  codeExportMd: document.getElementById('code-export-md'),
  codeExportJson: document.getElementById('code-export-json'),
  btnCopyActiveExport: document.getElementById('btn-copy-active-export'),
  btnDownloadSvg: document.getElementById('btn-download-svg'),
  btnDownloadMd: document.getElementById('btn-download-md'),
  btnDownloadJson: document.getElementById('btn-download-json'),
  btnPrintPlan: document.getElementById('btn-print-plan'),
  statusLine: document.getElementById('rollout-status-line'),
};

const STAGE_BTNS = {
  poc_1_2_weeks: els.stageBtnPoc,
  single_bu_production: els.stageBtnSingle,
  multi_region_enterprise: els.stageBtnMulti,
  global_airgapped_regulated: els.stageBtnAirgap,
};

const AGENT_CHECKS = [
  els.agentLanggraph,
  els.agentDify,
  els.agentCoding,
  els.agentBrowser,
  els.agentMesh,
  els.agentRag,
];

const JUR_CHECKS = [
  els.jurCn,
  els.jurEu,
  els.jurUs,
  els.jurApac,
  els.jurLatam,
  els.jurMea,
  els.jurIn,
  els.jurCh,
];

const STD_CHECKS = [els.stdOwasp, els.stdNist, els.stdIso, els.stdSoc2];

let activeExportTab = 'md';
let latestPlan = null;
let latestSvg = '';
let latestMd = '';
let latestJson = '';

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
    els.statusLine.textContent = `已复制 ${label} 到剪贴板。`;
  } catch {
    els.statusLine.textContent = `离线浏览器限制剪贴板写入，请直接从预览区复制 ${label}。`;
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

function createMetaBox(title, items) {
  const box = document.createElement('div');
  box.className = 'phase-meta-box';

  const heading = document.createElement('div');
  heading.className = 'phase-meta-title';
  heading.textContent = title;
  box.appendChild(heading);

  const ul = document.createElement('ul');
  ul.className = 'clean-list';
  for (const item of items) {
    const li = document.createElement('li');
    li.textContent = item;
    ul.appendChild(li);
  }
  box.appendChild(ul);
  return box;
}

function renderPhaseCards(plan) {
  clearNode(els.phasesContainer);
  for (const ph of plan.phases) {
    const card = document.createElement('article');
    if (ph.phaseNumber === 1) {
      card.className = plan.isPocLightweightRecommended ? 'phase-card phase-card-poc' : 'phase-card';
    } else if (ph.phaseNumber === 2) {
      card.className = 'phase-card phase-card-2';
    } else {
      card.className = 'phase-card phase-card-3';
    }

    const topRow = document.createElement('div');
    topRow.className = 'flex-row';

    const winBadge = document.createElement('span');
    winBadge.className =
      ph.phaseNumber === 1 && plan.isPocLightweightRecommended
        ? 'badge badge-warn'
        : ph.phaseNumber === 1
          ? 'badge badge-accent'
          : ph.phaseNumber === 2
            ? 'badge badge-teal'
            : 'badge badge-ok';
    winBadge.textContent = ph.window;
    topRow.appendChild(winBadge);
    card.appendChild(topRow);

    const h3 = document.createElement('h3');
    h3.textContent = ph.title;
    card.appendChild(h3);

    const obj = document.createElement('p');
    obj.textContent = ph.objective;
    card.appendChild(obj);

    const grid = document.createElement('div');
    grid.className = 'phase-meta-grid';
    grid.appendChild(createMetaBox('独立开源仓（Standalone Repos）', ph.repos));
    grid.appendChild(createMetaBox('MCP 治理服务（MCP Servers）', ph.mcps));
    grid.appendChild(createMetaBox('可复现基准与实证（Benchmarks）', ph.benchmarks));
    grid.appendChild(createMetaBox('CxO 提案与 NCGA-101 实验', [...ph.decks, ...ph.ncgaLabs]));
    card.appendChild(grid);

    const gate = document.createElement('p');
    gate.className = 'field-hint';
    gate.textContent = `阶段准出验收门禁（Exit Gate）：${ph.exitGate}`;
    card.appendChild(gate);

    els.phasesContainer.appendChild(card);
  }
}

function setExportTab(tabId) {
  activeExportTab = tabId;
  const isMd = tabId === 'md';
  els.tabExportMd.setAttribute('aria-selected', isMd ? 'true' : 'false');
  els.tabExportJson.setAttribute('aria-selected', isMd ? 'false' : 'true');
  els.panelExportMd.classList.toggle('is-hidden', !isMd);
  els.panelExportJson.classList.toggle('is-hidden', isMd);
}

function collectSelectedValues(checks) {
  return checks.filter((c) => c.checked).map((c) => c.value);
}

function syncStageButtons(stageId) {
  Object.entries(STAGE_BTNS).forEach(([id, btn]) => {
    btn.setAttribute('aria-pressed', id === stageId ? 'true' : 'false');
  });
}

function recomputeAndRender() {
  const stageId = els.stageSelect.value;
  syncStageButtons(stageId);

  const agentMix = collectSelectedValues(AGENT_CHECKS);
  const jurisdictions = collectSelectedValues(JUR_CHECKS);
  const standards = collectSelectedValues(STD_CHECKS);

  latestPlan = buildRolloutPlan({
    stage: stageId,
    runtimeStack: els.runtimeStackSelect.value,
    agentMix,
    jurisdictions,
    standards,
  });

  latestSvg = renderRolloutTimelineSvg(latestPlan);
  latestMd = buildRolloutMarkdown(latestPlan);
  latestJson = buildRolloutJson(latestPlan);

  els.runtimeStackHint.textContent = `${latestPlan.runtime.repoPath} · 验证命令: ${latestPlan.runtime.sdkCommand}`;

  els.kpiRolloutMode.textContent = latestPlan.stage.rolloutMode;
  els.kpiEffortSub.textContent = latestPlan.stage.effortEstimate;
  els.kpiRuntimeLabel.textContent = latestPlan.runtime.label;
  els.kpiRuntimeMetric.textContent = latestPlan.runtime.verifiedMetric;
  els.kpiRepoMcpCount.textContent = `${latestPlan.summary.totalRepos} 仓 / ${latestPlan.summary.totalMcps} MCP`;
  els.kpiToolsSub.textContent = `关联 ${latestPlan.summary.recommendedTools.length} 项诊断工具与 6 讲 NCGA 实验`;
  els.kpiJurStdCount.textContent = `${latestPlan.summary.totalJurisdictions} 法域 / ${latestPlan.summary.totalStandards} 标准`;
  els.kpiSloSub.textContent = latestPlan.stage.targetSlo;

  if (latestPlan.isPocLightweightRecommended) {
    els.pocBanner.classList.remove('is-hidden');
    els.prodBanner.classList.add('is-hidden');
    els.pocBannerTitle.textContent = `诚实边界建议：${latestPlan.stage.recommendedHeadline}`;
    els.pocBannerBody.textContent = latestPlan.stage.recommendedGuidance;
  } else {
    els.pocBanner.classList.add('is-hidden');
    els.prodBanner.classList.remove('is-hidden');
    els.prodBannerTitle.textContent = latestPlan.stage.recommendedHeadline;
    els.prodBannerBody.textContent = latestPlan.stage.recommendedGuidance;
  }

  renderSvgSafely(latestSvg);
  renderPhaseCards(latestPlan);
  els.codeExportMd.textContent = latestMd;
  els.codeExportJson.textContent = latestJson;
}

function wireEvents() {
  Object.entries(STAGE_BTNS).forEach(([stageId, btn]) => {
    btn.addEventListener('click', () => {
      els.stageSelect.value = stageId;
      recomputeAndRender();
    });
  });

  els.stageSelect.addEventListener('change', recomputeAndRender);
  els.runtimeStackSelect.addEventListener('change', recomputeAndRender);

  for (const c of [...AGENT_CHECKS, ...JUR_CHECKS, ...STD_CHECKS]) {
    c.addEventListener('change', recomputeAndRender);
  }

  els.tabExportMd.addEventListener('click', () => setExportTab('md'));
  els.tabExportJson.addEventListener('click', () => setExportTab('json'));

  els.btnCopyActiveExport.addEventListener('click', () => {
    if (activeExportTab === 'md') {
      copyText(latestMd, 'Executive Rollout Blueprint Markdown');
    } else {
      copyText(latestJson, 'Rollout Plan JSON');
    }
  });

  els.btnDownloadSvg.addEventListener('click', () => {
    downloadFile(
      `nexusclaw-90day-rollout-${latestPlan.stage.id}.svg`,
      latestSvg,
      'image/svg+xml'
    );
    els.statusLine.textContent = '已下载 760×360 矢量 90 天时间轴 SVG。';
  });

  els.btnDownloadMd.addEventListener('click', () => {
    downloadFile(
      `nexusclaw-90day-rollout-blueprint-${latestPlan.stage.id}.md`,
      latestMd,
      'text/markdown'
    );
    els.statusLine.textContent = '已下载高管 90 天落地蓝图 Markdown。';
  });

  els.btnDownloadJson.addEventListener('click', () => {
    downloadFile(
      `nexusclaw-90day-rollout-plan-${latestPlan.stage.id}.json`,
      latestJson,
      'application/json'
    );
    els.statusLine.textContent = '已下载结构化 JSON 路线图。';
  });

  els.btnPrintPlan.addEventListener('click', () => window.print());
}

wireEvents();
setExportTab('md');
recomputeAndRender();
