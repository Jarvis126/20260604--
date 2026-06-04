import type { H3Event } from 'h3'
import type { Role, SessionUser } from '~/types/role'

/**
 * 阶段 4E：轻量身份。预置账号 + httpOnly 会话 cookie（仅 MVP，密码明文比对，不做注册/加密）。
 * 后续可替换为正式账号体系，不影响前端 useRole 的调用方式。
 */
interface Account extends SessionUser {
  password: string
}

export const presetAccounts: Account[] = [
  { username: 'demo01', password: 'demo01', role: 'super', name: '全局演示账号' },
  { username: 'sales01', password: 'sales01', role: 'sales', name: '销售 · 李娜' },
  { username: 'sales02', password: 'sales02', role: 'sales', name: '销售 · 王强' },
  { username: 'admin01', password: 'admin01', role: 'manager', name: '管理者 · 张总' },
]

const COOKIE = 'mb_session'

export const findAccount = (username: string, password: string): SessionUser | null => {
  const hit = presetAccounts.find(
    (acc) => acc.username === username.trim() && acc.password === password,
  )
  if (!hit) return null
  return { username: hit.username, role: hit.role, name: hit.name }
}

export const readSession = (event: H3Event): SessionUser | null => {
  const raw = getCookie(event, COOKIE)
  if (!raw) return null
  try {
    return JSON.parse(raw) as SessionUser
  }
  catch {
    return null
  }
}

export const writeSession = (event: H3Event, user: SessionUser) => {
  setCookie(event, COOKIE, JSON.stringify(user), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
}

export const clearSession = (event: H3Event) => {
  deleteCookie(event, COOKIE, { path: '/' })
}

export const roleAllowsRole = (role: Role): role is Role => role === 'sales' || role === 'manager'
