import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import { leadStatusLabels, type Lead } from '~/types/lead'
import type { SalesFeedback } from '~/types/feedback'
import type { AlertItem, AlertsResponse } from '~/types/dashboard'

/**
 * 领导视角预警：
 * - 跟进覆盖率：高意向线索中已被认领 / 跟进 / 成交的占比。
 * - 橙色预警：高意向但未成单；若销售已判定流失 / 无效则升级为红色。
 */
export default defineEventHandler(async () => {
  const [leads, feedback] = await Promise.all([
    listDocs<Lead>(COLLECTION.leads),
    listDocs<SalesFeedback>(COLLECTION.feedback),
  ])

  const feedbackByLead = new Map<string, SalesFeedback[]>()
  for (const item of feedback) {
    const arr = feedbackByLead.get(item.leadId) ?? []
    arr.push(item)
    feedbackByLead.set(item.leadId, arr)
  }

  const highLeads = leads.filter((lead) => !lead.seed && lead.leadLevel === 'high')
  const followedStatuses = new Set(['claimed', 'following', 'won'])
  const followed = highLeads.filter(
    (lead) => followedStatuses.has(lead.status ?? 'new') || feedbackByLead.has(lead.id),
  ).length

  const warnings: AlertItem[] = highLeads
    .filter((lead) => (lead.status ?? 'new') !== 'won')
    .map((lead) => {
      const fbs = feedbackByLead.get(lead.id) ?? []
      const lost = fbs.some((fb) => fb.outcome === 'lost' || fb.outcome === 'invalid')
      const followedNow = followedStatuses.has(lead.status ?? 'new') || fbs.length > 0

      let severity: AlertItem['severity'] = 'orange'
      let reason = '高意向线索尚未成单，建议尽快跟进'
      if (lost) {
        severity = 'red'
        reason = '高意向线索已被销售判定为流失 / 无效，建议复盘推荐与承接是否匹配'
      }
      else if (!followedNow) {
        reason = '高意向线索仍无人认领或反馈，存在漏跟风险'
      }
      else {
        reason = '高意向线索跟进中但尚未成单，关注转化进度'
      }

      return {
        id: lead.id,
        name: lead.name ?? '未填写称呼',
        scenario: lead.scenario,
        region: lead.region,
        leadLevel: lead.leadLevel,
        status: leadStatusLabels[lead.status ?? 'new'],
        severity,
        reason,
        createdAt: lead.createdAt,
      }
    })
    .sort((a, b) => (a.severity === b.severity ? (a.createdAt < b.createdAt ? 1 : -1) : a.severity === 'red' ? -1 : 1))

  return ok<AlertsResponse>({
    highTotal: highLeads.length,
    followed,
    followRate: highLeads.length ? Math.round((followed / highLeads.length) * 100) : 0,
    warnings,
  })
})
