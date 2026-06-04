export type ProductType =
  | 'static-residential'
  | 'dynamic-residential'
  | 'tunnel-proxy'
  | 'datacenter-proxy'
  | 'domestic-stable-proxy'
  | 'long-term-residential'

export type AccessMethod =
  | 'api'
  | 'username-password'
  | 'whitelist'
  | 'client'
  | 'browser-profile'
  | 'sales-assisted'

export interface Product {
  id: string
  brandId: string
  name: string
  type: ProductType
  description: string
  suitableScenarios: string[]
  suitableRegions: string[]
  accessMethods: AccessMethod[]
  strengths: string[]
  weaknesses: string[]
  isActive: boolean
}
