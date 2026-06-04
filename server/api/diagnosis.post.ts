import { COLLECTION, genId, ok, setDoc } from '~/server/utils/store'
import type { DiagnosisRecord, DiagnosisRecordInput } from '~/types/diagnosis-record'

/**
 * 试用诊断记录入库：用于看板「诊断 Top 问题 / 自助解决率」统计。
 */
export default defineEventHandler(async (event) => {
  const body = await readBody<DiagnosisRecordInput>(event)

  if (!body?.issueType) {
    setResponseStatus(event, 400)
    return { success: false as const, error: { code: 'INVALID_DIAGNOSIS', message: '缺少问题类型' } }
  }

  const id = genId('diag')
  const now = new Date().toISOString()
  const record: DiagnosisRecord = {
    id,
    sessionId: body.sessionId,
    issueType: body.issueType,
    issueTitle: body.issueTitle,
    errorCode: body.errorCode,
    region: body.region,
    confidence: body.confidence,
    conclusion: body.conclusion,
    shouldEscalate: body.shouldEscalate,
    resolved: 'unknown',
    createdAt: now,
    updatedAt: now,
  }

  await setDoc<DiagnosisRecord>(COLLECTION.diagnosis, id, record)
  return ok(record)
})
