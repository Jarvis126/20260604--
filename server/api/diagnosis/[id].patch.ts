import { COLLECTION, getDoc, ok, setDoc } from '~/server/utils/store'
import type { DiagnosisRecord, DiagnosisResolution } from '~/types/diagnosis-record'

/**
 * 标记诊断是否自助解决 / 转人工，支撑「试用诊断是否帮助自助解决高频问题」。
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const record = id ? await getDoc<DiagnosisRecord>(COLLECTION.diagnosis, id) : null

  if (!record) {
    setResponseStatus(event, 404)
    return { success: false as const, error: { code: 'DIAGNOSIS_NOT_FOUND', message: '未找到诊断记录' } }
  }

  const body = await readBody<{ resolved: DiagnosisResolution }>(event)
  record.resolved = body.resolved ?? record.resolved
  record.updatedAt = new Date().toISOString()
  await setDoc<DiagnosisRecord>(COLLECTION.diagnosis, record.id, record)
  return ok(record)
})
