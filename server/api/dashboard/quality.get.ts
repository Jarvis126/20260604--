import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import type { Lead } from '~/types/lead'
import type { SalesFeedback } from '~/types/feedback'
import type { QualityResponse } from '~/types/dashboard'

/**
 * 线索质量：高意向占比 + 销售反馈覆盖率 + 推荐准确率。
 */
export default defineEventHandler(async () => {
  const [leads, feedback] = await Promise.all([
    listDocs<Lead>(COLLECTION.leads),
    listDocs<SalesFeedback>(COLLECTION.feedback),
  ])

  const real = leads.filter((lead) => !lead.seed)
  const total = real.length
  const high = real.filter((lead) => lead.leadLevel === 'high').length
  const medium = real.filter((lead) => lead.leadLevel === 'medium').length
  const low = real.filter((lead) => lead.leadLevel === 'low').length

  const leadIds = new Set(real.map((lead) => lead.id))
  const realFeedback = feedback.filter((item) => leadIds.has(item.leadId))
  const withFeedback = new Set(realFeedback.map((item) => item.leadId)).size
  const rated = realFeedback.filter((item) => item.recommendationAccurate !== null && item.recommendationAccurate !== undefined)
  const accurate = rated.filter((item) => item.recommendationAccurate === true).length

  return ok<QualityResponse>({
    total,
    high,
    medium,
    low,
    highIntentRate: total ? Math.round((high / total) * 100) : 0,
    withFeedback,
    recommendationAccurateRate: rated.length ? Math.round((accurate / rated.length) * 100) : null,
  })
})
