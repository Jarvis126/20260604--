import { readSession } from '~/server/utils/auth'
import { ok } from '~/server/utils/store'

export default defineEventHandler((event) => {
  return ok(readSession(event))
})
