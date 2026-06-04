# UI 截图审核报告

审核时间：2026-06-03  
工具：Playwright CLI（`pnpm exec playwright screenshot --full-page`）  
设计规范：`ui-ux-pro-max` skill + `design-system/agent-ip-saas/MASTER.md`

## 审核页面

| 页面 | 重构前 | 重构后 |
|------|--------|--------|
| 首页 `/` | `.ui-audit/home.png` | `.ui-audit/after/home.png` |
| 智能选型 `/selection` | `.ui-audit/selection.png` | `.ui-audit/after/selection.png` |
| 数据看板 `/dashboard` | `.ui-audit/dashboard.png` | `.ui-audit/after/dashboard.png` |
| TikTok 场景 | `.ui-audit/tiktok.png` | — |
| 爬虫场景 | `.ui-audit/crawler.png` | — |
| 国内企业 | `.ui-audit/domestic-enterprise.png` | — |
| 试用诊断 | `.ui-audit/diagnosis.png` | — |
| 销售线索 | `.ui-audit/leads.png` | — |
| 推荐结果 | `.ui-audit/result.png` | — |
| 提交线索 | `.ui-audit/lead.png` | — |

## 发现的问题（重构前）

1. **卡片与页面底色对比不足**：`surface-panel` 半透明 + 浅蓝渐变背景，白卡片几乎融进背景。
2. **嵌套区块对比不足**：大量 `bg-slate-50` 嵌在白色卡片内，层次几乎不可见。
3. **深色卡片文字过浅**：`text-slate-300` / `bg-white/8` 在深色背景上可读性差。
4. **标签文字过浅**：`text-slate-500` 用于说明性文案，未达 WCAG 4.5:1。
5. **品牌色不统一**：多处 `#2563eb` 与 SaaS 规范 navy/sky 体系不一致。

## 已实施的修复

- 重建 CSS 设计令牌（背景 `#F8FAFC`、前景 `#020617`、品牌 `#0369A1`）。
- 引入 `surface-panel` / `surface-inset` / `surface-hero` / `surface-dark` 分层。
- 全局字体改为 Plus Jakarta Sans。
- 统一 `text-eyebrow`、`text-caption` 语义文字样式。
- 全站替换低对比嵌套背景与深色卡片文案。
- 导航、按钮、表格增强阴影与边框对比。

## 第三轮：腾讯云门户风格（参考腾讯云官网）

依据 `codex_uiux_design_skills_context.md`,区分两类页面分别处理。

### 门户/产品页（首页、场景页）— 腾讯云式视觉冲击

- 全宽深蓝渐变 Hero(`hero-gradient`,indigo→blue + 光效斜纹),白色大标题 + 双 CTA + 玻璃态数据面板。
- Hero 底部叠压「快捷入口条」(4 个入口,白卡分隔)。
- 居中分区标题 + 关键词高亮(`section-heading .hl`)。
- 场景改为「产品卡」(`product-card`):图标 chip + 标题 + 副标题 + 标签 + 双动作,hover 上浮。
- 底部全宽渐变 CTA 带(`cta-band`),与页脚齐平。

### 系统页（看板、选型、诊断、线索、表单）— 克制高密度

- 统一 `PageHeader` 为浅色 banner + 品牌竖条,不喧宾夺主。
- 保留白卡 + 细边框 + 高密度表格,仅统一腾讯云蓝品牌色。

### 布局变更

- `layouts/default.vue`:腾讯云式白色 header(logo + 导航 + 右侧 CTA),全宽 main(配合 `.full-bleed`/`.shell`),增强页脚。
- 新增工具类:`.full-bleed` / `.shell` / `.section-band` / `.hero-gradient` / `.cta-band` / `.product-card` / `.icon-chip`。
- 品牌色切换为腾讯云 royal blue `#2B5AED`。

### 约束

- 未改业务逻辑、接口字段、数据结构、路由;全部 `data-testid` 保留。
- 18 项 E2E 全通过;截图 `.ui-audit/tencent/*.png`。

## 重构后结论

- 首页、选型、看板：卡片边界清晰，深色统计区文字可读性明显提升。
- 建议后续对场景页、诊断、销售详情补拍 `after/` 截图做二次验收。

## 第三轮：视觉错误修复 + 图标/数字/排版（v2）

- **根因修复（白底按钮文字消失）**：全局 `a { color: inherit }` 原本写在“未分层”样式里，在 Tailwind v4 中会压过 `@layer utilities` 的文字色工具类，导致渐变区里的 `<a>` 按钮继承白色文字、在白底按钮上不可见。已将其包进 `@layer base`，渐变 Hero / CTA 上的“开始智能选型 / 立即智能选型”等白底按钮文字恢复正常。
- **图标库**：接入 `remixicon`（`nuxt.config.ts` 引入 `remixicon/fonts/remixicon.css`），首页快捷入口、场景卡片、护栏勾选、箭头等全部替换为 Remix Icon `<i class="ri-*">`，移除手绘 SVG。
- **特殊数字字体**：`public/fonts/D-DINExp-Bold.otf` 通过 `@font-face` 注册为 `D-DIN Exp`，新增 `.font-num` 工具类（tnum/lnum 等宽数字）。应用于 Hero 统计 41%/68%、看板指标、场景卡序号、步骤数字。
- **步骤条放大**：`FlowRail` 的 01–07 升级为 `3.25rem` 渐变 DIN 数字（brand→accent）；选型问卷步骤改为大号 `01 / 07` DIN 数字 + 进度条，更具设计感。
- **卡片排版**：场景卡页脚用 `mt-auto` 对齐到底部、动作行 `justify-between` + `whitespace-nowrap` 避免“立即选型”换行；右上角加淡色 DIN 序号。
- **占位图**：新增 `components/common/HeroPreview.vue`（纯 CSS/SVG 的伪控制台预览，离线可用），用于场景页 Hero 右侧占位。
- **验证**：18 项 E2E 全部通过；改动仅涉及视觉/排版，未触碰逻辑、接口、数据与 `data-testid`。
