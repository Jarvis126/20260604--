<script setup lang="ts">
import { scenarios } from '~/data/scenarios'
import { conversionEvents, mvpFlow, prototypePrinciples } from '~/data/prototype-content'

const quickLinks = [
  { label: '智能选型', desc: '7 题输出推荐', to: '/selection', icon: 'ri-compasses-2-line' },
  { label: '数据看板', desc: '实时线索复盘', to: '/dashboard', icon: 'ri-line-chart-line' },
  { label: '试用诊断', desc: '5 类接入排查', to: '/diagnosis', icon: 'ri-first-aid-kit-line' },
  { label: '销售线索', desc: '结构化承接', to: '/sales/leads', icon: 'ri-user-follow-line' },
]

const scenarioIcons: Record<string, string> = {
  tiktok: 'ri-global-line',
  crawler: 'ri-radar-line',
  'domestic-enterprise': 'ri-building-2-line',
}
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="full-bleed hero-gradient -mt-8 md:-mt-10">
      <div class="shell relative z-10 grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50 backdrop-blur">
            <span class="size-1.5 rounded-full bg-emerald-300" /> MVP 静态原型
          </span>
          <h1 class="mt-5 text-4xl font-extrabold leading-[1.15] tracking-tight text-white md:text-[3.25rem]">
            多品牌代理业务<br />智能成交系统
          </h1>
          <p class="mt-5 max-w-xl text-[15px] leading-7 text-blue-50/90 md:text-base">
            用 3 个高价值场景验证从流量承接、智能选型、线索分级、销售跟进到试用诊断的数据闭环，
            让产品、销售、运营和 UI 主管逐页验收最小成交链路。
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <NuxtLink
              to="/selection"
              data-testid="home-start-selection"
              class="micro-transition inline-flex h-11 items-center rounded-md bg-white px-6 font-semibold text-[rgb(var(--brand-strong))] shadow-lg shadow-blue-900/20 hover:bg-blue-50"
            >
              开始智能选型
            </NuxtLink>
            <NuxtLink
              to="/dashboard"
              class="micro-transition inline-flex h-11 items-center rounded-md border border-white/40 bg-white/5 px-6 font-semibold text-white hover:bg-white/15"
            >
              查看数据看板
            </NuxtLink>
          </div>
        </div>

        <div class="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md md:p-7">
          <p class="text-[11px] font-bold uppercase tracking-[0.1em] text-blue-100">North Star</p>
          <p class="mt-3 text-xl font-bold text-white">高意向线索占比提升</p>
          <div class="mt-5 grid grid-cols-2 gap-3">
            <div class="surface-brand-inset rounded-xl p-4">
              <p class="font-num text-[2.9rem] leading-none text-white">41<span class="text-[1.6rem] align-top text-blue-100">%</span></p>
              <p class="mt-2 text-[13px] text-blue-100">演示 · 高意向占比</p>
            </div>
            <div class="surface-brand-inset rounded-xl p-4">
              <p class="font-num text-[2.9rem] leading-none text-white">68<span class="text-[1.6rem] align-top text-blue-100">%</span></p>
              <p class="mt-2 text-[13px] text-blue-100">演示 · 选型完成率</p>
            </div>
          </div>
          <p class="mt-4 text-[13px] leading-6 text-blue-100/80">
            演示数据，用于呈现成交闭环的关键转化节点。
          </p>
        </div>
      </div>
    </section>

    <!-- Quick links strip overlapping the hero -->
    <div class="shell relative z-20 -mt-9">
      <div class="grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 shadow-lg shadow-slate-900/5 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink
          v-for="link in quickLinks"
          :key="link.to"
          :to="link.to"
          class="micro-transition group flex items-center gap-3 bg-white px-5 py-4 hover:bg-[rgb(var(--brand-soft))]"
        >
          <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand))] transition group-hover:bg-white">
            <i :class="link.icon" class="text-xl" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-bold text-slate-900">{{ link.label }}</span>
            <span class="mt-0.5 block truncate text-[12px] text-slate-500">{{ link.desc }}</span>
          </span>
          <i class="ri-arrow-right-s-line shrink-0 text-lg text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[rgb(var(--brand))]" />
        </NuxtLink>
      </div>
    </div>

    <CommonPrototypeNotice class="mt-8">
      <NuxtLink to="/sales/leads/mock-001" class="font-bold text-[rgb(var(--brand-strong))] hover:underline">查看销售方案样例 -></NuxtLink>
    </CommonPrototypeNotice>

    <!-- Scenarios as product cards -->
    <section class="mt-16">
      <h2 class="section-heading">三个首期验证<span class="hl">业务场景</span></h2>
      <p class="mx-auto mt-3 max-w-2xl text-center text-[15px] leading-7 text-slate-500">
        覆盖跨境电商、数据采集与国内企业三类高价值代理 IP 场景，承接 SEO、广告与官网流量。
      </p>
      <div class="mt-10 grid gap-5 md:grid-cols-3">
        <div v-for="(scenario, sIndex) in scenarios" :key="scenario.id" class="product-card flex flex-col rounded-xl p-6">
          <div class="flex items-center justify-between">
            <span class="icon-chip">
              <i :class="scenarioIcons[scenario.key]" class="text-2xl" />
            </span>
            <span class="font-num text-3xl leading-none text-slate-200">{{ String(sIndex + 1).padStart(2, '0') }}</span>
          </div>
          <h3 class="mt-4 text-lg font-bold text-slate-900">{{ scenario.title }}</h3>
          <p class="mt-2 text-[13px] font-medium text-[rgb(var(--brand))]">{{ scenario.subtitle }}</p>
          <p class="mt-3 min-h-16 text-sm leading-7 text-slate-600">{{ scenario.description }}</p>
          <div class="mt-4 flex flex-wrap gap-2">
            <UiBadge v-for="item in scenario.recommendedProductTypes" :key="item" tone="success">{{ item }}</UiBadge>
          </div>
          <div class="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <NuxtLink
              :to="`/scenarios/${scenario.key}`"
              class="micro-transition inline-flex h-9 items-center rounded-md bg-[rgb(var(--brand))] px-4 text-sm font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
            >
              进入场景页
            </NuxtLink>
            <NuxtLink to="/selection" class="micro-transition inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-[rgb(var(--brand))] hover:text-[rgb(var(--brand-hover))]">
              立即选型 <i class="ri-arrow-right-line text-base" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Flow -->
    <section class="mt-16">
      <h2 class="section-heading">这是一个<span class="hl">完整成交闭环</span>，不是几个独立功能入口</h2>
      <p class="mx-auto mt-3 max-w-2xl text-center text-[15px] leading-7 text-slate-500">
        七个步骤首尾相连：上一步的结果会带入下一步，每个节点都能点击进入对应页面，并清楚标示数据来源与下一步。
      </p>
      <div class="mt-10">
        <CommonFlowRail :items="mvpFlow" />
      </div>
      <div class="mt-6 flex items-center justify-center gap-2 text-[13px] font-semibold text-slate-500">
        <i class="ri-loop-left-line text-base text-[rgb(var(--brand))]" />
        <span>数据复盘的结论会反哺「场景承接」与「智能选型」，让闭环持续优化。</span>
      </div>
    </section>

    <!-- Guardrails + Tracking -->
    <section class="mt-16 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <UiCard>
        <CommonSectionHeader eyebrow="Guardrails" title="当前原型边界" />
        <ul class="space-y-3 text-sm leading-7 text-slate-700">
          <li v-for="item in prototypePrinciples" :key="item" class="flex gap-2.5">
            <i class="ri-checkbox-circle-fill mt-0.5 shrink-0 text-base text-[rgb(var(--brand))]" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </UiCard>
      <UiCard>
        <CommonSectionHeader eyebrow="Tracking" title="核心埋点" />
        <div class="grid gap-3 md:grid-cols-2">
          <div v-for="event in conversionEvents" :key="event.name" class="surface-inset rounded-lg p-4">
            <p class="font-bold text-slate-900">{{ event.label }}</p>
            <p class="mt-1 text-caption font-medium">{{ event.name }} · {{ event.owner }}</p>
          </div>
        </div>
      </UiCard>
    </section>

    <!-- Bottom CTA band -->
    <section class="full-bleed cta-band mt-16 -mb-8 md:-mb-10">
      <div class="shell relative z-10 flex flex-col items-center gap-6 py-14 text-center">
        <h2 class="text-2xl font-extrabold text-white md:text-3xl">开启智能选型第一步</h2>
        <p class="max-w-2xl text-[15px] leading-7 text-blue-50/90">
          从场景承接到销售跟进，用一条可演示的最小闭环验证代理 IP 业务的成交路径。
        </p>
        <div class="flex flex-wrap justify-center gap-3">
          <NuxtLink to="/selection" class="micro-transition inline-flex h-11 items-center rounded-md bg-white px-6 font-semibold text-[rgb(var(--brand-strong))] hover:bg-blue-50">
            开始智能选型
          </NuxtLink>
          <NuxtLink to="/dashboard" class="micro-transition inline-flex h-11 items-center rounded-md border border-white/40 px-6 font-semibold text-white hover:bg-white/10">
            查看数据看板
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
