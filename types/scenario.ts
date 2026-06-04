export type ScenarioKey = 'tiktok' | 'crawler' | 'domestic-enterprise'

export interface Scenario {
  id: string
  key: ScenarioKey
  title: string
  subtitle: string
  description: string
  painPoints: string[]
  recommendedProductTypes: string[]
  unsuitableProductTypes: string[]
  primaryCtaText: string
  secondaryCtaText: string
  faq: ScenarioFaq[]
  seo: ScenarioSeo
}

export interface ScenarioSeo {
  searchIntent: string
  keywords: string[]
  routeBrands: string[]
}

export interface ScenarioFaq {
  question: string
  answer: string
}
