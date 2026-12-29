// Interactive Controller for Tool #11: Enterprise AI Governance Maturity Grader & Radar Studio
import {
  MATURITY_DIMENSIONS,
  MATURITY_PRESETS,
  evaluateMaturity,
  generateRadarSvg,
  generateRoadmapMarkdown,
} from './maturity-core.mjs';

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
  orgName: document.getElementById('org-name'),
  presetPoc: document.getElementById('preset-poc'),
  presetGrowth: document.getElementById('preset-growth'),
  presetRegulated: document.getElementById('preset-regulated'),
  controlsWrap: document.getElementById('maturity-controls'),
  overallScore: document.getElementById('overall-score'),
  overallTier: document.getElementById('overall-tier'),
  topPriority: document.getElementById('top-priority'),
  pocCallout: document.getElementById('poc-callout'),
  radarPreviewImg: document.getElementById('radar-preview-img'),
  dimTableBody: document.getElementById('dim-table-body'),
  roadmapPreview: document.getElementById('roadmap-preview'),
  btnDownloadRadar: document.getElementById('btn-download-radar'),
  btnDownloadMd: document.getElementById('btn-download-md'),
  btnCopyMd: document.getElementById('btn-copy-md'),
  btnPrintPdf: document.getElementById('btn-print-pdf'),
  actionStatus: document.getElementById('action-status'),
};

const currentScores = { ...MATURITY_PRESETS.growth_enterprise.scores };
const sliderRefs = new Map();
const valueLabelRefs = new Map();
const dimScoreRefs = new Map();

function buildControls() {
  els.controlsWrap.textContent = '';
  for (const dim of MATURITY_DIMENSIONS) {
    const block = document.createElement('div');
    block.className = 'dim-block';

    const header = document.createElement('div');
    header.className = 'dim-header';

    const title = document.createElement('h3');
    title.className = 'dim-title';
    title.textContent = `${dim.label} (${dim.shortLabel})`;

    const badge = document.createElement('span');
    badge.className = 'badge badge-accent';
    badge.textContent = 'L2.0';
    dimScoreRefs.set(dim.id, badge);

    header.appendChild(title);
    header.appendChild(badge);
    block.appendChild(header);

    for (const item of dim.items) {
      const group = document.createElement('div');
      group.className = 'field-group';

      const label = document.createElement('label');
      label.className = 'field-label';
      label.htmlFor = `ctrl-${item.id}`;

      const textSpan = document.createElement('span');
      textSpan.textContent = item.label;

      const valSpan = document.createElement('span');
      valSpan.className = 'field-val';
      valSpan.textContent = `L${currentScores[item.id]}`;
      valueLabelRefs.set(item.id, valSpan);

      label.appendChild(textSpan);
      label.appendChild(valSpan);

      const input = document.createElement('input');
      input.id = `ctrl-${item.id}`;
      input.className = 'range-control';
      input.type = 'range';
      input.min = '1';
      input.max = '5';
      input.step = '1';
      input.value = String(currentScores[item.id]);
      input.addEventListener('input', () => {
        currentScores[item.id] = Number(input.value);
        valSpan.textContent = `L${currentScores[item.id]}`;
        renderAll();
      });

      sliderRefs.set(item.id, input);
      group.appendChild(label);
      group.appendChild(input);
      block.appendChild(group);
    }

    els.controlsWrap.appendChild(block);
  }
}

function applyPreset(preset) {
  els.orgName.value = preset.name;
  for (const [id, val] of Object.entries(preset.scores)) {
    currentScores[id] = val;
    const slider = sliderRefs.get(id);
    const valLabel = valueLabelRefs.get(id);
    if (slider) slider.value = String(val);
    if (valLabel) valLabel.textContent = `L${val}`;
  }
  renderAll();
}

function renderAll() {
  const evaluation = evaluateMaturity(currentScores);
  els.overallScore.textContent = `${evaluation.overallScore.toFixed(2)} / 5.00`;
  els.overallTier.textContent = evaluation.tier.name;
  els.topPriority.textContent = evaluation.prioritizedGaps[0].label;

  if (evaluation.pocBoundaryApplies) {
    els.pocCallout.textContent =
      '当前处于 L1 探索期：若只需 1–2 周 POC 验证或个人任务，建议先用 Dify / Coze / n8n 快速交付，再随业务进入生产逐步补齐门禁。';
  } else if (evaluation.overallScore < 3.4) {
    els.pocCallout.textContent =
      '当前处于试点加固期：建议优先完成前两项低分维度的确定性门禁，避免带病进入跨部门生产流量。';
  } else {
    els.pocCallout.textContent =
      '当前已具备受控生产基础：建议将六维基线接入离线回归流水线并按季度复核差距。';
  }

  for (const dim of evaluation.dimensions) {
    const badge = dimScoreRefs.get(dim.id);
    if (badge) badge.textContent = `L${dim.score.toFixed(2)}`;
  }

  const svg = generateRadarSvg(evaluation);
  els.radarPreviewImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  els.dimTableBody.textContent = '';
  for (const dim of evaluation.dimensions) {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = `${dim.label} (${dim.shortLabel})`;
    const tdScore = document.createElement('td');
    tdScore.className = 'num-cell';
    tdScore.textContent = dim.score.toFixed(2);
    const tdBase = document.createElement('td');
    tdBase.className = 'num-cell';
    tdBase.textContent = dim.targetBenchmark.toFixed(1);
    const tdGap = document.createElement('td');
    tdGap.className = 'num-cell';
    tdGap.textContent = dim.gap.toFixed(2);

    tr.appendChild(tdName);
    tr.appendChild(tdScore);
    tr.appendChild(tdBase);
    tr.appendChild(tdGap);
    els.dimTableBody.appendChild(tr);
  }

  els.roadmapPreview.textContent = generateRoadmapMarkdown(evaluation, els.orgName.value);
}

els.orgName.addEventListener('input', renderAll);
els.presetPoc.addEventListener('click', () => applyPreset(MATURITY_PRESETS.poc));
els.presetGrowth.addEventListener('click', () => applyPreset(MATURITY_PRESETS.growth_enterprise));
els.presetRegulated.addEventListener('click', () => applyPreset(MATURITY_PRESETS.regulated_prod));

els.btnDownloadRadar.addEventListener('click', () => {
  const evaluation = evaluateMaturity(currentScores);
  const svg = generateRadarSvg(evaluation);
  triggerDownload('nexusclaw-governance-maturity-radar.svg', 'image/svg+xml;charset=utf-8', svg);
  els.actionStatus.textContent = '已下载 SVG 雷达图。';
});

els.btnDownloadMd.addEventListener('click', () => {
  const evaluation = evaluateMaturity(currentScores);
  const md = generateRoadmapMarkdown(evaluation, els.orgName.value);
  triggerDownload('nexusclaw-90d-governance-roadmap.md', 'text/markdown;charset=utf-8', md);
  els.actionStatus.textContent = '已下载 90 天路线图 Markdown。';
});

els.btnCopyMd.addEventListener('click', async () => {
  const evaluation = evaluateMaturity(currentScores);
  const md = generateRoadmapMarkdown(evaluation, els.orgName.value);
  try {
    await navigator.clipboard.writeText(md);
    els.actionStatus.textContent = '已复制 Markdown 到剪贴板。';
  } catch {
    els.actionStatus.textContent = '当前浏览器限制剪贴板写入，请直接点击下载按钮。';
  }
});

els.btnPrintPdf.addEventListener('click', () => {
  window.print();
});

buildControls();
renderAll();
