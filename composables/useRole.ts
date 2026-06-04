import type { ApiSuccessResponse } from '~/types/api'
import type { Role, SessionUser } from '~/types/role'

/**
 * 阶段 4C/4E：角色与身份。
 * - 真实登录：服务端 httpOnly 会话 cookie `mb_session`（SSR 可读），由 /api/auth/* 维护。
 * - 演示切换：非 httpOnly cookie `mb_role`，供右下角「视角切换器」免登录演示用，优先级最高。
 * 有效角色 = 演示角色 ?? 登录会话角色 ?? 访客。
 */
export const useRole = () => {
  // SSR 可读 httpOnly 会话；客户端读不到（保持空，由 useState 水合）
  const sessionCookie = useCookie<SessionUser | null>('mb_session')
  const session = useState<SessionUser | null>('auth-session', () => sessionCookie.value ?? null)

  // 演示视角（可显式设为 guest，故默认 null 以区分「未设置」）
  const demoRole = useCookie<Role | null>('mb_role', {
    default: () => null,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })

  const role = computed<Role>(() => demoRole.value ?? session.value?.role ?? 'guest')
  const isAuthed = computed(() => Boolean(session.value))
  const displayName = computed(() => session.value?.name ?? '未登录')

  const setDemoRole = (next: Role) => {
    demoRole.value = next
  }

  const login = async (username: string, password: string) => {
    const res = await $fetch<ApiSuccessResponse<SessionUser>>('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    })
    session.value = res.data
    demoRole.value = res.data.role
    return res.data
  }

  const logout = async () => {
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    session.value = null
    demoRole.value = null
  }

  return { role, session, isAuthed, displayName, demoRole, setDemoRole, login, logout }
}
