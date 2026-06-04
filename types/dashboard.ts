export interface FunnelStage {
  key: string
  label: string
  /** 真实事件统计 */
  real: number
  /** 演示基线 */
  demo: number
}

export interface FunnelResponse {
  stages: FunnelStage[]
  realTotal: number
}

export interface AttributionRow {
  label: string
  leads: number
  highIntent: number
}

export interface AttributionResponse {
  byScenario: AttributionRow[]
  byKeyword: AttributionRow[]
}

export interface DiagnosisStat {
  label: string
  value: number
}

export interface DiagnosisResponse {
  topIssues: DiagnosisStat[]
  total: number
  resolved: number
  escalated: number
  resolveRate: number
}

export interface QualityResponse {
  total: number
  high: number
  medium: number
  low: number
  highIntentRate: number
  withFeedback: number
  recommendationAccurateRate: number | null
}

export type AlertSeverity = 'orange' | 'red'

export interface AlertItem {
  id: string
  name: string
  scenario: string
  region: string
  leadLevel: 'high' | 'medium' | 'low'
  status: string
  severity: AlertSeverity
  reason: string
  createdAt: string
}

export interface AlertsResponse {
  highTotal: number
  followed: number
  followRate: number
  warnings: AlertItem[]
}

export interface SeoCoverageRow {
  key: string
  label: string
  views: number
  selections: number
  leads: number
  highLeads: number
  captureRate: number
  health: 'good' | 'weak' | 'none'
}

export interface SeoCoverageResponse {
  rows: SeoCoverageRow[]
  totalViews: number
  totalLeads: number
}
