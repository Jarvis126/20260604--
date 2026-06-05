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

useSeoMeta({ title: '领导决策大屏', robots: 'noindex, nofollow' })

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

const seoRows = computed(() => seo.value?.rows ?? [])
const totalViews = computed(() => seo.value?.totalViews ?? 0)
const totalLeads = computed(() => seo.value?.totalLeads ?? 0)
const totalSelections = computed(() => seoRows.value.reduce((sum, row) => sum + row.selections, 0))
const totalHighLeads = computed(() => seoRows.value.reduce((sum, row) => sum + row.highLeads, 0))
const overallCaptureRate = computed(() => (totalViews.value ? Math.round((totalLeads.value / totalViews.value) * 100) : 0))
const selectionConversionRate = computed(() => (totalViews.value ? Math.round((totalSelections.value / totalViews.value) * 100) : 0))
const highLeadRate = computed(() => (totalLeads.value ? Math.round((totalHighLeads.value / totalLeads.value) * 100) : 0))
const weakScenarioCount = computed(() => seoRows.value.filter((row) => row.health === 'weak').length)
const topScenario = computed(() => [...seoRows.value].sort((a, b) => b.leads - a.leads || b.views - a.views)[0])
const bottleneck = computed(() =>
  [...funnelRows.value]
    .filter((_, index) => index > 0)
    .sort((a, b) => a.rate - b.rate)[0],
)

const decisionScore = computed(() => {
  const captureScore = Math.min(overallCaptureRate.value * 3, 30)
  const intentScore = Math.min((quality.value?.highIntentRate ?? 0) * 0.25, 25)
  const followScore = Math.min((alerts.value?.followRate ?? 0) * 0.25, 25)
  const diagnosisScore = Math.min((diagnosis.value?.resolveRate ?? 0) * 0.1, 10)
  const accurate = quality.value?.recommendationAccurateRate
  const accurateScore = accurate === null || accurate === undefined ? 0 : Math.min(accurate * 0.1, 10)
  return Math.round(captureScore + intentScore + followScore + diagnosisScore + accurateScore)
})

const decisionLevel = computed(() => {
  if (decisionScore.value >= 80) return { label: '可加码投放', tone: 'emerald', text: '承接、跟进和推荐质量均达到较好水平，可以扩大高价值场景流量。' }
  if (decisionScore.value >= 55) return { label: '先补齐承接', tone: 'amber', text: '已有可验证线索，但漏斗和跟进仍有明显断点，建议先处理薄弱环节。' }
  return { label: '暂缓放量', tone: 'red', text: '当前数据量或承接质量不足，优先修复线索跟进、推荐反馈和场景承接。' }
})

const kpis = computed(() => [
  { label: '真实线索', value: String(quality.value?.total ?? 0), suffix: '条', tone: 'sky', note: '来自用户真实提交' },
  { label: '流量承接率', value: String(overallCaptureRate.value), suffix: '%', tone: overallCaptureRate.value < 5 ? 'amber' : 'emerald', note: '场景访问转线索' },
  { label: '高意向占比', value: String(quality.value?.highIntentRate ?? 0), suffix: '%', tone: 'violet', note: '判断销售优先级' },
  { label: '高意向跟进覆盖率', value: String(alerts.value?.followRate ?? 0), suffix: '%', tone: alerts.value && alerts.value.followRate < 60 ? 'amber' : 'emerald', note: '衡量漏跟风险' },
  {
    label: '推荐准确率',
    value: quality.value?.recommendationAccurateRate === null || quality.value?.recommendationAccurateRate === undefined ? '—' : String(quality.value?.recommendationAccurateRate),
    suffix: quality.value?.recommendationAccurateRate === null || quality.value?.recommendationAccurateRate === undefined ? '' : '%',
    tone: 'sky',
    note: '销售反馈校验',
  },
  { label: '诊断自助解决率', value: String(diagnosis.value?.resolveRate ?? 0), suffix: '%', tone: 'emerald', note: '减少人工支持' },
])

// 三段式经营结论：当前结论 / 最大瓶颈 / 下一步建议（结合现有统计动态生成）
const businessConclusion = computed(() => {
  const realTotal = quality.value?.total ?? 0
  const followRate = alerts.value?.followRate ?? 0
  const bottleneckLabel = bottleneck.value?.label ?? '推荐转化'

  const current = realTotal > 0
    ? `MVP 已完成从场景访问、智能选型、推荐、线索提交到销售跟进的闭环，当前已有 ${realTotal} 条真实线索进入系统。`
    : 'MVP 已跑通从场景访问、智能选型、推荐到销售跟进的完整闭环，目前尚无真实线索，建议先用内部演示数据走查后开放少量真实流量。'

  const blocker = `当前瓶颈主要在高意向线索跟进覆盖率（${followRate}%）、价格 / 并发 / 试用额度等关键数据缺失，以及「${bottleneckLabel}」环节转化偏低、真实 SEO 域名落地尚未完成。`

  const next = '建议优先补齐价格、并发、试用额度和 API 配额，选择少量销售进行内部试运行，验证推荐准确率与销售采纳率，再决定是否放量与复制到更多品牌。'

  return [
    { key: 'current', label: '当前结论', icon: 'ri-flag-2-line', tone: 'emerald', text: current },
    { key: 'blocker', label: '最大瓶颈', icon: 'ri-alert-line', tone: 'amber', text: blocker },
    { key: 'next', label: '下一步建议', icon: 'ri-route-line', tone: 'sky', text: next },
  ]
})

const conclusionCardClass: Record<string, string> = {
  emerald: 'border-emerald-400/25 bg-emerald-400/8',
  amber: 'border-amber-400/25 bg-amber-400/8',
  sky: 'border-sky-400/25 bg-sky-400/8',
}
const conclusionIconClass: Record<string, string> = {
  emerald: 'bg-emerald-400/15 text-emerald-200',
  amber: 'bg-amber-400/15 text-amber-200',
  sky: 'bg-sky-400/15 text-sky-200',
}

const toneClass: Record<string, string> = {
  sky: 'text-sky-300',
  violet: 'text-violet-300',
  emerald: 'text-emerald-300',
  amber: 'text-amber-300',
  red: 'text-red-300',
}

const tonePillClass: Record<string, string> = {
  emerald: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-200',
  amber: 'border-amber-400/30 bg-amber-400/10 text-amber-200',
  red: 'border-red-400/30 bg-red-400/10 text-red-200',
}

const healthMeta: Record<string, { label: string; cls: string }> = {
  good: { label: '承接良好', cls: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30' },
  weak: { label: '承接薄弱', cls: 'text-amber-300 bg-amber-500/10 border-amber-500/30' },
  none: { label: '暂无流量', cls: 'text-slate-400 bg-white/5 border-white/10' },
}
</script>

<template>
  <div class="space-y-6">
    <section class="cockpit-hero overflow-hidden rounded-[28px] border border-white/10 p-6 md:p-7">
      <div class="relative z-10 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div class="flex flex-wrap items-center gap-3">
            <span class="rounded-full border px-3 py-1 text-[12px] font-bold" :class="tonePillClass[decisionLevel.tone]">
              {{ decisionLevel.label }}
            </span>
            <span class="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[12px] font-semibold text-slate-300">
              数据源：{{ useRealFunnel ? '内部验证真实数据' : '演示基线' }}
            </span>
          </div>
          <h1 class="mt-5 max-w-3xl text-3xl font-black leading-tight text-white md:text-5xl">
            全局成交健康度
          </h1>
          <p class="mt-4 max-w-3xl text-[15px] leading-7 text-slate-300">
            用一张屏判断 SEO 场景是否值得继续投放、哪一步正在漏损、高价值线索是否被及时跟进。
          </p>
          <div class="mt-6 grid gap-3 md:grid-cols-3">
            <div class="rounded-2xl border border-sky-300/20 bg-sky-300/8 p-4">
              <p class="text-[12px] font-bold text-sky-200">本轮经营判断</p>
              <p class="mt-2 text-sm leading-6 text-slate-200">{{ decisionLevel.text }}</p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/6 p-4">
              <p class="text-[12px] font-bold text-slate-400">最大漏斗断点</p>
              <p class="mt-2 text-lg font-black text-white">{{ bottleneck?.label ?? '暂无' }}</p>
              <p class="mt-1 text-[12px] text-amber-200">上一步转化 {{ bottleneck?.rate ?? 0 }}%</p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/6 p-4">
              <p class="text-[12px] font-bold text-slate-400">最值得复盘场景</p>
              <p class="mt-2 text-lg font-black text-white">{{ topScenario?.label ?? '暂无' }}</p>
              <p class="mt-1 text-[12px] text-emerald-200">{{ topScenario?.leads ?? 0 }} 条线索 / {{ topScenario?.captureRate ?? 0 }}% 承接率</p>
            </div>
          </div>
        </div>

        <div class="rounded-[24px] border border-white/10 bg-[#0b1226]/70 p-5 shadow-2xl shadow-black/30">
          <div class="flex items-start justify-between gap-4">
            <div>
              <p class="text-[11px] font-black uppercase tracking-[0.18em] text-sky-300">Decision Index</p>
              <p class="font-num mt-3 text-7xl leading-none text-white">{{ decisionScore }}</p>
              <p class="mt-2 text-[13px] text-slate-400">综合 SEO 承接、线索质量、跟进覆盖、推荐准确和诊断解决率。</p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 text-right">
              <p class="text-[12px] text-slate-400">真实线索</p>
              <p class="font-num mt-1 text-3xl text-sky-200">{{ quality?.total ?? 0 }}</p>
            </div>
          </div>
          <div class="mt-6 grid grid-cols-3 gap-3">
            <div class="rounded-xl bg-white/6 p-3">
              <p class="text-[11px] text-slate-400">访问</p>
              <p class="font-num mt-1 text-2xl text-sky-200">{{ totalViews }}</p>
            </div>
            <div class="rounded-xl bg-white/6 p-3">
              <p class="text-[11px] text-slate-400">选型</p>
              <p class="font-num mt-1 text-2xl text-violet-200">{{ totalSelections }}</p>
            </div>
            <div class="rounded-xl bg-white/6 p-3">
              <p class="text-[11px] text-slate-400">线索</p>
              <p class="font-num mt-1 text-2xl text-emerald-200">{{ totalLeads }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section data-testid="overview-kpis" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      <div v-for="(kpi, i) in kpis" :key="kpi.label" v-reveal="i * 60" class="cockpit-card rounded-2xl border border-white/10 bg-white/5 p-5">
        <p class="text-[12px] font-semibold text-slate-400">{{ kpi.label }}</p>
        <p class="font-num mt-3 text-4xl leading-none" :class="toneClass[kpi.tone]">
          {{ kpi.value }}<span class="ml-0.5 text-lg">{{ kpi.suffix }}</span>
        </p>
        <p class="mt-3 text-[12px] leading-5 text-slate-500">{{ kpi.note }}</p>
      </div>
    </section>

    <!-- 六、三段式经营结论：让大屏更像决策页 -->
    <section data-testid="overview-conclusion" v-reveal class="grid gap-4 md:grid-cols-3">
      <div
        v-for="card in businessConclusion"
        :key="card.key"
        class="rounded-[24px] border p-5"
        :class="conclusionCardClass[card.tone]"
      >
        <div class="flex items-center gap-2.5">
          <span class="inline-flex size-9 items-center justify-center rounded-xl" :class="conclusionIconClass[card.tone]"><i :class="card.icon" class="text-lg" /></span>
          <p class="text-[13px] font-black tracking-wide text-white">{{ card.label }}</p>
        </div>
        <p class="mt-4 text-sm leading-7 text-slate-200">{{ card.text }}</p>
      </div>
    </section>

    <div class="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <div class="space-y-6">
      <section v-reveal class="self-start rounded-[24px] border border-white/10 bg-white/5 p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-black uppercase tracking-[0.16em] text-sky-300">Growth Source</p>
            <h2 class="mt-2 text-xl font-black text-white">SEO 场景承接矩阵</h2>
          </div>
          <div class="grid grid-cols-3 gap-2 text-right text-[12px] text-slate-400">
            <span>选型率 <b class="font-num text-sky-200">{{ selectionConversionRate }}%</b></span>
            <span>承接率 <b class="font-num text-emerald-200">{{ overallCaptureRate }}%</b></span>
            <span>薄弱场景 <b class="font-num text-amber-200">{{ weakScenarioCount }}</b></span>
          </div>
        </div>

        <div class="mt-5 overflow-hidden rounded-2xl border border-white/10">
          <div class="grid grid-cols-[1.2fr_0.65fr_0.65fr_0.65fr_0.65fr_0.7fr] bg-white/6 px-4 py-3 text-[12px] font-bold text-slate-400">
            <span>场景</span>
            <span class="text-right">访问</span>
            <span class="text-right">选型</span>
            <span class="text-right">线索</span>
            <span class="text-right">高意向</span>
            <span class="text-right">状态</span>
          </div>
          <div v-for="row in seoRows" :key="row.key" class="grid grid-cols-[1.2fr_0.65fr_0.65fr_0.65fr_0.65fr_0.7fr] items-center border-t border-white/10 px-4 py-4 text-sm">
            <div>
              <p class="font-bold text-white">{{ row.label }}</p>
              <p class="mt-1 text-[12px] text-slate-500">承接率 {{ row.captureRate }}%</p>
            </div>
            <span class="font-num text-right text-sky-200">{{ row.views }}</span>
            <span class="font-num text-right text-violet-200">{{ row.selections }}</span>
            <span class="font-num text-right text-emerald-200">{{ row.leads }}</span>
            <span class="font-num text-right text-amber-200">{{ row.highLeads }}</span>
            <span class="text-right">
              <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold" :class="healthMeta[row.health].cls">{{ healthMeta[row.health].label }}</span>
            </span>
          </div>
          <p v-if="!seoRows.length" class="border-t border-white/10 px-4 py-5 text-sm text-slate-400">暂无场景流量数据。</p>
        </div>
      </section>

      <section v-reveal="160" class="self-start rounded-[24px] border border-white/10 bg-white/5 p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-300">Quality Review</p>
            <h2 class="mt-2 text-xl font-black text-white">线索质量与推荐反馈</h2>
          </div>
          <span class="font-num rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[12px] text-slate-300">
            高意向 {{ quality?.high ?? 0 }} / 中 {{ quality?.medium ?? 0 }} / 低 {{ quality?.low ?? 0 }}
          </span>
        </div>
        <div class="mt-5 grid gap-3 md:grid-cols-2">
          <div class="rounded-2xl border border-white/10 bg-[#0b1226]/60 p-4">
            <p class="text-[12px] text-slate-400">高意向占比</p>
            <p class="font-num mt-2 text-4xl text-violet-200">{{ quality?.highIntentRate ?? 0 }}%</p>
            <p class="mt-2 text-[12px] leading-5 text-slate-500">高意向越高，说明选型规则更能筛出值得销售优先投入的客户。</p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-[#0b1226]/60 p-4">
            <p class="text-[12px] text-slate-400">推荐准确率</p>
            <p class="font-num mt-2 text-4xl text-sky-200">
              {{ quality?.recommendationAccurateRate ?? '—' }}<span v-if="quality?.recommendationAccurateRate !== null && quality?.recommendationAccurateRate !== undefined" class="text-lg">%</span>
            </p>
            <p class="mt-2 text-[12px] leading-5 text-slate-500">来自销售反馈，决定下一轮规则是否需要调整。</p>
          </div>
        </div>
        <div class="mt-4 rounded-2xl border border-white/10 bg-white/4 p-4">
          <p class="text-[12px] font-bold text-slate-400">诊断价值</p>
          <p class="mt-2 text-sm leading-6 text-slate-200">
            已记录 {{ diagnosis?.total ?? 0 }} 次诊断，自助解决 {{ diagnosis?.resolved ?? 0 }} 次，升级人工 {{ diagnosis?.escalated ?? 0 }} 次，自助解决率 {{ diagnosis?.resolveRate ?? 0 }}%。
          </p>
          <div class="mt-3 flex flex-wrap gap-2">
            <span v-for="item in diagnosis?.topIssues.slice(0, 4) ?? []" :key="item.label" class="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[12px] text-slate-300">
              {{ item.label }} · {{ item.value }}
            </span>
          </div>
        </div>
      </section>
      </div>

      <div class="space-y-6">
      <section v-reveal="120" class="self-start rounded-[24px] border border-white/10 bg-white/5 p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-black uppercase tracking-[0.16em] text-violet-300">Conversion Funnel</p>
            <h2 class="mt-2 text-xl font-black text-white">成交漏斗断点</h2>
          </div>
          <span class="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[12px] text-slate-300">
            {{ useRealFunnel ? '真实链路' : '演示基线' }}
          </span>
        </div>
        <div class="mt-5 space-y-3">
          <div v-for="(row, i) in funnelRows" :key="row.label" class="rounded-2xl border border-white/10 bg-[#0b1226]/60 p-2.5">
            <div class="mb-1.5 flex items-center justify-between gap-3">
              <span class="text-[13px] font-bold text-slate-200">{{ row.label }}</span>
              <span class="font-num text-sm" :class="i > 0 && row.rate < 70 ? 'text-amber-300' : 'text-slate-400'">
                {{ i === 0 ? '入口' : `转化 ${row.rate}%` }}
              </span>
            </div>
            <div class="relative h-8 overflow-hidden rounded-xl bg-white/7">
              <div class="cockpit-bar flex h-full items-center rounded-xl bg-linear-to-r from-sky-500 via-blue-500 to-violet-500 px-3" :style="{ width: `${row.widthPct}%` }">
                <span class="font-num text-sm font-bold text-white">{{ row.value }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="mt-5 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-4">
          <p class="text-[12px] font-bold text-amber-200">领导关注点</p>
          <p class="mt-2 text-sm leading-6 text-slate-200">
            当前最小转化发生在「{{ bottleneck?.label ?? '暂无' }}」，优先排查页面 CTA、问卷完成难度、销售跟进或诊断交接是否造成流失。
          </p>
        </div>
      </section>

      <section data-testid="overview-alerts" v-reveal class="self-start rounded-[24px] border border-white/10 bg-white/5 p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-black uppercase tracking-[0.16em] text-amber-300">Action Required</p>
            <h2 class="mt-2 text-xl font-black text-white">高意向跟进预警</h2>
          </div>
          <div class="flex items-center gap-3 text-[12px] text-slate-400">
            <span>高意向 <b class="font-num text-white">{{ alerts?.highTotal ?? 0 }}</b></span>
            <span>已跟进 <b class="font-num text-emerald-300">{{ alerts?.followed ?? 0 }}</b></span>
            <span>覆盖率 <b class="font-num" :class="(alerts?.followRate ?? 0) < 60 ? 'text-amber-300' : 'text-emerald-300'">{{ alerts?.followRate ?? 0 }}%</b></span>
          </div>
        </div>

        <div v-if="alerts?.warnings.length" class="mt-5 grid gap-3 md:grid-cols-2">
          <div
            v-for="item in alerts.warnings"
            :key="item.id"
            class="rounded-2xl border p-4"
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
            <p class="mt-3 text-[13px] leading-6 text-slate-200">{{ item.reason }}</p>
            <NuxtLink :to="`/sales/leads/${item.id}`" class="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-sky-300 hover:underline">
              查看线索并安排跟进 <i class="ri-arrow-right-line" />
            </NuxtLink>
          </div>
        </div>
        <div v-else class="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          <i class="ri-checkbox-circle-line mr-1" />当前没有「高意向未成单」预警，高价值线索均在跟进或已成交。
        </div>
      </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* KPI 卡片：悬浮时品牌青光晕 */
.cockpit-card {
  transition: border-color 200ms ease, box-shadow 200ms ease, transform 200ms ease;
}
.cockpit-card:hover {
  border-color: rgba(56, 189, 248, 0.35);
  box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.15), 0 12px 30px rgba(56, 189, 248, 0.12);
  transform: translateY(-2px);
}

/* 漏斗条：流光扫过，表达「数据在流动」 */
.cockpit-bar {
  position: relative;
  overflow: hidden;
}
.cockpit-bar::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(100deg, transparent 20%, rgba(255, 255, 255, 0.38) 50%, transparent 80%);
  transform: translateX(-100%);
  animation: cockpit-shine 3.2s ease-in-out infinite;
}

@keyframes cockpit-shine {
  0% { transform: translateX(-100%); }
  55%, 100% { transform: translateX(120%); }
}

@media (prefers-reduced-motion: reduce) {
  .cockpit-bar::after {
    animation: none;
    opacity: 0;
  }
  .cockpit-card {
    transition: none;
  }
}
</style>
