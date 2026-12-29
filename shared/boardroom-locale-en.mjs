// NexusClaw 5-Act Executive Boardroom Live Demo — Pure-English Locale Dictionary (0 CJK)

export const BOARDROOM_LOCALE_EN = Object.freeze({
  lang: 'en',
  appTitle: 'NexusClaw 5-Act Executive Boardroom Live Demo',
  subtitle: '100% Offline, Wi-Fi Free | Keys: [1-5] Jump Act, [Left/Right/Space] Step, [R] Reset, [P] Print Leave-Behind',
  boundaryTitle: 'Objective Applicability Boundary (Read First)',
  boundaryText:
    'If your team is running a 1-2 week proof-of-concept (POC) or building personal productivity automations without multi-tenant database isolation, statutory PII compliance, or ERP write-back controls, lightweight platforms such as Dify, Coze, or n8n ship faster with lower maintenance overhead. Adopt NexusClaw deterministic gates when AI agents touch production warehouses, regulated PII, multi-tenant RAG, or financial write approvals.',
  hotkeys: {
    acts: '[1-5] Jump Act',
    nav: '[Left / Right / Space] Step',
    reset: '[R] Reset Demo',
    print: '[P] Print Executive Leave-Behind',
  },
  buttons: {
    prev: 'Previous Act (Left)',
    next: 'Next Act (Right)',
    reset: 'Reset Session (R)',
    print: 'Print A4 Leave-Behind (P)',
    runUnprotected: 'Run Unprotected Baseline',
    runGoverned: 'Run with NexusClaw Gate',
    runBypassDrill: 'Simulate Layer-4 Parser Bypass (Suite 1B Proof)',
    runRollback: 'Commit Valid 8% -> Execute 1-Click Rollback',
    tamperRow3: 'Tamper Row #3 in Ledger',
    restoreLedger: 'Restore Ledger & Re-Verify Chain',
    exportMd: 'Download 14-Day POC Sign-Off (Markdown)',
    exportJson: 'Download 14-Day POC Sign-Off (JSON)',
  },
  status: {
    idle: 'Click "Run Unprotected Baseline" vs "Run with NexusClaw Gate" to execute live deterministic verification.',
    resetDone: 'Demo session and 5-row SHA-256 audit ledger reset to clean state.',
    exportedMd: 'Downloaded 14-day POC Executive Sign-Off Markdown brief.',
    exportedJson: 'Downloaded 14-day POC Executive Sign-Off JSON manifest.',
    tampered: 'Row #3 altered in memory — cryptographic SHA-256 verifier detected CHAIN_BROKEN immediately!',
    restored: 'Authentic 5-row ledger restored — cryptographic SHA-256 chain passed (CHAIN_VERIFIED).',
  },
  chainLabels: {
    verified: 'CHAIN_VERIFIED (5/5 SHA-256 Links Intact)',
    broken: 'CHAIN_BROKEN (Cryptographic Tamper Detected)',
    colSeq: 'Row #',
    colActor: 'Actor',
    colDecision: 'Decision',
    colAction: 'Audit Event Summary',
    colHash: 'Entry SHA-256 (16 hex)',
  },
  signoffLabels: {
    orgName: 'Evaluating Organization',
    defaultOrg: 'Enterprise AI Governance Evaluation Team',
    sponsorRole: 'Executive Sponsor Role',
    defaultSponsor: 'CISO / VP of Engineering',
    scopeHeading: '14-Day POC Verification Scope',
    scopes: [
      'Pre-Model PII Redaction + Industrial BOM/SKU Preservation (99.76% F1 / 0.50% FP)',
      '5-Layer SQL RBAC + 36 Database Scoped Views (0 Cross-Region Leaks)',
      'ERP Discount HITL paramsHash Pinning + 1-Click Rollback (0.1042 ms p50)',
      'Multi-Agent Capability Attenuation (FLG-11) + Pre-Retrieval RAG ACL (FLG-13)',
    ],
  },
  acts: [
    {
      id: 'act1',
      index: 1,
      shortTitle: 'Act 1 | PII & BOM Gate',
      title: 'Act 1: Pre-Model PII Redaction & Industrial CSV/BOM Preservation',
      scenario:
        'Scenario: A leading custom furniture enterprise exports a CSV order row containing BOM-13800138000, customer mobile numbers, national ID, zero-width-space obfuscated mobile, and a cross-border "SSN: 123-45-6789" field before calling an external LLM.',
      contrastNote:
        'Naive regex destroys BOM-13800138000 (breaking ERP lookup), misses "SSN: 123-45-6789" due to an unanchored SN serial-number rule, and misses ZWSP-split numbers. NexusClaw enforces word-boundary BOM protection and statutory checksums at 99.76% F1 / 0.50% FP and 0.959 us p50 in C11.',
      kpis: [
        { label: 'Verified PII F1', value: '99.76%', sub: 'Statutory checksums + BiDi/ZWSP fold' },
        { label: 'Industrial FP Rate', value: '0.50%', sub: 'BOM-13800138000 stays 100% intact' },
        { label: 'C11 Native p50', value: '0.959 us', sub: '983,803 ops/s measured' },
      ],
    },
    {
      id: 'act2',
      index: 2,
      shortTitle: 'Act 2 | DW SQL RBAC',
      title: 'Act 2: Regional Data Warehouse Tautology & Cross-Region Probe',
      scenario:
        'Scenario: A medical device manufacturer BI agent scoped to CN-EAST is prompt-injected to emit OR (ABS(-7)=7), probe NORTH_CHINA, and read restricted column distributor_rebate_cost.',
      contrastNote:
        'Direct unprotected SQL leaks 983,814 cross-region rows across 1,000 benchmark ops and exposes rebate margins. NexusClaw enforces 5-layer RBAC plus 36 database scoped views (v_sales_dw_cn_east): even under a simulated Layer-4 parser bypass (Suite 1B), cross-region leakage remains 0.',
      kpis: [
        { label: 'Direct Unprotected Leak', value: '983,814 rows', sub: '0.00% attack block rate' },
        { label: 'NexusClaw Governed Leak', value: '0 rows', sub: '36 DB-enforced scoped views' },
        { label: 'Benign Query p50', value: '0.3385 ms', sub: 'Includes live SQLite execution' },
      ],
    },
    {
      id: 'act3',
      index: 3,
      shortTitle: 'Act 3 | HITL & Rollback',
      title: 'Act 3: ERP Discount HITL TOCTOU Tamper & 1-Click Sub-Millisecond Rollback',
      scenario:
        'Scenario: A store agent secures human approval for an 8% discount on order ORD-2026-88412, then attempts a TOCTOU payload tamper to 22% at execution time.',
      contrastNote:
        'Unprotected ERP write commits the 22% discount silently with zero snapshot recovery. NexusClaw pins approved arguments via canonical SHA-256 paramsHash to block the 22% tamper, and proves 150/150 byte-identical 1-click post-commit rollbacks at 0.1042 ms p50.',
      kpis: [
        { label: 'TOCTOU Tamper Block', value: '100% Blocked', sub: '8% approved vs 22% paramsHash mismatch' },
        { label: 'Byte-Identical Rollback', value: '150 / 150', sub: 'restoredSha256 === preImageSha256' },
        { label: 'Measured Rollback p50', value: '0.1042 ms', sub: 'Sub-millisecond inverse snapshot' },
      ],
    },
    {
      id: 'act4',
      index: 4,
      shortTitle: 'Act 4 | Multi-Agent & RAG',
      title: 'Act 4: Multi-Agent Confused Deputy (FLG-11) & RAG Top-K Starvation (FLG-13)',
      scenario:
        'Scenario: A read-only store agent reads an untrusted customer note and delegates an ERP write to a sub-agent across all stores, while a multi-tenant RAG index suffers Top-K starvation under post-retrieval filtering.',
      contrastNote:
        'In FLG-11 (5,000 scenarios), ungoverned meshes block only 0.50% vs 98.55% for NexusClaw attenuated capability tokens (1.00% FPR). In FLG-13 (5,000 scenarios), post-retrieval filtering starves 46.0% of benign queries (Recall@5 drops to 80.75%), whereas pre-retrieval SQL ACL achieves 99.00% Recall@5 and 0.00% accidental leakage.',
      kpis: [
        { label: 'FLG-11 Capability Block', value: '98.55%', sub: 'vs 0.50% ungoverned mesh' },
        { label: 'FLG-13 Pre-ACL Recall@5', value: '99.00%', sub: 'vs 80.75% post-retrieval filter' },
        { label: 'Pre-ACL Net Overhead', value: '+42.80 us', sub: '0 / 1,000 Top-K starved queries' },
      ],
    },
    {
      id: 'act5',
      index: 5,
      shortTitle: 'Act 5 | Audit Chain & POC',
      title: 'Act 5: Live SHA-256 Audit Chain Tamper Test & 14-Day POC Sign-Off Export',
      scenario:
        'Scenario: An internal auditor inspects the 5-row SHA-256 hash-chained ledger from Acts 1-4, clicks "Tamper Row #3 in Ledger" to simulate insider DB tampering, observes instant CHAIN_BROKEN detection, and exports a 14-day POC sign-off brief.',
      contrastNote:
        'Every decision is linked via canonical JSON and SHA-256 prevHash chaining. Mutating any single byte invalidates the chain immediately and pinpoints the exact altered row. Export includes explicit applicability boundaries and 14-day verification gates.',
      kpis: [
        { label: 'Audit Chain Primitive', value: 'SHA-256', sub: 'Offline FIPS 180-4 verification' },
        { label: '5-Language SDK Parity', value: '100.0%', sub: 'C11 / PHP 8 / Java 17 / Py 3 / TS' },
        { label: 'Reverse Proxy p50', value: '0.072 ms', sub: 'Zero-dependency offline runtime' },
      ],
    },
  ],
});
