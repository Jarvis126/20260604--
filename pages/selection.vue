<script setup lang="ts">
import { selectionQuestions } from '~/data/selection-questions'

useSeoMeta({
  title: '智能选型 · 9 题匹配代理品牌与套餐',
  description: '回答 9 个关于场景、地区、IP 使用方式、规模与接入方式的问题，智能匹配合适的代理品牌与产品类型，并给出风险提醒与下一步建议。',
})

const route = useRoute()
const {
  session,
  setAnswer,
  setCurrentStep,
  completeSelection,
  getOptionLabel,
} = useSelectionFlow()
const { track } = useTracking()
const stepError = ref('')

onMounted(() => {
  track('selection_start', { page: '/selection', scenarioKey: session.value.answers.scenario })
})

const scenarioPrefillMap = {
  tiktok: 'tiktok',
  crawler: 'crawler',
  'domestic-enterprise': 'domestic-enterprise',
} as const

const currentStep = computed(() => session.value.currentStep)
const answers = computed(() => session.value.answers)
const currentQuestion = computed(() => selectionQuestions[currentStep.value - 1])
const progress = computed(() => Math.round((currentStep.value / selectionQuestions.length) * 100))

if (
  typeof route.query.scenario === 'string'
  && route.query.scenario in scenarioPrefillMap
  && !session.value.answers.scenario
) {
  setAnswer('scenario', scenarioPrefillMap[route.query.scenario as keyof typeof scenarioPrefillMap])
}

const next = () => {
  if (!answers.value[currentQuestion.value.id as keyof typeof answers.value]) {
    stepError.value = '请先完成当前题目，再继续下一步。'
    return
  }

  stepError.value = ''

  if (currentStep.value < selectionQuestions.length) {
    setCurrentStep(currentStep.value + 1)
    return
  }
  const result = completeSelection()
  track('selection_complete', {
    page: '/selection',
    scenarioKey: session.value.answers.scenario,
    meta: { leadLevel: result?.leadLevel, product: result?.primaryPlan.productName },
  })
  navigateTo('/result')
}

const previous = () => {
  stepError.value = ''
  setCurrentStep(currentStep.value - 1)
}

const selectOption = (value: string) => {
  stepError.value = ''
  setAnswer(currentQuestion.value.id, value)
}

// 选中选项后支持键盘 Enter 直接进入下一步 / 查看结果
const handleEnter = (event: KeyboardEvent) => {
  if (event.key !== 'Enter' || event.isComposing) return
  const target = event.target as HTMLElement | null
  const tag = target?.tagName
  if (tag === 'BUTTON' || tag === 'A' || tag === 'TEXTAREA') return
  event.preventDefault()
  next()
}

onMounted(() => window.addEventListener('keydown', handleEnter))
onBeforeUnmount(() => window.removeEventListener('keydown', handleEnter))
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Selection"
      title="智能选型问卷"
      description="通过 9 个核心问题识别场景、地区、IP 使用方式、接入方式和使用规模，输出最小可交付的规则推荐。"
    />

    <CommonJourneyNav
      current="selection"
      source="你在本页选择的 9 题问卷答案（保存在浏览器本地）"
      :next="{ label: '推荐方案', to: '/result' }"
    />

    <div class="grid gap-6 xl:grid-cols-[1fr_0.42fr]">
    <UiCard>
      <div class="mb-4 flex items-end justify-between">
        <div class="flex items-end gap-2">
          <span class="font-num text-[3.5rem] leading-[0.8] text-[rgb(var(--brand))]">{{ String(currentStep).padStart(2, '0') }}</span>
          <span class="font-num mb-1.5 text-xl text-slate-300">/ {{ String(selectionQuestions.length).padStart(2, '0') }}</span>
          <span class="mb-2 ml-1 text-xs font-semibold uppercase tracking-wide text-slate-400">当前题</span>
        </div>
        <span class="font-num text-base text-slate-500">{{ progress }}%</span>
      </div>
      <UiProgress :value="progress" />

      <div class="mt-8">
        <h2 class="text-2xl font-black text-slate-950">{{ currentQuestion.title }}</h2>
        <UiRadioGroup class="mt-6">
          <label
            v-for="option in currentQuestion.options"
            :key="option.value"
            data-testid="selection-option"
            class="micro-transition flex cursor-pointer items-center gap-3 rounded-lg border border-slate-300 bg-white p-4 text-sm font-semibold text-slate-900 hover:border-sky-400 hover:bg-sky-50"
            :class="answers[currentQuestion.id] === option.value ? '!border-[rgb(var(--brand))] !bg-[rgb(var(--brand-soft))] !text-[rgb(var(--brand-strong))]' : ''"
            @click="selectOption(option.value)"
          >
            <input
              type="radio"
              :name="currentQuestion.id"
              class="size-4"
              :checked="answers[currentQuestion.id] === option.value"
              @change="selectOption(option.value)"
            />
            {{ option.label }}
          </label>
        </UiRadioGroup>
        <p v-if="stepError" data-testid="selection-step-error" class="mt-4 text-sm font-semibold text-red-600">{{ stepError }}</p>
      </div>

      <div class="mt-8 flex flex-wrap items-center gap-3">
        <UiButton variant="outline" :disabled="currentStep === 1" @click="previous">上一步</UiButton>
        <UiButton data-testid="selection-next" @click="next">{{ currentStep === selectionQuestions.length ? '查看推荐结果' : '下一步' }}</UiButton>
        <span class="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <kbd class="rounded border border-slate-300 bg-slate-100 px-1.5 py-0.5 font-num text-[11px] text-slate-500">Enter</kbd>
          选中后可直接进入下一步
        </span>
      </div>
    </UiCard>

    <aside class="space-y-4">
      <UiCard>
        <CommonSectionHeader eyebrow="Summary" title="选型摘要" description="当前问卷答案会在本轮选型与推荐过程中保留，用于后续生成推荐方案。" />
        <div class="space-y-3">
        <div
          v-for="question in selectionQuestions"
          :key="question.id"
          class="surface-inset rounded-lg p-3 text-sm"
        >
          <p class="font-bold text-slate-950">{{ question.order }}. {{ question.title }}</p>
            <p
              class="mt-1 font-semibold"
              :class="answers[question.id] ? 'text-[rgb(var(--brand))]' : 'text-slate-400'"
            >{{ getOptionLabel(question.id, answers[question.id]) }}</p>
          </div>
        </div>
      </UiCard>

      <UiCard class="surface-brand-soft !border-[rgb(var(--brand-soft-border))]">
        <p class="text-eyebrow !text-[rgb(var(--brand))]">规则推荐</p>
        <p class="mt-4 text-2xl font-bold text-slate-900">完成后生成规则推荐结果</p>
        <p class="mt-3 text-sm leading-7 text-slate-600">答案由前端规则引擎生成推荐，线索与埋点已持久化到服务端，用于跨设备复盘。</p>
      </UiCard>
    </aside>
    </div>
  </div>
</template>
