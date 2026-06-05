<script setup lang="ts">
import { sceneRulePacks } from '~/data/recommendation-rules'

useSeoMeta({ title: '推荐规则管理 · 内部验证版', robots: 'noindex, nofollow' })

const packs = computed(() => Object.values(sceneRulePacks))

const confidenceLabel: Record<string, string> = { high: '高', medium: '中', low: '低' }
const confidenceTone = (c: string): 'success' | 'warning' | 'danger' =>
  c === 'high' ? 'success' : c === 'medium' ? 'warning' : 'danger'

const verdictTone = (verdict: string): 'success' | 'warning' | 'neutral' => {
  if (verdict === '首选') return 'success'
  if (verdict === '不推荐') return 'warning'
  return 'neutral'
}
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Recommendation Rules"
      title="推荐规则管理"
      description="按场景维护的规则包：品牌适配判断、销售承接路由、需向客户确认的问题与可信度。当前所有规则均需销售 / 产品 / 运营确认后才视为最终方案。"
    />

    <div class="mb-6 flex flex-wrap items-center gap-3 text-xs text-slate-500">
      <span class="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">规则状态：内部验证版 · 需人工确认</span>
      <NuxtLink to="/admin/knowledge" class="font-semibold text-[rgb(var(--brand))] hover:underline">→ 产品知识库</NuxtLink>
      <NuxtLink to="/admin/missing-data" class="font-semibold text-[rgb(var(--brand))] hover:underline">→ 缺失数据清单</NuxtLink>
    </div>

    <div class="space-y-6">
      <UiCard v-for="pack in packs" :key="pack.scene">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-black text-slate-950">{{ pack.scene }}</h2>
          <div class="flex items-center gap-2">
            <UiBadge :tone="confidenceTone(pack.confidence)">可信度：{{ confidenceLabel[pack.confidence] }}</UiBadge>
            <UiBadge tone="warning">需销售确认</UiBadge>
          </div>
        </div>

        <p class="text-eyebrow !text-[rgb(var(--brand))]">品牌适配判断</p>
        <UiTable class="mt-2">
          <thead class="border-b border-slate-200 bg-slate-100/80">
            <tr>
              <th class="px-4 py-3">品牌</th>
              <th class="px-4 py-3">判断</th>
              <th class="px-4 py-3">原因</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="brand in pack.brandComparison" :key="brand.brand" class="border-b border-slate-100">
              <td class="px-4 py-3"><CommonBrandLogo :name="brand.brand" :size="24" class="font-bold text-slate-900" /></td>
              <td class="px-4 py-3"><UiBadge :tone="verdictTone(brand.verdict)">{{ brand.verdict }}</UiBadge></td>
              <td class="px-4 py-3 text-slate-600">{{ brand.reason }}</td>
            </tr>
          </tbody>
        </UiTable>

        <div class="mt-5 grid gap-4 md:grid-cols-2">
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow !text-[rgb(var(--brand))]">销售承接路由</p>
            <p class="mt-2 text-sm font-semibold text-slate-900">{{ pack.salesRouting.department }}</p>
            <p v-if="pack.salesRouting.region" class="mt-1 text-xs text-slate-500">区域：{{ pack.salesRouting.region }}</p>
            <p v-if="pack.salesRouting.note" class="mt-1 text-xs leading-6 text-slate-500">{{ pack.salesRouting.note }}</p>
          </div>
          <div class="surface-inset rounded-lg p-4">
            <p class="text-eyebrow !text-[rgb(var(--brand))]">销售需确认的问题</p>
            <ul class="mt-2 space-y-1.5 text-sm text-slate-700">
              <li v-for="q in pack.confirmQuestions" :key="q">• {{ q }}</li>
            </ul>
          </div>
        </div>
      </UiCard>
    </div>
  </div>
</template>
