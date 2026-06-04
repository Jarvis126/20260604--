<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    current: string
    source: string
    next?: { label: string; to: string; testid?: string }
    scenarioTo?: string
  }>(),
  {
    scenarioTo: '/scenarios/tiktok',
  },
)

const steps = computed(() => [
  { key: 'scenario', label: '场景承接', to: props.scenarioTo },
  { key: 'selection', label: '智能选型', to: '/selection' },
  { key: 'result', label: '推荐方案', to: '/result' },
  { key: 'lead', label: '提交线索', to: '/lead' },
  { key: 'sales', label: '销售跟进', to: '/sales/leads' },
  { key: 'diagnosis', label: '试用诊断', to: '/diagnosis' },
  { key: 'dashboard', label: '数据复盘', to: '/dashboard' },
])

const currentIndex = computed(() => steps.value.findIndex((s) => s.key === props.current))

const state = (i: number) => {
  if (i === currentIndex.value) return 'current'
  if (i < currentIndex.value) return 'done'
  return 'todo'
}
</script>

<template>
  <section class="surface-panel mb-8 rounded-xl p-4 md:p-5" aria-label="成交链路导航">
    <div class="flex items-center gap-0.5 overflow-x-auto pb-1">
      <template v-for="(step, i) in steps" :key="step.key">
        <NuxtLink
          :to="step.to"
          class="micro-transition group flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-1.5"
          :class="{
            'bg-[rgb(var(--brand-soft))]': state(i) === 'current',
            'hover:bg-slate-100': state(i) !== 'current',
          }"
        >
          <span
            class="font-num flex size-6 items-center justify-center rounded-full text-xs leading-none"
            :class="{
              'bg-[rgb(var(--brand))] text-white': state(i) === 'current',
              'bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand-strong))]': state(i) === 'done',
              'bg-slate-100 text-slate-400': state(i) === 'todo',
            }"
          >
            <i v-if="state(i) === 'done'" class="ri-check-line text-sm" />
            <template v-else>{{ i + 1 }}</template>
          </span>
          <span
            class="whitespace-nowrap text-[13px] font-semibold"
            :class="{
              'text-[rgb(var(--brand-strong))]': state(i) === 'current',
              'text-slate-700': state(i) === 'done',
              'text-slate-400': state(i) === 'todo',
            }"
          >{{ step.label }}</span>
        </NuxtLink>
        <i v-if="i < steps.length - 1" class="ri-arrow-right-s-line shrink-0 text-base text-slate-300" />
      </template>
    </div>

    <div class="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3 md:flex-row md:items-center md:justify-between">
      <p class="flex items-start gap-2 text-[13px] leading-6 text-slate-500">
        <i class="ri-database-2-line mt-0.5 shrink-0 text-[rgb(var(--brand))]" />
        <span><span class="font-semibold text-slate-700">本页数据来源：</span>{{ source }}</span>
      </p>
      <div class="flex shrink-0 items-center gap-3">
        <span class="hidden rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-400 sm:inline">内部验证版</span>
        <NuxtLink
          v-if="next"
          :to="next.to"
          :data-testid="next.testid"
          class="micro-transition inline-flex h-9 items-center gap-1 rounded-md bg-[rgb(var(--brand))] px-4 text-[13px] font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
        >
          下一步 · {{ next.label }} <i class="ri-arrow-right-line" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
