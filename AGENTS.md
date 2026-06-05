# AGENTS.md — AI 协作约定（任何新会话请先读本文件）

> 本文件是给 AI 编码助手（Cursor / Codex 等）的硬约束。开始任何工作前，先阅读本文件与 `docs/HANDOFF.md` 恢复上下文。

## 0. 语言
- **始终用中文回复。**

## 1. 项目一句话
多品牌代理 IP 业务的**轻量「成交转化层」MVP 原型**：用一条可演示的最小闭环（场景承接 → 智能选型 → 推荐结果 → 线索提交 → 销售跟进 → 试用诊断 → 数据看板）验证增长价值。**不是完整平台/中台。**

## 2. 不可逾越的红线（Scope Guardrails）
- **只优化视觉 / 交互 / 体验与必要的闭环逻辑；不擅自更改既有业务逻辑、不增删产品需求。** 涉及范围变更必须先与用户确认。
- **保持 MVP 范围**，未经允许不得引入：真实数据库（Supabase 等）、真实 AI、登录鉴权体系扩展、支付 / 订单、完整 CRM、多语言、以及新的业务页面。
- **不引入重依赖**：不得引入 Element Plus 或其他大型 UI / 状态库。UI 基于 Tailwind v4 + 少量 shadcn-vue + Remix Icon。
- 当前数据层是 **Nitro `useStorage` 文件存储（`.data/db`）**，零外部 npm 依赖；后续如需正式 DB 必须先确认。`.data/` 已 gitignore。

## 3. 技术栈
- Nuxt 4 (Vue 3, `<script setup>`, TypeScript) + Nitro 服务端
- Tailwind CSS v4（设计令牌集中在 `assets/css/tailwind.css` 的 `:root` CSS 变量）
- shadcn-vue 组件（`components/ui/*`），Remix Icon 图标
- Playwright E2E（`tests/e2e/`）

## 4. 视觉规范（重要，曾多次返工）
- 设计令牌只在 `assets/css/tailwind.css` 维护；新增颜色用 CSS 变量，不要散落硬编码。
- **主 CTA：品牌蓝底 + 白字；次 CTA：白底 + 描边。** 确保对比度，杜绝白底白字 / 浅色不可读。
- 卡片背景与页面底色要有层次（用 `surface-*` 工具类），不要让卡片与背景同色。
- 数字 / KPI / 步骤序号用 `.font-num`（D-DIN Exp 字体，`public/fonts/`）。
- 全站文案统一用「内部验证版」，不要出现 "mock / 假数据" 等字样。
- 悬浮层（如 `FloatingRolePanel`、`RoleContextBanner`）必须 `Teleport to="body"`：`.app-shell > *` 有一条**非分层** `position: relative` 规则会压过 Tailwind 的 `.fixed`，不 Teleport 会导致定位错乱并影响布局。

## 5. 验收标准（每次较大改动后必须执行）
```bash
pnpm build        # 必须成功
pnpm test:e2e     # 全部用例必须通过
```
- 改动后用 lint 检查改过的文件；新代码遵循 Tailwind v4 类名（如 `bg-linear-to-*`、`z-60` 而非 `z-[60]`）。
- E2E 依赖的 `data-testid` 不要随意删改。

## 6. 工作习惯
- 编辑文件用专用工具，不要用 `cat`/`sed`/`echo` 重定向。
- 较大任务先列 TODO；完成后更新 `docs/CHANGELOG-4B-backend.md`（标注时间 / 功能 / 范围）。
- 只有用户明确要求时才 `git commit`；提交前不要包含 `.env` 等密钥。
- **每个编码任务结束后，默认启动预览服务并把预览链接告诉用户**：固定用 `pnpm dev --host 127.0.0.1 --port 3101`（后台运行），确认首页返回 200 后告知 `http://127.0.0.1:3101/`。若 3101 已被占用则直接复用、不重复拉起。
