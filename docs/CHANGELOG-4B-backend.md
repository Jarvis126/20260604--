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

---

## 阶段 5B/5C/5D · 视觉体验优化（不改功能）

> 红线：仅优化视觉 / 交互 / 动画与 SEO 头信息，不改业务逻辑、不动数据结构与接口、不增删 `data-testid`。

### 2026-06-04 15:30 · 导航与品牌 · 4 项快速修正
- 范围：`components/common/RoleContextBanner.vue`：全局演示「视角提醒」浮条由顶部居中改为**底部居中**（`top-3` → `bottom-5`，进场位移方向同步反向），避免遮挡导航栏。
- 范围：`data/roles.ts` + `layouts/default.vue`：`NavItem` 新增 `children` 字段；访客导航把「跨境电商 / 爬虫 / 国内企业」3 个 tab 收纳为**「业务场景」下拉**（hover/focus 展开，移动端自动展平为平铺链接）。
- 范围：`layouts/default.vue`（页头/页脚）、`layouts/admin.vue`（大屏页头，深色用白底 chip 包裹）：用 **AgentPilot** logo（`public/agentpilot-logo.png`）替换原「MVP / 多品牌代理智能成交」字标。
- 范围：`layouts/default.vue`：移除顶部右侧重复的主 CTA（访客的「免费选型」与导航「智能选型」重复）；未登录态保留「登录」（改为描边按钮）。

### 2026-06-04 15:40 · 5B · 前台进场动画铺开
- 新增：`plugins/reveal.ts`（**通用插件**，含 `getSSRProps`，SSR 安全）+ `assets/css/tailwind.css` 的 `.reveal-up` 工具类；提供 `v-reveal` 指令（IntersectionObserver 滚动淡入上浮，支持 `v-reveal="延迟ms"` 错位 stagger，`prefers-reduced-motion` 与无 JS 自动降级为直接显示）。
- 范围：`pages/index.vue`（场景卡片错位入场、各 section 标题/内容渐显）、`components/scenario/Page.vue`（Hero 加 Aurora 流光、各卡片错位入场）、`pages/result.vue` / `pages/lead.vue` / `pages/diagnosis.vue`（主区块渐显）。指令只加 class，不改 DOM 结构与逻辑。

### 2026-06-04 15:45 · 5C · 领导大屏炫化
- 范围：`pages/admin/overview.vue`：KPI 卡片错位入场 + 悬浮青色光晕；成交漏斗条加「流光扫过」动画（表达数据流动）；SEO/漏斗/预警区块入场编排。新增 scoped `@keyframes cockpit-shine`，`prefers-reduced-motion` 下关闭。

### 2026-06-04 15:50 · 5D · 技术 SEO
- 新增：`app.vue`（`htmlAttrs lang=zh-CN`、`titleTemplate`、默认 description / OG / Twitter card、favicon）。
- 新增：`server/routes/robots.txt.ts`、`server/routes/sitemap.xml.ts`（营销页可收录、内部页 Disallow；sitemap 含首页/3 个场景页/选型/诊断）。
- 范围：`nuxt.config.ts` 增 `public.siteUrl`（`NUXT_PUBLIC_SITE_URL` 可覆盖，供 canonical / sitemap）。
- 范围：`pages/index.vue`（WebSite JSON-LD + canonical）、`components/scenario/Page.vue`（按场景数据生成 title/description/keywords + FAQPage JSON-LD + canonical）、`pages/selection.vue` / `pages/diagnosis.vue`（公开页 title+description，可收录）；`pages/login|result|lead|dashboard|admin/overview|sales/leads/*`（内部页 `robots: noindex,nofollow`）。

### 2026-06-04 15:55 · 验收
- `pnpm build` 通过；`pnpm test:e2e` **23/23 通过**；dev 实测 `/`、`/scenarios/*`、`/selection` 返回 200，`/admin/*` 未授权 302，`/robots.txt`、`/sitemap.xml` 返回 200。
- 修复：`v-reveal` 初版为 `.client` 插件导致 SSR「Failed to resolve directive」→ 首页/场景页 500；改为通用插件 + `getSSRProps` 后解决。

---

## 阶段 5E · 首页品牌官网式重构（仅视觉/文案，不改功能）

### 2026-06-04 16:05 · 顶栏与下拉修复
- 范围：`layouts/default.vue`：顶部 logo 放大（`h-7/md:h-8` → `h-9/md:h-11`）。
- 范围：`layouts/default.vue` + `assets/css/tailwind.css`：「业务场景」下拉由 hover 改为**点击展开**（点击外部 / Esc / 路由变化关闭），并修复遮挡——根因是全局 `.app-shell > * { z-index:1 }` 把顶栏层级压到 1，导致 Hero 盖住下拉；新增 `.app-shell > header { z-index:50 }` 抬升顶栏（同时缓解 AGENTS 记录的浮层错位问题）。

### 2026-06-04 16:20 · 首页重构（pages/index.vue 全量重写）
- Hero：新增副标题 / 说明 / 强调语（高亮条），右侧由「数字卡」改为**成交闭环预览卡**（7 步链路 + 高意向占比 41% / 选型完成率 68%，标注「内部验证演示数据」）；CTA 升级为 立即体验智能选型 / 查看成交闭环（锚点）/ 体验试用诊断。保留 `data-testid="home-start-selection"`。
- 新增模块：①为什么需要这套系统（5 痛点卡）②为什么选择这套系统（4 优势卡）③系统核心价值（4 价值卡，对用户/销售/运营/管理者）④SEO 场景承接左右对比（传统 vs 系统 + 结论收口）。
- 优化模块：⑤完整成交闭环（7 步文案升级，改 `data/prototype-content.ts` 的 `mvpFlow` 描述与 metric）⑥三个首期验证场景改为「业务验证卡」（典型用户 / 主要需求 / 系统验证价值）⑦当前阶段验证边界（产品策略式：重点验证 6 项 + 后续再纳入 8 项，去免责声明腔）。
- 底部强 CTA：深蓝渐变 `cta-band` + Aurora 流光，加大标题与按钮，品牌官网式收口。

### 2026-06-04 16:25 · 品牌式页脚
- 新增：`components/common/SiteFooter.vue`（深色 `#0b1430`）：左侧品牌（AgentPilot logo + 系统名 + 一句话 + 价值说明）、系统能力 / 业务场景 / 产品价值三组导航、右侧「开始体验」行动盒（立即体验 / 查看演示）、底部产品策略说明。`layouts/default.vue` 用其替换原简版 footer（全站默认布局共用）。

### 2026-06-04 16:30 · 验收
- `pnpm build` 通过；`pnpm test:e2e` **23/23 通过**；dev 实测首页 200、下拉点击展开不再被遮挡、各模块滚动进场正常。未引入 Element Plus 或新依赖，未改业务逻辑 / 数据结构 / 接口 / `data-testid`。

---

## 阶段 6 · 从「流程型原型」升级为「多品牌决策系统」（接真实知识库）

> 依据：`02 项目文档/6:4 业务贴合度分析与数据建设建议.docx` + `6:4 推荐结果页…md` + MVP PRD。
> 经用户确认范围：本轮做 P0（数据层 + 推荐结果页 + 销售方案页 + 看板），并同意按真实知识库重写推荐逻辑（替换占位「品牌 A/B/C」）。销售部门路由暂以贴合度文档转述搭草稿，待「公司销售规划」截图最终校准。

### 2026-06-04 18:xx · 数据层：接入真实产品知识库
- 新增 `data/recommendation-rules.ts`：把 `docs/product-knowledge`（首轮官网抓取）+ 贴合度分析整理成 3 个 MVP 场景的「场景规则包」（品牌对比 / 销售承接路由 / 需确认问题 / 可信度 / 帮助文档）。真实品牌：IPIPGO、LoongProxy、OkeyProxy、神龙海外/HTTP/IP、光络云、天启、全民。
- 新增 `data/knowledge-base.ts`：知识库健康度摘要（品牌/产品数、价格/并发/试用缺失、规则需确认数）。
- 扩展 `types/recommendation.ts`：`RecommendationResult` 增加 `brandComparison / salesRouting / confirmQuestions / confidence / needHumanReview / conflictNote / helpDocUrl`；`RecommendationPlan` 增加 `priceHint / confidence`。

### 2026-06-04 18:xx · 推荐引擎重写（composables/useSelectionFlow.ts）
- 用真实品牌/产品替换占位「品牌 A/B/C」「通用测试代理方案」。tiktok→IPIPGO TikTok 专线/独享静态（备选 LoongProxy 优质静态 ISP，不推荐 神龙IP 动态高级套餐）；crawler→神龙海外动态住宅（按需求出 光络云 SERP API / 神龙HTTP 国内短效）；domestic→神龙HTTP 固定IP（备选 天启 企业独享）。
- 新增答案冲突检测（如 TikTok 选「低成本测试」但未选稳定）；附 `brandComparison / salesRouting / confirmQuestions / confidence / needHumanReview(=true)`。

### 2026-06-04 18:xx · 推荐结果页（pages/result.vue）
- 新增：内部验证版 + 可信度徽标、答案冲突提示卡、首选方案加「参考价格（缺失显示需销售确认）」、**多品牌对比表「为什么不是其他品牌」**（`result-brand-comparison`）、**销售承接建议**（承接部门 + 需确认问题，`result-sales-routing`）。保留全部既有 `data-testid`。

### 2026-06-04 18:xx · 销售方案页（pages/sales/leads/[id].vue）
- 改成「销售接单工作台」：系统推荐含品牌名 + 可信度 + 内部验证版提示 + 冲突提示；新增**销售承接建议卡**（承接部门 / 需确认问题 / 多品牌判断徽标，`sales-routing`）。

### 2026-06-04 18:xx · 数据看板（pages/dashboard.vue）
- 新增「C · 品牌维度」（各品牌在场景规则中的首选/备选覆盖）与「C · 知识库健康度」（产品/规则完整度，含需销售确认规则数）。

### 2026-06-04 18:xx · 验收（P0）
- `pnpm build` 通过；`pnpm test:e2e` **23/23 通过**（同步更新 3 条断言里的旧产品名为真实产品名，`data-testid` 未动）。未引入新依赖；销售部门路由待截图校准。

---

## 阶段 6（续）· P1 问卷/场景页 + 内部知识库页 + 销售路由校准（一次性补齐）

> 依据用户「全部一起做完」+「公司销售规划」组织架构截图（小西科技集团 · 代理业务销售部）。

### 2026-06-04 19:xx · 销售路由按真实组织校准
- 新增 `data/sales-routing.ts`：品牌→销售部门映射（神龙线→神龙销售部；光年线→光年销售部；海外线→出海商务部；TK→TK 销售部；SERP→SERP API 销售部；区域：华东/华北/华南/西南）。
- `data/recommendation-rules.ts`：4 个场景的 `salesRouting.department` 改为真实部门组合，移除「待确认」措辞。

### 2026-06-04 19:xx · 问卷页补 2 道关键题（7→9 题）
- `data/selection-questions.ts` 新增 `ipUsage`（IP 使用方式：固定/轮换/地区精准/需销售判断，order 4）与 `trialExperience`（既往试用失败经历，order 9）；`types/selection.ts` 同步字段。
- `composables/useSelectionFlow.ts`：`ipUsage=rotate` 触发 TikTok 冲突提示；`trialExperience` 非「还没试过」时追加风险项供销售优先排查。`pages/selection.vue` 文案 7→9。
- `tests/e2e/mvp-flow.spec.ts`：选型助手补答 2 道新题（顺序对齐）。

### 2026-06-04 19:xx · 场景页升级为「选型入口」
- `components/scenario/Page.vue` 新增「常见误选」（`scenario-common-mistakes`）与「本场景品牌候选池」（`scenario-brand-pool`，复用 sceneRulePacks 品牌判断 + 承接销售线）。

### 2026-06-04 19:xx · 新增 3 个内部页（manager 门禁）
- `pages/admin/knowledge.vue`（产品知识库：健康度 + 品牌目录）、`pages/admin/rules.vue`（推荐规则：场景规则包/品牌判断/路由/需确认问题/可信度）、`pages/admin/missing-data.vue`（字段级缺失 + 数据冲突）。
- `data/knowledge-base.ts` 扩展 `brandCatalog / missingDataItems / dataConflicts`。
- `data/roles.ts`：manager 与 super 导航新增「知识库」二级菜单（产品知识库/推荐规则/缺失数据）。

### 2026-06-04 19:xx · 验收（P1 + 内部页）
- `pnpm build` 通过；`pnpm test:e2e` **23/23 通过**。未引入新依赖、未改既有业务接口与 `data-testid`。

---

## 阶段 6（续）· 品牌 Logo 展示 + 选型键盘 Enter

### 2026-06-04 20:xx · 品牌以 Logo 展示（方便销售分辨）
- 新增 `public/images/brands/*`：抓取 10 个品牌官网站标（IPIPGO / LoongProxy / OkeyProxy / 神龙海外 / 神龙IP / 神龙HTTP / 国内·海外光络云 / 天启 / 全民）。
- 新增 `data/brand-logos.ts`（品牌名→logo 解析，按「海外光络云>光络云」「神龙海外>神龙IP/HTTP」顺序避免子串误命中）+ `components/common/BrandLogo.vue`（logo 方块 + 名称，未识别降级为字母占位，「—」纯文本）。
- 接入所有出现品牌处：场景页品牌候选池、推荐结果页（首选/备选/推荐品牌/多品牌对比表）、销售接单工作台（首选/备选/多品牌判断）、看板品牌维度、内部「产品知识库」「推荐规则」表格。

### 2026-06-04 20:xx · 智能选型支持键盘 Enter 下一步
- `pages/selection.vue`：监听 window keydown，选中选项后按 Enter 进入下一步 / 查看结果（聚焦按钮/链接/文本域时不拦截）；按钮区加 `Enter` 提示。
- 提交线索页 `pages/lead.vue` 本就是 `<form @submit.prevent>` + `type="submit"`，输入框内 Enter 已可提交，无需改动。

### 2026-06-04 20:xx · 验收
- `pnpm build` 通过；`pnpm test:e2e` **23/23 通过**（角色面板切换为既有 hydration 偶发抖动，干净复跑通过）。未引入新依赖、未改 `data-testid`。

---

### 2026-06-04 21:xx · 最小 MVP 打磨（7 点，提升可信度与销售可用性）
> 原则：不改路由、不重构组件、不引入新依赖与 DB，复用既有 UI / 类型 / `useStorage` 存储。

- **推荐结论卡片（`pages/result.vue`）**：顶部新增醒目「推荐结论」一句话总结（品牌/产品线 + 场景/地区/关注点，字段缺失有兜底）+ 两个 CTA（提交线索 / 查看试用诊断）。
- **命中规则说明（`pages/result.vue`）**：新增「为什么推荐这个方案」模块，左列「命中条件」（从选型答案还原，适配所有场景），右列「排除原因」（不推荐类型 + 多品牌对比中被排除品牌 + 需求矛盾），无排除项有空状态。
- **一键复制微信话术（`pages/sales/leads/index.vue`）**：抽屉内复制按钮（既有 clipboard，复制后短暂变「已复制话术」）保留并确认可用。
- **推荐反馈 + 跟进状态（销售抽屉 + 列表）**：新增 `recommendationFeedback`(accurate/partial/inaccurate) 与 `followUpStatus`(pending/contacted/trial/won/lost) 字段；抽屉两条独立轴点击即持久化（推荐反馈同步喂看板「推荐准确率」，跟进状态自动映射 `LeadStatus` 保持大屏预警一致）；列表新增「反馈 / 跟进」列标签。涉及 `types/lead.ts`、`data/sales-feedback.ts`(新)、`server/api/leads/[id].patch.ts`、`composables/useLeadStore.ts`。
- **缺失数据处理状态（`pages/admin/missing-data.vue` + `data/knowledge-base.ts`）**：字段缺失表 + 数据冲突均加「处理状态」(待确认/已确认/已补齐/已过期需复核，不同标签色)；顶部新增汇总卡（待确认 / 已确认 / 已补齐 / 高严重度）。
- **领导大屏三段式经营结论（`pages/admin/overview.vue`）**：KPI 下方新增「当前结论 / 最大瓶颈 / 下一步建议」三卡（结合真实线索数、跟进覆盖率、漏斗断点动态生成），保留原 KPI/漏斗/预警。
- **线索成功页强化（`pages/lead.vue`）**：成功提示明确「销售已收到需求与推荐方案，无需重复描述」；带入字段补充「需求备注」；按钮改「查看销售承接详情」，按角色门禁——无销售权限跳线索列表并给全局演示提示。
- **验收**：`pnpm build` 通过；改动文件仅余既有风格的 `!class` 写法 lint 警告（非错误）；用 Playwright 复核推荐页与销售抽屉渲染正常，未破版、未改 `data-testid`。

---

## 版本里程碑 · 20260605 - 09:57 ---V 0.1 版本

> **快照时间**：2026-06-05 09:57  
> **版本代号**：V 0.1（内部验证版首个可演示、可汇报、可销售试用的完整里程碑）  
> **Git 提交**：`20260605 - 09:57 ---V 0.1 版本`

### 本版本包含能力总览

| 类别 | 内容 |
|---|---|
| 用户闭环 | 首页 → 3 场景页 → 9 题智能选型 → 推荐结果（结论+命中规则）→ 线索提交 → 试用诊断 |
| 销售闭环 | 线索列表 + 详情抽屉（话术复制 / 推荐反馈 / 跟进状态）+ 销售组织路由 |
| 管理闭环 | 数据看板 + 领导大屏（三段式经营结论）+ 知识库 / 推荐规则 / 缺失数据后台 |
| 数据底座 | 10 品牌产品知识库、场景推荐规则、Nitro useStorage 线索/埋点/诊断持久化 |
| 体验增强 | 品牌 Logo 全站展示、选型 Enter 快捷键、首页 Aurora/拓扑动效、响应式 260–2560px |

### 相对 PRD V0.1（docx）完成度

- P0 模块：**100%** 实现并增强
- P1 数据看板：**100%** + 领导决策大屏
- 超出范围：知识库三后台、销售组织映射、PRD 比对报告、界面审计截图（`docs/ui-audit-2026-06-04/`）
- 已知待办：真实价格/并发/试用额度补全、多品牌真实 SEO 域名落地、销售反馈样本积累

### 验收记录（本版本）

- `pnpm build`：通过
- `pnpm test:e2e`：23/23 通过（历史偶发：角色切换 hydration 抖动，复跑可通过）
- 文档：`docs/PRD-MVP-v0.2-2026-06-04.md`、`docs/系统进度评估与PRD比对-2026-06-04.md` 已对齐
