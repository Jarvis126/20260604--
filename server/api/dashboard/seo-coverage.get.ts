import { scenarioLabels } from '~/composables/useSelectionFlow'
import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import type { Lead } from '~/types/lead'
import type { TrackEvent } from '~/types/tracking'
import type { SeoCoverageResponse, SeoCoverageRow } from '~/types/dashboard'

const SCENARIO_KEYS = ['tiktok', 'crawler', 'domestic-enterprise']

/**
 * SEO 流量承接有效性：各场景页的访问 → 选型 → 线索转化，识别承接薄弱的场景。
 */
export default defineEventHandler(async () => {
  const [events, leads] = await Promise.all([
    listDocs<TrackEvent>(COLLECTION.events),
    listDocs<Lead>(COLLECTION.leads),
  ])

  const realLeads = leads.filter((lead) => !lead.seed)

  const rows: SeoCoverageRow[] = SCENARIO_KEYS.map((key) => {
    const label = scenarioLabels[key] ?? key
    const views = events.filter((evt) => evt.type === 'scenario_view' && evt.scenarioKey === key).length
    const selections = events.filter((evt) => evt.type === 'selection_start' && evt.scenarioKey === key).length
    const scenarioLeads = realLeads.filter((lead) => lead.scenario === label)
    const leadCount = scenarioLeads.length
    const highLeads = scenarioLeads.filter((lead) => lead.leadLevel === 'high').length
    const captureRate = views ? Math.round((leadCount / views) * 100) : 0

    let health: SeoCoverageRow['health'] = 'good'
    if (views === 0) health = 'none'
    else if (captureRate < 5) health = 'weak'

    return { key, label, views, selections, leads: leadCount, highLeads, captureRate, health }
  })

  return ok<SeoCoverageResponse>({
    rows,
    totalViews: rows.reduce((sum, row) => sum + row.views, 0),
    totalLeads: rows.reduce((sum, row) => sum + row.leads, 0),
  })
})
