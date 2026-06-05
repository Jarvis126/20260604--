import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const BASE_URL = 'http://127.0.0.1:3101'

const coreRoutes = [
  '/',
  '/scenarios/tiktok',
  '/scenarios/crawler',
  '/scenarios/domestic-enterprise',
  '/selection',
  '/result',
  '/lead',
  '/diagnosis',
  '/login',
  '/sales/leads',
  '/sales/leads/mock-001',
  '/dashboard',
  '/admin/overview',
]

// 内部页受角色门禁保护，演示视角 cookie 即可访问（内部验证版）
const grantManager = async (context: { addCookies: (c: unknown[]) => Promise<void> }) => {
  await context.addCookies([{ name: 'mb_role', value: 'manager', url: BASE_URL }])
}

const answerQuestion = async (page: Page, optionText: string) => {
  await page.getByTestId('selection-option').filter({ hasText: optionText }).first().click()
  await page.getByTestId('selection-next').click()
}

const completeTiktokSelection = async (page: Page) => {
  await answerQuestion(page, '跨境电商 / TikTok / 账号运营')
  await answerQuestion(page, '东南亚')
  await answerQuestion(page, '稳定性优先')
  await answerQuestion(page, '长期固定同一 IP，账号稳定优先')
  await answerQuestion(page, '指纹浏览器')
  await answerQuestion(page, '会基础配置')
  await answerQuestion(page, '批量使用')
  await answerQuestion(page, '稳定优先，可接受较高预算')
  await answerQuestion(page, '还没试过')
}

const completeCrawlerSelection = async (page: Page) => {
  await answerQuestion(page, '爬虫 / 数据采集')
  await answerQuestion(page, '海外')
  await answerQuestion(page, '高并发')
  await answerQuestion(page, '自动轮换大量 IP，采集成功率优先')
  await answerQuestion(page, 'API 提取')
  await answerQuestion(page, '会 API 接入')
  await answerQuestion(page, '企业级使用')
  await answerQuestion(page, '企业定制')
  await answerQuestion(page, 'API 接不通')
}

test.describe('MVP core route accessibility', () => {
  test.beforeEach(async ({ context }) => {
    await grantManager(context)
  })

  for (const route of coreRoutes) {
    test(`opens ${route}`, async ({ page }) => {
      await page.goto(route)
      await expect(page.locator('body')).toBeVisible()
      await expect(page.locator('body')).not.toHaveText(/Cannot find|404|500|Nuxt error/i)
    })
  }
})

test.describe('MVP clickable user paths', () => {
  test.beforeEach(async ({ page, context }) => {
    // 阶段 4B：线索/事件/反馈/诊断改为服务端持久化，需通过 dev 专用接口重置以保证测试隔离
    await page.request.post('/api/_dev/reset')
    // 阶段 4E：内部页受门禁保护，演示视角 cookie 授予管理者以便跑通销售/看板路径
    await grantManager(context)
    await page.goto('/')
    await page.evaluate(() => {
      localStorage.clear()
    })
  })

  test('path 1: home to smart selection', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('home-start-selection').click()
    await expect(page).toHaveURL(/\/selection$/)
    await expect(page.getByRole('heading', { name: '智能选型问卷' })).toBeVisible()
  })

  test('path 2: scenario page to recommendation result with tiktok rule', async ({ page }) => {
    await page.goto('/scenarios/tiktok')
    await page.getByTestId('scenario-start-selection').click()
    await expect(page).toHaveURL(/\/selection$/)

    await completeTiktokSelection(page)

    await expect(page).toHaveURL(/\/result$/)
    await expect(page.getByRole('heading', { name: '你的推荐方案' })).toBeVisible()
    await expect(page.getByTestId('result-primary-plan')).toHaveText('TikTok 专线 / 独享静态')
    await expect(page.getByTestId('result-alternative-plan')).toHaveText('优质静态 ISP')
  })

  test('path 3: different answers generate a crawler recommendation', async ({ page }) => {
    await page.goto('/selection')
    await completeCrawlerSelection(page)

    await expect(page).toHaveURL(/\/result$/)
    await expect(page.getByTestId('result-primary-plan')).toHaveText('海外动态住宅代理')
    await expect(page.getByTestId('result-alternative-plan')).toHaveText('国内短效动态')
  })

  test('path 4: empty lead form shows validation errors', async ({ page }) => {
    await page.goto('/selection')
    await completeTiktokSelection(page)
    await page.getByTestId('result-submit-lead').click()
    await expect(page).toHaveURL(/\/lead$/)

    await page.getByTestId('lead-submit').click()

    await expect(page.getByTestId('lead-phone-error')).toHaveText('请输入手机号')
    await expect(page.getByTestId('lead-wechat-error')).toHaveText('请输入微信号')
  })

  test('path 5: recommendation result to lead submission and sales detail', async ({ page }) => {
    await page.goto('/selection')
    await completeTiktokSelection(page)
    await page.getByTestId('result-submit-lead').click()

    await page.getByTestId('lead-name').fill('张测试')
    await page.getByTestId('lead-phone').fill('13800000000')
    await page.getByTestId('lead-wechat').fill('proxy-demo')
    await page.getByTestId('lead-company').fill('自动化验收公司')
    await page.getByTestId('lead-note').fill('Playwright e2e local lead')
    await page.getByTestId('lead-submit').click()

    await expect(page.getByText('已收到你的需求')).toBeVisible()

    await page.goto('/sales/leads')
    const firstRow = page.getByTestId('sales-lead-row').first()
    await expect(firstRow).toContainText('张测试')
    await expect(firstRow).toContainText('TikTok 专线 / 独享静态')
    await firstRow.getByRole('button', { name: '查看详情' }).click()

    // 详情在右侧抽屉内打开，列表页 URL 不变
    await expect(page).toHaveURL(/\/sales\/leads$/)
    const drawer = page.getByTestId('sales-drawer')
    await expect(drawer).toBeVisible()
    await expect(page.getByTestId('sales-lead-title')).toHaveText('张测试')
    await expect(drawer.getByText('客户需求摘要')).toBeVisible()
    await expect(drawer.getByRole('heading', { name: '推荐方案' })).toBeVisible()
    await expect(drawer.getByRole('heading', { name: '微信销售话术' })).toBeVisible()
    await expect(drawer.getByText('首选：TikTok 专线 / 独享静态')).toBeVisible()

    // 关闭抽屉后仍停留在线索列表
    await page.getByTestId('sales-drawer-close').click()
    await expect(drawer).toBeHidden()
    await expect(page).toHaveURL(/\/sales\/leads$/)
  })

  test('path 6: trial diagnosis input-driven flow', async ({ page }) => {
    await page.goto('/diagnosis')
    await page.getByTestId('diagnosis-api-failed').click()
    await page.getByTestId('diagnosis-error-code').fill('407')
    await page.getByTestId('diagnosis-run').click()

    const result = page.getByTestId('diagnosis-result')
    await expect(result).toBeVisible()
    await expect(result.getByRole('heading', { name: '可能原因' })).toBeVisible()
    await expect(result.getByRole('heading', { name: '排查步骤' })).toBeVisible()
    await expect(result.getByRole('heading', { name: '建议解决方案' })).toBeVisible()

    await page.getByTestId('diagnosis-auth-failed').click()
    await page.getByTestId('diagnosis-run').click()
    await expect(page.getByRole('heading', { name: '账密认证失败' })).toBeVisible()
  })

  test('path 7: dashboard renders empty and real metrics states', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByTestId('dashboard-metrics')).toBeVisible()
    await expect(page.getByTestId('dashboard-empty')).toBeVisible()

    await page.goto('/selection')
    await completeTiktokSelection(page)
    await page.getByTestId('result-submit-lead').click()
    await page.getByTestId('lead-phone').fill('13800000001')
    await page.getByTestId('lead-wechat').fill('proxy-dashboard')
    await page.getByTestId('lead-submit').click()
    await expect(page.getByText('已收到你的需求')).toBeVisible()

    await page.goto('/dashboard')
    await expect(page.getByText('真实线索场景分布')).toBeVisible()
    await expect(page.getByRole('cell', { name: '跨境电商 / TikTok' }).first()).toBeVisible()
    await expect(page.getByText('系统发现的问题')).toBeVisible()
  })
})

test.describe('Role switching & access control', () => {
  test.beforeEach(async ({ page }) => {
    await page.request.post('/api/_dev/reset')
  })

  test('guest is redirected to login on protected admin route', async ({ page }) => {
    await page.goto('/admin/overview')
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByTestId('login-submit')).toBeVisible()
  })

  test('demo role switcher unlocks the leadership cockpit', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('role-fab').click()
    await page.getByTestId('role-switch-manager').click()
    await expect(page).toHaveURL(/\/admin\/overview$/)
    await expect(page.getByTestId('overview-kpis')).toBeVisible()
    await expect(page.getByTestId('overview-alerts')).toBeVisible()
  })

  test('account login routes sales into the workbench', async ({ page }) => {
    await page.goto('/login')
    await page.getByTestId('login-username').fill('sales01')
    await page.getByTestId('login-password').fill('sales01')
    await page.getByTestId('login-submit').click()
    await expect(page).toHaveURL(/\/sales\/leads$/)
    await expect(page.getByTestId('current-role-badge')).toContainText('销售')
  })
})
