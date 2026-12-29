# Deck 05 Speaker Notes: Global CISO & VP Engineering Boardroom Deck — Deterministic AI Governance

> **Printable A4-Landscape Deck**: [`deck-05-global-enterprise-ciso-en.html`](./deck-05-global-enterprise-ciso-en.html) (Strict CSP `script-src 'none'`, 8 slides, Pure EN, 0 CJK)  
> **Target Audience**: Global CISO, VP of Engineering, Head of Platform Security, Enterprise Risk & Compliance Leaders  
> **Core Positioning**: Deterministic, zero-dependency governance plane complementing probabilistic cloud content guardrails

---

## Slide 1: Cover & Headline Empirical Metrics
- **Opening Hook (45 seconds)**: Enterprise AI projects rarely stall on model quality anymore; they stall in CISO architecture review because prompt instructions cannot pass an audit. This deck walks through verifiable, deterministic controls that run offline with zero external runtime dependencies.
- **Verified Proof Points**:
  - `21,000 / 21,000` (`100.0%`) strict differential parity across 7 live languages (`C11`, `Swift 6.2`, `PHP 8`, `Java 17`, `Edge TS`, `Ruby`, `Python 3`) with `0` crashes.
  - `99.97%` multimodal PII F1 and `31,886 / 31,886` (`100.00%`) BOM/SKU preservation across `5,000` documents (`FLG-15`).
  - `98.55%` multi-agent confused-deputy block (`FLG-11`) and `98.63%` pre-retrieval RAG ACL block (`FLG-13`, `Recall@5 99.00%`).
  - `220,776 events/s` SQLite SHA-256 chain verification and `0` raw PII across 5 SIEM exporters (`Module 50`).

## Slide 2: Objective Applicability Boundary & Why Prompt Guardrails Fail Audits
- **Establish Immediate Credibility**: Open with where **not** to buy or build a deterministic gateway — 1-to-2-week POCs, personal utilities, or public FAQ bots are faster and simpler on **Dify, Coze, or n8n**.
- **Contrast Empirical Failures**: Cite exact measured gaps (`8.39%` prompt-only SQL block, `84.00%` keyword-filter benign FP, `22.80%` prompt-only multi-agent block, `70.80%` flat RAG cross-tenant accidental leak, `58.30%` document corruption under raw regex).
- **Standards Crosswalk**: Reference the 43-control mapping covering OWASP Agentic AI Top 10 (`ASI01`–`ASI10`), NIST AI RMF, SOC 2 Type II (`CC6.1`, `CC7.2`), ISO/IEC 42001 (`A.6`, `A.9`), and EU AI Act Annex III.

## Slide 3: Six-Layer Zero-Dependency Control Plane Architecture
- Walk through the inline vector SVG left-to-right:
  1. Zero-dep reverse proxy (`10,775 req/s`) + format-preserving multimodal PII vault (`FLG-15`).
  2. 5-layer SQL AST firewall + 36 scoped views (`FLG-04` / `Module 22`) + pre-retrieval SQL RAG ACL (`FLG-13`).
  3. HMAC-SHA256 attenuated multi-agent tokens (`FLG-11`) + canonical SHA-256 `paramsHash` HITL & 1-click rollback.
  4. Shared cryptographic spine: 7-language parity core, 1,000-reset anti-regression gate (`FLG-02`), Tool #17 coding-agent hooks, Tool #18 DoW budget breaker, and Zero-PII SIEM CLI.

## Slide 4: Reproducible Evidence Across Six Benchmarks
- Emphasize that every number is reproducible offline with fixed deterministic seeds on commodity hardware (no black-box cloud eval claims):
  - `FLG-04 v2` (`15,000` samples), Live SQLite3 (`10,500` rows, `Suite 1B` bypass drill = `0` leaks, `150/150` rollbacks at `p50 0.1042 ms`), `FLG-02` (`30,550` resets, `0.00%` legacy regression), `FLG-11` (`5,000`), `FLG-13` (`5,000`), `FLG-15` (`5,000`).
- Reference desensitized synthetic architectures modeled after a leading custom-furniture manufacturer and a medical-device enterprise.

## Slide 5: Polyglot Zero-Dependency Parity & Reverse Proxy
- Address VP Engineering concerns about polyglot microservices drifting on security logic:
  - `C11` (`692,720 ops/s`, `p50 1.250 us`), `Swift 6.2` (`209,968.2 ops/s`, `p50 3.71 us`), `Ruby` (`22,014.4 ops/s`), `Java 17`, `PHP 8.2`, `Edge TS`, `Python 3` — `21/21` pairs at `100.0%` exact parity across `3,000` adversarial vectors.
  - Highlight `nexusclaw-gateway-proxy` (`10,775 req/s`, chunk-safe SSE token restoration with 23-char bounded lookahead, atomic YAML hot-reload with HTTP 422 rollback).
  - Note Module 35 v1.1 closed-loop fuzzing uplift (`93.3% -> 100.0%`, `85.78% -> 100.0%`).

## Slide 6: SecOps Forensics, Zero-PII SIEM Export & 19 Jurisdictions
- Walk through `nexusclaw-audit-cli` (`50,000` events benchmarked):
  - SQLite verify `220,776/s`, JSONL `470,491/s`, `5/5` tamper drills caught with exact row IDs.
  - Exporters: Splunk HEC `379,939/s`, CEF `328,041/s`, Elastic ECS `324,399/s`, Alibaba SLS `320,766/s`, OTLP `261,039/s` — all enforcing `0` raw PII.
  - SecOps anomaly detector: `2,598,347 events/s` (`F1 = 1.00`) + offline `shasum -a 256 -c manifest.sha256` PBC bundles.

## Slide 7: Honest Coexistence With Cloud Guardrails & 14-Day VPC POC
- Position NexusClaw clearly as **complementary**, not rip-and-replace: keep AWS Bedrock Guardrails, Azure AI Content Safety, Google Model Armor, LiteLLM, Portkey, Presidio, NeMo, or LlamaFirewall for semantic content filtering and model routing; insert NexusClaw for deterministic checksum redaction, SQL/RAG ACLs, HITL rollback, and tamper-evident SIEM chains.
- Outline the fixed-scope 14-day isolated VPC POC using synthetic records only.

## Slide 8: Documented Residual Failure Boundaries & Next Steps
- **CISO Q&A Defense**: Proactively disclose residual boundaries (`18/4,500` Track A ASR/split FN, `8` opaque DB UDFs needing `REVOKE EXECUTE` + DB RLS, `58/4,000` FLG-11 semantic-within-scope abuse, `55/4,000` FLG-13 human misclassifications, WORM anchoring against root file deletion).
- **Immediate Actions**: Launch the offline Pure-EN 5-Act Boardroom Demo, harden coding agents via Tool #17, size DoW caps via Tool #18, and lock T-3 VPC readiness.
