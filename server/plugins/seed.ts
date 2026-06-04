import { mockLeads } from '~/data/mock-leads'
import { COLLECTION, getDoc, setDoc } from '~/server/utils/store'
import type { Lead } from '~/types/lead'

/**
 * 阶段 4B：启动时确保演示线索（seed）存在，便于看板/销售列表有基础展示。
 * 演示线索带 seed:true，不计入「真实线索」统计与漏斗。
 */
export default defineNitroPlugin(async () => {
  for (const lead of mockLeads) {
    const existing = await getDoc<Lead>(COLLECTION.leads, lead.id)
    if (!existing) {
      await setDoc<Lead>(COLLECTION.leads, lead.id, {
        ...lead,
        seed: true,
        status: 'new',
      })
    }
  }
})
