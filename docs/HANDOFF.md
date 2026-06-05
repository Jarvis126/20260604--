# HANDOFF — 项目续接文档（换账号 / 换会话从这里开始）

> 目的：让任何新的 AI 会话或新同事在不依赖历史聊天记忆的情况下，完整接上本项目。
> 配套阅读顺序：本文件 → `AGENTS.md`（硬约束）→ `docs/PROJECT_CONTEXT.md`（业务背景）→ `docs/CHANGELOG-4B-backend.md`（最近改动流水）。

更新时间：2026-06-05（里程碑 `20260605 - 09:57 ---V 0.1 版本`）

---

## 1. 这是什么项目
多品牌代理 IP 业务的**轻量「成交转化层」MVP 原型**。用一条可演示的最小闭环验证增长价值，解决 PRD 提出的 5 个现状问题（详见 `docs/PROJECT_CONTEXT.md` 与 `docs/06_MVP差距分析报告.md`）。

闭环链路（1–7）：
**场景承接 → 智能选型 → 推荐结果 → 线索提交 → 销售跟进 → 试用诊断 → 数据看板**

## 2. 技术栈
- Nuxt 4 + Vue 3 (`<script setup lang="ts">`) + Nitro 服务端
- Tailwind CSS v4（令牌在 `assets/css/tailwind.css`）+ shadcn-vue + Remix Icon
- 数据层：Nitro `useStorage` 文件存储（`.data/db`，已 gitignore，零外部依赖）
- 测试：Playwright E2E（`tests/e2e/mvp-flow.spec.ts`，当前 23 用例全绿）

## 3. 如何跑起来
```bash
pnpm install
pnpm dev              # 本地开发 http://localhost:3000
pnpm build            # 生产构建（验收必过）
pnpm test:e2e         # E2E（验收必过，23 用例）
node .output/server/index.mjs   # 预览生产构建
```
> 全新克隆后按上面顺序即可复现；`.data/` 会由 `server/plugins/seed.ts` 自动种入演示线索。

## 4. 演示账号 / 角色
登录页 `/login`（也可用右下角「视角切换器」免登录切换）：

| 账号 | 密码 | 角色 | 说明 |
|---|---|---|---|
| demo01 | demo01 | super 全局演示 | **推荐**：贯通全部角色，可走完整 1–7，并有顶部「视角提醒」浮条 |
| sales01 | sales01 | 销售 | 进销售工作台 `/sales/leads` |
| admin01 | admin01 | 运营/管理者 | 进领导大屏 `/admin/overview` |

内部页门禁见 `middleware/auth.global.ts`；`super` 角色放行全部。

## 5. 目录与关键文件地图
- 页面 `pages/`：`index.vue`(首页) / `selection.vue`(选型问卷) / `result.vue`(推荐) / `lead.vue`(线索) / `diagnosis.vue`(诊断) / `dashboard.vue`(看板) / `admin/overview.vue`(领导大屏) / `login.vue` / `scenarios/*`
- 布局 `layouts/`：`default.vue`（前台）/ `admin.vue`（深色大屏）
- 核心逻辑 `composables/`：`useSelectionFlow.ts`（**规则推荐引擎**）/ `useDiagnosis.ts`（规则诊断）/ `useLeadStore.ts`（线索，走服务端 API）/ `useRole.ts`（角色/登录）/ `useTracking.ts`（埋点）
- 服务端 `server/`：`api/leads*`、`api/track.post.ts`、`api/diagnosis*`、`api/auth/*`、`api/dashboard/*`（funnel/quality/diagnosis/attribution/alerts/seo-coverage）、`utils/store.ts`、`utils/auth.ts`、`plugins/seed.ts`、`api/_dev/reset.post.ts`（E2E 重置用）
- 静态数据 `data/`：`scenarios.ts`、`selection-questions.ts`、`diagnosis-tree.ts`、`dashboard-metrics.ts`、`roles.ts`、`prototype-content.ts`
- 类型 `types/`、设计令牌 `assets/css/tailwind.css`、自定义字体 `public/fonts/D-DINExp-Bold.otf`

## 6. 已完成阶段（截至本次）
- **4A**：产品体验闭环（统一 JourneyNav、SEO 承接模块、输入式诊断、销售详情 Drawer、决策看板）
- **4B**：轻量数据层（Nitro 文件存储 + 线索/埋点/反馈/诊断 API + 看板聚合）
- **4C**：角色体验（guest/sales/manager + 右下角视角切换器 + 角色化导航/CTA）
- **4D**：领导大屏 `/admin/overview`（KPI、SEO 承接有效性、漏斗、高意向预警）
- **4E**：登录 + 路由门禁（预置账号 + httpOnly 会话 + 全局中间件）
- **4F**：悬浮面板 Teleport 修复 + 登录页重构 + **全局演示账号 `super` + 视角提醒浮条**

## 7. 已知局限（"机制已通、业务待接"）
- 推荐引擎是前端**硬编码规则**（3 主分支 + 兜底），品牌 A/B/C 为占位，**未接真实产品/库存/配置中台**。
- 诊断是**错误码规则匹配**，不真正连测目标站、不自动修复接入。
- 数据是**演示 + 少量真实混合**，真正验证增长价值需灌入真实流量。
- 多品牌 SEO 只做了"单站承接层 + 承接率度量"，**未治理站群级重复内容/canonical/重定向**（最弱环节）。

## 8. 下一步建议（优先级从高到低）
1. 接真实产品/套餐/库存数据，替换规则引擎里的占位品牌。
2. 引入真实流量与 UTM，跑出真实漏斗，验证「高意向占比」北极星。
3. 打通销售反馈回流，用 `recommendationAccurate/outcome` 校准推荐与分级。
4. 针对多品牌 SEO 站群给出内容去重 + canonical + 统一承接的治理方案。
5. 如需正式上线，再评估替换文件存储为正式 DB（接口已按可平滑迁移设计）。

## 9. 换账号 / 换会话操作提示
- 本项目所有上下文都在仓库内（代码 + 本文 + `AGENTS.md` + `docs/*`），不依赖云端聊天记录。
- 新会话第一句建议：**「请先阅读 `docs/HANDOFF.md` 和 `AGENTS.md` 再继续」**。
- 若换了机器：先 `git clone` 远程仓库，再按第 3 节跑起来。
- MCP（Figma 等）在新账号可能需重新授权。
