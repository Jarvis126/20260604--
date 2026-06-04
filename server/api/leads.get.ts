import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import type { Lead } from '~/types/lead'

/**
 * 销售工作台线索列表（服务端持久化、跨设备共享）。
 * 排序：真实线索按提交时间倒序在前，演示线索在后，保持与原型一致的「真实优先」。
 */
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = query.status ? String(query.status) : undefined
  const scenario = query.scenario ? String(query.scenario) : undefined
  const assignedTo = query.assignedTo ? String(query.assignedTo) : undefined

  let leads = await listDocs<Lead>(COLLECTION.leads)

  if (status) leads = leads.filter((lead) => (lead.status ?? 'new') === status)
  if (scenario) leads = leads.filter((lead) => lead.scenario === scenario)
  if (assignedTo) leads = leads.filter((lead) => lead.assignedTo === assignedTo)

  const byCreatedDesc = (a: Lead, b: Lead) => (a.createdAt < b.createdAt ? 1 : -1)
  const real = leads.filter((lead) => !lead.seed).sort(byCreatedDesc)
  const seed = leads.filter((lead) => lead.seed).sort(byCreatedDesc)

  return ok([...real, ...seed])
})
