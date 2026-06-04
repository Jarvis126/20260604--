import { clearSession } from '~/server/utils/auth'
import { ok } from '~/server/utils/store'

export default defineEventHandler((event) => {
  clearSession(event)
  return ok({ loggedOut: true })
})
