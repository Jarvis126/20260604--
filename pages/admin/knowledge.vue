<script setup lang="ts">
import { brandCatalog, knowledgeBaseSummary, knowledgeHealthItems } from '~/data/knowledge-base'

useSeoMeta({ title: '产品知识库 · 内部验证版', robots: 'noindex, nofollow' })

const priceTone = (status: string): 'success' | 'warning' | 'danger' => {
  if (status === '明示') return 'success'
  if (status === '仅折扣') return 'warning'
  return 'danger'
}

const healthTone = (tone: string) =>
  tone === 'good'
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
    : tone === 'warn'
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : 'border-red-200 bg-red-50 text-red-700'
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Knowledge Base"
      title="产品知识库"
      description="多品牌代理产品的结构化知识库（首轮官网抓取）。它是推荐规则的事实来源，可持续补全，而非一次性页面。"
    />

    <div class="mb-6 flex flex-wrap items-center gap-3 text-xs text-slate-500">
      <span class="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 font-semibold">数据来源：{{ knowledgeBaseSummary.source }}</span>
      <span class="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 font-semibold">核对日期：{{ knowledgeBaseSummary.lastCheckedAt }}</span>
      <NuxtLink to="/admin/rules" class="font-semibold text-[rgb(var(--brand))] hover:underline">→ 推荐规则</NuxtLink>
      <NuxtLink to="/admin/missing-data" class="font-semibold text-[rgb(var(--brand))] hover:underline">→ 缺失数据清单</NuxtLink>
    </div>

    <UiCard class="mb-6">
      <CommonSectionHeader eyebrow="Health" title="知识库健康度" description="数值为首轮抓取结果，后续随补数更新。" />
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="item in knowledgeHealthItems"
          :key="item.label"
          class="rounded-lg border p-4"
          :class="healthTone(item.tone)"
        >
          <p class="text-xs font-semibold opacity-80">{{ item.label }}</p>
          <p class="font-num mt-1 text-lg font-bold">{{ item.value }}</p>
        </div>
      </div>
    </UiCard>

    <UiCard>
      <CommonSectionHeader eyebrow="Brands" title="品牌目录" description="按销售线归属与价格披露程度组织，承接销售部门依据组织架构校准。" />
      <UiTable>
        <thead class="border-b border-slate-200 bg-slate-100/80">
          <tr>
            <th class="px-4 py-3">品牌</th>
            <th class="px-4 py-3">销售线</th>
            <th class="px-4 py-3">定位</th>
            <th class="px-4 py-3">价格披露</th>
            <th class="px-4 py-3">承接销售部</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in brandCatalog" :key="item.brand" class="border-b border-slate-100">
            <td class="px-4 py-3"><CommonBrandLogo :name="item.brand" :size="26" class="font-black text-slate-900" /></td>
            <td class="px-4 py-3 text-slate-600">{{ item.line }}</td>
            <td class="px-4 py-3 text-slate-600">{{ item.positioning }}</td>
            <td class="px-4 py-3"><UiBadge :tone="priceTone(item.priceStatus)">{{ item.priceStatus }}</UiBadge></td>
            <td class="px-4 py-3 font-semibold text-slate-800">{{ item.department }}</td>
          </tr>
        </tbody>
      </UiTable>
    </UiCard>
  </div>
</template>
