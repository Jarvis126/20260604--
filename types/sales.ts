import type { LeadLevel } from './recommendation'

export interface SalesPlan {
  id: string
  leadId: string
  customerSummary: CustomerSummary
  leadLevel: LeadLevel
  recommendedPlan: string
  alternativePlan: string
  notRecommendedPlan: string
  recommendationReason: string[]
  riskReminder: string[]
  scripts: SalesScripts
  createdAt: string
}

export interface CustomerSummary {
  scenario: string
  region: string
  usageScale: string
  technicalAbility: string
  accessMethod: string
  budgetPreference?: string
}

export interface SalesScripts {
  wechat: string
  phone: string
  email: string
}

export interface SalesFeedback {
  id: string
  leadId: string
  accuracy: 'accurate' | 'inaccurate' | 'need-other-product'
  dealStatus?: 'pending' | 'won' | 'lost'
  note?: string
  createdAt: string
}
