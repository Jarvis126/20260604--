<script setup lang="ts">
useSeoMeta({ title: '推荐方案', robots: 'noindex, nofollow' })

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
const priorityLabel = computed(() => getOptionLabel('priority', session.value.answers.priority))

// 一、推荐结论：一句话总结，字段缺失时兜底
const conclusionText = computed(() => {
  const rec = recommendation.value
  if (!rec) return ''
  const brand = rec.primaryPlan.brandName || '系统推荐方案'
  const line = rec.primaryPlan.productType || rec.primaryPlan.productName
  const because: string[] = []
  if (scenarioSummary.value) because.push(`你的场景是${scenarioSummary.value}`)
  if (regionSummary.value) because.push(`目标地区是${regionSummary.value}`)
  if (priorityLabel.value) because.push(`并且你更关注${priorityLabel.value}`)
  if (!because.length) {
    return `当前需求信息较完整，建议先按推荐方案【${brand} / ${line}】进入销售确认。`
  }
  return `建议优先选择【${brand} / ${line}】，因为${because.join('，')}。`
})

// 二、命中规则说明：从选型答案还原命中条件（适配所有场景）
const hitConditions = computed<Array<[string, string]>>(() => {
  const a = session.value.answers
  return ([
    ['业务场景', getOptionLabel('scenario', a.scenario)],
    ['目标地区', getOptionLabel('region', a.region)],
    ['关注重点', getOptionLabel('priority', a.priority)],
    ['IP 使用方式', getOptionLabel('ipUsage', a.ipUsage)],
    ['接入方式', getOptionLabel('accessMethod', a.accessMethod)],
    ['使用规模', getOptionLabel('usageScale', a.usageScale)],
    ['预算倾向', getOptionLabel('budgetPreference', a.budgetPreference)],
  ] as Array<[string, string]>).filter((item) => item[1])
})

// 二、排除原因：不推荐类型 + 多品牌对比中被排除的品牌 + 需求矛盾
const exclusionReasons = computed<Array<{ title: string, reason: string }>>(() => {
  const rec = recommendation.value
  if (!rec) return []
  const list: Array<{ title: string, reason: string }> = []
  if (rec.notRecommendedPlan) {
    list.push({ title: `不推荐 ${rec.notRecommendedPlan.productType}`, reason: rec.notRecommendedPlan.reason })
  }
  for (const item of rec.brandComparison ?? []) {
    if (item.verdict === '不推荐' || item.verdict === '暂不首推') {
      list.push({ title: `${item.verdict}：${item.brand}`, reason: item.reason })
    }
  }
  if (rec.conflictNote) {
    list.push({ title: '需求存在矛盾', reason: rec.conflictNote })
  }
  return list
})

const confidenceLabel: Record<string, string> = { high: '高', medium: '中', low: '低' }

const verdictTone = (verdict: string): 'success' | 'warning' | 'neutral' => {
  if (verdict === '首选') return 'success'
  if (verdict === '不推荐') return 'warning'
  return 'neutral'
}

const planPrice = (hint?: string | null) => hint ?? '需销售确认'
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
    <!-- 一、推荐结论：进入页面第一眼就知道系统建议什么 -->
    <UiCard v-reveal data-testid="result-conclusion" class="surface-brand-soft mb-6 !border-[rgb(var(--brand-soft-border))]">
      <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex-1">
          <div class="flex items-center gap-2">
            <span class="inline-flex size-8 items-center justify-center rounded-lg bg-[rgb(var(--brand))] text-white"><i class="ri-lightbulb-flash-line" /></span>
            <p class="text-eyebrow !text-[rgb(var(--brand))]">推荐结论</p>
          </div>
          <p class="mt-3 text-xl font-black leading-8 text-slate-950 md:text-2xl">{{ conclusionText }}</p>
          <p class="mt-2 text-sm text-slate-600">线索等级：{{ recommendation.leadLevel === 'high' ? '高意向' : recommendation.leadLevel === 'medium' ? '中意向' : '低意向' }} · 推荐可信度：{{ confidenceLabel[recommendation.confidence || 'low'] }} · 内部验证版，销售确认后生效。</p>
        </div>
        <div class="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
          <NuxtLink
            to="/lead"
            data-testid="result-conclusion-lead"
            class="micro-transition inline-flex h-11 items-center justify-center rounded-md bg-[rgb(var(--brand))] px-5 font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
          >
            提交线索，让销售带方案联系我
          </NuxtLink>
          <NuxtLink
            to="/diagnosis"
            class="micro-transition inline-flex h-11 items-center justify-center rounded-md border border-[rgb(var(--brand-soft-border))] bg-white px-5 font-semibold text-[rgb(var(--brand-strong))] hover:border-[rgb(var(--brand))]"
          >
            查看试用诊断
          </NuxtLink>
        </div>
      </div>
    </UiCard>

    <!-- 内部验证版状态 + 可信度 -->
    <div v-reveal class="surface-panel-muted mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg p-4">
      <div class="flex flex-wrap items-center gap-2 text-sm text-slate-600">
        <UiBadge tone="warning">内部验证版 · 销售确认后生效</UiBadge>
        <span>基于你的选择：{{ scenarioSummary }} · {{ regionSummary }} · {{ getOptionLabel('priority', session.answers.priority) }} · {{ getOptionLabel('accessMethod', session.answers.accessMethod) }} · {{ getOptionLabel('usageScale', session.answers.usageScale) }}</span>
      </div>
      <UiBadge :tone="recommendation.confidence === 'low' ? 'warning' : 'success'">推荐可信度：{{ confidenceLabel[recommendation.confidence || 'low'] }}</UiBadge>
    </div>

    <!-- 答案冲突提示 -->
    <UiCard v-if="recommendation.conflictNote" data-testid="result-conflict" class="mb-6 border-amber-300! bg-amber-50">
      <div class="flex gap-3">
        <i class="ri-error-warning-line mt-0.5 shrink-0 text-xl text-amber-600" />
        <div>
          <p class="font-bold text-amber-900">推荐结论存在需求矛盾</p>
          <p class="mt-1 text-sm leading-7 text-amber-800">{{ recommendation.conflictNote }}</p>
        </div>
      </div>
    </UiCard>

    <div v-reveal class="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
      <UiCard>
        <div class="flex flex-wrap items-center gap-3">
          <UiBadge tone="success">首选方案</UiBadge>
          <CommonBrandLogo :name="recommendation.primaryPlan.brandName" :size="22" class="text-sm font-semibold text-slate-800" />
        </div>
        <h2 data-testid="result-primary-plan" class="mt-4 text-3xl font-black text-slate-950">{{ recommendation.primaryPlan.productName }}</h2>
        <p class="mt-2 text-slate-600">{{ recommendation.primaryPlan.description }}</p>
        <div class="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow">推荐品牌</p>
            <CommonBrandLogo :name="recommendation.primaryPlan.brandName" :size="24" class="mt-1 font-bold text-slate-900" />
          </div>
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow">产品类型</p>
            <p class="mt-1 font-bold">{{ recommendation.primaryPlan.productType }}</p>
          </div>
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow">套餐方向</p>
            <p class="mt-1 font-bold">{{ recommendation.primaryPlan.packageSuggestion }}</p>
          </div>
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow">参考价格</p>
            <p class="mt-1 font-bold" :class="recommendation.primaryPlan.priceHint ? 'text-slate-900' : 'text-amber-700'">{{ planPrice(recommendation.primaryPlan.priceHint) }}</p>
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

    <!-- 二、命中规则说明：解释为什么这样推荐 + 排除了什么 -->
    <UiCard v-reveal data-testid="result-hit-rules" class="mt-6">
      <CommonSectionHeader eyebrow="Why" title="为什么推荐这个方案" description="系统根据你的选型答案命中以下条件，并排除了不匹配的方案。" />
      <div class="grid gap-6 lg:grid-cols-2">
        <div>
          <p class="text-eyebrow mb-3">命中条件</p>
          <ul class="space-y-2.5">
            <li v-for="item in hitConditions" :key="item[0]" class="flex items-start gap-2.5 rounded-lg surface-inset p-3 text-sm">
              <i class="ri-checkbox-circle-fill mt-0.5 shrink-0 text-[rgb(var(--brand))]" />
              <span><span class="text-slate-500">{{ item[0] }}：</span><span class="font-semibold text-slate-900">{{ item[1] }}</span></span>
            </li>
          </ul>
        </div>
        <div>
          <p class="text-eyebrow mb-3">排除原因</p>
          <ul v-if="exclusionReasons.length" class="space-y-2.5">
            <li v-for="item in exclusionReasons" :key="item.title" class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
              <p class="flex items-center gap-2 font-bold text-amber-900"><i class="ri-close-circle-line shrink-0" />{{ item.title }}</p>
              <p class="mt-1 leading-6 text-amber-800">{{ item.reason }}</p>
            </li>
          </ul>
          <p v-else class="rounded-lg surface-inset p-3 text-sm text-slate-500">当前方案下没有需要重点排除的品牌或类型，可直接进入销售确认。</p>
        </div>
      </div>
    </UiCard>

    <div v-reveal class="mt-6 grid gap-6 md:grid-cols-2">
      <UiCard>
        <div class="flex items-center gap-2">
          <UiBadge>备选方案</UiBadge>
          <CommonBrandLogo v-if="recommendation.alternativePlan" :name="recommendation.alternativePlan.brandName" :size="20" class="text-sm font-semibold text-slate-700" />
        </div>
        <h3 data-testid="result-alternative-plan" class="mt-3 text-xl font-black">{{ recommendation.alternativePlan?.productName }}</h3>
        <p class="mt-2 text-sm leading-7 text-slate-600">{{ recommendation.alternativePlan?.description }}</p>
      </UiCard>
      <UiCard>
        <UiBadge tone="warning">不推荐方案</UiBadge>
        <h3 class="mt-3 text-xl font-black">{{ recommendation.notRecommendedPlan?.productType }}</h3>
        <p class="mt-2 text-sm leading-7 text-slate-600">{{ recommendation.notRecommendedPlan?.reason }}</p>
      </UiCard>
    </div>

    <!-- 多品牌对比：为什么不是其他品牌 -->
    <UiCard v-reveal v-if="recommendation.brandComparison?.length" data-testid="result-brand-comparison" class="mt-6">
      <CommonSectionHeader eyebrow="Brand decision" title="为什么是这个品牌，而不是其他品牌" description="在多个品牌之间做判断：首选谁、备选谁、不推荐谁。" />
      <UiTable>
        <thead>
          <tr>
            <th>品牌</th>
            <th class="w-24">判断</th>
            <th>原因</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in recommendation.brandComparison" :key="item.brand">
            <td><CommonBrandLogo :name="item.brand" :size="24" class="font-semibold text-slate-900" /></td>
            <td><UiBadge :tone="verdictTone(item.verdict)">{{ item.verdict }}</UiBadge></td>
            <td class="text-sm text-slate-700">{{ item.reason }}</td>
          </tr>
        </tbody>
      </UiTable>
    </UiCard>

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

    <!-- 销售承接：该线索谁接、需确认什么 -->
    <UiCard v-reveal v-if="recommendation.salesRouting" data-testid="result-sales-routing" class="mt-6">
      <CommonSectionHeader eyebrow="Sales routing" title="销售承接建议" description="让销售看懂：这条线索该谁接、跟进前要确认什么。" />
      <div class="grid gap-4 md:grid-cols-2">
        <div class="surface-inset rounded-lg p-4">
          <p class="text-eyebrow">建议承接部门</p>
          <p class="mt-1 font-bold text-slate-900">{{ recommendation.salesRouting.department }}</p>
          <p v-if="recommendation.salesRouting.note" class="mt-2 text-[12px] leading-5 text-slate-500">{{ recommendation.salesRouting.note }}</p>
        </div>
        <div class="surface-inset rounded-lg p-4">
          <p class="text-eyebrow">销售需向客户确认</p>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-700">
            <li v-for="q in recommendation.confirmQuestions" :key="q" class="flex gap-2"><i class="ri-checkbox-circle-line mt-0.5 shrink-0 text-[rgb(var(--brand))]" /><span>{{ q }}</span></li>
          </ul>
        </div>
      </div>
    </UiCard>

    <UiCard v-reveal class="surface-brand-soft mt-6 !border-[rgb(var(--brand-soft-border))]">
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
