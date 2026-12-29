# Deck 04 讲稿大纲：汽车 Tier-1 与半导体封测 OSAT——ECN/良率数仓隔离与私有化气隙交付 CxO 提案

> **配套印刷版 HTML**：[`deck-04-auto-tier1-osat-zh.html`](./deck-04-auto-tier1-osat-zh.html)（A4 横版 · 严格 CSP `script-src 'none'` · 8 页）  
> **目标听众**：汽车 Tier-1 零部件制造与半导体 OSAT 封测企业 CTO、CIO、CISO、质量（QMS）与良率工程（PE/YE）负责人

---

## Slide 1：封面与核心实证指标
- **核心立意**：汽车 Tier-1 面对多家主机厂（OEM）的 IATF 16949 与 NDA 审厂，半导体 OSAT 面对数十家 Fabless 客户的物理级良率隔离红线——任何一次跨客户串单或产线误锁批都是一票否决级事故。
- **核心数字锚点**：
  - `692,720 ops/s` 纯 C11 零依赖原生内核吞吐（`p50 1.250 µs`，产物约 103 KB）
  - `98.63%` FLG-13 检索前 SQL ACL 攻击阻断率（合法查询跨租户泄露 `0.00%`）
  - `100.0%` 七语言 `21,000` 次差分实测零差异（全栈 0 第三方运行时依赖）
  - `100.00%` FLG-15 `.xlsx` 良率/拆单表完好与 `31,886/31,886` 工业编码零损

## Slide 2：客观适用边界与三大审厂一票否决项
- **先讲边界**：1–2 周内部概念原型（POC）或单客户无隔离公开操作手册问答，用 **Dify / Coze / n8n** 上线更快；当涉及纯内网气隙、多 OEM 8D 报告、多 Fabless 良率数仓与 MES 锁批/ECN 写回时，再部署确定性私有化内核。
- **三大死穴**：扁平向量库跨客户串单（FLG-13 实测合法查询意外串单率 `70.80%`）、良率宽表 `SELECT *`/标量恒真式暴露工时成本与模具底价、无 ETag 门禁误触 `HOLD_WAFER_LOT` 或 ECN 停线。

## Slide 3：纯内网气隙私有化双层隔离架构
- 重点讲解 SVG 气隙虚线框：零公网调用、零第三方云依赖、离线 SHA-256 验签；三柱控制面（检索前 SQL ACL + 良率 SQL AST 墙 + MES/ECN 写门禁）+ 厂区本地 vLLM/Ollama + 数据库 `FORCE RLS` + 研发编码沙盒与算力熔断。

## Slide 4：8D/PPAP 防串单、良率数仓防穿透与 Excel 报表零损
- 用实测表回应质量与 IT 负责人关切：
  - 调岗/离职实时吊销（FLG-13 R3）：`98.92%` 拦截过期向量（后置过滤为 `0.00%`）。
  - 引文密码学签名（R5）：`98.77%` 防伪造；跨切片拼接防套取（R6）：`98.33%` 阻断。
  - 良率数仓：`99.69%` AST F1 + 视图 0 行泄露；`.xlsx` 良率报表 `100.00%` 完好、Wafer Lot / Part No 零误杀。

## Slide 5：气隙零依赖交付与七语言 100% 差分一致
- 解决厂区异构系统治理碎片化：C11（`692,720 ops/s`）、Swift 6.2（`209,968.2 ops/s`）、Java 17/Spring、Python 3、Edge TS、PHP 8、Ruby 在 3,000 对抗向量上达成 `21/21` 两两 `100.0%` 一致、`0` 崩溃。
- 说明离线包 `verify-offline-bundle.sh` 验签与 C11 `-Wall -Wextra -Werror` 离线构建流程。

## Slide 6：研发编码 Agent Shell 沙盒与无人值守算力熔断
- 结合 Tools v8 两大新工具落地到制造研发场景：
  - **Tool #17**：一键生成 `.claude/settings.json`、`mcp.json`、`shell-guard-policy.json`（含 `Strict Air-Gapped Enclave` 预设）和 `github-actions-guard.yml`，挡住 `rm -rf /` 与密钥外泄。
  - **Tool #18**：核算无人值守周末 48 小时异常循环算力风险，导出 `finops-budget-breaker.yaml` 防止打满厂区私有 GPU 推理队列。

## Slide 7：14 天厂区隔离 VPC 交付路线与客户审厂证据包
- 按 4 个阶段展示从离线包验签、双客户视图与 RLS、MES/ECN 回滚演练到 IATF 16949 / NDA 审厂证据包交付的完整里程碑。

## Slide 8：诚实残余边界与三步启动清单
- 明确三条工程边界：不替代底层 PLC 硬联锁与数据库原生 RLS；人工误标公开密级文档（FLG-13 1.38% 残余边界）需配合定密流程；加密 CAD/纯图扫描件需内网前置解密/OCR。
- 引导客户现场用 Tool #17 导出气隙编码防护策略、用 Tool #18 核定 GPU/Token 预算上限。
