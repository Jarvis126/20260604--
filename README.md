# 多品牌代理业务智能成交系统 MVP

基于 PRD 和项目启动包初始化的 Nuxt 4 工程。当前只执行阶段 1：项目初始化、页面路由骨架、基础 Layout、目录结构、shadcn-vue/Tailwind 基础组件与 mock 数据预留。

## 项目目的

本系统用于验证一条最小成交闭环：场景流量 -> 智能选型 -> 推荐结果 -> 线索提交 -> 销售方案 -> 试用诊断 -> 数据复盘。第一阶段不做完整业务系统，只保证工程骨架可运行。

## 技术栈

- Nuxt 4 / Vue 3 / TypeScript
- Tailwind CSS
- shadcn-vue / shadcn-nuxt
- Nuxt Server Routes
- pnpm

## 启动

```bash
pnpm install
pnpm dev
pnpm build
```

如果本机未启用裸 `pnpm`，可使用：

```bash
corepack pnpm install
corepack pnpm dev
corepack pnpm build
```

## 交付后预览约定

每次完成开发改动后，默认运行检查/构建，启动本地服务，并在 in-app browser 打开预览页。详见 `docs/WORKFLOW.md`。

## 自动化验收

项目已添加 Playwright e2e 验收，用于验证核心路由和最小 MVP 点击路径。

```bash
corepack pnpm test:e2e
```

测试文件：

- `tests/e2e/mvp-flow.spec.ts`
- `playwright.config.ts`

## 路由

- `/`
- `/scenarios/tiktok`
- `/scenarios/crawler`
- `/scenarios/domestic-enterprise`
- `/selection`
- `/result`
- `/lead`
- `/diagnosis`
- `/sales/leads`
- `/sales/leads/mock-001`
- `/dashboard`
- `/api/health`

## 当前不做事项

不接 Supabase，不创建真实数据库，不接 OpenAI API，不做登录权限，不实现复杂推荐算法，不做订单支付，不引入 Element Plus/Ant Design Vue/Naive UI。

## 后续阶段

阶段 2 再进入完整静态页面原型；阶段 3 再实现推荐规则、线索分级和销售话术模板；阶段 4 以后再接入数据库、埋点、看板和部署。
