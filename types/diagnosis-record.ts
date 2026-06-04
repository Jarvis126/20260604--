import type { DiagnosisIssueType } from './diagnosis'

export type DiagnosisResolution = 'self' | 'escalated' | 'unknown'

export interface DiagnosisRecord {
  id: string
  sessionId?: string
  issueType: DiagnosisIssueType
  issueTitle: string
  errorCode?: string
  region?: string
  confidence: number
  conclusion: string
  shouldEscalate: boolean
  resolved: DiagnosisResolution
  createdAt: string
  updatedAt: string
}

export interface DiagnosisRecordInput {
  sessionId?: string
  issueType: DiagnosisIssueType
  issueTitle: string
  errorCode?: string
  region?: string
  confidence: number
  conclusion: string
  shouldEscalate: boolean
}
