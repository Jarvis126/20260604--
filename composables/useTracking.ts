import type { LeadSource } from '~/types/lead'
import type { TrackEventType } from '~/types/tracking'

interface TrackPayload {
  page?: string
  scenarioKey?: string
  leadId?: string
  meta?: Record<string, unknown>
}

/**
 * 阶段 4B：前端埋点。生成匿名 sessionId（cookie），并以 fire-and-forget 方式上报事件。
 * 失败时静默忽略，绝不影响页面交互。
 */
export const useTracking = () => {
  const sessionId = useCookie<string>('mb_sid', {
    maxAge: 60 * 60 * 24 * 180,
    sameSite: 'lax',
    path: '/',
  })

  if (import.meta.client && !sessionId.value) {
    sessionId.value = `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  }

  const source = useState<LeadSource>('mb-source', () => ({}))

  const track = (type: TrackEventType, payload: TrackPayload = {}) => {
    if (!import.meta.client) return
    $fetch('/api/track', {
      method: 'POST',
      body: {
        type,
        sessionId: sessionId.value,
        source: source.value,
        ...payload,
      },
    }).catch(() => {
      /* 埋点失败不影响体验 */
    })
  }

  return { sessionId, source, track }
}
