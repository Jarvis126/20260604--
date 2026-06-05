export type LeadLevel = 'high' | 'medium' | 'low'

/** 数据可信度：来自 docs/product-knowledge 知识库标注 */
export type Confidence = 'high' | 'medium' | 'low'

/** 品牌适配判断：用于推荐页「为什么不是其他品牌」对比 */
export type BrandVerdict = '首选' | '备选' | '暂不首推' | '不推荐'

export interface BrandJudgement {
  brand: string
  verdict: BrandVerdict
  reason: string
}

/** 销售承接路由（部门名暂以贴合度文档转述为准，待销售规划截图最终确认） */
export interface SalesRouting {
  department: string
  region?: string
  note?: string
}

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
  /** 多品牌对比表 */
  brandComparison?: BrandJudgement[]
  /** 销售承接建议 */
  salesRouting?: SalesRouting
  /** 销售需向客户确认的问题 */
  confirmQuestions?: string[]
  /** 推荐可信度（规则来自官网事实 + 推断） */
  confidence?: Confidence
  /** 是否需要人工（销售）确认后才可视为最终方案 */
  needHumanReview?: boolean
  /** 答案冲突提示（如选低价却做账号稳定型业务） */
  conflictNote?: string
  /** 帮助文档链接 */
  helpDocUrl?: string
}

export interface RecommendationPlan {
  brandName: string
  productName: string
  productType: string
  packageSuggestion: string
  description: string
  /** 官网公开价格 / 起价；缺失时为 null，前台显示「需销售确认」 */
  priceHint?: string | null
  /** 该条事实的可信度 */
  confidence?: Confidence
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
