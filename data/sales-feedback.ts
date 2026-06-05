import type { FollowUpStatus, RecommendationFeedback } from '~/types/lead'

/**
 * 销售工作台「推荐反馈 / 跟进状态」选项集中维护，避免业务文案散落在组件里。
 * tone 复用现有 UiBadge 语义色。
 */
export type BadgeTone = 'success' | 'warning' | 'neutral' | 'danger'

export interface FeedbackOption {
  value: RecommendationFeedback
  label: string
  tone: BadgeTone
}

export interface FollowUpOption {
  value: FollowUpStatus
  label: string
  tone: BadgeTone
}

export const recommendationFeedbackOptions: FeedbackOption[] = [
  { value: 'accurate', label: '推荐准确', tone: 'success' },
  { value: 'partial', label: '部分准确', tone: 'warning' },
  { value: 'inaccurate', label: '推荐不准确', tone: 'danger' },
]

export const followUpStatusOptions: FollowUpOption[] = [
  { value: 'pending', label: '待跟进', tone: 'neutral' },
  { value: 'contacted', label: '已联系', tone: 'success' },
  { value: 'trial', label: '试用中', tone: 'warning' },
  { value: 'won', label: '已成交', tone: 'success' },
  { value: 'lost', label: '已流失', tone: 'danger' },
]

export const recommendationFeedbackTone: Record<RecommendationFeedback, BadgeTone> = {
  accurate: 'success',
  partial: 'warning',
  inaccurate: 'danger',
}

export const followUpStatusTone: Record<FollowUpStatus, BadgeTone> = {
  pending: 'neutral',
  contacted: 'success',
  trial: 'warning',
  won: 'success',
  lost: 'danger',
}

/** 推荐反馈 → 既有销售反馈标签（喂给看板「推荐准确率」聚合） */
export const recommendationFeedbackToTag: Record<RecommendationFeedback, string> = {
  accurate: '推荐准确',
  partial: '部分准确',
  inaccurate: '推荐不准确',
}

/** 跟进状态 → 既有 LeadStatus（保持领导大屏「跟进覆盖率」预警一致） */
export const followUpToLeadStatus: Record<FollowUpStatus, 'new' | 'following' | 'won' | 'lost'> = {
  pending: 'new',
  contacted: 'following',
  trial: 'following',
  won: 'won',
  lost: 'lost',
}
