# 阶段 4B 变更记录 · 轻量数据底座（让价值可汇报 + 多用户共享）

> 目标：把"纯前台演示闭环"升级为"可度量、可跨设备共享的成交转化层"。
> 红线：不做完整 CRM / 支付 / 订单 / 多语言 / 真实 AI / 完整权限；只新增**轻量服务端数据底座**（Nitro 内置 `useStorage`，文件系统驱动，零新增三方依赖）。
> 记法：每条改动标注「时间 · 功能 · 范围（影响文件/接口）」。

---

## 总览

| 阶段 | 内容 | 状态 |
|---|---|---|
| P1 | 服务端数据底座 + 核心线索/埋点接口 | 进行中 |
| P2 | 前端埋点 + 线索改服务端持久化（跨设备） | 待开始 |
| P3 | 销售反馈持久化 + 工作台状态 | 待开始 |
| P4 | 诊断记录 + 看板接真实聚合数据 | 待开始 |
| P5（延后） | 内部页轻量访问隔离（access code） | 暂不做（会破坏现有免登录路由测试） |

**技术选型**：服务端数据底座采用 Nitro 内置 `useStorage('db')` + `fs` 驱动（数据落 `.data/db`，已加入 `.gitignore`）。`unstorage` 随 Nitro 自带，**不新增任何 npm 依赖**；后续如需 SQL 可平滑迁移到 db0/Drizzle。

**验收**：`pnpm build` 通过；`pnpm test:e2e` 18 项全部通过；未新增三方依赖；未扩展业务范围；保留全部 `data-testid`。

---

## 变更明细

### 2026-06-04 11:10 · P1 · 文档与计划
- 功能：建立本变更记录文档；确定采用 `useStorage` 文件存储作为数据底座。
- 范围：`docs/CHANGELOG-4B-backend.md`（新增）。

### 2026-06-04 11:20 · P1 · 类型扩展与新增
- 功能：为线索新增持久化字段（状态/认领/来源/演示标记）；新增埋点、销售反馈、诊断记录、看板聚合的类型。
- 范围：
  - `types/lead.ts`：新增 `LeadStatus` / `LeadSource`，`Lead` 增加 `status` `assignedTo` `source` `seed`，新增 `leadStatusLabels`。
  - `types/tracking.ts`（新增）：`TrackEventType` / `TrackEvent` / `TrackEventInput`。
  - `types/feedback.ts`（新增）：`SalesFeedback` / `FeedbackOutcome` / `SalesFeedbackInput`。
  - `types/diagnosis-record.ts`（新增）：`DiagnosisRecord` / `DiagnosisResolution`。
  - `types/dashboard.ts`（新增）：漏斗/归因/诊断/质量响应类型。

### 2026-06-04 11:30 · P1 · 服务端数据底座
- 功能：基于 Nitro `useStorage` 的轻量集合存储；启动时注入演示种子线索；配置 fs 持久化。
- 范围：
  - `nuxt.config.ts`：新增 `nitro.storage/devStorage` 的 `db` fs 驱动（`.data/db`）。
  - `.gitignore`：忽略 `.data`。
  - `server/utils/store.ts`（新增）：`listDocs/getDoc/setDoc/removeDoc/clearCollection`、`genId`、统一 `ok/fail` 响应。
  - `server/plugins/seed.ts`（新增）：启动确保 `mock-001/002/003` 演示线索存在（`seed:true`，不计入真实统计）。

### 2026-06-04 11:40 · P1 · 核心线索/埋点接口
- 功能：埋点上报、线索读写、线索详情与状态更新。
- 范围（均为新增）：
  - `server/api/track.post.ts`：埋点上报。
  - `server/api/leads.get.ts`：线索列表（真实优先、演示在后；支持 status/scenario/assignedTo 过滤）。
  - `server/api/leads.post.ts`：提交线索入库（替代 localStorage）。
  - `server/api/leads/[id].get.ts`：线索详情。
  - `server/api/leads/[id].patch.ts`：更新状态 / 认领。

### 2026-06-04 11:50 · P3/P4 · 反馈/诊断/看板/重置接口
- 功能：销售反馈持久化、诊断记录与解决标记、看板聚合查询、dev 重置。
- 范围（均为新增）：
  - `server/api/leads/[id]/feedback.post.ts`：销售反馈入库（标签推导「推荐准确/成交」，同步推进线索状态）。
  - `server/api/leads/[id]/feedback.get.ts`：按线索查询反馈。
  - `server/api/diagnosis.post.ts`：诊断记录入库。
  - `server/api/diagnosis/[id].patch.ts`：标记自助解决 / 转人工。
  - `server/api/dashboard/funnel.get.ts`：真实成交漏斗（事件+线索+诊断；演示基线兜底）。
  - `server/api/dashboard/quality.get.ts`：高意向占比 + 反馈覆盖 + 推荐准确率。
  - `server/api/dashboard/diagnosis.get.ts`：诊断 Top 问题 + 自助解决率。
  - `server/api/dashboard/attribution.get.ts`：按场景/关键词的转化归因。
  - `server/api/_dev/reset.post.ts`：仅 dev 可用，清空真实数据并重置种子（供 E2E）。

### 2026-06-04 12:00 · P2 · 前端埋点与线索改服务端
- 功能：匿名会话埋点、来源捕获、线索读写改走服务端（跨设备共享）。
- 范围：
  - `composables/useTracking.ts`（新增）：`sessionId`（cookie）、`source`、`track()` fire-and-forget。
  - `plugins/tracking.client.ts`（新增）：捕获 utm/referrer；首屏 + 路由变化上报 `page_view`/`scenario_view`。
  - `composables/useLeadStore.ts`（改造）：localStorage → `$fetch('/api/leads')`；新增 `updateLead/submitFeedback/refresh`；`realLeadStats` 排除 `seed`；保留原对外 API。

### 2026-06-04 12:10 · P2 · 链路页接入埋点
- 功能：在选型/推荐/线索页埋点关键事件。
- 范围：
  - `pages/selection.vue`：`selection_start`（进入）、`selection_complete`（生成推荐）；"Mock output" 文案改为"规则推荐"。
  - `pages/result.vue`：`result_view`。
  - `pages/lead.vue`：`lead_submit`；提交带 `source`；成功提示与数据来源文案改为"保存到服务端，销售可跨设备查看"。

### 2026-06-04 12:20 · P3 · 销售工作台反馈持久化
- 功能：销售反馈/备注落库、认领线索、查看与复制话术埋点。
- 范围：
  - `pages/sales/leads/index.vue`：抽屉内反馈标签+备注 → `submitFeedback`，显示"反馈已保存"；新增"认领线索"；`sales_view`/`script_copy`/`sales_feedback` 埋点；展示线索状态。
  - `pages/sales/leads/[id].vue`：兜底页反馈同样持久化；文案更新。

### 2026-06-04 12:30 · P4 · 诊断记录与决策看板接真实数据
- 功能：诊断记录入库 + 自助解决/转人工标记；看板漏斗/质量/诊断接服务端聚合。
- 范围：
  - `pages/diagnosis.vue`：诊断后 `POST /api/diagnosis`；新增"已自助解决/仍需转人工"按钮 → `PATCH`；`diagnosis_run`/`diagnosis_resolved`/`diagnosis_escalated` 埋点；数据来源文案更新。
  - `pages/dashboard.vue`：`useAsyncData` 拉取 `funnel/quality/diagnosis`；漏斗真实/演示自动切换并标注；诊断分布显示自助解决率；结论引用推荐准确率；决策文案对齐服务端持久化现状。
  - `data/dashboard-metrics.ts`：保留为演示基线/兜底来源。

### 2026-06-04 12:40 · 验收 · E2E 与构建
- 功能：保证测试隔离与回归通过。
- 范围：
  - `tests/e2e/mvp-flow.spec.ts`：`beforeEach` 增加 `POST /api/_dev/reset`（服务端数据隔离）。
  - 结果：`pnpm build` ✅；`pnpm test:e2e` 18/18 ✅。

---

## 接口清单（阶段 4B 新增）

| 方法 | 路径 | 用途 |
|---|---|---|
| POST | `/api/track` | 埋点上报 |
| GET | `/api/leads` | 线索列表（销售工作台，跨设备） |
| POST | `/api/leads` | 提交线索入库 |
| GET | `/api/leads/:id` | 线索详情 |
| PATCH | `/api/leads/:id` | 状态/认领 |
| POST | `/api/leads/:id/feedback` | 销售反馈入库 |
| GET | `/api/leads/:id/feedback` | 线索反馈列表 |
| POST | `/api/diagnosis` | 诊断记录入库 |
| PATCH | `/api/diagnosis/:id` | 自助解决/转人工标记 |
| GET | `/api/dashboard/funnel` | 真实成交漏斗 |
| GET | `/api/dashboard/quality` | 线索质量/推荐准确率 |
| GET | `/api/dashboard/diagnosis` | 诊断 Top + 自助解决率 |
| GET | `/api/dashboard/attribution` | 场景/关键词归因 |
| POST | `/api/_dev/reset` | 仅 dev：重置数据（E2E 用） |

## 数据模型（集合 / key 前缀）

- `leads:<id>` — 线索（含 status/assignedTo/source/seed）
- `events:<id>` — 埋点事件流
- `feedback:<leadId>:<id>` — 销售反馈
- `diagnosis:<id>` — 诊断记录

## 如何体验

1. 提交一条线索（选型 → 推荐 → 提交线索），换一个浏览器/设备打开 `/sales/leads` 也能看到（服务端共享）。
2. 在销售抽屉里选反馈标签、写备注、保存 → `/dashboard` 的"推荐准确率"会随之变化。
3. `/diagnosis` 诊断后点"已自助解决/仍需转人工" → 看板"自助解决率"与诊断分布更新。
4. `/dashboard` 漏斗会在产生真实事件后从"演示数据"切换为"真实数据"。

## 仍未做（遵守 MVP 红线）

真实 AI、支付/订单、完整 CRM、多语言站、完整账号权限。当前为文件存储，大流量需迁移到正式数据库。

---

# 阶段 4C/4D/4E · 多角色体验 + 领导大屏 + 登录门禁

> 目标延伸：解决"过度依赖销售/SEO 内耗/选型困难/测试阻碍"之外，补上**管理者价值视角**与**多角色界面**。
> 红线不变：轻量登录（预置账号 + httpOnly 会话），不做注册/OAuth/复杂 RBAC/支付。

## 验收
`pnpm build` ✅；`pnpm test:e2e` **23/23** ✅（新增 3 项角色与门禁测试）。

## 变更明细

### 2026-06-04 13:10 · 4C · 角色体系与视角切换
- 功能：三角色（访客/销售/运营管理者）；右下角悬浮"视角切换器"（展开/收起、免登录切换、切换后跳对应首页）；导航/CTA 按角色变化；顶部显示当前角色与身份。
- 范围：
  - `types/role.ts`（新增）：`Role`/`SessionUser`/`roleLabels`/`roleDescriptions`/`roleHome`。
  - `data/roles.ts`（新增）：`roleNav`/`roleCta`。
  - `composables/useRole.ts`（新增）：有效角色 = 演示视角 ?? 登录会话 ?? 访客；`login/logout/setDemoRole`。
  - `components/common/FloatingRolePanel.vue`（新增）：悬浮卡片，`role-fab`/`role-panel`/`role-switch-*` testid。
  - `layouts/default.vue`（改造）：角色化导航 + 角色徽标 + 登录/退出 + 挂载悬浮面板 + 页脚文案对齐服务端存储。

### 2026-06-04 13:20 · 4E · 轻量登录与门禁
- 功能：预置账号登录（账号决定角色），httpOnly 会话；内部页路由门禁；访客访问受限页跳登录。
- 范围：
  - `server/utils/auth.ts`（新增）：预置账号（`sales01/sales02/admin01`）、会话读写。
  - `server/api/auth/login.post.ts`、`logout.post.ts`、`me.get.ts`（新增）。
  - `pages/login.vue`（新增）：登录表单 + 一键填充体验账号；`login-username/password/submit/error` testid。
  - `middleware/auth.global.ts`（新增）：`/admin`→manager、`/dashboard`→manager、`/sales`→sales|manager；演示视角 cookie 在内部验证版被接受（生产应仅信任会话）。

### 2026-06-04 13:35 · 4D · 领导决策大屏
- 功能：管理者全局可视化大屏：核心 KPI、SEO 场景承接有效性、成交漏斗、**高意向跟进预警**（高意向未成单=橙色，已判定流失/无效=红色）。
- 范围：
  - `types/dashboard.ts`（扩展）：`AlertItem/AlertsResponse`、`SeoCoverageRow/SeoCoverageResponse`。
  - `server/api/dashboard/alerts.get.ts`（新增）：高意向跟进覆盖率 + 预警列表（橙/红分级）。
  - `server/api/dashboard/seo-coverage.get.ts`（新增）：各场景 访问→选型→线索 承接率 + 健康度。
  - `layouts/admin.vue`（新增）：深色大屏布局 + 实时时钟。
  - `pages/admin/overview.vue`（新增）：大屏页（`overview-kpis`/`overview-alerts` testid）。

### 2026-06-04 13:45 · 验收 · E2E
- 范围：`tests/e2e/mvp-flow.spec.ts`：核心路由加 `/login`、`/admin/overview`，受保护路由用演示视角 cookie 授权；新增"访客被拦截到登录""演示切换解锁大屏""销售账号登录进工作台"3 项；`pnpm build` + `pnpm test:e2e` 23/23 通过。

## 新增接口（4C–4E）

| 方法 | 路径 | 用途 |
|---|---|---|
| POST | `/api/auth/login` | 账号登录（预置账号） |
| POST | `/api/auth/logout` | 退出登录 |
| GET | `/api/auth/me` | 当前会话 |
| GET | `/api/dashboard/alerts` | 高意向跟进覆盖率 + 橙/红预警 |
| GET | `/api/dashboard/seo-coverage` | SEO 场景承接有效性 |

## 角色与入口

| 角色 | 进入方式 | 默认落地 | 可见 |
|---|---|---|---|
| 访客 | 默认 / 切换器 | `/` | 场景/选型/诊断（前台） |
| 销售 | `sales01` 登录 / 切换器 | `/sales/leads` | 销售工作台 + 选型/诊断 |
| 运营/管理者 | `admin01` 登录 / 切换器 | `/admin/overview` | 领导大屏 + 看板 + 工作台 |

预置账号：`sales01/sales01`、`sales02/sales02`、`admin01/admin01`。
体验提示：右下角"视角切换器"可免登录切换，快速演示三种角色界面（内部验证版）。
