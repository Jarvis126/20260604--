<script setup lang="ts">
useSeoMeta({ title: '提交线索', robots: 'noindex, nofollow' })

const {
  session,
  recommendation,
  ensureRecommendation,
  getOptionLabel,
} = useSelectionFlow()
const { addLead } = useLeadStore()
const { track } = useTracking()
const { role } = useRole()

// 是否有权限直接查看销售承接详情，否则给内部演示提示（遵循现有门禁）
const canViewSalesDetail = computed(() => ['sales', 'manager', 'super'].includes(role.value))

const form = reactive({
  name: '',
  phone: '',
  wechat: '',
  company: '',
  note: '',
})

const errors = reactive({
  phone: '',
  wechat: '',
  submit: '',
})

const status = ref<'idle' | 'submitting' | 'success' | 'error'>('idle')
const submittedLeadId = ref('')

const currentRecommendation = computed(() => recommendation.value ?? ensureRecommendation())
const recommendationSummary = computed(() => currentRecommendation.value?.primaryPlan.productName ?? '暂无推荐结果')
const scenarioSummary = computed(() => getOptionLabel('scenario', session.value.answers.scenario))
const regionSummary = computed(() => getOptionLabel('region', session.value.answers.region))
const leadLevelSummary = computed(() => {
  if (currentRecommendation.value?.leadLevel === 'high') return '高意向'
  if (currentRecommendation.value?.leadLevel === 'medium') return '中意向'
  if (currentRecommendation.value?.leadLevel === 'low') return '低意向'
  return '待评估'
})

const validate = () => {
  errors.phone = form.phone.trim() ? '' : '请输入手机号'
  errors.wechat = form.wechat.trim() ? '' : '请输入微信号'
  errors.submit = currentRecommendation.value ? '' : '当前没有可提交的推荐结果，请先完成智能选型。'
  return !errors.phone && !errors.wechat && !errors.submit
}

const submitLead = async () => {
  status.value = 'idle'

  if (!validate() || !currentRecommendation.value) {
    status.value = 'error'
    return
  }

  status.value = 'submitting'

  try {
    const lead = await addLead({
      name: form.name.trim(),
      phone: form.phone.trim(),
      wechat: form.wechat.trim(),
      company: form.company.trim(),
      note: form.note.trim(),
      sourcePage: '/lead',
      selectionAnswers: session.value.answers,
      recommendation: currentRecommendation.value,
    })

    submittedLeadId.value = lead.id
    status.value = 'success'
    track('lead_submit', {
      page: '/lead',
      leadId: lead.id,
      scenarioKey: session.value.answers.scenario,
      meta: { leadLevel: lead.leadLevel, product: lead.recommendedProduct },
    })
  }
  catch {
    errors.submit = '提交失败，请稍后重试。'
    status.value = 'error'
  }
}
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Lead"
      title="提交你的需求"
      description="收集销售可跟进的结构化线索，自动带入前面的选型与推荐结果。"
    />

    <CommonJourneyNav
      current="lead"
      source="智能选型与推荐结果自动带入，联系方式由你在本页补充（提交后保存到服务端，销售可跨设备查看）"
      :next="{ label: '销售跟进', to: '/sales/leads' }"
    />

    <div v-reveal class="grid gap-6 xl:grid-cols-[1.1fr_0.58fr]">
    <UiCard>
      <UiToast v-if="status === 'success'" class="mb-6">销售已收到你的需求和系统推荐方案，后续联系时无需重复描述场景。新线索已保存到服务端，销售可在任意设备的线索列表查看。</UiToast>
      <UiToast v-else-if="status === 'error' && errors.submit" class="mb-6 bg-red-50 text-red-700">{{ errors.submit }}</UiToast>
      <div class="status-banner mb-6 text-sm text-slate-700">
        推荐方案摘要：{{ recommendationSummary }} / {{ regionSummary }} / {{ leadLevelSummary }}。
      </div>
      <form class="grid gap-5" @submit.prevent="submitLead">
        <div class="grid gap-3 border-b border-slate-200 pb-5">
          <p class="text-eyebrow">Contact profile</p>
          <p class="text-sm text-slate-600">请补充销售首轮跟进所需的最小联系信息，系统会自动带入推荐结果摘要。</p>
        </div>
        <div class="grid gap-2">
          <UiLabel>姓名 / 称呼</UiLabel>
          <UiInput v-model="form.name" data-testid="lead-name" placeholder="请输入称呼" />
        </div>
        <div class="grid gap-2 md:grid-cols-2">
          <div class="grid gap-2">
            <UiLabel>手机号 *</UiLabel>
            <UiInput v-model="form.phone" data-testid="lead-phone" placeholder="请输入手机号" />
            <p v-if="errors.phone" data-testid="lead-phone-error" class="text-sm font-semibold text-red-600">{{ errors.phone }}</p>
          </div>
          <div class="grid gap-2">
            <UiLabel>微信号 *</UiLabel>
            <UiInput v-model="form.wechat" data-testid="lead-wechat" placeholder="请输入微信号" />
            <p v-if="errors.wechat" data-testid="lead-wechat-error" class="text-sm font-semibold text-red-600">{{ errors.wechat }}</p>
          </div>
        </div>
        <div class="grid gap-2">
          <UiLabel>公司名称</UiLabel>
          <UiInput v-model="form.company" data-testid="lead-company" placeholder="请输入公司名称" />
        </div>
        <div class="grid gap-2">
          <UiLabel>需求备注</UiLabel>
          <UiTextarea v-model="form.note" data-testid="lead-note" placeholder="补充目标地区、使用规模、接入方式等信息" />
        </div>
        <div class="flex flex-wrap items-center gap-3">
        <UiButton data-testid="lead-submit" type="submit" :disabled="status === 'submitting'">
          {{ status === 'submitting' ? '提交中...' : '提交线索' }}
        </UiButton>
        <span v-if="status === 'submitting'" class="text-caption font-medium">正在生成本地线索并同步到销售列表...</span>
        </div>
      </form>
    </UiCard>

    <aside class="space-y-4">
      <UiCard>
        <CommonSectionHeader eyebrow="Auto filled" title="系统带入字段" description="这些字段来自前面的智能选型和规则推荐，用于减少销售重复确认。" />
        <div class="space-y-3 text-sm">
          <p class="surface-inset rounded-lg p-3"><strong>业务场景：</strong>{{ scenarioSummary }}</p>
          <p class="surface-inset rounded-lg p-3"><strong>目标地区：</strong>{{ regionSummary }}</p>
          <p class="surface-inset rounded-lg p-3"><strong>推荐产品：</strong>{{ recommendationSummary }}</p>
          <p class="surface-inset rounded-lg p-3"><strong>意向等级：</strong>{{ leadLevelSummary }}</p>
          <p class="surface-inset rounded-lg p-3"><strong>需求备注：</strong>{{ form.note.trim() || '未填写' }}</p>
        </div>
      </UiCard>

      <UiCard v-if="status === 'success'" class="surface-brand-soft !border-[rgb(var(--brand-soft-border))]">
        <p class="text-eyebrow !text-[rgb(var(--brand))]">Next step</p>
        <p class="mt-4 text-2xl font-bold text-slate-900">销售承接已生成</p>
        <p class="mt-2 text-sm leading-6 text-slate-600">销售已拿到你的场景、地区、推荐产品与意向等级，联系时无需重复描述需求。</p>
        <div class="mt-5 flex flex-col gap-3">
          <NuxtLink :to="canViewSalesDetail ? `/sales/leads/${submittedLeadId}` : '/sales/leads'" class="micro-transition inline-flex h-11 items-center justify-center rounded-md bg-[rgb(var(--brand))] font-semibold text-white hover:bg-[rgb(var(--brand-hover))]">查看销售承接详情</NuxtLink>
          <NuxtLink to="/diagnosis" class="micro-transition inline-flex h-11 items-center justify-center rounded-md border border-[rgb(var(--brand-soft-border))] bg-white font-semibold text-[rgb(var(--brand-strong))] hover:border-[rgb(var(--brand))]">进入试用诊断</NuxtLink>
          <p v-if="!canViewSalesDetail" class="text-[12px] leading-5 text-slate-500">销售承接详情需销售 / 内部权限，可使用右下角「全局演示」视角查看完整跟进流程。</p>
        </div>
      </UiCard>
    </aside>
    </div>
  </div>
</template>
