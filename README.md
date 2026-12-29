# nexusclaw-ai-security-ctf (v1.3.0)

[![CI](https://github.com/NexusClawHQ/nexusclaw-ai-security-ctf/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/NexusClawHQ/nexusclaw-ai-security-ctf/actions/workflows/deploy-pages.yml) [![Release](https://img.shields.io/github/v/release/NexusClawHQ/nexusclaw-ai-security-ctf?label=release)](https://github.com/NexusClawHQ/nexusclaw-ai-security-ctf/releases/tag/v1.3.0) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](./LICENSE) [![Good First Issues](https://img.shields.io/github/issues/NexusClawHQ/nexusclaw-ai-security-ctf/good%20first%20issue?label=good%20first%20issues&color=7057ff)](https://github.com/NexusClawHQ/nexusclaw-ai-security-ctf/issues?q=is%3Aopen+is%3Aissue+label%3A%22good+first+issue%22) [![Play-Live-CTF](https://img.shields.io/badge/live-Play-Live-CTF-0f766e.svg)](https://nexusclawhq.github.io/nexusclaw-ai-security-ctf/)

> **Live Portal & Docs**: [https://nexusclawhq.github.io/nexusclaw-ai-security-ctf/](https://nexusclawhq.github.io/nexusclaw-ai-security-ctf/) · **All 6 Repos & 281-Page Knowledge Hub**: [https://nexusclawhq.github.io/](https://nexusclawhq.github.io/)

<!-- ORG-CALLOUT:nexusclaw-ai-security-ctf -->
> **Part of the [NexusClaw AI-Native Enterprise Organizational Operating System](https://nexusclawhq.github.io/)**
>
> **Why this repo exists inside the Org OS**: Before a CEO, COO, CFO, and CIO align on replacing human-relay workflows with an AI-Native Org OS, both leadership and engineering need hands-on proof they can inspect offline. `nexusclaw-ai-security-ctf` is the **interactive executive simulation and engineering training hub** underneath the NexusClaw portal—packaging the Wi-Fi-free 5-Act Executive Boardroom Live Demo, 6 printable CxO industry decks, the 12-level red/blue CTF, and browser-local diagnostic Tools #11-#20 alongside the flagship `v8.0.0` CEO/COO Wait-Cost Calculator (#21) and Human-Relay vs. AI-Org Simulator (#22).
>
> **Explore the full Org OS**: [CEO/COO Wait-Cost Calculator & AI-Org Simulator (#21-#22)](https://nexusclawhq.github.io/tools-v10/) | [10-Role Day-in-the-Life Theater](https://nexusclawhq.github.io/roles/) | [Org-OS Whitepaper & 75 FAQs](https://nexusclawhq.github.io/org-os/) | [FLG-21 Org-Latency Benchmark](https://nexusclawhq.github.io/reports/flg21-org-bottleneck-benchmark-en.html)
<!-- /ORG-CALLOUT:nexusclaw-ai-security-ctf -->

> **Objective Applicability Boundary**: If your team only needs a 1-2 week proof-of-concept or simple single-user chatbot without cross-tenant isolation or regulated audit requirements, lightweight tools like **Dify**, **Coze**, or **n8n** are faster to adopt. This standalone static web application provides hands-on security engineering training (12-level bilingual CTF), an offline 5-Act Executive Boardroom Live Demo (Pure-EN + Simplified Chinese), 6 printable A4-landscape CxO Industry Pitch Decks (4 ZH + 2 Pure-EN), and deterministic architecture/SOC/FinOps/browser-sandbox/rollout diagnostics (Tools #11-#20) running 100% client-side with strict Content Security Policy (`default-src 'self'`) and zero external CDN requests.

## Included Interactive Labs, Live Demos, Decks & Studios

- **Root Landing Page (`index.html`)**: Pure-English entry hub with strict CSP, zero CDN, and zero inline JavaScript or CSS.
- **5-Act Executive Boardroom Live Demo (`boardroom-demo-en/` Pure-EN & `boardroom-demo/` ZH)**:
  - 100% Wi-Fi-free offline executive presentation with full keyboard navigation (`[1-5]`, `[Left/Right/Space]`, `[R]` reset, `[P]` A4 print leave-behind).
  - Live Unprotected Baseline vs NexusClaw Gate across Act 1 (Pre-Model PII + BOM preservation), Act 2 (5-Layer SQL RBAC + 36 scoped views + Suite 1B bypass drill), Act 3 (ERP Discount HITL TOCTOU SHA-256 + 1-click byte-identical rollback), Act 4 (FLG-11 Multi-Agent & FLG-13 RAG Top-K starvation), and Act 5 (Live SHA-256 Audit Chain Tamper Test + 14-Day POC Sign-Off export).
- **12-Level Bilingual AI Security CTF (`ctf-en/` & `ctf/`)**: Interactive Attack-Fail vs Defend-Pass proofs across PII leakage, SQL AST tautologies, HITL TOCTOU drift, multi-agent delegation, and RAG ACL isolation with deterministic SHA-256 flags (`FLAG{NC_L01_...}`) and XSS-safe SVG completion certificates.
- **6 Printable A4-Landscape CxO Industry Pitch Decks (`decks/`)**: 4 Simplified Chinese industry decks (Custom Manufacturing, Medical Device Regional DW, BFSI Cross-Border Finance, Auto Tier-1/OSAT) + 2 Pure-English executive decks (Global CISO Boardroom Deck & Global SI Partner Co-Sell Deck) under strict `script-src 'none'` CSP.
- **Tools v5 Studio (`tools-v5/`)**:
  - **Tool #11**: Enterprise AI Governance Maturity Radar (6 dimensions x 3 controls, monotonic scoring, radar SVG, 90-day Markdown roadmap).
  - **Tool #12**: LLM Privacy & Deployment Cost Comparator (4 architectures grounded in verified latency & PII leakage anchors, CFO/CTO memo export).
- **Tools v6 Studio (`tools-v6/`)**:
  - **Tool #13**: Enterprise RAG ACL & Prompt-Injection Risk Simulator (4 attack vectors, 3 retrieval architectures, XML-valid comparison SVG, YAML policy export).
  - **Tool #14**: 6-Target Governance Policy Compiler Studio (compiles one declarative policy into synchronized `mcp.json`, `gateway-policy.yaml`, `python_guard_config.py`, `nexusclaw_policy_init.h`, `Java17GuardConfig.java`, and `edge-guard-config.ts` with shared SHA-256 policy hash).
- **Tools v7 Studio (`tools-v7/`)**:
  - **Tool #15**: 5-SIEM Detection-as-Code Rule Generator (6 governance threat triggers compiled simultaneously into Splunk SPL, Elastic KQL & ES|QL, Open Sigma YAML mapped to MITRE ATLAS & OWASP, Datadog Log Monitor, and Alibaba Cloud SLS SQL).
  - **Tool #16**: Browser-Local Offline CSV / JSON / Email (`.eml`) / OCR Pre-Model PII Scrubber (RFC-4180 quote/column preservation, valid `JSON.parse()` preservation, statutory checksum validation, BiDi/ZWSP/fullwidth normalization, and word-boundary BOM/SKU protection).
- **Tools v8 Studio (`tools-v8/`)**:
  - **Tool #17**: Claude Code / Cursor / Cline / Codex Shell Guard Hook Builder (4 industry presets simultaneously compiling valid `.claude/settings.json`, `mcp.json`, `shell-guard-policy.json`, and `github-actions-guard.yml`, plus live fail-closed command simulator).
  - **Tool #18**: AI Agent FinOps Denial-of-Wallet (DoW) & Loop Spend Risk Calculator (4 runaway scenarios x 4 model tiers comparing unguarded 48h spend vs `max_steps=50` vs NexusClaw hard cap, exporting XML-valid `700x340` Vector SVG, `finops-budget-breaker.yaml`, and CFO/VP Eng Markdown memo).
- **Tools v9 Studio (`tools-v9/`) — 20-Tool Grand Command Center**:
  - **Tool #19**: Browser / Computer-Use Agent Hidden-DOM & Origin Sandbox Tester (5 presets covering CSS `display:none`/ARIA/HTML-comment smuggling, `169.254.169.254` IMDS SSRF + `document.cookie`, `$80,000` wire-transfer TOCTOU hash tampering, `.env`/CSV upload DLP, and benign ERP workflow preserving screen-reader a11y; exports `browser-guard-policy.json` & `mcp-browser-guard.json`).
  - **Tool #20**: Enterprise AI Governance 90-Day Rollout Master Planner (4 deployment stages including honest `poc_1_2_weeks` Dify/Coze/n8n lightweight banner x 8 polyglot runtimes x 6 orchestrators x 8 jurisdictions x 4 international standards; exports XML-valid `760x360` Vector Timeline SVG, executive Markdown blueprint, and JSON plan).

## Security & Static Hosting Invariants

- Strict CSP meta header on every page (all 26 HTML pages: 20 interactive pages with `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;` and 6 printable CxO decks with `default-src 'self'; script-src 'none'; style-src 'self'; img-src 'self' data:;`).
- Zero external CDN links, zero Google Fonts, zero `<style>` blocks, zero inline `style=`, zero inline `<script>`, zero `on*=` handlers, zero `eval()` / `new Function()`.
- Ready for one-click GitHub Pages deployment via `.github/workflows/deploy-pages.yml`.

## Standalone Quickstart

```bash
# Run full standalone verification suite (CTF + 5-Act Boardroom Demo + 6 CxO Decks + Tools #11-#20 + 26-HTML CSP/DOM/link audit)
npm test

# Preview locally with any static HTTP server (Python stdlib example)
python3 -m http.server 8080
```

## License

Apache License 2.0. See [LICENSE](./LICENSE).
