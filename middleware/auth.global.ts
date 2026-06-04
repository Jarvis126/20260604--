import type { Role } from '~/types/role'

interface Rule {
  prefix: string
  allow: Role[]
}

/**
 * 阶段 4E：内部页门禁。
 * 有效角色（演示视角 cookie 或登录会话）需匹配规则，否则跳转登录。
 * 注：内部验证版接受「演示视角」以便免登录演示；生产环境应仅信任登录会话。
 */
const rules: Rule[] = [
  { prefix: '/admin', allow: ['manager'] },
  { prefix: '/dashboard', allow: ['manager'] },
  { prefix: '/sales', allow: ['sales', 'manager'] },
]

export default defineNuxtRouteMiddleware((to) => {
  const rule = rules.find((item) => to.path === item.prefix || to.path.startsWith(`${item.prefix}/`))
  if (!rule) return

  const { role } = useRole()
  // 全局演示账号贯通全部角色，放行所有内部页
  if (role.value === 'super') return
  if (rule.allow.includes(role.value)) return

  return navigateTo(`/login?redirect=${encodeURIComponent(to.path)}`)
})
