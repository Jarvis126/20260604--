export type LeadLevel = 'high' | 'medium' | 'low'

export interface RecommendationResult {
  id: string
  selectionSessionId?: string
  primaryPlan: RecommendationPlan
  alternativePlan?: RecommendationPlan
  notRecommendedPlan?: NotRecommendedPlan
  reasons: string[]
  riskTips: string[]
  trialSuggestion: string
  salesScript: SalesScriptPreview
  leadLevel: LeadLevel
  createdAt: string
}

export interface RecommendationPlan {
  brandName: string
  productName: string
  productType: string
  packageSuggestion: string
  description: string
}

export interface NotRecommendedPlan {
  productType: string
  reason: string
}

export interface SalesScriptPreview {
  wechat: string
  phone: string
  email: string
}
