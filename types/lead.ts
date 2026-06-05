import type { RecommendationResult } from './recommendation'
import type { SelectionAnswers } from './selection'
import type { LeadLevel } from './recommendation'

export type LeadStatus = 'new' | 'claimed' | 'following' | 'won' | 'lost'

/** 销售对推荐准确度的反馈 */
export type RecommendationFeedback = 'accurate' | 'partial' | 'inaccurate'

/** 销售跟进状态（比 LeadStatus 更贴合销售口径） */
export type FollowUpStatus = 'pending' | 'contacted' | 'trial' | 'won' | 'lost'

export interface LeadSource {
  channel?: string
  referrer?: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  keyword?: string
}

export interface Lead {
  id: string
  name?: string
  phone: string
  wechat: string
  company?: string
  note?: string
  scenario: string
  region: string
  recommendedProduct: string
  usageScale: string
  budgetPreference?: string
  leadLevel: LeadLevel
  sourcePage: string
  selectionAnswers?: SelectionAnswers
  recommendationSnapshot?: RecommendationResult
  createdAt: string
  updatedAt: string
  // 阶段 4B：服务端持久化新增字段
  status?: LeadStatus
  assignedTo?: string
  source?: LeadSource
  /** 演示种子数据标记：true 表示内置演示线索，不计入真实线索统计 */
  seed?: boolean
  /** 销售对推荐准确度的反馈 */
  recommendationFeedback?: RecommendationFeedback
  /** 销售跟进状态 */
  followUpStatus?: FollowUpStatus
}

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: '待认领',
  claimed: '已认领',
  following: '跟进中',
  won: '已成交',
  lost: '已流失',
}

export const recommendationFeedbackLabels: Record<RecommendationFeedback, string> = {
  accurate: '推荐准确',
  partial: '部分准确',
  inaccurate: '推荐不准确',
}

export const followUpStatusLabels: Record<FollowUpStatus, string> = {
  pending: '待跟进',
  contacted: '已联系',
  trial: '试用中',
  won: '已成交',
  lost: '已流失',
}
