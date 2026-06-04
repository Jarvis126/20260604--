import { mockLeads } from '~/data/mock-leads'
import { COLLECTION, clearCollection, ok, setDoc } from '~/server/utils/store'
import type { Lead } from '~/types/lead'

/**
 * 仅开发环境可用：清空真实线索/事件/反馈/诊断记录，并重置为初始演示种子。
 * 供 E2E 在 beforeEach 调用，保证测试隔离。生产环境直接 404。
 */
export default defineEventHandler(async (event) => {
  if (!import.meta.dev) {
    setResponseStatus(event, 404)
    return { success: false as const, error: { code: 'NOT_FOUND', message: 'Not found' } }
  }

  await Promise.all([
    clearCollection(COLLECTION.leads),
    clearCollection(COLLECTION.events),
    clearCollection(COLLECTION.feedback),
    clearCollection(COLLECTION.diagnosis),
  ])

  for (const lead of mockLeads) {
    await setDoc<Lead>(COLLECTION.leads, lead.id, { ...lead, seed: true, status: 'new' })
  }

  return ok({ reset: true })
})
