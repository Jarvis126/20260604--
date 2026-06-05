export type SelectionQuestionType = 'single' | 'multiple'

export interface SelectionQuestion {
  id: string
  order: number
  title: string
  description?: string
  type: SelectionQuestionType
  options: SelectionOption[]
  required: boolean
}

export interface SelectionOption {
  label: string
  value: string
  description?: string
}

export interface SelectionAnswers {
  scenario?: string
  region?: string
  priority?: string
  ipUsage?: string
  accessMethod?: string
  technicalAbility?: string
  usageScale?: string
  budgetPreference?: string
  trialExperience?: string
}

export interface SelectionSession {
  id: string
  answers: SelectionAnswers
  currentStep: number
  isCompleted: boolean
  createdAt: string
  updatedAt: string
}
