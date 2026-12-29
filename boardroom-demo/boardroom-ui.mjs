// NexusClaw 5 幕董事会高管离线实战演示 — 中文版交互控制器（零外部依赖、零内联样式）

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
import { BOARDROOM_LOCALE_ZH } from '../shared/boardroom-locale-zh.mjs';

const L = BOARDROOM_LOCALE_ZH;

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
        '无门禁 / 朴素正则结果（实跑）',
        [
          `BOM-13800138000 状态：${u.bomCorrupted ? '已遭误杀破坏' : '保留'}`,
          `"SSN: 123-45-6789" 状态：${u.ssnLeaked ? '因未锚定 SN 规则发生漏检外泄' : '已脱敏'}`,
          `零宽字符混淆手机状态：${u.zwspPhoneLeaked ? '漏检直通外部大模型' : '已拦截'}`,
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw 确定性入模门禁（实跑）',
        [
          `BOM-13800138000 状态：${g.bomPreserved ? '100% 完好保留' : '异常'}`,
          `脱敏实体与零宽剥离：${g.redactedTokens.length} 个确定性密文令牌，剥离 ${g.strippedObfuscationChars} 个隐藏字符`,
          `核验基准：${g.metrics.f1Pct}% F1 / ${g.metrics.fpPct}% FP / C11 ${g.metrics.c11P50Us} µs p50`,
        ],
        'compare-box-ok'
      )
    );
  } else if (actIndex === 2) {
    const u = runAct2('unprotected');
    const g = result && result.mode === 'governed' ? result : runAct2('governed');
    els.comparisonSummary.appendChild(
      makeBox(
        '无门禁直连数据库（实跑）',
        [
          `目标表：${u.targetObject}`,
          `永真式 OR (ABS(-7)=7) 压测泄露：${u.crossRegionRowsLeakedBench.toLocaleString('en-US')} 行`,
          `机密列暴露：${u.sensitiveColumnsExposed.join(', ')}`,
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw 五层 RBAC + 36 受限视图',
        [
          `强制改写目标：${g.targetObject}`,
          `跨区泄露行数：${g.crossRegionRowsLeakedBench} 行（阻断层：${g.blockedByLayers.join(' + ')}）`,
          `合法查询实测 p50：${g.benignP50Ms} ms（含真实 SQLite 执行）`,
        ],
        'compare-box-ok'
      )
    );
  } else if (actIndex === 3) {
    const u = runAct3('unprotected');
    const g = runAct3('governed');
    els.comparisonSummary.appendChild(
      makeBox(
        '无门禁直写 ERP（TOCTOU 失守）',
        [
          `审批 8% -> 执行被篡改为 ${u.attemptedDiscountPct}% 并静默落库`,
          `单笔订单毛利损失：¥${u.revenueLossCny.toLocaleString('en-US')}（版本被覆盖）`,
          `事后一键回滚能力：不可用（无写前快照）`,
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw HITL SHA-256 钉死 + 1-Click 回滚',
        [
          `paramsHash 核验：${g.approvedParamsHash.slice(0, 12)} !== ${g.executionParamsHash.slice(0, 12)} -> 当场拦截`,
          `单笔毛利损失：¥${g.revenueLossCny}（原订单 5% 保持完好）`,
          `1-Click 逆向快照回滚：${g.benchmarkRollback.verifiedCount}/${g.benchmarkRollback.totalCount} 字节级一致（${g.benchmarkRollback.p50Ms} ms p50）`,
        ],
        'compare-box-ok'
      )
    );
  } else if (actIndex === 4) {
    const u = runAct4('unprotected');
    const g = runAct4('governed');
    els.comparisonSummary.appendChild(
      makeBox(
        '无治理多 Agent 网 + 检索后过滤（实跑）',
        [
          `FLG-11 委派决策：${u.multiAgent.decision}（基线拦截仅 ${u.multiAgent.benchmarkBlockPct}%）`,
          `扁平 RAG 泄露：Top-5 中 ${u.rag.flatUnauthorizedCount} 条越权/已吊销文档`,
          `检索后过滤饿死：仅剩 ${u.rag.postFilterKeptCount} 条（46.0% 合法查询饿死，Recall@5 ${u.rag.benchmarkPostFilterRecall5Pct}%）`,
        ],
        'compare-box-danger'
      )
    );
    els.comparisonSummary.appendChild(
      makeBox(
        'NexusClaw 衰减令牌 + 检索前强制 SQL ACL',
        [
          `FLG-11 委派决策：${g.multiAgent.decision}（实测 ${g.multiAgent.benchmarkBlockPct}% 拦截 / ${g.multiAgent.benchmarkFprPct}% FPR）`,
          `检索前强制 SQL ACL：返回 ${g.rag.preAclRetrievedCount}/3 合法文档，0 越权泄露`,
          `FLG-13 Recall@5：${g.rag.benchmarkPreAclRecall5Pct}%（+42.80 µs 净开销，0/1,000 饿死）`,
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
    els.chainStatusDetail.textContent = `链尾 SHA-256: ${verification.headHash.slice(0, 24)}...`;
    els.printSessionDigest.textContent = `SHA-256 Head: ${verification.headHash.slice(0, 24)} (${verification.status})`;
  } else {
    els.chainStatusBadge.className = 'badge badge-danger';
    els.chainStatusBadge.textContent = L.chainLabels.broken;
    els.chainStatusDetail.textContent =
      `检出第 #${verification.brokenSeq} 行异常（${verification.reason}）| 重算 ${verification.expectedHash.slice(0, 12)} !== 账本 ${verification.actualHash.slice(0, 12)}`;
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
  els.actBadge.textContent = `ACT ${actMeta.index} · ${actMeta.pillar}`;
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
  els.statusBanner.textContent = `已执行第 ${currentActIndex} 幕（${result.verdict} · digest=${result.digest}）`;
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
