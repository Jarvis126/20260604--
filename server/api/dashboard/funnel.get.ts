import { conversionFunnel } from '~/data/dashboard-metrics'
import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import type { Lead } from '~/types/lead'
import type { TrackEvent, TrackEventType } from '~/types/tracking'
import type { DiagnosisRecord } from '~/types/diagnosis-record'
import type { FunnelResponse, FunnelStage } from '~/types/dashboard'

const demoOf = (stage: string) => conversionFunnel.find((item) => item.stage === stage)?.value ?? 0

/**
 * 真实成交漏斗：基于埋点事件 + 线索 + 诊断记录统计；演示基线作为兜底展示。
 */
export default defineEventHandler(async () => {
  const [events, leads, diagnosis] = await Promise.all([
    listDocs<TrackEvent>(COLLECTION.events),
    listDocs<Lead>(COLLECTION.leads),
    listDocs<DiagnosisRecord>(COLLECTION.diagnosis),
  ])

  const count = (type: TrackEventType) => events.filter((evt) => evt.type === type).length
  const realLeads = leads.filter((lead) => !lead.seed).length

  const stages: FunnelStage[] = [
    { key: 'scenario', label: '场景页访问', real: count('scenario_view'), demo: demoOf('场景页访问') },
    { key: 'selection_start', label: '开始选型', real: count('selection_start'), demo: demoOf('开始选型') },
    { key: 'selection_complete', label: '完成选型', real: count('selection_complete'), demo: demoOf('完成选型') },
    { key: 'result', label: '查看推荐', real: count('result_view'), demo: demoOf('查看推荐') },
    { key: 'lead', label: '提交线索', real: realLeads, demo: demoOf('提交线索') },
    { key: 'diagnosis', label: '试用诊断', real: diagnosis.length, demo: demoOf('试用诊断') },
    { key: 'sales', label: '销售查看', real: count('sales_view'), demo: demoOf('销售查看') },
  ]

  const realTotal = stages.reduce((sum, stage) => sum + stage.real, 0)
  return ok<FunnelResponse>({ stages, realTotal })
})
