export type Role = 'guest' | 'sales' | 'manager' | 'super'

export interface SessionUser {
  username: string
  role: Role
  name: string
}

export const roleLabels: Record<Role, string> = {
  guest: '访客',
  sales: '销售',
  manager: '运营 / 管理者',
  super: '全局演示',
}

export const roleDescriptions: Record<Role, string> = {
  guest: '从 SEO / 广告 / 官网进入，自助选型与试用诊断',
  sales: '承接结构化线索、跟进客户、回填反馈',
  manager: '复盘流量承接与转化，监控高意向跟进与预警',
  super: '一个账号贯通全部角色，可走完 1–7 完整链路并查看所有界面',
}

/** 各角色登录 / 切换后的默认落地页 */
export const roleHome: Record<Role, string> = {
  guest: '/',
  sales: '/sales/leads',
  manager: '/admin/overview',
  super: '/',
}
