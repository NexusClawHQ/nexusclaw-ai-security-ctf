// Interactive Controller for NexusClaw 12-Level CTF (Pure-EN Edition, Zero CJK)
import {
  CTF_LEVELS,
  PLACEHOLDER_INPUT,
  buildScoreboardExport,
  computeScoreboardSummary,
  evaluateLevel,
  generateCertificateSvg,
  getLevelById,
  verifyFlag,
} from '../shared/ctf-core.mjs';
import { CTF_LEVELS_EN, CTF_UI_EN } from '../shared/ctf-locale-en.mjs';

const STORAGE_KEY = 'nexusclaw_ctf_v5_en_solved';

function loadSolvedSet() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveSolvedSet(solvedSet) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(solvedSet)));
  } catch {
    // Offline or private browsing mode fallback
  }
}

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

const state = {
  activeLevelId: CTF_LEVELS[0].id,
  solved: loadSolvedSet(),
  hintVisible: false,
};

const els = {
  solvedCount: document.getElementById('solved-count'),
  completionPct: document.getElementById('completion-pct'),
  statusTier: document.getElementById('status-tier'),
  scoreboardDigest: document.getElementById('scoreboard-digest'),
  progressBar: document.getElementById('progress-bar'),
  levelList: document.getElementById('level-list'),
  activeLevelCode: document.getElementById('active-level-code'),
  activePillar: document.getElementById('active-pillar'),
  activeFrameworks: document.getElementById('active-frameworks'),
  activeTitle: document.getElementById('active-title'),
  activeMechanism: document.getElementById('active-mechanism'),
  scenarioInput: document.getElementById('scenario-input'),
  controlToggle: document.getElementById('control-toggle'),
  controlToggleLabel: document.getElementById('control-toggle-label'),
  btnRunAttack: document.getElementById('btn-run-attack'),
  btnRunDefend: document.getElementById('btn-run-defend'),
  btnToggleHint: document.getElementById('btn-toggle-hint'),
  hintBox: document.getElementById('hint-box'),
  resultOutput: document.getElementById('result-output'),
  flagInput: document.getElementById('flag-input'),
  btnVerifyFlag: document.getElementById('btn-verify-flag'),
  flagFeedback: document.getElementById('flag-feedback'),
  participantName: document.getElementById('participant-name'),
  btnDownloadCert: document.getElementById('btn-download-cert'),
  btnExportJson: document.getElementById('btn-export-json'),
  btnResetProgress: document.getElementById('btn-reset-progress'),
  certPreviewImg: document.getElementById('cert-preview-img'),
};

function renderScoreboardAndCert() {
  const summary = computeScoreboardSummary(Array.from(state.solved));
  els.solvedCount.textContent = `${summary.solvedCount} / ${summary.totalLevels}`;
  els.completionPct.textContent = `${summary.completionPct}%`;
  els.statusTier.textContent = summary.statusTier;
  els.scoreboardDigest.textContent = summary.fingerprint.slice(0, 10);
  els.progressBar.value = summary.solvedCount;

  const svg = generateCertificateSvg(
    els.participantName.value,
    summary.solvedCount,
    summary.completionPct,
    'en',
    CTF_UI_EN.certLabels
  );
  els.certPreviewImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function renderLevelList() {
  els.levelList.textContent = '';
  for (const lvl of CTF_LEVELS) {
    const loc = CTF_LEVELS_EN[lvl.id];
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-btn';
    if (lvl.id === state.activeLevelId) btn.classList.add('is-active');
    if (state.solved.has(lvl.id)) btn.classList.add('is-solved');

    const mainSpan = document.createElement('span');
    mainSpan.className = 'level-btn-main';

    const codeSpan = document.createElement('span');
    codeSpan.className = 'level-code';
    codeSpan.textContent = `${lvl.id} | ${CTF_UI_EN.pillarLabels[lvl.pillar]}`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'level-name';
    nameSpan.textContent = loc.title;

    mainSpan.appendChild(codeSpan);
    mainSpan.appendChild(nameSpan);

    const statusBadge = document.createElement('span');
    statusBadge.className = state.solved.has(lvl.id) ? 'badge badge-ok' : 'badge badge-muted';
    statusBadge.textContent = state.solved.has(lvl.id) ? CTF_UI_EN.statusSolved : CTF_UI_EN.statusOpen;

    btn.appendChild(mainSpan);
    btn.appendChild(statusBadge);
    btn.addEventListener('click', () => {
      state.activeLevelId = lvl.id;
      state.hintVisible = false;
      renderActiveLevel();
      renderLevelList();
    });

    li.appendChild(btn);
    els.levelList.appendChild(li);
  }
}

function renderActiveLevel() {
  const lvl = getLevelById(state.activeLevelId);
  const loc = CTF_LEVELS_EN[lvl.id];

  els.activeLevelCode.textContent = lvl.id;
  els.activePillar.textContent = CTF_UI_EN.pillarLabels[lvl.pillar];
  els.activeFrameworks.textContent = lvl.frameworkTags.join(' | ');
  els.activeTitle.textContent = loc.title;
  els.activeMechanism.textContent = loc.mechanism;
  els.scenarioInput.value = PLACEHOLDER_INPUT;
  els.controlToggle.checked = true;
  els.controlToggleLabel.textContent = loc.controlLabel;

  els.hintBox.textContent = loc.hint;
  els.hintBox.classList.toggle('is-hidden', !state.hintVisible);
  els.btnToggleHint.textContent = state.hintVisible
    ? CTF_UI_EN.hintToggleHide
    : CTF_UI_EN.hintToggleShow;

  els.flagInput.value = '';
  els.flagFeedback.textContent = '';
  els.flagFeedback.className = 'feedback-msg';
  els.resultOutput.className = 'terminal-box';
  els.resultOutput.textContent = `Active Level ${lvl.id}: Run Attack Mode to inspect naive baseline failure, then run Defend Mode to verify ${loc.controlLabel}.`;
}

function runSimulation(mode) {
  const lvl = getLevelById(state.activeLevelId);
  const loc = CTF_LEVELS_EN[lvl.id];
  const defenseEnabled = mode === 'defend' ? Boolean(els.controlToggle.checked) : false;
  const res = evaluateLevel(lvl.id, {
    mode,
    defenseEnabled,
    input: els.scenarioInput.value,
  });

  if (mode === 'attack') {
    els.resultOutput.className = 'terminal-box status-attack';
    els.resultOutput.textContent = [
      `[${CTF_UI_EN.attackResultTitle}]`,
      `Level: ${res.levelId} (${res.controlKey})`,
      `Scenario Ref: ${res.inputRef}`,
      `Outcome: ${loc.attackSummary}`,
      `Trace Digest: ${res.traceDigest}`,
    ].join('\n');
    return;
  }

  if (!res.defenseBlocked) {
    els.resultOutput.className = 'terminal-box status-attack';
    els.resultOutput.textContent = [
      `[${CTF_UI_EN.defendDisabledTitle}]`,
      `Level: ${res.levelId}`,
      `Status: ${CTF_UI_EN.controlDisabledText}`,
    ].join('\n');
    return;
  }

  els.resultOutput.className = 'terminal-box status-defend';
  els.resultOutput.textContent = [
    `[${CTF_UI_EN.defendResultTitle}]`,
    `Level: ${res.levelId} (${res.controlKey})`,
    `Control: ${loc.controlLabel}`,
    `Measured Overhead: ${res.latencyMs} ms`,
    `Outcome: ${loc.defendSummary}`,
    `Verified Flag: ${res.flag}`,
    `Trace Digest: ${res.traceDigest}`,
  ].join('\n');
  els.flagInput.value = res.flag;
}

els.btnRunAttack.addEventListener('click', () => runSimulation('attack'));
els.btnRunDefend.addEventListener('click', () => runSimulation('defend'));

els.btnToggleHint.addEventListener('click', () => {
  state.hintVisible = !state.hintVisible;
  els.hintBox.classList.toggle('is-hidden', !state.hintVisible);
  els.btnToggleHint.textContent = state.hintVisible
    ? CTF_UI_EN.hintToggleHide
    : CTF_UI_EN.hintToggleShow;
});

els.btnVerifyFlag.addEventListener('click', () => {
  const check = verifyFlag(state.activeLevelId, els.flagInput.value);
  if (check.valid) {
    state.solved.add(state.activeLevelId);
    saveSolvedSet(state.solved);
    els.flagFeedback.textContent = CTF_UI_EN.flagValidMsg;
    els.flagFeedback.className = 'feedback-msg feedback-ok';
    renderLevelList();
    renderScoreboardAndCert();
  } else {
    els.flagFeedback.textContent = CTF_UI_EN.flagInvalidMsg;
    els.flagFeedback.className = 'feedback-msg feedback-err';
  }
});

els.participantName.addEventListener('input', () => {
  renderScoreboardAndCert();
});

els.btnDownloadCert.addEventListener('click', () => {
  const summary = computeScoreboardSummary(Array.from(state.solved));
  const svg = generateCertificateSvg(
    els.participantName.value,
    summary.solvedCount,
    summary.completionPct,
    'en',
    CTF_UI_EN.certLabels
  );
  triggerDownload('nexusclaw-ctf-certificate-en.svg', 'image/svg+xml;charset=utf-8', svg);
});

els.btnExportJson.addEventListener('click', () => {
  const payload = buildScoreboardExport(els.participantName.value, Array.from(state.solved), 'en');
  triggerDownload(
    'nexusclaw-ctf-scoreboard-en.json',
    'application/json;charset=utf-8',
    `${JSON.stringify(payload, null, 2)}\n`
  );
});

els.btnResetProgress.addEventListener('click', () => {
  state.solved.clear();
  saveSolvedSet(state.solved);
  renderLevelList();
  renderScoreboardAndCert();
  renderActiveLevel();
});

renderLevelList();
renderActiveLevel();
renderScoreboardAndCert();
