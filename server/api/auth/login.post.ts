import { findAccount, writeSession } from '~/server/utils/auth'
import { ok } from '~/server/utils/store'

export default defineEventHandler(async (event) => {
  const body = await readBody<{ username?: string; password?: string }>(event)

  if (!body?.username || !body?.password) {
    setResponseStatus(event, 400)
    return { success: false as const, error: { code: 'INVALID_CREDENTIALS', message: '请输入账号与密码' } }
  }

  const user = findAccount(body.username, body.password)
  if (!user) {
    setResponseStatus(event, 401)
    return { success: false as const, error: { code: 'AUTH_FAILED', message: '账号或密码不正确' } }
  }

  writeSession(event, user)
  return ok(user)
})
