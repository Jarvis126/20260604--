<script setup lang="ts">
import {
  dataConflicts,
  missingDataItems,
  missingDataStatusClass,
  missingDataStatusLabels,
} from '~/data/knowledge-base'

useSeoMeta({ title: '缺失数据清单 · 内部验证版', robots: 'noindex, nofollow' })

const severityTone = (s: string): 'danger' | 'warning' =>
  s === 'risk' ? 'danger' : 'warning'

// 顶部小结：按处理状态 + 高严重度汇总（字段缺失 + 数据冲突合并统计）
const summary = computed(() => {
  const all = [
    ...missingDataItems.map((i) => i.status),
    ...dataConflicts.map((c) => c.status),
  ]
  return {
    pending: all.filter((s) => s === 'pending').length,
    confirmed: all.filter((s) => s === 'confirmed').length,
    completed: all.filter((s) => s === 'completed').length,
    high: missingDataItems.filter((i) => i.severity === 'risk').length,
  }
})
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Missing Data"
      title="缺失数据清单"
      description="知识库中需要补全或核对的字段与冲突点。它驱动下一轮补数与销售确认，确保推荐规则可持续逼近事实。"
    />

    <div class="mb-6 flex flex-wrap items-center gap-3 text-xs text-slate-500">
      <span class="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 font-semibold text-red-700">禁止据此对外报价 · 须三方确认</span>
      <NuxtLink to="/admin/knowledge" class="font-semibold text-[rgb(var(--brand))] hover:underline">→ 产品知识库</NuxtLink>
      <NuxtLink to="/admin/rules" class="font-semibold text-[rgb(var(--brand))] hover:underline">→ 推荐规则</NuxtLink>
    </div>

    <section class="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <CommonMetricCard label="待确认" :value="String(summary.pending)" note="尚未确认的缺失 / 冲突" />
      <CommonMetricCard label="已确认" :value="String(summary.confirmed)" note="口径已对齐待补数" tone="sky" />
      <CommonMetricCard label="已补齐" :value="String(summary.completed)" note="可进入规则校准" tone="green" />
      <CommonMetricCard label="高严重度" :value="String(summary.high)" note="影响报价 / 推荐准确" />
    </section>

    <UiCard class="mb-6">
      <CommonSectionHeader eyebrow="Fields" title="字段级缺失" description="matrix 中标记为 null / unknown 的主因与建议补全方式。" />
      <UiTable>
        <thead class="border-b border-slate-200 bg-slate-100/80">
          <tr>
            <th class="px-4 py-3">字段</th>
            <th class="px-4 py-3">主要缺失范围</th>
            <th class="px-4 py-3">建议补全方式</th>
            <th class="px-4 py-3">严重度</th>
            <th class="px-4 py-3">处理状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in missingDataItems" :key="item.field" class="border-b border-slate-100">
            <td class="px-4 py-3 font-bold text-slate-900">{{ item.field }}</td>
            <td class="px-4 py-3 text-slate-600">{{ item.scope }}</td>
            <td class="px-4 py-3 text-slate-600">{{ item.action }}</td>
            <td class="px-4 py-3"><UiBadge :tone="severityTone(item.severity)">{{ item.severity === 'risk' ? '高' : '中' }}</UiBadge></td>
            <td class="px-4 py-3">
              <span class="inline-flex rounded-md border px-2.5 py-1 text-[12px] font-semibold" :class="missingDataStatusClass[item.status]">
                {{ missingDataStatusLabels[item.status] }}
              </span>
            </td>
          </tr>
        </tbody>
      </UiTable>
    </UiCard>

    <UiCard>
      <CommonSectionHeader eyebrow="Conflicts" title="数据冲突 / 待核对" description="口径不一致或需澄清的点，推荐系统在这些点上需保守处理。" />
      <ul class="space-y-3">
        <li
          v-for="(item, idx) in dataConflicts"
          :key="idx"
          class="flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
        >
          <span class="flex items-start gap-3"><i class="ri-alert-line mt-0.5 shrink-0 text-amber-500" /> {{ item.text }}</span>
          <span class="inline-flex shrink-0 rounded-md border bg-white px-2.5 py-1 text-[12px] font-semibold" :class="missingDataStatusClass[item.status]">
            {{ missingDataStatusLabels[item.status] }}
          </span>
        </li>
      </ul>
    </UiCard>
  </div>
</template>
