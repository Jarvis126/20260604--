export type DiagnosisIssueType =
  | 'api-failed'
  | 'whitelist-invalid'
  | 'auth-failed'
  | 'region-mismatch'
  | 'latency-timeout'

export interface DiagnosisIssue {
  id: string
  type: DiagnosisIssueType
  title: string
  description: string
  possibleCauses: string[]
  checkSteps: string[]
  solutions: string[]
  helpDocTitle?: string
  helpDocUrl?: string
  shouldEscalateToHuman: boolean
  requiredInfoForSupport: string[]
}
