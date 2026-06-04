export type AnalyticsEventName =
  | 'page_view_scene'
  | 'click_start_selection'
  | 'selection_start'
  | 'selection_answer'
  | 'selection_complete'
  | 'result_view'
  | 'lead_form_view'
  | 'lead_submit'
  | 'sales_plan_view'
  | 'sales_script_copy'
  | 'diagnosis_start'
  | 'diagnosis_issue_select'
  | 'diagnosis_result_view'
  | 'diagnosis_manual_click'

export interface AnalyticsEvent {
  id: string
  eventName: AnalyticsEventName
  pagePath: string
  sessionId?: string
  leadId?: string
  payload?: Record<string, unknown>
  createdAt: string
}
