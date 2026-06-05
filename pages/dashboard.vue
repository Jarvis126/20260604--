<script setup lang="ts">
import {
  dataSources,
  diagnosisIssueRanking,
  scenarioPerformance,
} from '~/data/dashboard-metrics'
import { sceneRulePacks } from '~/data/recommendation-rules'
import { knowledgeBaseSummary, knowledgeHealthItems } from '~/data/knowledge-base'
import type { ApiSuccessResponse } from '~/types/api'
import type { DiagnosisResponse, FunnelResponse, QualityResponse } from '~/types/dashboard'

useSeoMeta({ title: '数据复盘看板', robots: 'noindex, nofollow' })

const { realLeadStats } = useLeadStore()

// 阶段 4B：看板从服务端聚合接口取真实数据（漏斗 / 质量 / 诊断），演示数据作为兜底。
const { data: funnelRes } = await useAsyncData('dash-funnel', () =>
  $fetch<ApiSuccessResponse<FunnelResponse>>('/api/dashboard/funnel'),
)
const { data: qualityRes } = await useAsyncData('dash-quality', () =>
  $fetch<ApiSuccessResponse<QualityResponse>>('/api/dashboard/quality'),
)
const { data: diagnosisRes } = await useAsyncData('dash-diagnosis', () =>
  $fetch<ApiSuccessResponse<DiagnosisResponse>>('/api/dashboard/diagnosis'),
)

const quality = computed(() => qualityRes.value?.data)
const diagnosis = computed(() => diagnosisRes.value?.data)
const diagIssues = computed(() => diagnosis.value?.topIssues ?? diagnosisIssueRanking)

const realScenarioStats = computed(() => Object.entries(realLeadStats.value.byScenario))

// 漏斗：真实事件总量 > 0 时展示真实数据，否则展示演示基线。
const funnelStages = computed(() => funnelRes.value?.data.stages ?? [])
const useRealFunnel = computed(() => (funnelRes.value?.data.realTotal ?? 0) > 0)
const funnelSource = computed(() => (useRealFunnel.value ? '真实数据' : '演示数据'))

const funnelRows = computed(() => {
  const stages = funnelStages.value
  const valueOf = (i: number) => (useRealFunnel.value ? stages[i].real : stages[i].demo)
  const max = stages.length ? valueOf(0) || 1 : 1
  return stages.map((step, index) => {
    const value = valueOf(index)
    const prev = index === 0 ? value : valueOf(index - 1)
    const rate = index === 0 ? 100 : Math.round((value / (prev || 1)) * 100)
    return {
      stage: step.label,
      value,
      widthPct: Math.max(6, Math.round((value / max) * 100)),
      rate,
    }
  })
})

const topScenario = computed(() => {
  const entries = realScenarioStats.value
  if (entries.length) {
    return entries.slice().sort((a, b) => b[1] - a[1])[0][0]
  }
  return '跨境电商 / TikTok'
})

const findings = computed(() => {
  const accurate = quality.value?.recommendationAccurateRate
  return [
    `${topScenario.value} 场景线索意向最高，建议优先投入承接与销售资源。`,
    '「完成选型 → 查看推荐 → 提交线索」是当前流失最明显的环节，需优化推荐页说服力与表单门槛。',
    `试用诊断中「${diagIssues.value[0]?.label ?? '接入问题'}」最高频，应在文档与话术中前置说明。`,
    accurate !== null && accurate !== undefined
      ? `销售已反馈推荐准确率约 ${accurate}%，可作为推荐规则迭代依据。`
      : (realLeadStats.value.high > 0
          ? `已有 ${realLeadStats.value.high} 条高意向真实线索待销售优先联系。`
          : '当前高意向真实线索为 0，销售应聚焦把演示链路跑成首批真实成交。'),
  ]
})

// 品牌维度：统计各品牌在 3 个场景规则中的「首选 / 备选」覆盖次数。
const brandCoverage = computed(() => {
  const map = new Map<string, { primary: number, alternative: number }>()
  for (const key of ['tiktok', 'crawler', 'domestic-enterprise'] as const) {
    for (const item of sceneRulePacks[key].brandComparison) {
      item.brand.split(' / ').forEach((rawBrand) => {
        const brand = rawBrand.trim()
        if (!brand || brand === '—') return
        const entry = map.get(brand) ?? { primary: 0, alternative: 0 }
        if (item.verdict === '首选') entry.primary += 1
        else if (item.verdict === '备选') entry.alternative += 1
        map.set(brand, entry)
      })
    }
  }
  return [...map.entries()]
    .map(([brand, v]) => ({ brand, ...v, total: v.primary + v.alternative }))
    .filter((row) => row.total > 0)
    .sort((a, b) => b.primary - a.primary || b.total - a.total)
})

const decision = computed(() => ({
  verdict: realLeadStats.value.total > 0 ? '建议进入下一阶段（小范围真实验证）' : '继续完善闭环后再进入下一阶段',
  basis: [
    '完整成交链路（承接 → 选型 → 推荐 → 线索 → 销售 → 诊断 → 复盘）已可端到端跑通。',
    `已在服务端沉淀 ${realLeadStats.value.total} 条真实线索、覆盖 ${realScenarioStats.value.length} 个场景，可跨设备共享给销售。`,
    '推荐与意向分级由规则生成，销售反馈与诊断结果均已持久化，结论可追溯。',
  ],
  risks: [
    '当前以演示基线 + 内部验证数据为主，样本量小，转化率仅供方向参考。',
    '尚未接入真实 AI 与正式数据库（当前为文件存储），大流量下需迁移到正式库。',
  ],
  nextSteps: [
    '把内部验证流量替换为真实渠道流量，验证漏斗各步转化率。',
    '持续积累销售反馈，校准「推荐准确率」并迭代推荐规则。',
    '针对流失最大的「提交线索」步骤做一次表单与文案优化实验。',
  ],
}))
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Dashboard"
      title="决策看板"
      description="看清数据从哪里来、成交链路在哪一步流失，以及是否值得进入下一阶段。"
    />

    <CommonJourneyNav
      current="dashboard"
      source="场景访问 / 选型 / 推荐 / 线索 / 诊断 / 销售反馈等链路节点（演示数据 + 浏览器本地真实线索）"
      :next="{ label: '回到首页看闭环', to: '/' }"
    />

    <!-- Top KPI strip -->
    <section data-testid="dashboard-metrics" class="grid gap-4 xl:grid-cols-[1.2fr_1.2fr_0.8fr]">
      <UiCard>
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-eyebrow">真实线索总数</p>
            <p class="font-num mt-3 text-[2.6rem] leading-none text-slate-950">{{ realLeadStats.total }}</p>
          </div>
          <UiBadge tone="success">本地</UiBadge>
        </div>
        <p class="mt-2 text-caption">统计基于浏览器本地保存的真实提交线索。</p>
      </UiCard>
      <UiCard>
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-eyebrow">意向等级分布（高 / 中 / 低）</p>
            <p class="font-num mt-3 text-[2.6rem] leading-none text-slate-950">{{ realLeadStats.high }} / {{ realLeadStats.medium }} / {{ realLeadStats.low }}</p>
          </div>
          <UiBadge tone="success">实时</UiBadge>
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <UiBadge tone="success">高意向 {{ realLeadStats.high }}</UiBadge>
          <UiBadge tone="warning">中意向 {{ realLeadStats.medium }}</UiBadge>
          <UiBadge>低意向 {{ realLeadStats.low }}</UiBadge>
        </div>
      </UiCard>
      <UiCard>
        <div class="flex items-start justify-between gap-4">
          <div>
            <p class="text-eyebrow">已覆盖场景</p>
            <p class="font-num mt-3 text-[2.6rem] leading-none text-slate-950">{{ realScenarioStats.length }}</p>
          </div>
          <UiBadge tone="success">已覆盖</UiBadge>
        </div>
        <p class="mt-2 text-caption">用于判断是否已形成多场景承接能力。</p>
      </UiCard>
    </section>

    <UiCard v-if="realLeadStats.total === 0" data-testid="dashboard-empty" class="mt-6">
      <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 class="text-xl font-black">暂无真实线索，先用演示数据看链路</h2>
          <p class="mt-3 text-sm leading-7 text-slate-600">完成一次选型并提交线索后，下方漏斗与场景分布会叠加你的真实数据。</p>
        </div>
        <NuxtLink to="/selection" class="micro-transition inline-flex h-11 items-center rounded-md bg-[rgb(var(--brand))] px-5 text-sm font-semibold text-white hover:bg-[rgb(var(--brand-hover))]">
          去完成智能选型
        </NuxtLink>
      </div>
    </UiCard>

    <!-- A. 数据来源说明 -->
    <UiCard class="mt-6">
      <CommonSectionHeader eyebrow="A · 数据来源" title="当前数据从哪里来" />
      <div class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="src in dataSources" :key="src.label" class="surface-inset flex items-start gap-3 rounded-lg p-4">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand))]">
            <i :class="src.icon" class="text-lg" />
          </span>
          <div>
            <p class="text-sm font-bold text-slate-900">{{ src.label }}</p>
            <p class="mt-0.5 text-[12px] leading-5 text-slate-500">{{ src.desc }}</p>
          </div>
        </div>
      </div>
      <p class="surface-panel-muted mt-4 rounded-lg p-4 text-[13px] font-medium text-[rgb(var(--brand-strong))]">
        MVP 内部验证版：线索 / 埋点 / 销售反馈 / 诊断记录均已持久化到服务端（当前为文件存储），跨设备共享；后续可平滑迁移到正式数据库。
      </p>
    </UiCard>

    <!-- B. 成交漏斗 -->
    <UiCard class="mt-6">
      <div class="flex items-center justify-between">
        <CommonSectionHeader class="!mb-0" eyebrow="B · 成交漏斗" title="每一步的数量与转化率" />
        <UiBadge :tone="useRealFunnel ? 'success' : 'warning'">{{ funnelSource }}</UiBadge>
      </div>
      <div class="mt-6 space-y-3">
        <div v-for="(row, i) in funnelRows" :key="row.stage" class="flex items-center gap-4">
          <span class="w-24 shrink-0 text-[13px] font-semibold text-slate-700">{{ row.stage }}</span>
          <div class="relative h-9 flex-1 overflow-hidden rounded-md bg-slate-100">
            <div class="flex h-full items-center rounded-md bg-linear-to-r from-[rgb(var(--brand))] to-[rgb(var(--accent))] px-3" :style="{ width: `${row.widthPct}%` }">
              <span class="font-num text-sm text-white">{{ row.value.toLocaleString() }}</span>
            </div>
          </div>
          <span class="w-20 shrink-0 text-right text-[13px] font-semibold" :class="i > 0 && row.rate < 70 ? 'text-[rgb(var(--warning))]' : 'text-slate-500'">
            {{ i === 0 ? '入口 100%' : `转化 ${row.rate}%` }}
          </span>
        </div>
      </div>
    </UiCard>

    <!-- 真实线索场景分布 -->
    <UiCard v-if="realLeadStats.total > 0" class="mt-6">
      <CommonSectionHeader eyebrow="Live lead mix" title="真实线索场景分布" description="优先观察真实提交线索集中在哪些场景，判断下一步销售承接重点。" />
      <UiTable>
        <thead>
          <tr>
            <th>场景</th>
            <th>线索数量</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in realScenarioStats" :key="item[0]">
            <td class="font-semibold">{{ item[0] }}</td>
            <td class="font-num">{{ item[1] }}</td>
          </tr>
        </tbody>
      </UiTable>
    </UiCard>

    <!-- 场景表现（演示） -->
    <UiCard class="mt-6">
      <CommonSectionHeader eyebrow="Scenario performance" title="场景表现（演示数据）" description="演示流量与提交表现结构，用于后续接入真实埋点。" />
      <UiTable>
        <thead>
          <tr>
            <th>场景</th>
            <th>访问量</th>
            <th>选型点击</th>
            <th>线索提交</th>
            <th>转化率</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in scenarioPerformance" :key="item.scenario">
            <td class="font-semibold">{{ item.scenario }}</td>
            <td class="font-num">{{ item.visits }}</td>
            <td class="font-num">{{ item.selectionClicks }}</td>
            <td class="font-num">{{ item.leads }}</td>
            <td class="font-num">{{ item.rate }}</td>
          </tr>
        </tbody>
      </UiTable>
    </UiCard>

    <!-- C. 系统发现的问题 -->
    <UiCard class="mt-6">
      <CommonSectionHeader eyebrow="C · 系统发现的问题" title="基于当前数据的分析结论" />
      <div class="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <ul class="space-y-3">
          <li v-for="(item, i) in findings" :key="item" class="surface-inset flex gap-3 rounded-lg p-4 text-sm leading-7 text-slate-700">
            <span class="font-num shrink-0 text-lg text-[rgb(var(--brand))]">{{ String(i + 1).padStart(2, '0') }}</span>
            <span>{{ item }}</span>
          </li>
        </ul>
        <div class="surface-inset rounded-lg p-4">
          <div class="flex items-center justify-between">
            <p class="text-eyebrow">试用诊断问题分布</p>
            <span v-if="diagnosis && diagnosis.total > 0" class="text-[11px] font-semibold text-[rgb(var(--success))]">自助解决率 {{ diagnosis.resolveRate }}%</span>
          </div>
          <div class="mt-3 space-y-2">
            <div v-for="issue in diagIssues" :key="issue.label" class="flex items-center gap-2 text-[13px]">
              <span class="w-24 shrink-0 text-slate-600">{{ issue.label }}</span>
              <div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div class="h-full rounded-full bg-[rgb(var(--brand))]" :style="{ width: `${Math.round((issue.value / (diagIssues[0]?.value || 1)) * 100)}%` }" />
              </div>
              <span class="font-num w-6 text-right text-slate-500">{{ issue.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- C2. 品牌维度 -->
    <UiCard class="mt-6">
      <CommonSectionHeader eyebrow="C · 品牌维度" title="各品牌在场景规则中的覆盖" description="按当前推荐规则统计各品牌被列为首选 / 备选的次数，判断多品牌分工是否清晰。" />
      <UiTable>
        <thead>
          <tr>
            <th>品牌</th>
            <th>首选次数</th>
            <th>备选次数</th>
            <th>合计</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in brandCoverage" :key="row.brand">
            <td><CommonBrandLogo :name="row.brand" :size="24" class="font-semibold text-slate-900" /></td>
            <td class="font-num">{{ row.primary }}</td>
            <td class="font-num">{{ row.alternative }}</td>
            <td class="font-num">{{ row.total }}</td>
          </tr>
        </tbody>
      </UiTable>
      <p class="mt-3 text-[12px] leading-5 text-slate-500">说明：当前为规则覆盖维度；接入真实线索后可叠加各品牌线索数 / 高意向 / 成交率。</p>
    </UiCard>

    <!-- C3. 知识库健康度 -->
    <UiCard class="mt-6">
      <div class="flex items-center justify-between">
        <CommonSectionHeader class="mb-0!" eyebrow="C · 知识库健康度" title="产品知识库完整度" />
        <UiBadge tone="warning">{{ knowledgeBaseSummary.source }}</UiBadge>
      </div>
      <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="item in knowledgeHealthItems" :key="item.label" class="surface-inset rounded-lg p-4">
          <p class="text-eyebrow">{{ item.label }}</p>
          <p
            class="font-num mt-1 text-lg"
            :class="{ 'text-slate-900': item.tone === 'good', 'text-amber-700': item.tone === 'warn', 'text-red-600': item.tone === 'risk' }"
          >
            {{ item.value }}
          </p>
        </div>
      </div>
      <p class="surface-panel-muted mt-4 rounded-lg p-4 text-[13px] font-medium text-[rgb(var(--brand-strong))]">
        系统不是一次性页面，而是一个可持续完善的业务知识库：价格、并发、试用额度仍有缺失，推荐规则均需销售确认后才视为最终方案。
      </p>
    </UiCard>

    <!-- D. 下一步决策建议 -->
    <UiCard class="surface-brand-soft mt-6 !border-[rgb(var(--brand-soft-border))]">
      <CommonSectionHeader eyebrow="D · 决策建议" title="是否进入下一阶段" />
      <div class="surface-brand-soft-inset rounded-lg p-4">
        <p class="text-eyebrow !text-[rgb(var(--brand))]">结论</p>
        <p class="mt-1 text-xl font-black text-[rgb(var(--brand-strong))]">{{ decision.verdict }}</p>
      </div>
      <div class="mt-4 grid gap-4 md:grid-cols-3">
        <div>
          <p class="font-bold text-slate-900">判断依据</p>
          <ul class="mt-2 space-y-2 text-[13px] leading-6 text-slate-700">
            <li v-for="item in decision.basis" :key="item" class="flex gap-2"><i class="ri-check-line mt-0.5 shrink-0 text-[rgb(var(--success))]" /><span>{{ item }}</span></li>
          </ul>
        </div>
        <div>
          <p class="font-bold text-slate-900">当前风险</p>
          <ul class="mt-2 space-y-2 text-[13px] leading-6 text-slate-700">
            <li v-for="item in decision.risks" :key="item" class="flex gap-2"><i class="ri-alert-line mt-0.5 shrink-0 text-[rgb(var(--warning))]" /><span>{{ item }}</span></li>
          </ul>
        </div>
        <div>
          <p class="font-bold text-slate-900">下一步建议</p>
          <ul class="mt-2 space-y-2 text-[13px] leading-6 text-slate-700">
            <li v-for="item in decision.nextSteps" :key="item" class="flex gap-2"><i class="ri-arrow-right-line mt-0.5 shrink-0 text-[rgb(var(--brand))]" /><span>{{ item }}</span></li>
          </ul>
        </div>
      </div>
    </UiCard>
  </div>
</template>
