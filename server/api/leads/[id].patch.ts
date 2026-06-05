import { COLLECTION, getDoc, ok, setDoc } from '~/server/utils/store'
import type { FollowUpStatus, Lead, LeadStatus, RecommendationFeedback } from '~/types/lead'

const followUpToLeadStatus: Record<FollowUpStatus, LeadStatus> = {
  pending: 'new',
  contacted: 'following',
  trial: 'following',
  won: 'won',
  lost: 'lost',
}

interface LeadPatchBody {
  status?: LeadStatus
  assignedTo?: string
  recommendationFeedback?: RecommendationFeedback
  followUpStatus?: FollowUpStatus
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
  // 跟进状态变更时同步映射到既有 LeadStatus，保持领导大屏跟进覆盖率口径一致
  const mappedStatus = body.followUpStatus ? followUpToLeadStatus[body.followUpStatus] : undefined
  const next: Lead = {
    ...lead,
    status: body.status ?? mappedStatus ?? lead.status,
    assignedTo: body.assignedTo ?? lead.assignedTo,
    recommendationFeedback: body.recommendationFeedback ?? lead.recommendationFeedback,
    followUpStatus: body.followUpStatus ?? lead.followUpStatus,
    updatedAt: new Date().toISOString(),
  }

  await setDoc<Lead>(COLLECTION.leads, lead.id, next)
  return ok(next)
})
