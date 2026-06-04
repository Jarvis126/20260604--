import { COLLECTION, genId, ok, setDoc } from '~/server/utils/store'
import type { TrackEvent, TrackEventInput } from '~/types/tracking'

/**
 * 埋点上报：记录链路关键事件，用于看板真实漏斗与归因。
 * 失败不应影响前端体验，前端以 fire-and-forget 方式调用。
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<TrackEventInput>(event)

  if (!body?.type) {
    setResponseStatus(event, 400)
    return { success: false as const, error: { code: 'INVALID_EVENT', message: '缺少事件类型' } }
  }

  const id = genId('evt')
  const record: TrackEvent = {
    id,
    type: body.type,
    sessionId: body.sessionId,
    page: body.page,
    scenarioKey: body.scenarioKey,
    leadId: body.leadId,
    meta: body.meta,
    source: body.source,
    createdAt: new Date().toISOString(),
  }

  await setDoc<TrackEvent>(COLLECTION.events, id, record)
  return ok({ id })
})
