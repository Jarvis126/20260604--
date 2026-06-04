import { COLLECTION, getDoc, ok } from '~/server/utils/store'
import type { Lead } from '~/types/lead'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const lead = id ? await getDoc<Lead>(COLLECTION.leads, id) : null

  if (!lead) {
    setResponseStatus(event, 404)
    return { success: false as const, error: { code: 'LEAD_NOT_FOUND', message: '未找到对应线索' } }
  }

  return ok(lead)
})
