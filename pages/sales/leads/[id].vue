<script setup lang="ts">
import { mockSalesPlans } from '~/data/mock-leads'
import { salesFeedbackOptions } from '~/data/prototype-content'

useSeoMeta({ title: '线索详情与销售方案', robots: 'noindex, nofollow' })

const route = useRoute()
const { getLeadById, submitFeedback } = useLeadStore()
const { getOptionLabel } = useSelectionFlow()
const lead = computed(() => getLeadById(String(route.params.id)))
const fallbackSalesPlan = computed(() => mockSalesPlans.find((item) => item.leadId === route.params.id) ?? mockSalesPlans[0])
const copied = ref(false)
const activeFeedback = ref('')
const feedbackNote = ref('')
const feedbackSaving = ref(false)
const feedbackSaved = ref(false)

const saveFeedback = async () => {
  if (!lead.value || !activeFeedback.value) return
  feedbackSaving.value = true
  try {
    await submitFeedback(lead.value.id, {
      tag: activeFeedback.value,
      note: feedbackNote.value.trim(),
      usedScript: copied.value,
    })
    feedbackSaved.value = true
  }
  finally {
    feedbackSaving.value = false
  }
}

const levelLabel = {
  high: '高意向',
  medium: '中意向',
  low: '低意向',
}

const customerSummary = computed(() => {
  if (!lead.value) {
    return []
  }

  if (lead.value.selectionAnswers) {
    return [
      ['场景', lead.value.scenario],
      ['地区', lead.value.region],
      ['使用规模', lead.value.usageScale],
      ['接入方式', getOptionLabel('accessMethod', lead.value.selectionAnswers.accessMethod)],
      ['技术能力', getOptionLabel('technicalAbility', lead.value.selectionAnswers.technicalAbility)],
      ['预算倾向', getOptionLabel('budgetPreference', lead.value.selectionAnswers.budgetPreference)],
    ].filter((item) => item[1])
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
    ([key, value]) => [fallbackLabels[key] ?? key, value],
  )
})

const recommendationView = computed(() => {
  const snap = lead.value?.recommendationSnapshot
  if (snap) {
    return {
      recommendedBrand: snap.primaryPlan.brandName,
      recommendedPlan: snap.primaryPlan.productName,
      alternativeBrand: snap.alternativePlan?.brandName ?? '',
      alternativePlan: snap.alternativePlan?.productName ?? '暂无',
      notRecommendedPlan: snap.notRecommendedPlan?.productType ?? '暂无',
      recommendationReason: snap.reasons,
      riskReminder: snap.riskTips,
      scripts: snap.salesScript,
      brandComparison: snap.brandComparison ?? [],
      salesRouting: snap.salesRouting ?? null,
      confirmQuestions: snap.confirmQuestions ?? [],
      confidence: snap.confidence ?? null,
      needHumanReview: snap.needHumanReview ?? false,
      conflictNote: snap.conflictNote ?? '',
    }
  }

  const fb = fallbackSalesPlan.value
  return {
    recommendedBrand: '',
    recommendedPlan: fb.recommendedPlan,
    alternativeBrand: '',
    alternativePlan: fb.alternativePlan,
    notRecommendedPlan: fb.notRecommendedPlan,
    recommendationReason: fb.recommendationReason,
    riskReminder: fb.riskReminder,
    scripts: fb.scripts,
    brandComparison: [] as { brand: string, verdict: string, reason: string }[],
    salesRouting: null as null | { department: string, region?: string, note?: string },
    confirmQuestions: [] as string[],
    confidence: null as null | string,
    needHumanReview: false,
    conflictNote: '',
  }
})

const confidenceLabel: Record<string, string> = { high: '高', medium: '中', low: '低' }
const verdictTone = (verdict: string): 'success' | 'warning' | 'neutral' => {
  if (verdict === '首选') return 'success'
  if (verdict === '不推荐') return 'warning'
  return 'neutral'
}
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Sales Plan"
      title="线索详情（独立页面）"
      description="销售线索的独立兜底页面，主交互建议在销售线索列表的右侧抽屉中完成。"
    />

    <CommonJourneyNav
      current="sales"
      source="用户提交的真实线索（浏览器本地）+ 默认演示线索"
      :next="{ label: '数据复盘', to: '/dashboard' }"
    />

    <UiCard v-if="!lead" data-testid="sales-detail-empty">
      <h2 class="text-2xl font-black text-slate-950">未找到线索</h2>
      <p class="mt-3 text-sm leading-7 text-slate-600">当前 ID 没有对应线索，请返回线索列表重新选择。</p>
      <NuxtLink to="/sales/leads" class="mt-5 inline-flex h-11 items-center rounded-lg bg-[rgb(var(--brand))] px-5 font-semibold text-white shadow-sm">
        返回线索列表
      </NuxtLink>
    </UiCard>

    <template v-else>
    <div class="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
      <UiCard>
        <div class="flex items-center gap-3">
          <UiBadge tone="success">{{ levelLabel[lead.leadLevel] }}</UiBadge>
          <UiBadge>真实线索优先</UiBadge>
        </div>
        <h2 data-testid="sales-lead-title" class="mt-4 text-2xl font-black">{{ lead.name }}</h2>
        <div class="mt-5 space-y-3 text-sm text-slate-700">
          <p><strong>手机号：</strong>{{ lead.phone }}</p>
          <p><strong>微信号：</strong>{{ lead.wechat }}</p>
          <p><strong>公司：</strong>{{ lead.company || '未填写公司' }}</p>
          <p><strong>提交时间：</strong>{{ lead.createdAt }}</p>
        </div>
      </UiCard>

      <UiCard>
        <CommonSectionHeader eyebrow="Lead summary" title="客户需求摘要" />
        <div class="mt-5 grid gap-3 md:grid-cols-2">
          <p v-for="item in customerSummary" :key="item[0]" class="surface-inset rounded-lg p-4 text-sm">
            <span class="block text-eyebrow">{{ item[0] }}</span>
            <span class="font-bold text-slate-950">{{ item[1] }}</span>
          </p>
        </div>
      </UiCard>
    </div>

    <div class="mt-6 grid gap-6 md:grid-cols-2">
      <UiCard>
        <div class="flex items-center justify-between gap-2">
          <CommonSectionHeader class="mb-0!" eyebrow="Recommendation" title="系统推荐" />
          <UiBadge v-if="recommendationView.confidence" :tone="recommendationView.confidence === 'low' ? 'warning' : 'success'">可信度 {{ confidenceLabel[recommendationView.confidence] }}</UiBadge>
        </div>
        <p v-if="recommendationView.needHumanReview" class="mt-3 text-[12px] font-semibold text-amber-700"><i class="ri-information-line" /> 内部验证版：需销售确认后视为最终方案</p>
        <div class="mt-4 flex flex-wrap items-center gap-1.5 font-bold text-[rgb(var(--brand-strong))]">
          <span>首选：</span>
          <CommonBrandLogo v-if="recommendationView.recommendedBrand" :name="recommendationView.recommendedBrand" :size="22" />
          <span>· {{ recommendationView.recommendedPlan }}</span>
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-slate-700">
          <span>备选：</span>
          <CommonBrandLogo v-if="recommendationView.alternativeBrand" :name="recommendationView.alternativeBrand" :size="18" />
          <span>· {{ recommendationView.alternativePlan }}</span>
        </div>
        <p class="mt-2 text-sm text-slate-700">不推荐：{{ recommendationView.notRecommendedPlan }}</p>
        <ul class="mt-4 space-y-2 text-sm text-slate-700">
          <li v-for="reason in recommendationView.recommendationReason" :key="reason">• {{ reason }}</li>
        </ul>
        <p v-if="recommendationView.conflictNote" class="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-[13px] leading-6 text-amber-800">
          <i class="ri-error-warning-line" /> {{ recommendationView.conflictNote }}
        </p>
      </UiCard>

      <UiCard>
        <CommonSectionHeader eyebrow="Script" title="销售话术" />
        <div class="mt-4 space-y-4 text-sm leading-7 text-slate-700">
          <p><strong>微信：</strong>{{ recommendationView.scripts.wechat }}</p>
          <p><strong>电话：</strong>{{ recommendationView.scripts.phone }}</p>
          <p><strong>邮件：</strong>{{ recommendationView.scripts.email }}</p>
        </div>
        <UiButton class="mt-5" variant="outline" @click="copied = true">{{ copied ? '已复制话术' : '复制话术' }}</UiButton>
      </UiCard>
    </div>

    <!-- 销售承接建议：该谁接、需确认什么 -->
    <UiCard v-if="recommendationView.salesRouting || recommendationView.confirmQuestions.length" data-testid="sales-routing" class="mt-6">
      <CommonSectionHeader eyebrow="Sales routing" title="销售承接建议" description="这条线索该谁接、跟进前需要向客户确认什么。" />
      <div class="grid gap-4 md:grid-cols-2">
        <div v-if="recommendationView.salesRouting" class="surface-inset rounded-lg p-4">
          <p class="text-eyebrow">建议承接部门</p>
          <p class="mt-1 font-bold text-slate-900">{{ recommendationView.salesRouting.department }}</p>
          <p v-if="recommendationView.salesRouting.note" class="mt-2 text-[12px] leading-5 text-slate-500">{{ recommendationView.salesRouting.note }}</p>
        </div>
        <div v-if="recommendationView.confirmQuestions.length" class="surface-inset rounded-lg p-4">
          <p class="text-eyebrow">需向客户确认</p>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-700">
            <li v-for="q in recommendationView.confirmQuestions" :key="q" class="flex gap-2"><i class="ri-checkbox-circle-line mt-0.5 shrink-0 text-[rgb(var(--brand))]" /><span>{{ q }}</span></li>
          </ul>
        </div>
      </div>
      <div v-if="recommendationView.brandComparison.length" class="mt-5">
        <p class="text-eyebrow mb-2">多品牌判断</p>
        <div class="flex flex-wrap gap-2">
          <span v-for="b in recommendationView.brandComparison" :key="b.brand" class="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[12px]">
            <UiBadge :tone="verdictTone(b.verdict)">{{ b.verdict }}</UiBadge>
            <CommonBrandLogo :name="b.brand" :size="18" class="font-semibold text-slate-800" />
          </span>
        </div>
      </div>
    </UiCard>

    <section class="mt-6 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <UiCard>
        <CommonSectionHeader eyebrow="Risk" title="跟进风险提醒" />
        <ul class="space-y-3 text-sm text-slate-700">
          <li v-for="item in recommendationView.riskReminder" :key="item">• {{ item }}</li>
        </ul>
      </UiCard>

      <UiCard>
        <CommonSectionHeader eyebrow="Feedback" title="销售反馈" description="反馈与备注会保存到服务端，用于看板沉淀「推荐是否准确 / 是否成交」。" />
        <div class="flex flex-wrap gap-2">
          <button
            v-for="item in salesFeedbackOptions"
            :key="item"
            class="micro-transition rounded-md border px-4 py-2 text-sm font-semibold"
            :class="activeFeedback === item
              ? 'border-[rgb(var(--brand))] bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand-strong))]'
              : 'border-[rgb(var(--border-strong))] bg-white text-slate-800 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))]'"
            @click="activeFeedback = item; feedbackSaved = false"
          >
            {{ item }}
          </button>
        </div>
        <textarea v-model="feedbackNote" class="micro-transition mt-5 min-h-24 w-full rounded-lg border border-slate-300 bg-white p-4 text-sm text-slate-900 outline-none focus:border-[rgb(var(--brand))] focus:ring-2 focus:ring-[rgb(var(--brand))]/15" placeholder="销售备注（提交后保存到服务端）" />
        <div class="mt-4 flex items-center gap-3">
          <UiButton size="sm" :disabled="!activeFeedback || feedbackSaving" @click="saveFeedback">
            {{ feedbackSaving ? '保存中...' : '保存反馈' }}
          </UiButton>
          <span v-if="feedbackSaved" class="text-[13px] font-semibold text-[rgb(var(--success))]"><i class="ri-check-line" /> 反馈已保存</span>
        </div>
      </UiCard>
    </section>
    </template>
  </div>
</template>
