export type FeedbackOutcome = 'following' | 'won' | 'lost' | 'invalid'

export interface SalesFeedback {
  id: string
  leadId: string
  salesId?: string
  /** 销售选择的反馈标签，如「推荐准确」「成交」等 */
  tag?: string
  /** 推荐是否准确（由标签推导，便于聚合「推荐准确率」） */
  recommendationAccurate?: boolean | null
  /** 是否使用了系统生成的话术 */
  usedScript?: boolean
  outcome?: FeedbackOutcome
  note?: string
  createdAt: string
}

export interface SalesFeedbackInput {
  tag?: string
  usedScript?: boolean
  outcome?: FeedbackOutcome
  note?: string
  salesId?: string
}
