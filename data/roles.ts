import type { Role } from '~/types/role'

export interface NavItem {
  label: string
  to: string
  icon?: string
  /** 二级菜单：存在时该项渲染为下拉入口 */
  children?: NavItem[]
}

/** 按角色配置导航：访客看营销前台，销售看工作台，管理者看大屏与看板。 */
export const roleNav: Record<Role, NavItem[]> = {
  guest: [
    { label: '首页', to: '/', icon: 'ri-home-5-line' },
    {
      label: '业务场景',
      to: '/scenarios/tiktok',
      icon: 'ri-apps-2-line',
      children: [
        { label: '跨境电商 / TikTok', to: '/scenarios/tiktok', icon: 'ri-global-line' },
        { label: '爬虫 / 数据采集', to: '/scenarios/crawler', icon: 'ri-code-box-line' },
        { label: '国内企业', to: '/scenarios/domestic-enterprise', icon: 'ri-building-line' },
      ],
    },
    { label: '智能选型', to: '/selection', icon: 'ri-compasses-2-line' },
    { label: '试用诊断', to: '/diagnosis', icon: 'ri-first-aid-kit-line' },
  ],
  sales: [
    { label: '销售线索', to: '/sales/leads', icon: 'ri-user-star-line' },
    { label: '试用诊断', to: '/diagnosis', icon: 'ri-first-aid-kit-line' },
    { label: '智能选型', to: '/selection', icon: 'ri-compasses-2-line' },
    { label: '前台首页', to: '/', icon: 'ri-home-5-line' },
  ],
  manager: [
    { label: '领导大屏', to: '/admin/overview', icon: 'ri-dashboard-3-line' },
    { label: '数据看板', to: '/dashboard', icon: 'ri-line-chart-line' },
    {
      label: '知识库',
      to: '/admin/knowledge',
      icon: 'ri-database-2-line',
      children: [
        { label: '产品知识库', to: '/admin/knowledge', icon: 'ri-database-2-line' },
        { label: '推荐规则', to: '/admin/rules', icon: 'ri-flow-chart' },
        { label: '缺失数据', to: '/admin/missing-data', icon: 'ri-error-warning-line' },
      ],
    },
    { label: '销售线索', to: '/sales/leads', icon: 'ri-user-star-line' },
    { label: '试用诊断', to: '/diagnosis', icon: 'ri-first-aid-kit-line' },
    { label: '前台首页', to: '/', icon: 'ri-home-5-line' },
  ],
  // 全局演示：按 1–7 完整链路顺序排列，便于一个账号走完整个流程
  super: [
    { label: '首页', to: '/', icon: 'ri-home-5-line' },
    { label: '场景承接', to: '/scenarios/tiktok', icon: 'ri-global-line' },
    { label: '智能选型', to: '/selection', icon: 'ri-compasses-2-line' },
    { label: '推荐方案', to: '/result', icon: 'ri-lightbulb-flash-line' },
    { label: '提交线索', to: '/lead', icon: 'ri-user-add-line' },
    { label: '销售线索', to: '/sales/leads', icon: 'ri-user-star-line' },
    { label: '试用诊断', to: '/diagnosis', icon: 'ri-first-aid-kit-line' },
    { label: '数据看板', to: '/dashboard', icon: 'ri-line-chart-line' },
    { label: '领导大屏', to: '/admin/overview', icon: 'ri-dashboard-3-line' },
    {
      label: '知识库',
      to: '/admin/knowledge',
      icon: 'ri-database-2-line',
      children: [
        { label: '产品知识库', to: '/admin/knowledge', icon: 'ri-database-2-line' },
        { label: '推荐规则', to: '/admin/rules', icon: 'ri-flow-chart' },
        { label: '缺失数据', to: '/admin/missing-data', icon: 'ri-error-warning-line' },
      ],
    },
  ],
}

/** 角色对应的主 CTA（右上角按钮） */
export const roleCta: Record<Role, NavItem> = {
  guest: { label: '免费选型', to: '/selection' },
  sales: { label: '去跟进线索', to: '/sales/leads' },
  manager: { label: '打开领导大屏', to: '/admin/overview' },
  super: { label: '开始走完整链路', to: '/selection' },
}

export interface PageContext {
  /** 该页面在真实权限体系下归属的角色 */
  role: Role
  /** 视角名称，用于提醒 */
  label: string
  /** 该页面的职责说明 */
  scope: string
  /** 该视角是否具备编辑权限（用于提示「查看/编辑权限变化」） */
  canEdit: boolean
}

/** 根据路由判断当前页面所属的权限视角，供「全局演示」账号在切换页面时提醒。 */
export const pageContextForPath = (path: string): PageContext => {
  if (path.startsWith('/admin')) {
    return { role: 'manager', label: '管理者视角', scope: '领导大屏 · 全局复盘与预警', canEdit: false }
  }
  if (path.startsWith('/dashboard')) {
    return { role: 'manager', label: '管理者视角', scope: '数据看板 · 运营复盘', canEdit: false }
  }
  if (path.startsWith('/sales')) {
    return { role: 'sales', label: '销售视角', scope: '销售工作台 · 跟进线索 / 回填反馈', canEdit: true }
  }
  return { role: 'guest', label: '访客 / 前台视角', scope: '前台自助 · 选型 / 推荐 / 诊断 / 提交线索', canEdit: true }
}
