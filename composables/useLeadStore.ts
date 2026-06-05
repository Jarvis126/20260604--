import type { ApiSuccessResponse } from '~/types/api'
import type { FollowUpStatus, Lead, LeadStatus, RecommendationFeedback } from '~/types/lead'
import type { SalesFeedback, SalesFeedbackInput } from '~/types/feedback'
import type { RecommendationResult } from '~/types/recommendation'
import type { SelectionAnswers } from '~/types/selection'

/**
 * 阶段 4B：线索改为服务端持久化（Nitro useStorage），跨设备/跨用户共享。
 * 保留原有对外 API（addLead / allLeads / realLeadStats / getLeadById / clearRealLeads），
 * 调用页面无需感知存储实现的变化。
 */
export const useLeadStore = () => {
  const leads = useState<Lead[]>('server-leads', () => [])
  const loaded = useState<boolean>('server-leads-loaded', () => false)
  const pending = useState<boolean>('server-leads-pending', () => false)
  const { source } = useTracking()

  const fetchLeads = async () => {
    if (pending.value) return
    pending.value = true
    try {
      const res = await $fetch<ApiSuccessResponse<Lead[]>>('/api/leads')
      leads.value = res.data
      loaded.value = true
    }
    catch {
      /* 列表加载失败时保持现有数据 */
    }
    finally {
      pending.value = false
    }
  }

  if (import.meta.client && !loaded.value && !pending.value) {
    fetchLeads()
  }

  const addLead = async (input: {
    name?: string
    phone: string
    wechat: string
    company?: string
    note?: string
    sourcePage: string
    selectionAnswers?: SelectionAnswers
    recommendation: RecommendationResult
  }) => {
    const res = await $fetch<ApiSuccessResponse<Lead>>('/api/leads', {
      method: 'POST',
      body: {
        name: input.name,
        phone: input.phone,
        wechat: input.wechat,
        company: input.company,
        note: input.note,
        sourcePage: input.sourcePage,
        selectionAnswers: input.selectionAnswers,
        recommendation: input.recommendation,
        source: source.value,
      },
    })
    leads.value = [res.data, ...leads.value.filter((item) => item.id !== res.data.id)]
    return res.data
  }

  const updateLead = async (id: string, patch: { status?: LeadStatus; assignedTo?: string; recommendationFeedback?: RecommendationFeedback; followUpStatus?: FollowUpStatus }) => {
    const res = await $fetch<ApiSuccessResponse<Lead>>(`/api/leads/${id}`, {
      method: 'PATCH',
      body: patch,
    })
    leads.value = leads.value.map((item) => (item.id === id ? res.data : item))
    return res.data
  }

  const submitFeedback = async (id: string, body: SalesFeedbackInput) => {
    const res = await $fetch<ApiSuccessResponse<SalesFeedback>>(`/api/leads/${id}/feedback`, {
      method: 'POST',
      body,
    })
    // 反馈可能推进线索状态，刷新单条
    await fetchLeads()
    return res.data
  }

  const allLeads = computed(() => leads.value)

  const getLeadById = (id: string) => leads.value.find((item) => item.id === id)

  const clearRealLeads = async () => {
    await $fetch('/api/_dev/reset', { method: 'POST' }).catch(() => {})
    await fetchLeads()
  }

  const realLeadStats = computed(() => {
    const totals = {
      total: 0,
      high: 0,
      medium: 0,
      low: 0,
      byScenario: {} as Record<string, number>,
    }

    for (const lead of leads.value) {
      if (lead.seed) continue
      totals.total += 1
      totals[lead.leadLevel] += 1
      totals.byScenario[lead.scenario] = (totals.byScenario[lead.scenario] ?? 0) + 1
    }

    return totals
  })

  return {
    realLeads: leads,
    allLeads,
    realLeadStats,
    pending,
    addLead,
    updateLead,
    submitFeedback,
    getLeadById,
    clearRealLeads,
    refresh: fetchLeads,
    // 兼容旧调用名
    loadFromStorage: fetchLeads,
  }
}
