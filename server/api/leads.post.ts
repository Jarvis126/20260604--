import { scenarioLabels } from '~/composables/useSelectionFlow'
import { COLLECTION, genId, ok, setDoc } from '~/server/utils/store'
import type { Lead, LeadSource } from '~/types/lead'
import type { RecommendationResult } from '~/types/recommendation'
import type { SelectionAnswers } from '~/types/selection'

interface LeadPostBody {
  name?: string
  phone: string
  wechat: string
  company?: string
  note?: string
  sourcePage: string
  selectionAnswers?: SelectionAnswers
  recommendation: RecommendationResult
  source?: LeadSource
}

/**
 * 提交线索入库（替代原 localStorage）。线索从此跨设备、跨用户共享，销售可统一跟进。
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<LeadPostBody>(event)

  if (!body?.phone?.trim() || !body?.wechat?.trim()) {
    setResponseStatus(event, 400)
    return { success: false as const, error: { code: 'INVALID_LEAD', message: '手机号与微信号必填' } }
  }
  if (!body.recommendation) {
    setResponseStatus(event, 400)
    return { success: false as const, error: { code: 'NO_RECOMMENDATION', message: '缺少推荐结果，请先完成智能选型' } }
  }

  const id = genId('lead')
  const now = new Date().toISOString()
  const lead: Lead = {
    id,
    name: body.name?.trim() || '未填写称呼',
    phone: body.phone.trim(),
    wechat: body.wechat.trim(),
    company: body.company?.trim(),
    note: body.note?.trim(),
    scenario: scenarioLabels[body.selectionAnswers?.scenario ?? 'other'] ?? '其他',
    region: body.selectionAnswers?.region ?? '待确认地区',
    recommendedProduct: body.recommendation.primaryPlan.productName,
    usageScale: body.selectionAnswers?.usageScale ?? '先测试',
    budgetPreference: body.selectionAnswers?.budgetPreference,
    leadLevel: body.recommendation.leadLevel,
    sourcePage: body.sourcePage,
    selectionAnswers: body.selectionAnswers,
    recommendationSnapshot: body.recommendation,
    source: body.source,
    status: 'new',
    seed: false,
    createdAt: now,
    updatedAt: now,
  }

  await setDoc<Lead>(COLLECTION.leads, id, lead)
  return ok(lead)
})
