<script setup lang="ts">
const { session, ensureRecommendation, recommendation, getOptionLabel } = useSelectionFlow()
const { track } = useTracking()

const recommendationState = ref<'ready' | 'empty' | 'error'>('ready')
const recommendationError = ref('')

try {
  const ensured = ensureRecommendation()
  if (!ensured) {
    recommendationState.value = 'empty'
  }
}
catch {
  recommendationState.value = 'error'
  recommendationError.value = '推荐生成失败，请返回问卷页重新完成选型。'
}

onMounted(() => {
  track('result_view', {
    page: '/result',
    scenarioKey: session.value.answers.scenario,
    meta: { product: recommendation.value?.primaryPlan.productName, leadLevel: recommendation.value?.leadLevel },
  })
})

const scenarioSummary = computed(() => getOptionLabel('scenario', session.value.answers.scenario))
const regionSummary = computed(() => getOptionLabel('region', session.value.answers.region))
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Recommendation"
      title="你的推荐方案"
      description="根据当前问卷答案生成前端规则推荐，输出方案摘要、意向等级和销售承接信息。"
    />

    <CommonJourneyNav
      current="result"
      source="上一步智能选型问卷的答案 + 前端规则推荐引擎"
      :next="{ label: '提交线索', to: '/lead' }"
    />

    <UiCard v-if="recommendationState === 'empty'" data-testid="result-empty">
      <h2 class="text-2xl font-black text-slate-950">暂无推荐结果</h2>
      <p class="mt-3 text-sm leading-7 text-slate-600">请先完成智能选型问卷，再进入推荐结果页查看方案。</p>
      <div class="mt-6 flex flex-wrap gap-3">
        <NuxtLink to="/selection" class="inline-flex h-11 items-center rounded-lg bg-[rgb(var(--brand))] px-5 font-semibold text-white">
          返回智能选型
        </NuxtLink>
      </div>
    </UiCard>

    <UiCard v-else-if="recommendationState === 'error'" data-testid="result-error">
      <h2 class="text-2xl font-black text-slate-950">推荐生成失败</h2>
      <p class="mt-3 text-sm leading-7 text-red-600">{{ recommendationError }}</p>
      <div class="mt-6 flex flex-wrap gap-3">
        <NuxtLink to="/selection" class="inline-flex h-11 items-center rounded-md border border-[rgb(var(--border-strong))] bg-white px-5 font-semibold text-slate-900 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))]">
          返回问卷页
        </NuxtLink>
      </div>
    </UiCard>

    <template v-else-if="recommendation">
    <div class="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
      <UiCard>
        <div class="flex flex-wrap items-center gap-3">
          <UiBadge tone="success">首选方案</UiBadge>
          <UiBadge>规则匹配输出</UiBadge>
        </div>
        <h2 data-testid="result-primary-plan" class="mt-4 text-3xl font-black text-slate-950">{{ recommendation.primaryPlan.productName }}</h2>
        <p class="mt-2 text-slate-600">{{ recommendation.primaryPlan.description }}</p>
        <div class="mt-6 grid gap-4 md:grid-cols-3">
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow">推荐品牌</p>
            <p class="mt-1 font-bold">{{ recommendation.primaryPlan.brandName }}</p>
          </div>
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow">产品类型</p>
            <p class="mt-1 font-bold">{{ recommendation.primaryPlan.productType }}</p>
          </div>
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow">套餐方向</p>
            <p class="mt-1 font-bold">{{ recommendation.primaryPlan.packageSuggestion }}</p>
          </div>
        </div>
      </UiCard>

      <UiCard>
        <h2 class="text-xl font-black text-slate-950">推荐理由</h2>
        <ul class="mt-4 space-y-3 text-sm text-slate-700">
          <li v-for="reason in recommendation.reasons" :key="reason">• {{ reason }}</li>
        </ul>
        <div class="surface-panel-muted mt-6 rounded-lg p-4">
          <p class="text-sm font-bold text-[rgb(var(--brand-strong))]">线索等级：{{ recommendation.leadLevel === 'high' ? '高意向' : recommendation.leadLevel === 'medium' ? '中意向' : '低意向' }}</p>
          <p class="mt-1 text-sm text-slate-600">{{ scenarioSummary }} / {{ regionSummary }} 已进入最小成交闭环，可直接提交线索给销售承接。</p>
        </div>
      </UiCard>
    </div>

    <div class="mt-6 grid gap-6 md:grid-cols-2">
      <UiCard>
        <UiBadge>备选方案</UiBadge>
        <h3 data-testid="result-alternative-plan" class="mt-3 text-xl font-black">{{ recommendation.alternativePlan?.productName }}</h3>
        <p class="mt-2 text-sm leading-7 text-slate-600">{{ recommendation.alternativePlan?.description }}</p>
      </UiCard>
      <UiCard>
        <UiBadge tone="warning">不推荐方案</UiBadge>
        <h3 class="mt-3 text-xl font-black">{{ recommendation.notRecommendedPlan?.productType }}</h3>
        <p class="mt-2 text-sm leading-7 text-slate-600">{{ recommendation.notRecommendedPlan?.reason }}</p>
      </UiCard>
    </div>

    <UiCard class="mt-6">
      <CommonSectionHeader eyebrow="Risk" title="试用前注意事项" />
      <div class="grid gap-4 md:grid-cols-3">
        <div v-for="tip in recommendation.riskTips" :key="tip" class="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          {{ tip }}
        </div>
        <div class="surface-inset rounded-lg p-4 text-sm font-semibold text-slate-800">
          {{ recommendation.trialSuggestion }}
        </div>
      </div>
    </UiCard>

    <UiCard class="surface-brand-soft mt-6 !border-[rgb(var(--brand-soft-border))]">
      <CommonSectionHeader eyebrow="Sales preview" title="销售话术预览" />
      <div class="grid gap-4 md:grid-cols-3">
        <p class="surface-brand-soft-inset rounded-lg p-4 text-sm leading-7 text-slate-700"><strong class="text-slate-900">微信：</strong>{{ recommendation.salesScript.wechat }}</p>
        <p class="surface-brand-soft-inset rounded-lg p-4 text-sm leading-7 text-slate-700"><strong class="text-slate-900">电话：</strong>{{ recommendation.salesScript.phone }}</p>
        <p class="surface-brand-soft-inset rounded-lg p-4 text-sm leading-7 text-slate-700"><strong class="text-slate-900">邮件：</strong>{{ recommendation.salesScript.email }}</p>
      </div>
    </UiCard>

    <div class="mt-8 flex flex-wrap gap-3">
      <NuxtLink
        to="/lead"
        data-testid="result-submit-lead"
        class="micro-transition inline-flex h-11 items-center rounded-md bg-[rgb(var(--brand))] px-5 font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
      >
        申请试用 / 提交线索
      </NuxtLink>
      <NuxtLink to="/diagnosis" class="micro-transition inline-flex h-11 items-center rounded-md border border-[rgb(var(--border-strong))] bg-white px-5 font-semibold text-slate-900 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))]">
        查看试用诊断
      </NuxtLink>
      <NuxtLink to="/sales/leads" class="micro-transition inline-flex h-11 items-center rounded-md border border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] px-5 font-semibold text-[rgb(var(--brand-strong))] hover:bg-white">
        查看销售方案
      </NuxtLink>
    </div>
    </template>
  </div>
</template>
