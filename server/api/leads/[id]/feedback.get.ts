import { COLLECTION, listDocs, ok } from '~/server/utils/store'
import type { SalesFeedback } from '~/types/feedback'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const all = await listDocs<SalesFeedback>(COLLECTION.feedback)
  const items = all
    .filter((item) => item.leadId === id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
  return ok(items)
})
