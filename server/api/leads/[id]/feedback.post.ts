import { COLLECTION, genId, getDoc, ok, setDoc } from '~/server/utils/store'
import type { Lead } from '~/types/lead'
import type { FeedbackOutcome, SalesFeedback, SalesFeedbackInput } from '~/types/feedback'

const accurateFromTag = (tag?: string): boolean | null => {
  if (tag === '推荐准确') return true
  if (tag === '推荐不准确' || tag === '应推荐其他产品') return false
  return null
}

const outcomeFromTag = (tag?: string): FeedbackOutcome | undefined => {
  if (tag === '成交') return 'won'
  if (tag === '未成交') return 'lost'
  return undefined
}

/**
 * 销售反馈持久化：沉淀「推荐是否准确 / 是否成交」闭环标签，支撑看板「推荐准确率」。
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const lead = id ? await getDoc<Lead>(COLLECTION.leads, id) : null

  if (!lead) {
    setResponseStatus(event, 404)
    return { success: false as const, error: { code: 'LEAD_NOT_FOUND', message: '未找到对应线索' } }
  }

  const body = await readBody<SalesFeedbackInput>(event)
  const fbId = genId('fb')
  const outcome = body.outcome ?? outcomeFromTag(body.tag)
  const feedback: SalesFeedback = {
    id: fbId,
    leadId: lead.id,
    salesId: body.salesId,
    tag: body.tag,
    recommendationAccurate: accurateFromTag(body.tag),
    usedScript: body.usedScript ?? false,
    outcome,
    note: body.note?.trim(),
    createdAt: new Date().toISOString(),
  }

  // 反馈按 leadId 归档，便于按线索检索
  await setDoc<SalesFeedback>(COLLECTION.feedback, `${lead.id}:${fbId}`, feedback)

  // 同步推进线索状态
  if (outcome === 'won') lead.status = 'won'
  else if (outcome === 'lost') lead.status = 'lost'
  else if ((lead.status ?? 'new') === 'new') lead.status = 'following'
  lead.updatedAt = new Date().toISOString()
  await setDoc<Lead>(COLLECTION.leads, lead.id, lead)

  return ok(feedback)
})
