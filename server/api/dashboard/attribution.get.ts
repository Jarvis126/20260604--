import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import type { Lead } from '~/types/lead'
import type { AttributionResponse, AttributionRow } from '~/types/dashboard'

/**
 * 来源归因：按场景 / 关键词统计真实线索与高意向数，回答「哪些场景/关键词更易转化」。
 */
export default defineEventHandler(async () => {
  const leads = (await listDocs<Lead>(COLLECTION.leads)).filter((lead) => !lead.seed)

  const group = (keyOf: (lead: Lead) => string | undefined): AttributionRow[] => {
    const map = new Map<string, AttributionRow>()
    for (const lead of leads) {
      const key = keyOf(lead)
      if (!key) continue
      const row = map.get(key) ?? { label: key, leads: 0, highIntent: 0 }
      row.leads += 1
      if (lead.leadLevel === 'high') row.highIntent += 1
      map.set(key, row)
    }
    return [...map.values()].sort((a, b) => b.leads - a.leads)
  }

  return ok<AttributionResponse>({
    byScenario: group((lead) => lead.scenario),
    byKeyword: group((lead) => lead.source?.keyword),
  })
})
