# Security Policy — nexusclaw-ai-security-ctf

## Supported Versions

| Component | Supported Version | Status |
| --- | --- | --- |
| `12-Level Bilingual AI Security CTF (ctf-en/ & ctf/)` | `1.3.x` | Supported |
| `5-Act Offline Executive Boardroom Live Demo (boardroom-demo-en/ & boardroom-demo/)` | `1.3.x` | Supported |
| `6 Printable A4-Landscape CxO Industry Pitch Decks (decks/)` | `1.3.x` | Supported |
| `Tools v5 Studio (Tool #11 Maturity Radar & Tool #12 Cost Comparator)` | `1.3.x` | Supported |
| `Tools v6 Studio (Tool #13 RAG ACL Simulator & Tool #14 Policy Compiler)` | `1.3.x` | Supported |
| `Tools v7 Studio (Tool #15 5-SIEM Rule Generator & Tool #16 Browser CSV/JSON/EML Scrubber)` | `1.3.x` | Supported |
| `Tools v8 Studio (Tool #17 Coding-Agent Hook Builder & Tool #18 FinOps DoW Calculator)` | `1.3.x` | Supported |
| `Tools v9 Studio (Tool #19 Browser-Agent DOM Guard Tester & Tool #20 90-Day Rollout Master Planner)` | `1.3.x` | Supported |

## Reporting a Vulnerability

Please **do not** report security vulnerabilities (such as PII redaction escapes, SQL AST firewall bypasses, capability attenuation breaks, ACL leaks, or hash-chain collisions) in public GitHub issues.

Report them confidentially via one of the following channels:

1. **GitHub Security Advisories:** Use this repository's private "Report a vulnerability" workflow.
2. **Email:** Send a report to `security@nexusclaw.cn` with subject prefix `[SECURITY][nexusclaw-ai-security-ctf]`.

### What to Include

- Affected component and exact release tag or commit SHA.
- Minimal reproducible synthetic test vector demonstrating the bypass (never submit real customer PII).
- Expected security invariant vs observed result.
- Output of local verification command (`npm test`).

## Disclosure Timeline

- **Acknowledgment:** Within 2 business days.
- **Triage & Severity Classification:** Within 5 business days.
- **Patch & Permanent Regression Test:** Target 14 days for high/critical issues; confirmed bypasses are added as deterministic regression tests prior to public disclosure.

## Operational Security Boundaries

These open-source modules enforce deterministic application-layer governance invariants. In production enterprise environments, pair them with network egress controls, least-privilege database roles, KMS-backed key management, and durable WORM audit storage.
