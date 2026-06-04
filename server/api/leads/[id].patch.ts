import { COLLECTION, getDoc, ok, setDoc } from '~/server/utils/store'
import type { Lead, LeadStatus } from '~/types/lead'

interface LeadPatchBody {
  status?: LeadStatus
  assignedTo?: string
}

/**
 * 更新线索状态 / 认领（销售工作台）。
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const lead = id ? await getDoc<Lead>(COLLECTION.leads, id) : null

  if (!lead) {
    setResponseStatus(event, 404)
    return { success: false as const, error: { code: 'LEAD_NOT_FOUND', message: '未找到对应线索' } }
  }

  const body = await readBody<LeadPatchBody>(event)
  const next: Lead = {
    ...lead,
    status: body.status ?? lead.status,
    assignedTo: body.assignedTo ?? lead.assignedTo,
    updatedAt: new Date().toISOString(),
  }

  await setDoc<Lead>(COLLECTION.leads, lead.id, next)
  return ok(next)
})
