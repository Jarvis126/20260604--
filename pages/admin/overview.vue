<script setup lang="ts">
import type { ApiSuccessResponse } from '~/types/api'
import type {
  AlertsResponse,
  DiagnosisResponse,
  FunnelResponse,
  QualityResponse,
  SeoCoverageResponse,
} from '~/types/dashboard'

definePageMeta({ layout: 'admin' })

const { data: funnelRes } = await useAsyncData('ov-funnel', () =>
  $fetch<ApiSuccessResponse<FunnelResponse>>('/api/dashboard/funnel'),
)
const { data: qualityRes } = await useAsyncData('ov-quality', () =>
  $fetch<ApiSuccessResponse<QualityResponse>>('/api/dashboard/quality'),
)
const { data: diagnosisRes } = await useAsyncData('ov-diagnosis', () =>
  $fetch<ApiSuccessResponse<DiagnosisResponse>>('/api/dashboard/diagnosis'),
)
const { data: alertsRes } = await useAsyncData('ov-alerts', () =>
  $fetch<ApiSuccessResponse<AlertsResponse>>('/api/dashboard/alerts'),
)
const { data: seoRes } = await useAsyncData('ov-seo', () =>
  $fetch<ApiSuccessResponse<SeoCoverageResponse>>('/api/dashboard/seo-coverage'),
)

const quality = computed(() => qualityRes.value?.data)
const diagnosis = computed(() => diagnosisRes.value?.data)
const alerts = computed(() => alertsRes.value?.data)
const seo = computed(() => seoRes.value?.data)

const funnelStages = computed(() => funnelRes.value?.data.stages ?? [])
const useRealFunnel = computed(() => (funnelRes.value?.data.realTotal ?? 0) > 0)
const funnelRows = computed(() => {
  const stages = funnelStages.value
  const valueOf = (i: number) => (useRealFunnel.value ? stages[i].real : stages[i].demo)
  const max = stages.length ? valueOf(0) || 1 : 1
  return stages.map((step, index) => {
    const value = valueOf(index)
    const prev = index === 0 ? value : valueOf(index - 1)
    return {
      label: step.label,
      value,
      widthPct: Math.max(6, Math.round((value / max) * 100)),
      rate: index === 0 ? 100 : Math.round((value / (prev || 1)) * 100),
    }
  })
})

const kpis = computed(() => [
  { label: '真实线索', value: String(quality.value?.total ?? 0), suffix: '条', tone: 'sky' },
  { label: '高意向占比', value: String(quality.value?.highIntentRate ?? 0), suffix: '%', tone: 'violet' },
  { label: '高意向跟进覆盖率', value: String(alerts.value?.followRate ?? 0), suffix: '%', tone: alerts.value && alerts.value.followRate < 60 ? 'amber' : 'emerald' },
  {
    label: '推荐准确率',
    value: quality.value?.recommendationAccurateRate === null || quality.value?.recommendationAccurateRate === undefined ? '—' : String(quality.value?.recommendationAccurateRate),
    suffix: quality.value?.recommendationAccurateRate === null || quality.value?.recommendationAccurateRate === undefined ? '' : '%',
    tone: 'sky',
  },
  { label: '诊断自助解决率', value: String(diagnosis.value?.resolveRate ?? 0), suffix: '%', tone: 'emerald' },
])

const toneClass: Record<string, string> = {
  sky: 'text-sky-300',
  violet: 'text-violet-300',
  emerald: 'text-emerald-300',
  amber: 'text-amber-300',
}

const healthMeta: Record<string, { label: string; cls: string }> = {
  good: { label: '承接良好', cls: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30' },
  weak: { label: '承接薄弱', cls: 'text-amber-300 bg-amber-500/10 border-amber-500/30' },
  none: { label: '暂无流量', cls: 'text-slate-400 bg-white/5 border-white/10' },
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-black text-white">全局成交健康度</h1>
        <p class="mt-1 text-sm text-slate-400">SEO 流量承接是否有效、高意向是否被跟进、推荐是否准确，一屏掌握。</p>
      </div>
      <span class="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[12px] font-semibold text-slate-300">
        数据源：{{ useRealFunnel ? '内部验证真实数据' : '演示基线' }}
      </span>
    </div>

    <!-- KPI strip -->
    <section data-testid="overview-kpis" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <div v-for="kpi in kpis" :key="kpi.label" class="rounded-2xl border border-white/10 bg-white/4 p-5">
        <p class="text-[12px] font-semibold text-slate-400">{{ kpi.label }}</p>
        <p class="font-num mt-3 text-4xl leading-none" :class="toneClass[kpi.tone]">
          {{ kpi.value }}<span class="ml-0.5 text-lg">{{ kpi.suffix }}</span>
        </p>
      </div>
    </section>

    <div class="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <!-- SEO 承接有效性 -->
      <section class="rounded-2xl border border-white/10 bg-white/4 p-5">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-bold text-white">SEO 场景流量承接有效性</h2>
          <span class="text-[12px] text-slate-400">访问 → 选型 → 线索</span>
        </div>
        <div class="mt-4 space-y-3">
          <div v-for="row in seo?.rows ?? []" :key="row.key" class="rounded-xl border border-white/10 bg-white/3 p-4">
            <div class="flex items-center justify-between gap-3">
              <p class="text-sm font-bold text-white">{{ row.label }}</p>
              <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold" :class="healthMeta[row.health].cls">{{ healthMeta[row.health].label }}</span>
            </div>
            <div class="mt-3 grid grid-cols-4 gap-2 text-center">
              <div>
                <p class="font-num text-xl text-sky-300">{{ row.views }}</p>
                <p class="text-[11px] text-slate-500">访问</p>
              </div>
              <div>
                <p class="font-num text-xl text-slate-200">{{ row.selections }}</p>
                <p class="text-[11px] text-slate-500">选型</p>
              </div>
              <div>
                <p class="font-num text-xl text-emerald-300">{{ row.leads }}</p>
                <p class="text-[11px] text-slate-500">线索</p>
              </div>
              <div>
                <p class="font-num text-xl text-violet-300">{{ row.captureRate }}%</p>
                <p class="text-[11px] text-slate-500">承接率</p>
              </div>
            </div>
          </div>
          <p v-if="!seo?.rows.length" class="text-sm text-slate-400">暂无场景流量数据。</p>
        </div>
      </section>

      <!-- 成交漏斗 -->
      <section class="rounded-2xl border border-white/10 bg-white/4 p-5">
        <h2 class="text-lg font-bold text-white">成交漏斗</h2>
        <div class="mt-4 space-y-2.5">
          <div v-for="(row, i) in funnelRows" :key="row.label" class="flex items-center gap-3">
            <span class="w-20 shrink-0 text-[12px] text-slate-400">{{ row.label }}</span>
            <div class="relative h-8 flex-1 overflow-hidden rounded-md bg-white/5">
              <div class="flex h-full items-center rounded-md bg-linear-to-r from-sky-500 to-violet-500 px-2.5" :style="{ width: `${row.widthPct}%` }">
                <span class="font-num text-[13px] text-white">{{ row.value }}</span>
              </div>
            </div>
            <span class="w-14 shrink-0 text-right text-[12px]" :class="i > 0 && row.rate < 70 ? 'text-amber-300' : 'text-slate-400'">
              {{ i === 0 ? '100%' : `${row.rate}%` }}
            </span>
          </div>
        </div>
      </section>
    </div>

    <!-- 橙色预警 -->
    <section data-testid="overview-alerts" class="rounded-2xl border border-white/10 bg-white/4 p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-lg font-bold text-white">高意向跟进预警</h2>
        <div class="flex items-center gap-3 text-[12px] text-slate-400">
          <span>高意向 <b class="font-num text-white">{{ alerts?.highTotal ?? 0 }}</b></span>
          <span>已跟进 <b class="font-num text-emerald-300">{{ alerts?.followed ?? 0 }}</b></span>
          <span>覆盖率 <b class="font-num" :class="(alerts?.followRate ?? 0) < 60 ? 'text-amber-300' : 'text-emerald-300'">{{ alerts?.followRate ?? 0 }}%</b></span>
        </div>
      </div>

      <div v-if="alerts?.warnings.length" class="mt-4 grid gap-3 md:grid-cols-2">
        <div
          v-for="item in alerts.warnings"
          :key="item.id"
          class="rounded-xl border p-4"
          :class="item.severity === 'red'
            ? 'border-red-500/40 bg-red-500/10'
            : 'border-amber-500/40 bg-amber-500/10'"
        >
          <div class="flex items-center justify-between gap-2">
            <p class="font-bold text-white">{{ item.name }}</p>
            <span
              class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
              :class="item.severity === 'red' ? 'bg-red-500/20 text-red-200' : 'bg-amber-500/20 text-amber-100'"
            >
              {{ item.severity === 'red' ? '红色预警' : '橙色预警' }}
            </span>
          </div>
          <p class="mt-1 text-[12px] text-slate-300">{{ item.scenario }} · {{ item.region }} · 状态：{{ item.status }}</p>
          <p class="mt-2 text-[13px] leading-6 text-slate-200">{{ item.reason }}</p>
          <NuxtLink :to="`/sales/leads/${item.id}`" class="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-sky-300 hover:underline">
            去跟进 <i class="ri-arrow-right-line" />
          </NuxtLink>
        </div>
      </div>
      <div v-else class="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
        <i class="ri-checkbox-circle-line mr-1" />当前没有「高意向未成单」预警，高价值线索均在跟进或已成交。
      </div>
    </section>
  </div>
</template>
