import type { ApiSuccessResponse } from '~/types/api'

interface HealthPayload {
  status: 'ok'
  service: string
  timestamp: string
}

export default defineEventHandler((): ApiSuccessResponse<HealthPayload> => {
  return {
    success: true,
    data: {
      status: 'ok',
      service: 'multi-brand-agent-mvp',
      timestamp: new Date().toISOString(),
    },
    message: 'ok',
  }
})
