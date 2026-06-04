import type { LeadSource } from './lead'

export type TrackEventType =
  | 'page_view'
  | 'scenario_view'
  | 'selection_start'
  | 'selection_complete'
  | 'result_view'
  | 'lead_submit'
  | 'diagnosis_run'
  | 'diagnosis_resolved'
  | 'diagnosis_escalated'
  | 'sales_view'
  | 'sales_feedback'
  | 'script_copy'

export interface TrackEvent {
  id: string
  type: TrackEventType
  sessionId?: string
  page?: string
  scenarioKey?: string
  leadId?: string
  meta?: Record<string, unknown>
  source?: LeadSource
  createdAt: string
}

export interface TrackEventInput {
  type: TrackEventType
  sessionId?: string
  page?: string
  scenarioKey?: string
  leadId?: string
  meta?: Record<string, unknown>
  source?: LeadSource
}
