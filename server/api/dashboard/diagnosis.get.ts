import { diagnosisIssueRanking } from '~/data/dashboard-metrics'
import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import type { DiagnosisRecord } from '~/types/diagnosis-record'
import type { DiagnosisResponse, DiagnosisStat } from '~/types/dashboard'

/**
 * 诊断 Top 问题 + 自助解决率。真实记录不足时回退演示排行。
 */
export default defineEventHandler(async () => {
  const records = await listDocs<DiagnosisRecord>(COLLECTION.diagnosis)

  let topIssues: DiagnosisStat[]
  if (records.length) {
    const map = new Map<string, number>()
    for (const record of records) {
      map.set(record.issueTitle, (map.get(record.issueTitle) ?? 0) + 1)
    }
    topIssues = [...map.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
  }
  else {
    topIssues = diagnosisIssueRanking
  }

  const resolved = records.filter((record) => record.resolved === 'self').length
  const escalated = records.filter((record) => record.resolved === 'escalated').length
  const decided = resolved + escalated

  return ok<DiagnosisResponse>({
    topIssues,
    total: records.length,
    resolved,
    escalated,
    resolveRate: decided ? Math.round((resolved / decided) * 100) : 0,
  })
})
