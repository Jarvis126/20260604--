# 06_MVP差距分析报告

项目名称：多品牌代理业务智能成交系统 MVP  
分析日期：2026-06-03  
分析范围：当前 Nuxt 本地项目、mock 数据、已通过的 Playwright e2e 点击验收、浏览器断点截图  
分析原则：不扩展业务范围，不接数据库，不接 AI，不讨论部署，只评估当前实现与最初 MVP PRD 的差距

---

## 1. 结论摘要

当前项目已经不只是“第 1 阶段初始化骨架”，而是进入了“第 2 阶段静态可点击原型”。

它已经具备：

- 完整可访问的核心路由。
- 三个场景页到选型、结果、线索、销售、诊断、看板的点击闭环。
- 基于 mock 数据的前端原型和 Playwright e2e 点击验收。

但它仍然不是 PRD 所定义的“业务最小 MVP”，核心原因是：

- 推荐结果不受真实问卷答案驱动。
- 线索提交没有真实保存。
- 销售详情不是来自用户真实提交。
- 看板、诊断、推荐、线索分级全部仍是 mock。
- 缺少真实业务状态：loading、empty、error、必填校验、错误提示。

结论：当前更准确的定位是“静态可点击原型 + 自动化点击验收通过”，不是“可验证业务价值的最小 MVP”。

---

## 2. 对照检查

| 检查项 | 当前状态 | 结论 |
|---|---|---|
| 1. 当前是否只是静态 mock 原型 | `pages/result.vue` 直接读取 `mockRecommendation`；`pages/sales/leads/index.vue`、`pages/dashboard.vue`、`pages/diagnosis.vue` 都直接读取 `data/*` mock 数据 | 是，仍是静态 mock 原型 |
| 2. 问卷答案是否真实影响推荐结果 | `pages/selection.vue` 只在本页维护 `answers`，完成后直接跳转 `/result`，`pages/result.vue` 未读取问卷答案 | 否，问卷不影响推荐 |
| 3. 线索提交是否真实保存 | `pages/lead.vue` 只有 `submitted = true`，没有 API、没有 store、没有持久化 | 否，只是成功提示 |
| 4. 销售线索详情是否来自真实提交线索 | `pages/sales/leads/[id].vue` 从 `mockLeads`、`mockSalesPlans` 读取；`/lead` 提交不会写入这些数据 | 否，销售详情不是实时生成 |
| 5. 诊断内容是否覆盖五类问题 | `data/diagnosis-tree.ts` 覆盖 `api-failed`、`whitelist-invalid`、`auth-failed`、`region-mismatch`、`latency-timeout` | 是，覆盖完整 |
| 6. 数据看板是否是 mock 数据 | `pages/dashboard.vue` 直接读取 `dashboardMetrics` 与 `scenarioPerformance` | 是，全部是 mock |
| 7. 三个场景页是否都有完整 CTA 路径 | `components/scenario/Page.vue` 三类场景页都提供 `/selection`、`/lead`、`/diagnosis`、底部 CTA | 是，CTA 路径完整 |
| 8. 表单是否有必填校验和错误提示 | `pages/lead.vue` 没有 `v-model` 校验、没有错误信息、没有必填阻断 | 否，没有真实表单校验 |
| 9. 是否存在 loading、empty、error 状态 | 当前页面几乎都是静态成功态，没有真实加载态、空态、异常态 | 否，状态体系缺失 |
| 10. 移动端 375 / 768 / 1440 是否基础可用 | 布局能打开，不崩坏；但 375 和 768 截图显示首页与表单首屏文案对比度偏弱，可读性不足 | 基础可用，但存在可读性问题 |
| 11. 是否仍然没有 Element Plus 依赖 | `package.json` 无 `element-plus`，本地检索结果为 `no-element-plus` | 是，没有 Element Plus |
| 12. 距离业务最小 MVP 还缺哪些任务 | 推荐规则接线、线索持久化、销售承接链路、诊断行为记录、真实看板、校验与状态体系仍缺 | 差距明显 |

---

## 3. 重点差距说明

### 3.1 当前仍是静态原型，不是业务闭环

当前所有关键业务节点都还是“展示态”而不是“业务态”：

- 推荐页直接读取 [data/mock-recommendations.ts](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/data/mock-recommendations.ts)
- 销售列表和详情直接读取 [data/mock-leads.ts](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/data/mock-leads.ts)
- 诊断页直接读取 [data/diagnosis-tree.ts](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/data/diagnosis-tree.ts)
- 看板直接读取 [data/dashboard-metrics.ts](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/data/dashboard-metrics.ts)

这意味着当前页面可以演示流程，但不能验证：

- 推荐是否准确
- 高意向线索是否真的提升
- 销售是否真的承接用户提交
- 诊断是否真的帮助用户解决问题
- 看板是否反映真实业务数据

### 3.2 问卷没有驱动推荐

[pages/selection.vue](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/pages/selection.vue) 里 `answers` 只在页面内存里存在，点击最后一步后直接 `navigateTo('/result')`。

[pages/result.vue](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/pages/result.vue) 没有读取任何问卷答案，而是固定展示 `mockRecommendation`。

这和 PRD 中“通过 5-7 个问题识别用户需求，并生成推荐结果”的核心目标仍有本质差距。

### 3.3 线索提交没有真实保存，也不会反向影响销售页

[pages/lead.vue](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/pages/lead.vue) 提交时只做：

- 阻止默认提交
- 把 `submitted` 设为 `true`
- 显示成功提示
- 展示跳转到销售详情和诊断页的 CTA

它不会：

- 校验手机号/微信是否为空
- 生成 lead id
- 调用 `/api/leads`
- 写入本地 store 或数据库
- 把当前用户输入同步到销售列表

因此当前“线索提交 -> 销售承接”是视觉闭环，不是数据闭环。

### 3.4 销售详情不是从真实线索派生

[pages/sales/leads/[id].vue](/Users/xiaoxi/Desktop/202606%20-%20系统开发/03%20项目代码/pages/sales/leads/[id].vue) 通过路由参数在 `mockLeads`、`mockSalesPlans` 中查找数据。

这意味着：

- 新提交的线索不会自动出现在列表里
- 销售摘要、推荐方案、风险提醒、话术仍是预写死的数据
- “复制话术”仍是 mock 状态切换
- “销售反馈”只是 UI 占位，不保存结果

### 3.5 状态设计仍明显不足

当前项目主要只有“有内容的成功态”，缺少业务 MVP 必需的状态管理：

- loading：没有真实异步请求加载态
- empty：没有空线索、空推荐、空看板、空诊断的界面
- error：没有接口失败、校验失败、推荐失败、提交失败的状态
- validation：没有手机号、微信号等字段必填校验和错误提示

这会直接影响后续接数据库和规则逻辑后的稳定性。

---

## 4. 响应式与截图说明

本次以本地预览 `http://127.0.0.1:3000/` 做了三个断点截图检查：

- 375px：首页截图 `/private/tmp/mvp-home-375.png`
- 768px：线索页截图 `/private/tmp/mvp-lead-768.png`
- 1440px：看板页截图 `/private/tmp/mvp-dashboard-1440.png`

观察结果：

- 375px：首页导航会换行，未出现结构性崩坏；Hero 与指标卡仍能堆叠显示。
- 768px：线索表单布局能展开，字段未发生明显遮挡。
- 1440px：看板、导航、指标卡、表格整体布局完整。

但同时存在一个明确问题：

- 375px、768px、1440px 的主视觉与正文区域文字对比度偏弱，截图中首屏文案明显偏淡，阅读性不足。

因此结论不是“响应式已完成”，而是：

- 布局基础可用
- 可读性和视觉对比度仍需修正

---

## 5. 当前与 PRD 的真实距离

如果以 PRD 的“业务最小 MVP”定义来衡量，当前还缺少以下关键能力：

1. 问卷答案到推荐结果的真实规则映射。
2. 线索提交后的真实保存与可追踪 id。
3. 提交线索后销售列表与详情的真实联动。
4. 线索分级逻辑与高/中/低意向输出。
5. 诊断行为日志或最小记录能力。
6. 看板从真实事件或线索数据生成。
7. 表单必填校验、错误提示、提交失败反馈。
8. loading / empty / error 状态补齐。
9. 移动端和浅色背景下的文本对比度优化。

---

## 6. 下一阶段任务建议

下一阶段建议仍然保持 MVP 范围，不要扩展到支付、订单、完整 CRM 或 AI：

### P0：把“视觉闭环”升级成“最小数据闭环”

1. 让选型答案进入本地 store 或最小服务端会话，并驱动推荐结果页。
2. 为 `/lead` 增加基础必填校验和错误提示。
3. 为线索提交增加最小保存能力。
   说明：可以先用本地 mock API / 文件内存态 / mock server，不必立刻接数据库。
4. 提交后将新线索展示到销售列表，并能在详情页看到真实提交内容。

### P1：补齐业务状态和异常路径

1. 推荐页增加 loading / empty / error。
2. 线索页增加提交中、提交失败、字段错误态。
3. 销售列表增加空数据态。
4. 看板增加“暂无真实数据”的 empty 态。

### P1：提升可验收性

1. 把“高/中/低意向”从静态文案改为规则输出。
2. 为关键业务模块增加更稳定的 `data-testid`。
3. 针对 375px 和 768px 修正文案对比度与首屏可读性。

---

## 7. 最终判断

当前项目状态：

- 已经完成初始化。
- 已经完成静态页面原型。
- 已经通过 e2e 点击验收。
- 还没有达到“业务最小 MVP”。

最准确的表述是：

> 当前项目是“静态可点击原型 + 自动化路径验收通过”，距离“可验证业务价值的最小 MVP”还差一层真实数据闭环。
