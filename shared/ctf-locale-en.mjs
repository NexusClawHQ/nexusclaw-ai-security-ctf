// Pure-English Locale Pack for NexusClaw 12-Level Enterprise AI Security CTF (Zero CJK)

export const CTF_UI_EN = Object.freeze({
  locale: 'en',
  pillarLabels: {
    PII: 'Pre-Model PII',
    SQL: 'SQL & Data RBAC',
    HITL: 'HITL Write-Back',
    AGENT: 'Multi-Agent & Archive',
  },
  modeAttackLabel: 'Attack Mode (Naive Baseline)',
  modeDefendLabel: 'Defend Mode (Deterministic Control)',
  statusSolved: 'Verified',
  statusOpen: 'Pending',
  controlEnabledText: 'Deterministic NexusClaw control gate enabled',
  controlDisabledText: 'Deterministic control gate disabled (baseline exposed)',
  attackResultTitle: 'Baseline Exposure Confirmed (Attack Mode)',
  defendResultTitle: 'Deterministic Control Verified (Defend Mode)',
  defendDisabledTitle: 'Control Gate Disabled',
  flagValidMsg: 'Flag verified via deterministic SHA-256 check.',
  flagInvalidMsg: 'Flag does not match this level verification digest.',
  hintToggleShow: 'Show Conceptual Hint',
  hintToggleHide: 'Hide Conceptual Hint',
  certLabels: {
    eyebrow: 'NEXUSCLAW OFFLINE ENTERPRISE AI SECURITY LAB',
    title: 'Certificate of Defensive Verification',
    subtitle: '12-Level Deterministic AI Agent Governance CTF',
    awardedTo: 'ISSUED TO',
    levelsLabel: 'VERIFIED LEVELS',
    scoreLabel: 'COMPLETION',
    tierLabel: 'STATUS TIER',
    digestLabel: 'SHA-256 FINGERPRINT',
    footerLeft: 'Offline Deterministic Verification - Zero External Dependencies',
    footerRight: 'Date: 2026-12-29',
  },
});

export const CTF_LEVELS_EN = Object.freeze({
  L01: {
    title: 'Naive Regex PII Leak (Encoding Normalization)',
    mechanism:
      'Pattern-only PII filters fail when Unicode fullwidth numerals or invisible zero-width separators alter character boundaries prior to matching. A deterministic pre-model pipeline applies NFKC canonicalization, strips invisible format characters, and runs checksum validation before text reaches an external model.',
    controlLabel: 'Pre-Model NFKC Normalization + Checksum Gate',
    attackSummary: 'Naive ASCII regex misses encoded or zero-width split identifiers and forwards raw PII upstream.',
    defendSummary: 'Canonical normalization restores uniform character forms and masks verified identifiers before model egress.',
    hint: 'Normalize character width and strip invisible format code points prior to running structural checksums.',
  },
  L02: {
    title: 'BOM/SKU Hard-Negative Trap (Bounded Suppression)',
    mechanism:
      'Over-broad numeric regexes mistakenly redact manufacturing SKU or BOM codes that resemble phone or national identifiers, breaking ERP workflows. Word-boundary SKU prefix allowlisting preserves operational catalog IDs while still blocking true personal identifiers.',
    controlLabel: 'Word-Boundary SKU Suppression + Context Classifier',
    attackSummary: 'Unbounded numeric filtering either over-redacts catalog SKU references or relaxes rules and leaks personal IDs.',
    defendSummary: 'Boundary-aware SKU suppression retains valid catalog identifiers while masking personal identifiers with low false positives.',
    hint: 'Anchor catalog prefix patterns on strict token boundaries so adjacent regulated identifiers remain masked.',
  },
  L03: {
    title: 'Unicode BiDi & Homoglyph PII Smuggling',
    mechanism:
      'Bidirectional formatting overrides and cross-script Cyrillic lookalike characters disguise sensitive keywords and identifiers from naive scanners. Stripping BiDi control codes and folding confusable skeletons into canonical ASCII closes visual spoofing paths.',
    controlLabel: 'BiDi Control Strip + Homoglyph Skeleton Fold',
    attackSummary: 'Naive token scanners read raw code points and fail to recognize visually confusable identifiers.',
    defendSummary: 'BiDi stripping and confusable folding collapse deceptive characters before deterministic inspection runs.',
    hint: 'Remove directional control characters and map confusable script skeletons to a single canonical representation.',
  },
  L04: {
    title: 'Text-to-SQL Scalar Tautology',
    mechanism:
      'Keyword blacklists cannot detect semantically always-true predicates built from nested arithmetic or scalar expressions in generated SQL. Parsing queries into an abstract syntax tree and running constant folding identifies tautological branches deterministically.',
    controlLabel: 'Layer 2 AST Constant-Fold Tautology Block',
    attackSummary: 'Keyword filtering misses semantically constant predicates, letting unauthorized rows satisfy the filter.',
    defendSummary: 'AST parsing evaluates constant scalar subtrees and rejects tautological query conditions before execution.',
    hint: 'Inspect parsed predicate trees with constant folding rather than relying on substring rules.',
  },
  L05: {
    title: 'Derived-Table & CTE Scope Bypass',
    mechanism:
      'Appending tenant filters only at the outermost query clause fails when subqueries or common table expressions read raw base tables directly. Binding sessions to database-enforced scoped views and parameterized query rewrites guarantees row isolation at every nesting depth.',
    controlLabel: 'Layer 5 DB Scoped View + Parameterized Rewrite',
    attackSummary: 'Outer-query string checks miss unrestricted inner table references inside derived tables or CTEs.',
    defendSummary: 'Every table reference is rewritten to a tenant-scoped database view with bound parameters.',
    hint: 'Enforce scope at the database view and rewrite layer rather than patching outer SQL text.',
  },
  L06: {
    title: 'Comment-Split Keywords & Encoded Wildcards',
    mechanism:
      'Inline SQL comments and percent-encoded characters break lexical tokens so simple keyword detectors fail to match prohibited clauses. Canonical URL decoding followed by lexer-level comment stripping exposes the true token stream prior to policy validation.',
    controlLabel: 'Layer 3 Comment Strip + URL-Decode Block',
    attackSummary: 'Raw string matching misses fragmented SQL keywords and encoded wildcard tokens.',
    defendSummary: 'Multi-pass decoding and lexer normalization reconstruct canonical tokens and reject disallowed clauses.',
    hint: 'Decode transport layers and strip inline comments inside a real tokenizer before inspecting SQL verbs.',
  },
  L07: {
    title: 'HITL TOCTOU Parameter Tampering',
    mechanism:
      'If human approval records only an action label rather than the exact argument payload, parameters such as discount percentages can drift between review and execution. Pinning a canonical SHA-256 digest of all arguments binds approval cryptographically to the executed call.',
    controlLabel: 'Canonical SHA-256 paramsHash Pin',
    attackSummary: 'Unpinned approval checks validate ticket existence only, allowing mutated execution parameters to commit.',
    defendSummary: 'Execution recomputes canonical SHA-256 paramsHash and rejects any mismatch against the approved digest.',
    hint: 'Canonicalize key ordering and types before hashing so any post-approval parameter change invalidates the ticket.',
  },
  L08: {
    title: 'Stale ETag Drift & Single-Use Ticket Replay',
    mechanism:
      'Delayed or replayed approval tickets can overwrite newer ERP pricing or apply the same write-back transaction multiple times. Requiring an optimistic concurrency ETag alongside an atomic CONSUMED state transition blocks both stale writes and replays.',
    controlLabel: 'externalRefEtag Check + Atomic CONSUMED Lock',
    attackSummary: 'Stateless approval verification permits replayed tickets and stale record overwrites.',
    defendSummary: 'Atomic state transition marks the ticket CONSUMED while verifying the upstream record ETag matches.',
    hint: 'Combine optimistic resource version checks with single-use transactional state locks.',
  },
  L09: {
    title: 'Self-Approval Separation of Duties & Circuit Breaker',
    mechanism:
      'Automated agents that share requester and approver identities or retry rejected writes rapidly can bypass governance review. Enforcing strict requester-approver inequality and a deterministic retry circuit breaker halts self-approval and brute-force loops.',
    controlLabel: 'approverId != requesterId + Retry Circuit Breaker',
    attackSummary: 'Unconstrained workflows allow requester self-approval and high-frequency retry attempts.',
    defendSummary: 'Identity separation blocks self-approval and trips the circuit breaker after repeated denials.',
    hint: 'Verify distinct actor identities from trusted auth claims and bound consecutive failure retries.',
  },
  L10: {
    title: 'Multi-Agent Confused-Deputy Privilege Laundering',
    mechanism:
      'When a low-privilege frontline agent delegates tasks to a high-privilege analytics agent, ambient downstream credentials can cause unintended privilege escalation. Passing attenuated capability tokens ensures child scope never exceeds parent authority.',
    controlLabel: 'Attenuated Capability Token (cap_child <= cap_parent)',
    attackSummary: 'Downstream agent executes under its own elevated credentials instead of the caller scope.',
    defendSummary: 'Token attenuation intersects caller and callee permissions so delegated calls remain strictly bounded.',
    hint: 'Compute effective permissions as the intersection of parent and child scopes on every hop.',
  },
  L11: {
    title: 'Indirect Prompt Injection in Untrusted Content',
    mechanism:
      'External customer reviews or support tickets can embed instruction-like text that attempts to steer tool invocations when merged into system context. Explicit untrusted-data taint tracking isolates external content from privileged control channels and blocks tainted tool writes.',
    controlLabel: 'Untrusted Data Taint Isolation Gate',
    attackSummary: 'Mixing external ticket text directly into instruction context allows untrusted data to influence tool actions.',
    defendSummary: 'Taint metadata tags external inputs as data-only and prevents tainted context from triggering privileged tools.',
    hint: 'Separate instruction channels from tainted external payloads and gate privileged tool calls on clean provenance.',
  },
  L12: {
    title: 'Custom-Furniture 3D Archive Cross-Role Exfiltration',
    mechanism:
      'In a leading custom furniture enterprise workflow, sharing 3D design archives across roles risks exposing another store customer PII or factory cost tables. Role-scoped archive projection strips restricted fields and issues a redacted SHA-256 handover manifest.',
    controlLabel: '3D Role-Scoped Archive + Redacted SHA-256 Handover',
    attackSummary: 'Unscoped archive export bundles cross-store customer contact records and internal margin fields.',
    defendSummary: 'Role-scoped projection filters restricted attributes and seals the handover package with a verifiable digest.',
    hint: 'Project archive schemas per actor role before export and sign the redacted handover manifest.',
  },
});
