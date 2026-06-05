<script setup lang="ts">
import type { Scenario } from '~/types/scenario'
import { sceneRulePacks } from '~/data/recommendation-rules'

const props = defineProps<{ scenario: Scenario }>()

const rulePack = computed(() => sceneRulePacks[props.scenario.key])

const verdictTone = (verdict: string): 'success' | 'warning' | 'neutral' => {
  if (verdict === '首选') return 'success'
  if (verdict === '不推荐') return 'warning'
  return 'neutral'
}

const commonMistakes: Record<string, string[]> = {
  tiktok: ['用短效动态 IP 做长期账号运营', '用国内代理做海外账号', '只看价格，不看地区、稳定性和账号存活率'],
  crawler: ['用长期固定静态 IP 跑高频轮换采集', '不区分国内 / 海外盲目选资源', '不看目标站限频就盲目加并发'],
  'domestic-enterprise': ['省市 / 运营商要求没说清就开通', '只看单价、忽略可用率与 SLA', '把海外资源误用于国内业务'],
}
const sceneMistakes = computed(() => commonMistakes[props.scenario.key] ?? [])

const siteUrl = useRuntimeConfig().public.siteUrl
const canonical = computed(() => `${siteUrl}/scenarios/${props.scenario.key}`)

useSeoMeta({
  title: () => props.scenario.title,
  description: () => props.scenario.description,
  keywords: () => props.scenario.seo.keywords.join('，'),
  ogTitle: () => `${props.scenario.title} · AgentPilot`,
  ogDescription: () => props.scenario.description,
})

useHead({
  link: [{ rel: 'canonical', href: canonical }],
  script: [{
    type: 'application/ld+json',
    innerHTML: computed(() => JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: props.scenario.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    })),
  }],
})

const heroBanner = computed(() => {
  const map = {
    tiktok: {
      src: '/images/scenarios/tiktok-banner.png',
      alt: '跨境电商 TikTok 账号运营代理选型插画',
    },
    crawler: {
      src: '/images/scenarios/crawler-banner.png',
      alt: '爬虫数据采集动态住宅和隧道代理插画',
    },
    'domestic-enterprise': {
      src: '/images/scenarios/domestic-enterprise-banner.png',
      alt: '国内稳定代理企业客户省市路由插画',
    },
  }

  return map[props.scenario.key]
})

const scenarioDetails = computed(() => {
  const map = {
    tiktok: {
      audience: ['TikTok 多账号团队', '跨境电商运营', '海外社媒投放团队'],
      risks: ['频繁换 IP 影响账号稳定', '目标地区不一致导致风控', '低价短效资源误导试用结论'],
      compare: [
        ['首选方案', '海外静态住宅 / 长效住宅', '稳定账号环境、地区一致性强'],
        ['备选方案', '海外动态住宅', '适合多地区轮换和补充测试'],
        ['不推荐', '国内短效动态代理', '地区不匹配，稳定性不满足'],
      ],
    },
    crawler: {
      audience: ['数据采集团队', 'API 接入开发者', '需要高并发轮换的技术用户'],
      risks: ['并发策略不清导致封禁', 'API 参数错误影响试用', '固定 IP 误用于高频轮换'],
      compare: [
        ['首选方案', '动态住宅 / 隧道代理', '适合轮换访问和 API 批量调用'],
        ['备选方案', '数据中心代理', '成本更低，适合部分低敏目标'],
        ['不推荐', '长期固定静态 IP', '不适合高频采集和轮换需求'],
      ],
    },
    'domestic-enterprise': {
      audience: ['企业客户', '指定省市资源需求方', '稳定代理长期使用团队'],
      risks: ['地区、省市、运营商需求表达不完整', '企业规模和预算未结构化', '销售方案生成耗时'],
      compare: [
        ['首选方案', '国内稳定代理产品线', '适合省市和稳定性要求'],
        ['备选方案', '国内动态代理', '适合低成本或灵活测试'],
        ['不推荐', '海外住宅代理', '地区与业务目标不匹配'],
      ],
    },
  }

  return map[props.scenario.key]
})
</script>

<template>
  <div>
    <section class="full-bleed hero-gradient -mt-8 md:-mt-10">
      <CommonAuroraBackground intensity="soft" />
      <div class="shell relative z-10 grid items-center gap-10 py-14 md:py-18 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span class="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50 backdrop-blur">
            <span class="size-1.5 rounded-full bg-emerald-300" /> {{ scenario.subtitle }}
          </span>
          <h1 class="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.15] tracking-tight text-white md:text-[2.9rem]">
            {{ scenario.title }}
          </h1>
          <p class="mt-5 max-w-2xl text-[15px] leading-7 text-blue-50/90 md:text-base">{{ scenario.description }}</p>

          <div class="mt-8 flex flex-wrap gap-3">
            <NuxtLink
              to="/selection"
              data-testid="scenario-start-selection"
              class="micro-transition inline-flex h-11 items-center rounded-md bg-white px-6 font-semibold text-[rgb(var(--brand-strong))] shadow-lg shadow-blue-900/20 hover:bg-blue-50"
            >
              {{ scenario.primaryCtaText }}
            </NuxtLink>
            <NuxtLink to="/lead" class="micro-transition inline-flex h-11 items-center rounded-md border border-white/40 bg-white/5 px-6 font-semibold text-white hover:bg-white/15">
              {{ scenario.secondaryCtaText }}
            </NuxtLink>
            <NuxtLink to="/diagnosis" class="micro-transition inline-flex h-11 items-center rounded-md px-6 font-semibold text-blue-50 hover:bg-white/10">
              试用诊断
            </NuxtLink>
          </div>
        </div>

        <div class="hidden lg:block">
          <div class="relative overflow-hidden rounded-2xl border border-white/25 bg-white/10 p-2 shadow-2xl shadow-blue-950/30 backdrop-blur">
            <img
              :src="heroBanner.src"
              :alt="heroBanner.alt"
              class="aspect-[4/3] w-full rounded-xl object-cover"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>

    <CommonJourneyNav
      class="mt-8"
      current="scenario"
      :scenario-to="`/scenarios/${scenario.key}`"
      source="SEO / 广告 / 官网入口带来的搜索流量，先在本页统一承接需求"
      :next="{ label: '智能选型', to: '/selection' }"
    />

    <UiCard v-reveal class="mb-8">
      <CommonSectionHeader
        eyebrow="SEO 场景承接逻辑"
        title="为什么用这一页承接你的搜索流量"
        description="本页是该场景的流量承接页：先统一解释用户需求，再通过智能选型推荐合适的品牌与产品，避免多个品牌官网重复建设相同 SEO 页面、内部互相抢流量。"
      />
      <div class="grid gap-4 md:grid-cols-2">
        <div class="surface-inset rounded-lg p-5">
          <p class="text-eyebrow !text-[rgb(var(--brand))]">用户搜索意图</p>
          <p class="mt-2 text-sm leading-7 text-slate-700">{{ scenario.seo.searchIntent }}</p>
        </div>
        <div class="surface-inset rounded-lg p-5">
          <p class="text-eyebrow !text-[rgb(var(--brand))]">本场景承接的关键词方向</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <span
              v-for="kw in scenario.seo.keywords"
              :key="kw"
              class="rounded-md border border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] px-2.5 py-1 text-xs font-semibold text-[rgb(var(--brand-strong))]"
            >{{ kw }}</span>
          </div>
        </div>
      </div>
      <div class="mt-4 grid gap-4 md:grid-cols-3">
        <div class="rounded-lg border border-slate-200 p-4">
          <p class="flex items-center gap-2 font-bold text-slate-900">
            <i class="ri-question-answer-line text-[rgb(var(--brand))]" /> 为什么不直接进品牌详情页
          </p>
          <p class="mt-2 text-[13px] leading-6 text-slate-600">多个品牌的产品表达高度相似，直接进入单一品牌详情页容易选错方向，也无法横向对比，反而拉高跳出率。</p>
        </div>
        <div class="rounded-lg border border-slate-200 p-4">
          <p class="flex items-center gap-2 font-bold text-slate-900">
            <i class="ri-git-branch-line text-[rgb(var(--brand))]" /> 如何分流到合适品牌
          </p>
          <p class="mt-2 text-[13px] leading-6 text-slate-600">通过 7 题智能选型识别地区、规模与接入方式，再分流到 {{ scenario.seo.routeBrands.join(' / ') }} 等合适品牌与套餐。</p>
        </div>
        <div class="rounded-lg border border-slate-200 p-4">
          <p class="flex items-center gap-2 font-bold text-slate-900">
            <i class="ri-stack-line text-[rgb(var(--brand))]" /> 如何减少重复建设
          </p>
          <p class="mt-2 text-[13px] leading-6 text-slate-600">用一个场景承接页统一承接同类关键词，避免每个品牌各做一套相同 SEO 页、内部抢同一批流量。</p>
        </div>
      </div>
    </UiCard>

    <div class="mt-8 grid gap-6 lg:grid-cols-3">
      <UiCard v-reveal="0">
        <h2 class="text-xl font-black text-slate-950">场景痛点</h2>
        <ul class="mt-4 space-y-3 text-sm text-slate-700">
          <li v-for="item in scenario.painPoints" :key="item">• {{ item }}</li>
        </ul>
      </UiCard>
      <UiCard v-reveal="110">
        <h2 class="text-xl font-black text-slate-950">推荐方案预览</h2>
        <div class="mt-4 flex flex-wrap gap-2">
          <UiBadge v-for="item in scenario.recommendedProductTypes" :key="item" tone="success">{{ item }}</UiBadge>
        </div>
      </UiCard>
      <UiCard v-reveal="220">
        <h2 class="text-xl font-black text-slate-950">不建议优先选择</h2>
        <div class="mt-4 flex flex-wrap gap-2">
          <UiBadge v-for="item in scenario.unsuitableProductTypes" :key="item" tone="warning">{{ item }}</UiBadge>
        </div>
      </UiCard>
    </div>

    <section v-reveal class="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <UiCard>
        <CommonSectionHeader eyebrow="Audience" title="适合人群" />
        <div class="space-y-3">
          <div v-for="item in scenarioDetails.audience" :key="item" class="surface-inset rounded-lg p-4 text-sm font-semibold text-slate-800">
            {{ item }}
          </div>
        </div>
      </UiCard>

      <UiCard>
        <CommonSectionHeader eyebrow="Compare" title="方案对比" />
        <UiTable>
          <thead class="border-b border-slate-200 bg-slate-100/80">
            <tr>
              <th class="px-4 py-3">类型</th>
              <th class="px-4 py-3">产品方向</th>
              <th class="px-4 py-3">原因</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in scenarioDetails.compare" :key="item[0]" class="border-b border-slate-100">
              <td class="px-4 py-3 font-black">{{ item[0] }}</td>
              <td class="px-4 py-3">{{ item[1] }}</td>
              <td class="px-4 py-3 text-slate-600">{{ item[2] }}</td>
            </tr>
          </tbody>
        </UiTable>
      </UiCard>
    </section>

    <section v-reveal class="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <UiCard data-testid="scenario-common-mistakes">
        <CommonSectionHeader eyebrow="常见误选" title="这个场景最容易选错的地方" description="先避开高频踩坑点，再进入智能选型会更准。" />
        <ul class="space-y-3">
          <li
            v-for="item in sceneMistakes"
            :key="item"
            class="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900"
          >
            <i class="ri-error-warning-line mt-0.5 shrink-0 text-amber-500" /> {{ item }}
          </li>
        </ul>
      </UiCard>

      <UiCard data-testid="scenario-brand-pool">
        <CommonSectionHeader eyebrow="品牌候选池" title="本场景可能匹配到的品牌" description="最终首选 / 备选由 9 题智能选型与销售确认决定，此处仅展示候选池与适配判断。" />
        <div class="space-y-3">
          <div
            v-for="brand in rulePack.brandComparison"
            :key="brand.brand"
            class="surface-inset flex items-start justify-between gap-3 rounded-lg p-4"
          >
            <div>
              <CommonBrandLogo :name="brand.brand" :size="28" class="text-sm font-black text-slate-900" />
              <p class="mt-1 text-[13px] leading-6 text-slate-600">{{ brand.reason }}</p>
            </div>
            <UiBadge :tone="verdictTone(brand.verdict)" class="shrink-0">{{ brand.verdict }}</UiBadge>
          </div>
        </div>
        <p class="mt-4 text-xs leading-6 text-slate-500">承接销售：{{ rulePack.salesRouting.department }}</p>
      </UiCard>
    </section>

    <UiCard v-reveal class="mt-8">
      <CommonSectionHeader eyebrow="Why" title="为什么需要智能选型" />
      <div class="grid gap-4 md:grid-cols-3">
        <p class="surface-inset rounded-lg p-4 text-sm text-slate-700">多品牌并行，产品表达相似，用户难以自行判断。</p>
        <p class="surface-inset rounded-lg p-4 text-sm text-slate-700">动态、静态、住宅、隧道等类型边界需要业务解释。</p>
        <p class="surface-inset rounded-lg p-4 text-sm text-slate-700">结构化线索能降低销售重复解释成本。</p>
      </div>
    </UiCard>

    <UiCard v-reveal class="mt-8">
      <CommonSectionHeader eyebrow="Risk" title="试用前风险提醒" />
      <div class="grid gap-4 md:grid-cols-3">
        <div v-for="item in scenarioDetails.risks" :key="item" class="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          {{ item }}
        </div>
      </div>
    </UiCard>

    <UiCard v-reveal class="mt-8">
      <CommonSectionHeader eyebrow="FAQ" title="常见问题" />
      <div class="grid gap-4 md:grid-cols-2">
        <div v-for="item in scenario.faq" :key="item.question" class="rounded-lg border border-slate-200 p-4">
          <p class="font-bold text-slate-900">{{ item.question }}</p>
          <p class="mt-2 text-sm leading-7 text-slate-600">{{ item.answer }}</p>
        </div>
      </div>
    </UiCard>

    <section class="full-bleed cta-band mt-16 -mb-8 md:-mb-10">
      <div class="shell relative z-10 flex flex-col items-center gap-6 py-14 text-center">
        <h2 class="text-2xl font-extrabold text-white md:text-3xl">用智能选型承接这个场景</h2>
        <p class="max-w-2xl text-[15px] leading-7 text-blue-50/90">回答 7 个问题，立即生成首选方案、风险提醒和销售可跟进画像。</p>
        <div class="flex flex-wrap justify-center gap-3">
          <NuxtLink to="/selection" data-testid="scenario-start-selection-bottom" class="micro-transition inline-flex h-11 items-center rounded-md bg-white px-6 font-semibold text-[rgb(var(--brand-strong))] hover:bg-blue-50">进入智能选型</NuxtLink>
          <NuxtLink to="/result" class="micro-transition inline-flex h-11 items-center rounded-md border border-white/40 px-6 font-semibold text-white hover:bg-white/10">查看推荐样例</NuxtLink>
          <NuxtLink to="/lead" class="micro-transition inline-flex h-11 items-center rounded-md border border-white/40 px-6 font-semibold text-white hover:bg-white/10">提交线索样例</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
