import type { RecommendationResult } from './recommendation'
import type { SelectionAnswers } from './selection'
import type { LeadLevel } from './recommendation'

export type LeadStatus = 'new' | 'claimed' | 'following' | 'won' | 'lost'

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
}

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: '待认领',
  claimed: '已认领',
  following: '跟进中',
  won: '已成交',
  lost: '已流失',
}
