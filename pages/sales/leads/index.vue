<script setup lang="ts">
import { mockSalesPlans } from '~/data/mock-leads'
import {
  followUpStatusOptions,
  followUpStatusTone,
  recommendationFeedbackOptions,
  recommendationFeedbackToTag,
  recommendationFeedbackTone,
} from '~/data/sales-feedback'

import type { FollowUpStatus, RecommendationFeedback } from '~/types/lead'
import {
  followUpStatusLabels,
  leadStatusLabels,
  recommendationFeedbackLabels,
} from '~/types/lead'

useSeoMeta({ title: '销售线索工作台', robots: 'noindex, nofollow' })

const { allLeads, realLeadStats, getLeadById, submitFeedback, updateLead } = useLeadStore()
const { getOptionLabel } = useSelectionFlow()
const { track } = useTracking()

const levelLabel = {
  high: '高意向',
  medium: '中意向',
  low: '低意向',
}

const levelTone = {
  high: 'success',
  medium: 'warning',
  low: 'neutral',
} as const

const activeId = ref<string | null>(null)
const activeLead = computed(() => (activeId.value ? getLeadById(activeId.value) : undefined))
const fallbackSalesPlan = computed(() => mockSalesPlans.find((item) => item.leadId === activeId.value) ?? mockSalesPlans[0])
const scriptCopied = ref(false)
const feedbackNote = ref('')
const feedbackSaving = ref(false)
const feedbackSaved = ref(false)
// 推荐反馈 / 跟进状态（两条独立轴）
const activeRecFeedback = ref<RecommendationFeedback | ''>('')
const activeFollowUp = ref<FollowUpStatus | ''>('')

const customerSummary = computed<Array<[string, string]>>(() => {
  const lead = activeLead.value
  if (!lead) return []

  if (lead.selectionAnswers) {
    return ([
      ['业务场景', lead.scenario],
      ['地区', lead.region],
      ['使用规模', lead.usageScale],
      ['接入方式', getOptionLabel('accessMethod', lead.selectionAnswers.accessMethod)],
      ['技术能力', getOptionLabel('technicalAbility', lead.selectionAnswers.technicalAbility)],
      ['预算倾向', getOptionLabel('budgetPreference', lead.selectionAnswers.budgetPreference)],
    ] as Array<[string, string]>).filter((item) => item[1])
  }

  const fallbackLabels: Record<string, string> = {
    scenario: '业务场景',
    region: '地区',
    usageScale: '使用规模',
    technicalAbility: '技术能力',
    accessMethod: '接入方式',
    budgetPreference: '预算倾向',
  }
  return Object.entries(fallbackSalesPlan.value.customerSummary).map(
    ([key, value]) => [fallbackLabels[key] ?? key, value] as [string, string],
  )
})

const recommendationView = computed(() => {
  const lead = activeLead.value
  if (lead?.recommendationSnapshot) {
    return {
      recommendedPlan: lead.recommendationSnapshot.primaryPlan.productName,
      alternativePlan: lead.recommendationSnapshot.alternativePlan?.productName ?? '暂无',
      notRecommendedPlan: lead.recommendationSnapshot.notRecommendedPlan?.productType ?? '暂无',
      recommendationReason: lead.recommendationSnapshot.reasons,
      riskReminder: lead.recommendationSnapshot.riskTips,
      scripts: lead.recommendationSnapshot.salesScript,
    }
  }
  return fallbackSalesPlan.value
})

const openLead = (id: string) => {
  activeId.value = id
  scriptCopied.value = false
  feedbackNote.value = ''
  feedbackSaved.value = false
  const lead = getLeadById(id)
  activeRecFeedback.value = lead?.recommendationFeedback ?? ''
  activeFollowUp.value = lead?.followUpStatus ?? ''
  track('sales_view', { page: '/sales/leads', leadId: id })
}

const closeDrawer = () => {
  activeId.value = null
}

const copyScript = async () => {
  try {
    await navigator.clipboard.writeText(recommendationView.value.scripts.wechat)
  }
  catch {
    /* 演示环境下 clipboard 不可用时仍标记已复制 */
  }
  scriptCopied.value = true
  if (activeId.value) track('script_copy', { page: '/sales/leads', leadId: activeId.value })
}

// 推荐反馈：点击即持久化到线索，并喂给看板「推荐准确率」
const selectRecFeedback = async (value: RecommendationFeedback) => {
  if (!activeLead.value) return
  activeRecFeedback.value = value
  feedbackSaved.value = false
  await updateLead(activeLead.value.id, { recommendationFeedback: value })
  await submitFeedback(activeLead.value.id, {
    tag: recommendationFeedbackToTag[value],
    note: feedbackNote.value.trim(),
    usedScript: scriptCopied.value,
  })
  track('sales_feedback', { page: '/sales/leads', leadId: activeLead.value.id, meta: { feedback: value } })
}

// 跟进状态：点击即持久化（自动映射到 LeadStatus，保持大屏预警一致）
const selectFollowUp = async (value: FollowUpStatus) => {
  if (!activeLead.value) return
  activeFollowUp.value = value
  await updateLead(activeLead.value.id, { followUpStatus: value })
  track('sales_followup', { page: '/sales/leads', leadId: activeLead.value.id, meta: { status: value } })
}

const saveFeedbackNote = async () => {
  if (!activeLead.value || !activeRecFeedback.value) return
  feedbackSaving.value = true
  try {
    await submitFeedback(activeLead.value.id, {
      tag: recommendationFeedbackToTag[activeRecFeedback.value],
      note: feedbackNote.value.trim(),
      usedScript: scriptCopied.value,
    })
    feedbackSaved.value = true
  }
  finally {
    feedbackSaving.value = false
  }
}

const claimLead = async () => {
  if (!activeLead.value) return
  await updateLead(activeLead.value.id, { status: 'claimed', assignedTo: '当前销售' })
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeDrawer()
}

watch(activeId, (value) => {
  if (!import.meta.client) return
  document.body.style.overflow = value ? 'hidden' : ''
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Sales"
      title="销售线索跟进"
      description="销售在同一个列表里连续处理线索：点击「查看详情」在右侧抽屉内查看客户画像、推荐方案与话术。"
    />

    <CommonJourneyNav
      current="sales"
      source="用户提交的真实线索（浏览器本地）+ 默认演示线索"
      :next="{ label: '数据复盘', to: '/dashboard' }"
    />

    <section class="mb-8 grid gap-4 md:grid-cols-4">
      <CommonMetricCard label="真实线索" :value="String(realLeadStats.total)" note="本地保存数量" tone="green" />
      <CommonMetricCard label="高意向" :value="String(realLeadStats.high)" note="真实高意向数量" tone="sky" />
      <CommonMetricCard label="中意向" :value="String(realLeadStats.medium)" note="真实中意向数量" />
      <CommonMetricCard label="低意向" :value="String(realLeadStats.low)" note="真实低意向数量" tone="green" />
    </section>

    <UiCard v-if="allLeads.length">
      <div class="mb-5 flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p class="text-eyebrow">Lead queue</p>
          <h2 class="mt-2 text-2xl font-black text-slate-950">线索列表</h2>
        </div>
        <div class="flex flex-wrap gap-2">
          <UiBadge tone="success">意向等级：全部</UiBadge>
          <UiBadge>真实线索优先展示</UiBadge>
          <UiBadge>场景：全部</UiBadge>
        </div>
      </div>
      <UiTable>
        <thead>
          <tr>
            <th>客户</th>
            <th>场景</th>
            <th>地区</th>
            <th>推荐产品</th>
            <th>意向等级</th>
            <th>反馈 / 跟进</th>
            <th>提交时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="lead in allLeads" :key="lead.id" data-testid="sales-lead-row">
            <td>
              <div class="space-y-1">
                <p class="font-semibold text-slate-950">{{ lead.name }}</p>
                <p class="text-caption">{{ lead.company || '未填写公司' }}</p>
              </div>
            </td>
            <td>{{ lead.scenario }}</td>
            <td>{{ lead.region }}</td>
            <td class="font-medium text-slate-800">{{ lead.recommendedProduct }}</td>
            <td><UiBadge :tone="levelTone[lead.leadLevel]">{{ levelLabel[lead.leadLevel] }}</UiBadge></td>
            <td>
              <div class="flex flex-wrap gap-1.5">
                <UiBadge v-if="lead.recommendationFeedback" :tone="recommendationFeedbackTone[lead.recommendationFeedback]">{{ recommendationFeedbackLabels[lead.recommendationFeedback] }}</UiBadge>
                <UiBadge v-if="lead.followUpStatus" :tone="followUpStatusTone[lead.followUpStatus]">{{ followUpStatusLabels[lead.followUpStatus] }}</UiBadge>
                <span v-if="!lead.recommendationFeedback && !lead.followUpStatus" class="text-caption text-slate-400">待跟进</span>
              </div>
            </td>
            <td>{{ lead.createdAt.slice(0, 10) }}</td>
            <td>
              <button
                type="button"
                data-testid="sales-view-detail"
                class="micro-transition inline-flex h-9 cursor-pointer items-center rounded-md border border-[rgb(var(--border-strong))] bg-white px-3 text-sm font-semibold text-[rgb(var(--brand-strong))] hover:border-[rgb(var(--brand))] hover:bg-[rgb(var(--brand-soft))]"
                @click="openLead(lead.id)"
              >
                查看详情
              </button>
            </td>
          </tr>
        </tbody>
      </UiTable>
    </UiCard>

    <UiCard v-else data-testid="sales-empty">
      <h2 class="text-2xl font-black text-slate-950">暂无线索</h2>
      <p class="mt-3 text-sm leading-7 text-slate-600">当前没有可展示的线索，请先从推荐结果页提交一条线索。</p>
      <NuxtLink to="/result" class="micro-transition mt-5 inline-flex h-11 items-center rounded-md bg-[rgb(var(--brand))] px-5 text-sm font-semibold text-white hover:bg-[rgb(var(--brand-hover))]">
        去查看推荐结果
      </NuxtLink>
    </UiCard>

    <!-- Detail drawer -->
    <Teleport to="body">
      <Transition name="drawer-fade">
        <div v-if="activeLead" class="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm" @click="closeDrawer" />
      </Transition>
      <Transition name="drawer-slide">
        <aside
          v-if="activeLead"
          data-testid="sales-drawer"
          class="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col bg-[rgb(var(--background))] shadow-2xl"
          role="dialog"
          aria-label="线索详情"
        >
          <header class="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
            <div class="flex items-center gap-2">
              <UiBadge :tone="levelTone[activeLead.leadLevel]">{{ levelLabel[activeLead.leadLevel] }}</UiBadge>
              <span class="text-sm font-semibold text-slate-500">线索详情</span>
            </div>
            <button
              type="button"
              data-testid="sales-drawer-close"
              class="micro-transition flex size-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              @click="closeDrawer"
            >
              <i class="ri-close-line text-xl" />
            </button>
          </header>

          <div class="flex-1 space-y-5 overflow-y-auto p-6">
            <!-- 1. contact -->
            <section class="surface-panel rounded-xl p-5">
              <h2 data-testid="sales-lead-title" class="text-2xl font-black text-slate-950">{{ activeLead.name }}</h2>
              <div class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <p><span class="text-eyebrow block">公司</span><span class="font-semibold text-slate-900">{{ activeLead.company || '未填写公司' }}</span></p>
                <p><span class="text-eyebrow block">手机号</span><span class="font-semibold text-slate-900">{{ activeLead.phone }}</span></p>
                <p><span class="text-eyebrow block">微信号</span><span class="font-semibold text-slate-900">{{ activeLead.wechat }}</span></p>
                <p><span class="text-eyebrow block">提交时间</span><span class="font-semibold text-slate-900">{{ activeLead.createdAt.slice(0, 16).replace('T', ' ') }}</span></p>
              </div>
            </section>

            <!-- 2. requirement summary -->
            <section class="surface-panel rounded-xl p-5">
              <h3 class="font-bold text-slate-900">客户需求摘要</h3>
              <div class="mt-4 grid gap-3 sm:grid-cols-2">
                <p v-for="item in customerSummary" :key="item[0]" class="surface-inset rounded-lg p-3 text-sm">
                  <span class="block text-eyebrow">{{ item[0] }}</span>
                  <span class="font-bold text-slate-950">{{ item[1] }}</span>
                </p>
              </div>
            </section>

            <!-- 3+4 recommendation + level -->
            <section class="surface-panel rounded-xl p-5">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-slate-900">推荐方案</h3>
                <UiBadge :tone="levelTone[activeLead.leadLevel]">意向等级：{{ levelLabel[activeLead.leadLevel] }}</UiBadge>
              </div>
              <p class="mt-3 font-bold text-[rgb(var(--brand-strong))]">首选：{{ recommendationView.recommendedPlan }}</p>
              <p class="mt-1 text-sm text-slate-700">备选：{{ recommendationView.alternativePlan }}</p>
              <p class="mt-1 text-sm text-slate-700">不推荐：{{ recommendationView.notRecommendedPlan }}</p>
              <ul class="mt-3 space-y-1.5 text-[13px] leading-6 text-slate-600">
                <li v-for="reason in recommendationView.recommendationReason" :key="reason">• {{ reason }}</li>
              </ul>
            </section>

            <!-- 5+6 wechat script + copy -->
            <section class="surface-brand-soft rounded-xl border border-[rgb(var(--brand-soft-border))] p-5">
              <h3 class="font-bold text-slate-900">微信销售话术</h3>
              <p class="surface-brand-soft-inset mt-3 rounded-lg p-3 text-sm leading-7 text-slate-700">{{ recommendationView.scripts.wechat }}</p>
              <div class="mt-3 space-y-2 text-[13px] leading-6 text-slate-600">
                <p><strong class="text-slate-800">电话：</strong>{{ recommendationView.scripts.phone }}</p>
                <p><strong class="text-slate-800">邮件：</strong>{{ recommendationView.scripts.email }}</p>
              </div>
              <UiButton class="mt-4" variant="secondary" size="sm" data-testid="sales-copy-script" @click="copyScript">
                <i class="ri-file-copy-line mr-1.5" />{{ scriptCopied ? '已复制话术' : '复制微信话术' }}
              </UiButton>
            </section>

            <!-- 7 risk -->
            <section class="surface-panel rounded-xl p-5">
              <h3 class="font-bold text-slate-900">风险提醒</h3>
              <ul class="mt-3 space-y-2 text-[13px] leading-6 text-slate-700">
                <li v-for="item in recommendationView.riskReminder" :key="item" class="flex gap-2">
                  <i class="ri-alert-line mt-0.5 shrink-0 text-[rgb(var(--warning))]" /><span>{{ item }}</span>
                </li>
              </ul>
            </section>

            <!-- 8 feedback：推荐反馈 + 跟进状态（两条独立轴，点击即保存） -->
            <section class="surface-panel rounded-xl p-5">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-slate-900">推荐反馈</h3>
                <span v-if="activeLead.status" class="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                  状态：{{ leadStatusLabels[activeLead.status] }}
                </span>
              </div>
              <p class="mt-1 text-[12px] text-slate-500">销售反馈推荐是否准确，用于下一阶段规则优化。</p>
              <div class="mt-3 flex flex-wrap gap-2">
                <button
                  v-for="item in recommendationFeedbackOptions"
                  :key="item.value"
                  type="button"
                  data-testid="sales-feedback-option"
                  class="micro-transition rounded-md border px-3.5 py-2 text-sm font-semibold"
                  :class="activeRecFeedback === item.value
                    ? 'border-[rgb(var(--brand))] bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand-strong))]'
                    : 'border-[rgb(var(--border-strong))] bg-white text-slate-800 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))]'"
                  @click="selectRecFeedback(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>

              <h3 class="mt-5 font-bold text-slate-900">跟进状态</h3>
              <div class="mt-3 flex flex-wrap gap-2">
                <button
                  v-for="item in followUpStatusOptions"
                  :key="item.value"
                  type="button"
                  data-testid="sales-followup-option"
                  class="micro-transition rounded-md border px-3.5 py-2 text-sm font-semibold"
                  :class="activeFollowUp === item.value
                    ? 'border-[rgb(var(--brand))] bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand-strong))]'
                    : 'border-[rgb(var(--border-strong))] bg-white text-slate-800 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))]'"
                  @click="selectFollowUp(item.value)"
                >
                  {{ item.label }}
                </button>
              </div>

              <textarea
                v-model="feedbackNote"
                class="micro-transition mt-4 min-h-24 w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 outline-none focus:border-[rgb(var(--brand))] focus:ring-2 focus:ring-[rgb(var(--brand))]/15"
                placeholder="销售备注（提交后保存到服务端）"
              />
              <div class="mt-3 flex flex-wrap items-center gap-3">
                <UiButton size="sm" data-testid="sales-feedback-save" :disabled="!activeRecFeedback || feedbackSaving" @click="saveFeedbackNote">
                  {{ feedbackSaving ? '保存中...' : '保存备注' }}
                </UiButton>
                <UiButton size="sm" variant="outline" @click="claimLead">认领线索</UiButton>
                <span v-if="feedbackSaved" data-testid="sales-feedback-saved" class="text-[13px] font-semibold text-[rgb(var(--success))]">
                  <i class="ri-check-line" /> 已保存
                </span>
              </div>
            </section>
          </div>

          <footer class="flex items-center gap-3 border-t border-slate-200 bg-white px-6 py-4">
            <NuxtLink
              :to="`/sales/leads/${activeLead.id}`"
              class="micro-transition inline-flex h-10 items-center rounded-md border border-[rgb(var(--border-strong))] bg-white px-4 text-sm font-semibold text-slate-800 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))]"
            >
              在独立页面打开
            </NuxtLink>
            <button
              type="button"
              class="micro-transition inline-flex h-10 items-center rounded-md bg-[rgb(var(--brand))] px-4 text-sm font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
              @click="closeDrawer"
            >
              关闭抽屉
            </button>
          </footer>
        </aside>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.2s ease;
}
.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}
.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: transform 0.26s cubic-bezier(0.4, 0, 0.2, 1);
}
.drawer-slide-enter-from,
.drawer-slide-leave-to {
  transform: translateX(100%);
}
</style>
