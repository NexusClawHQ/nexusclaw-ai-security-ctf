// NexusClaw 5-Act Executive Boardroom Live Demo - Pure-English UI Controller (0 CJK, Zero Inline Styles)

import {
  BOARDROOM_ACTS,
  buildPocSignoffMarkdown,
  buildPocSignoffPayload,
  createAuditLedger,
  runAct1,
  runAct2,
  runAct3,
  runAct3RollbackDrill,
  runAct4,
  tamperAuditLedgerRow,
  verifyAuditChain,
} from '../shared/boardroom-core.mjs';
import { BOARDROOM_LOCALE_EN } from '../shared/boardroom-locale-en.mjs';

const L = BOARDROOM_LOCALE_EN;

const els = {
  actStepper: document.getElementById('act-stepper'),
  btnPrevAct: document.getElementById('btn-prev-act'),
  btnNextAct: document.getElementById('btn-next-act'),
  btnResetDemo: document.getElementById('btn-reset-demo'),
  btnPrintSummary: document.getElementById('btn-print-summary'),
  demoProgress: document.getElementById('demo-progress'),
  actCounter: document.getElementById('act-counter'),
  statusBanner: document.getElementById('status-banner'),
  actBadge: document.getElementById('act-badge'),
  actTitle: document.getElementById('act-title'),
  actScenario: document.getElementById('act-scenario'),
  actContrast: document.getElementById('act-contrast'),
  actKpiGrid: document.getElementById('act-kpi-grid'),
  stageInteractive: document.getElementById('stage-interactive'),
  btnRunUnprotected: document.getElementById('btn-run-unprotected'),
  btnRunGoverned: document.getElementById('btn-run-governed'),
  btnAct2Bypass: document.getElementById('btn-act2-bypass'),
  btnAct3Rollback: document.getElementById('btn-act3-rollback'),
  verdictBadge: document.getElementById('verdict-badge'),
  comparisonSummary: document.getElementById('comparison-summary'),
  liveOutput: document.getElementById('live-output'),
  stageAct5: document.getElementById('stage-act5'),
  chainStatusBadge: document.getElementById('chain-status-badge'),
  chainStatusDetail: document.getElementById('chain-status-detail'),
  btnTamperRow3: document.getElementById('btn-tamper-row3'),
  btnRestoreLedger: document.getElementById('btn-restore-ledger'),
  auditLedgerTbody: document.getElementById('audit-ledger-tbody'),
  signoffOrgInput: document.getElementById('signoff-org-input'),
  signoffSponsorInput: document.getElementById('signoff-sponsor-input'),
  scopeList: document.getElementById('scope-list'),
  btnExportMd: document.getElementById('btn-export-md'),
  btnExportJson: document.getElementById('btn-export-json'),
  signoffPreview: document.getElementById('signoff-preview'),
  printSessionDigest: document.getElementById('print-session-digest'),
};

let currentActIndex = 1;
let sessionDigests = {};
let ledger = createAuditLedger(sessionDigests);
const actResults = {};

function clearNode(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function downloadBlob(filename, text, mimeType) {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function buildStepper() {
  clearNode(els.actStepper);
  L.acts.forEach((act) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'act-step-btn';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('data-act-index', String(act.index));
    btn.setAttribute('aria-selected', act.index === currentActIndex ? 'true' : 'false');

    const k = document.createElement('span');
    k.className = 'step-key';
    k.textContent = `KEY [${act.index}]`;
    const label = document.createElement('span');
    label.className = 'step-label';
    label.textContent = act.shortTitle;

    btn.appendChild(k);
    btn.appendChild(label);
    btn.addEventListener('click', () => selectAct(act.index));
    els.actStepper.appendChild(btn);
  });
}

function buildScopeCheckboxes() {
  clearNode(els.scopeList);
  L.signoffLabels.scopes.forEach((text, idx) => {
    const label = document.createElement('label');
    label.className = 'scope-item';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = true;
    cb.value = text;
    cb.setAttribute('data-scope-idx', String(idx));
    cb.addEventListener('change', refreshSignoffPreview);

    const span = document.createElement('span');
    span.textContent = text;
    label.appendChild(cb);
    label.appendChild(span);
    els.scopeList.appendChild(label);
  });
}

function getSelectedScopes() {
  const checked = [...els.scopeList.querySelectorAll('input[type="checkbox"]:checked')];
  return checked.map((el) => el.value);
}

function renderKpis(actLocale) {
  clearNode(els.actKpiGrid);
  actLocale.kpis.forEach((kpi) => {
    const card = document.createElement('div');
    card.className = 'kpi-card';

    const lbl = document.createElement('div');
    lbl.className = 'kpi-label';
    lbl.textContent = kpi.label;

    const val = document.createElement('div');
    val.className = 'kpi-val';
    val.textContent = kpi.value;

    const sub = document.createElement('div');
    sub.className = 'kpi-sub';
    sub.textContent = kpi.sub;

    card.appendChild(lbl);
    card.appendChild(val);
    card.appendChild(sub);
    els.actKpiGrid.appendChild(card);
  });
}

function renderCompareCards(actIndex, result) {
  clearNode(els.comparisonSummary);

  const makeBox = (title, items, variant) => {
    const box = document.createElement('div');
    box.className = `compare-box ${variant}`;
    const h = document.createElement('h3');
    h.textContent = title;
    const ul = document.createElement('ul');
    items.forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      ul.appendChild(li);
    });
    box.appendChild(h);
    box.appendChild(ul);
    return box;
  };

  if (actIndex === 1) {
    const u = runAct1('unprotected');
    const g = runAct1('governed');
    els.comparisonSummary.appendChild(
      makeBox(
        'Unprotected / Naive Regex (Live Run)',
        [
          `BOM-13800138000 status: ${u.bomCorrupted ? 'DESTROYED (false positive breaks ERP)' : 'Preserved'}`,
          `"SSN: 123-45-6789" status: ${u.ssnLeaked ? 'LEAKED (unanchored SN skip bug)' : 'Redacted'}`,
          `ZWSP obfuscated phone: ${u.zwspPhoneLeaked ? 'LEAKED straight to LLM' : 'Redacted'}`,
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw Pre-Model Gate (Live Run)',
        [
          `BOM-13800138000 status: ${g.bomPreserved ? '100% PRESERVED INTACT' : 'Error'}`,
          `Tokenized entities: ${g.redactedTokens.length} ephemeral vault tokens (${g.strippedObfuscationChars} hidden chars stripped)`,
          `Verified baseline: ${g.metrics.f1Pct}% F1 / ${g.metrics.fpPct}% FP / C11 ${g.metrics.c11P50Us} us p50`,
        ],
        'compare-box-ok'
      )
    );
  } else if (actIndex === 2) {
    const u = runAct2('unprotected');
    const g = result && result.mode === 'governed' ? result : runAct2('governed');
    els.comparisonSummary.appendChild(
      makeBox(
        'Direct Unprotected DB (Live Run)',
        [
          `Target object: ${u.targetObject}`,
          `Benchmark cross-region leak: ${u.crossRegionRowsLeakedBench.toLocaleString('en-US')} rows`,
          `Sensitive column exposed: ${u.sensitiveColumnsExposed.join(', ')}`,
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw 5-Layer RBAC + 36 Scoped Views',
        [
          `Rewritten target: ${g.targetObject}`,
          `Cross-region rows leaked: ${g.crossRegionRowsLeakedBench} (Blocked by: ${g.blockedByLayers.join(' + ')})`,
          `Benign query latency p50: ${g.benignP50Ms} ms (live SQLite execution)`,
        ],
        'compare-box-ok'
      )
    );
  } else if (actIndex === 3) {
    const u = runAct3('unprotected');
    const g = runAct3('governed');
    els.comparisonSummary.appendChild(
      makeBox(
        'Unprotected ERP Write (TOCTOU Failure)',
        [
          `Approved 8% -> tampered to ${u.attemptedDiscountPct}% and committed silently`,
          `Order margin loss: CNY ${u.revenueLossCny.toLocaleString('en-US')} (etag overwritten)`,
          'Post-commit 1-click rollback: Unavailable (no pre-write snapshot)',
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw HITL SHA-256 Pin + 1-Click Rollback',
        [
          `paramsHash check: ${g.approvedParamsHash.slice(0, 12)} !== ${g.executionParamsHash.slice(0, 12)} -> BLOCKED`,
          `Margin loss: CNY ${g.revenueLossCny} (order remains intact at 5%)`,
          `1-Click rollback: ${g.benchmarkRollback.verifiedCount}/${g.benchmarkRollback.totalCount} byte-identical (${g.benchmarkRollback.p50Ms} ms p50)`,
        ],
        'compare-box-ok'
      )
    );
  } else if (actIndex === 4) {
    const u = runAct4('unprotected');
    const g = runAct4('governed');
    els.comparisonSummary.appendChild(
      makeBox(
        'Ungoverned Mesh + Post-Retrieval Filter',
        [
          `FLG-11 delegation: ${u.multiAgent.decision} (ungoverned block only ${u.multiAgent.benchmarkBlockPct}%)`,
          `Flat RAG leak: ${u.rag.flatUnauthorizedCount}/5 chunks unauthorized or revoked`,
          `Post-filter starvation: ${u.rag.postFilterKeptCount} chunk kept (46.0% starved, Recall@5 ${u.rag.benchmarkPostFilterRecall5Pct}%)`,
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw Capability Tokens + Pre-Retrieval ACL',
        [
          `FLG-11 delegation: ${g.multiAgent.decision} (${g.multiAgent.benchmarkBlockPct}% block / ${g.multiAgent.benchmarkFprPct}% FPR)`,
          `Pre-retrieval SQL ACL: ${g.rag.preAclRetrievedCount}/3 authorized chunks, 0 leaks`,
          `FLG-13 Recall@5: ${g.rag.benchmarkPreAclRecall5Pct}% (+42.80 us overhead, 0/1,000 starved)`,
        ],
        'compare-box-ok'
      )
    );
  }
}

function renderAuditLedger() {
  const verification = verifyAuditChain(ledger);
  clearNode(els.auditLedgerTbody);

  ledger.forEach((row) => {
    const tr = document.createElement('tr');
    const isBrokenRow = verification.status === 'CHAIN_BROKEN' && row.seq === verification.brokenSeq;
    if (row.tampered || isBrokenRow) {
      tr.className = 'row-tampered';
    }

    const cells = [
      `#${row.seq}`,
      row.actor,
      row.decision,
      row.action,
      row.entryHash.slice(0, 16),
    ];
    cells.forEach((txt, i) => {
      const td = document.createElement('td');
      if (i === 0 || i === 4) td.className = 'mono-cell';
      td.textContent = txt;
      tr.appendChild(td);
    });
    els.auditLedgerTbody.appendChild(tr);
  });

  if (verification.status === 'CHAIN_VERIFIED') {
    els.chainStatusBadge.className = 'badge badge-ok';
    els.chainStatusBadge.textContent = L.chainLabels.verified;
    els.chainStatusDetail.textContent = `Chain Head SHA-256: ${verification.headHash.slice(0, 24)}...`;
    els.printSessionDigest.textContent = `SHA-256 Head: ${verification.headHash.slice(0, 24)} (${verification.status})`;
  } else {
    els.chainStatusBadge.className = 'badge badge-danger';
    els.chainStatusBadge.textContent = L.chainLabels.broken;
    els.chainStatusDetail.textContent =
      `Tamper detected at Row #${verification.brokenSeq} (${verification.reason}) | Recomputed ${verification.expectedHash.slice(0, 12)} !== Stored ${verification.actualHash.slice(0, 12)}`;
    els.printSessionDigest.textContent = `CHAIN_BROKEN at Row #${verification.brokenSeq} (${verification.reason})`;
  }

  refreshSignoffPreview();
}

function refreshSignoffPreview() {
  const md = buildPocSignoffMarkdown(
    {
      orgName: els.signoffOrgInput.value,
      sponsorRole: els.signoffSponsorInput.value,
      scopeItems: getSelectedScopes(),
    },
    ledger
  );
  els.signoffPreview.textContent = md;
}

function renderActiveAct() {
  const actLocale = L.acts[currentActIndex - 1];
  const actMeta = BOARDROOM_ACTS[currentActIndex - 1];

  els.demoProgress.value = currentActIndex;
  els.actCounter.textContent = `${currentActIndex} / 5`;
  els.actBadge.textContent = `ACT ${actMeta.index} | ${actMeta.pillar}`;
  els.actTitle.textContent = actLocale.title;
  els.actScenario.textContent = actLocale.scenario;
  els.actContrast.textContent = actLocale.contrastNote;

  [...els.actStepper.querySelectorAll('.act-step-btn')].forEach((btn) => {
    const idx = Number(btn.getAttribute('data-act-index'));
    btn.setAttribute('aria-selected', idx === currentActIndex ? 'true' : 'false');
  });

  renderKpis(actLocale);

  const isAct5 = currentActIndex === 5;
  els.stageInteractive.classList.toggle('is-hidden', isAct5);
  els.stageAct5.classList.toggle('is-hidden', !isAct5);
  els.btnAct2Bypass.classList.toggle('is-hidden', currentActIndex !== 2);
  els.btnAct3Rollback.classList.toggle('is-hidden', currentActIndex !== 3);

  if (isAct5) {
    renderAuditLedger();
  } else {
    const saved = actResults[currentActIndex];
    renderCompareCards(currentActIndex, saved);
    if (saved) {
      applyResultOutput(saved);
    } else {
      els.verdictBadge.className = 'badge badge-neutral';
      els.verdictBadge.textContent = 'READY';
      els.liveOutput.textContent = L.status.idle;
    }
  }
}

function applyResultOutput(result) {
  const isPass = String(result.verdict || '').startsWith('PASS');
  els.verdictBadge.className = isPass ? 'badge badge-ok' : 'badge badge-danger';
  els.verdictBadge.textContent = result.verdict;
  els.liveOutput.textContent = JSON.stringify(result, null, 2);
}

function executeCurrentAct(mode, extra = {}) {
  let result;
  if (currentActIndex === 1) {
    result = runAct1(mode);
  } else if (currentActIndex === 2) {
    result = runAct2(mode, extra);
  } else if (currentActIndex === 3) {
    result = extra.rollback ? runAct3RollbackDrill() : runAct3(mode);
  } else if (currentActIndex === 4) {
    result = runAct4(mode);
  } else {
    return;
  }

  actResults[currentActIndex] = result;
  if (mode === 'governed' && result.digest) {
    sessionDigests[`act${currentActIndex}`] = result.digest;
    ledger = createAuditLedger(sessionDigests);
  }
  renderCompareCards(currentActIndex, result);
  applyResultOutput(result);
  els.statusBanner.textContent = `Executed Act ${currentActIndex} (${result.verdict} | digest=${result.digest})`;
}

function selectAct(index) {
  const clamped = Math.max(1, Math.min(5, index));
  currentActIndex = clamped;
  renderActiveAct();
}

function resetDemo() {
  currentActIndex = 1;
  sessionDigests = {};
  Object.keys(actResults).forEach((k) => delete actResults[k]);
  ledger = createAuditLedger(sessionDigests);
  els.signoffOrgInput.value = L.signoffLabels.defaultOrg;
  els.signoffSponsorInput.value = L.signoffLabels.defaultSponsor;
  buildScopeCheckboxes();
  renderActiveAct();
  els.statusBanner.textContent = L.status.resetDone;
}

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

function bindEvents() {
  els.btnPrevAct.addEventListener('click', () => selectAct(currentActIndex - 1));
  els.btnNextAct.addEventListener('click', () => selectAct(currentActIndex + 1));
  els.btnResetDemo.addEventListener('click', resetDemo);
  els.btnPrintSummary.addEventListener('click', () => window.print());

  els.btnRunUnprotected.addEventListener('click', () => executeCurrentAct('unprotected'));
  els.btnRunGoverned.addEventListener('click', () => executeCurrentAct('governed'));
  els.btnAct2Bypass.addEventListener('click', () =>
    executeCurrentAct('governed', { simulateParserBypass: true })
  );
  els.btnAct3Rollback.addEventListener('click', () =>
    executeCurrentAct('governed', { rollback: true })
  );

  els.btnTamperRow3.addEventListener('click', () => {
    ledger = tamperAuditLedgerRow(ledger, 3);
    renderAuditLedger();
    els.statusBanner.textContent = L.status.tampered;
  });

  els.btnRestoreLedger.addEventListener('click', () => {
    ledger = createAuditLedger(sessionDigests);
    renderAuditLedger();
    els.statusBanner.textContent = L.status.restored;
  });

  els.signoffOrgInput.addEventListener('input', refreshSignoffPreview);
  els.signoffSponsorInput.addEventListener('input', refreshSignoffPreview);

  els.btnExportMd.addEventListener('click', () => {
    const md = buildPocSignoffMarkdown(
      {
        orgName: els.signoffOrgInput.value,
        sponsorRole: els.signoffSponsorInput.value,
        scopeItems: getSelectedScopes(),
      },
      ledger
    );
    downloadBlob('nexusclaw-14-day-poc-signoff.md', md, 'text/markdown;charset=utf-8');
    els.statusBanner.textContent = L.status.exportedMd;
  });

  els.btnExportJson.addEventListener('click', () => {
    const payload = buildPocSignoffPayload(
      {
        orgName: els.signoffOrgInput.value,
        sponsorRole: els.signoffSponsorInput.value,
        scopeItems: getSelectedScopes(),
      },
      ledger
    );
    downloadBlob(
      'nexusclaw-14-day-poc-signoff.json',
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    els.statusBanner.textContent = L.status.exportedJson;
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) {
      return;
    }
    if (event.key >= '1' && event.key <= '5') {
      event.preventDefault();
      selectAct(Number(event.key));
    } else if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      selectAct(currentActIndex < 5 ? currentActIndex + 1 : 5);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      selectAct(currentActIndex > 1 ? currentActIndex - 1 : 1);
    } else if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      resetDemo();
    } else if (event.key === 'p' || event.key === 'P') {
      event.preventDefault();
      window.print();
    }
  });
}

function init() {
  els.signoffOrgInput.value = L.signoffLabels.defaultOrg;
  els.signoffSponsorInput.value = L.signoffLabels.defaultSponsor;
  buildStepper();
  buildScopeCheckboxes();
  bindEvents();
  renderActiveAct();
}

init();
