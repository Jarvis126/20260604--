<script setup lang="ts">
import { scenarios } from '~/data/scenarios'
import { mvpFlow } from '~/data/prototype-content'

const siteUrl = useRuntimeConfig().public.siteUrl

useSeoMeta({
  title: '多品牌代理智能成交系统',
  description: '面向代理 IP 多品牌业务的场景承接、智能选型、线索分级、销售跟进与试用诊断系统：帮助用户更快选对产品、销售更高效成交、管理者看清从流量到成交的关键转化路径。',
  ogTitle: 'AgentPilot · 多品牌代理智能成交系统',
})

useHead({
  link: [{ rel: 'canonical', href: siteUrl }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'AgentPilot',
      url: siteUrl,
      description: '面向代理 IP 多品牌业务的场景承接、智能选型、线索分级、销售跟进与试用诊断系统',
    }),
  }],
})

// Hero 右侧成交闭环预览卡的 7 步
const loopSteps = [
  '场景承接',
  '智能选型',
  '推荐方案',
  '提交线索',
  '销售跟进',
  '试用诊断',
  '数据复盘',
]

// 2. 痛点
const painPoints = [
  {
    icon: 'ri-shuffle-line',
    title: '用户不知道该选哪个品牌、产品和套餐',
    body: '多个品牌都覆盖动态代理、静态代理、住宅代理、隧道代理、HTTP / SOCKS5、API 提取等能力。用户进入官网后，很难判断自己到底适合哪个品牌、哪个产品、哪个套餐。',
  },
  {
    icon: 'ri-search-eye-line',
    title: '多品牌 SEO 重复建设，容易内部抢流量',
    body: '不同品牌围绕相似关键词重复建设内容页面，容易造成流量分散、表达重复，甚至多个品牌之间互相竞争同一批搜索用户。',
  },
  {
    icon: 'ri-customer-service-2-line',
    title: '销售承担大量基础解释工作',
    body: '销售需要反复回答动态还是静态、住宅还是数据中心、地区怎么选、API 怎么接、试用为什么失败等基础问题，真正用于判断客户价值和推进成交的时间被压缩。',
  },
  {
    icon: 'ri-plug-line',
    title: '试用接入经常卡在技术问题上',
    body: '用户申请试用后，常常因为 API、白名单、账号密码、地区、延迟、套餐权限等问题无法顺利接入，导致试用体验中断，影响后续成交。',
  },
  {
    icon: 'ri-contacts-book-3-line',
    title: '线索缺少结构化画像',
    body: '销售拿到的线索经常只有联系方式和模糊需求，缺少场景、地区、使用规模、接入方式、预算倾向和意向等级，难以快速判断跟进优先级。',
  },
  {
    icon: 'ri-bar-chart-grouped-line',
    title: '运营难以看清场景和关键词转化',
    body: '运营需要负责页面、流量、转化和数据复盘，但如果看不清不同场景页的转化表现，就难以优化页面 CTA、推荐规则、线索分级，也难以识别高价值场景和高转化关键词。',
  },
]

// 3. 为什么选择这套系统
const advantages = [
  {
    icon: 'ri-loop-left-line',
    title: '不是单点页面，而是完整成交闭环',
    body: '从场景页、智能选型、推荐方案、线索提交、销售话术、试用诊断到数据复盘，每一步都围绕成交转化设计。',
  },
  {
    icon: 'ri-router-line',
    title: '不是通用 CRM，而是面向代理 IP 业务',
    body: '系统围绕代理业务里的地区、稳定性、住宅 / 动态 / 静态、API 接入、白名单、账号防关联等真实问题设计，不是泛泛的客户管理工具。',
  },
  {
    icon: 'ri-stack-line',
    title: '不是重新做配置中台，而是补成交转化层',
    body: '现有中台解决页面、内容、消息、帮助中心等配置问题；本系统解决用户该看什么、该买什么、销售该怎么跟、试用怎么成功。',
  },
  {
    icon: 'ri-rocket-2-line',
    title: '不是一开始做大平台，而是先验证最小 MVP',
    body: '第一阶段不接支付、不做订单、不做完整 CRM、不接复杂 AI，优先验证线索质量、销售效率和试用成功率是否能提升。',
  },
]

// 4. 系统核心价值
const values = [
  {
    icon: 'ri-user-smile-line',
    role: '对用户',
    title: '更快选对产品',
    body: '用户不需要自己理解所有代理类型和品牌差异，只需要回答场景、地区、稳定性、接入方式和使用规模，系统即可生成推荐方向。',
  },
  {
    icon: 'ri-user-star-line',
    role: '对销售',
    title: '更快判断客户价值',
    body: '销售可以直接看到客户画像、推荐产品、意向等级、风险提醒和微信话术，不再从零开始询问基础信息。',
  },
  {
    icon: 'ri-search-line',
    role: '对运营',
    title: '减少重复 SEO 建设',
    body: '通过场景页统一承接搜索意图，再用智能选型分流到不同品牌和产品，降低多品牌内容重复和流量内耗。',
  },
  {
    icon: 'ri-line-chart-line',
    role: '对管理者',
    title: '看清转化链路问题',
    body: '通过看板追踪场景访问、选型开始、推荐完成、线索提交、诊断使用和销售查看，判断系统是否值得进入下一阶段。',
  },
]

// 5. SEO 左右对比
const seoTraditional = [
  '多个品牌分别建设相似页面',
  'TikTok 代理、海外住宅代理、动态住宅代理、静态住宅代理、爬虫代理、API 提取代理等关键词重复覆盖',
  '容易导致内容重复、关键词内耗、用户不知道该进入哪个品牌',
  '销售仍然需要重新解释基础问题',
]
const seoSystem = [
  '先用统一场景页承接搜索意图',
  '再通过智能选型判断场景、地区、稳定性、接入方式、使用规模和预算倾向',
  '最后输出推荐产品、备选方案、不推荐方案、销售话术和试用诊断路径',
]

// 7. 三个业务验证场景的补充画像
const scenarioIcons: Record<string, string> = {
  tiktok: 'ri-global-line',
  crawler: 'ri-radar-line',
  'domestic-enterprise': 'ri-building-2-line',
}
const scenarioValidation: Record<string, { audience: string; needs: string; value: string }> = {
  tiktok: {
    audience: 'TikTok 账号运营团队、跨境电商团队、海外社媒投放团队。',
    needs: '账号稳定、地区一致、海外住宅 IP、低封控风险。',
    value: '判断用户是否适合静态住宅、长效住宅或海外动态住宅，并识别高客单潜在线索。',
  },
  crawler: {
    audience: '数据采集团队、API 接入开发者、需要高并发轮换 IP 的技术用户。',
    needs: 'API 提取、动态住宅、隧道代理、高并发、地区覆盖。',
    value: '判断用户更适合动态住宅、隧道代理还是数据中心代理，并通过诊断降低接入失败率。',
  },
  'domestic-enterprise': {
    audience: '企业客户、指定省市资源需求方、稳定代理长期使用团队。',
    needs: '国内省市、运营商、稳定性、长期使用、销售方案确认。',
    value: '识别高意向企业线索，生成销售承接方案，降低销售前期判断成本。',
  },
}

// 8. 验证边界
const boundaryDo = [
  '场景页是否能承接用户需求',
  '智能选型是否能生成推荐方向',
  '线索是否能结构化进入销售侧',
  '销售是否能直接使用话术跟进',
  '试用诊断是否能降低接入阻力',
  '看板是否能辅助判断下一阶段投入',
]
const boundaryLater = [
  '真实支付',
  '订单系统',
  '完整 CRM',
  '复杂权限系统',
  '多语言版本',
  '全量品牌和产品覆盖',
  '真实 AI 自动推荐',
  '实时 IP 质量检测',
]
</script>

<template>
  <div>
    <!-- 1. Hero -->
    <section class="full-bleed hero-gradient -mt-8 md:-mt-10">
      <CommonAuroraBackground />
      <div class="shell relative z-10 grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1.08fr_0.92fr]">
        <div>
          <CommonReveal as="span" :y="10" :duration="0.5" class="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50 backdrop-blur">
            <span class="size-1.5 rounded-full bg-emerald-300" /> 面向代理 IP 多品牌业务
          </CommonReveal>
          <CommonRevealText
            as="h1"
            :lines="['多品牌代理业务', '智能成交系统']"
            class="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-white perspective-[600px] md:text-[3.4rem]"
          />
          <CommonReveal as="p" :delay="0.46" class="mt-5 max-w-xl text-[15px] font-medium leading-7 text-white md:text-base">
            面向代理 IP 多品牌业务的场景承接、智能选型、线索分级、销售跟进与试用诊断系统。
          </CommonReveal>
          <CommonReveal as="p" :delay="0.54" class="mt-3 max-w-xl text-[14px] leading-7 text-blue-50/85">
            帮助用户更快选对产品，帮助销售更高效成交，帮助运营和管理者看清从流量到线索、试用、成交的关键转化路径。
          </CommonReveal>
          <CommonReveal as="div" :delay="0.62" class="mt-5 max-w-xl rounded-xl border-l-2 border-emerald-300 bg-white/10 px-4 py-3 text-[13.5px] font-semibold leading-6 text-white backdrop-blur">
            不是普通官网，也不是完整 CRM，而是一套围绕代理业务成交转化设计的最小闭环系统。
          </CommonReveal>
          <CommonReveal as="div" :delay="0.7" class="mt-8 flex flex-wrap gap-3">
            <NuxtLink
              to="/selection"
              data-testid="home-start-selection"
              class="micro-transition group inline-flex h-11 items-center gap-1.5 rounded-md bg-white px-6 font-semibold text-[rgb(var(--brand-strong))] shadow-lg shadow-blue-900/25 hover:bg-blue-50"
            >
              立即体验智能选型
              <i class="ri-arrow-right-line transition-transform group-hover:translate-x-1" />
            </NuxtLink>
            <a
              href="#closing-loop"
              class="micro-transition inline-flex h-11 items-center rounded-md border border-white/40 bg-white/5 px-6 font-semibold text-white hover:bg-white/15"
            >
              查看成交闭环
            </a>
            <NuxtLink
              to="/diagnosis"
              class="micro-transition inline-flex h-11 items-center rounded-md px-5 font-semibold text-blue-50 hover:bg-white/10"
            >
              体验试用诊断
            </NuxtLink>
          </CommonReveal>
        </div>

        <!-- 成交闭环预览卡 -->
        <CommonReveal as="div" :delay="0.3" :y="26" class="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md md:p-7">
          <div class="flex items-center justify-between">
            <p class="text-[11px] font-bold uppercase tracking-widest text-blue-100">成交闭环预览</p>
            <span class="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-blue-50">7 步链路</span>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <div
              v-for="(step, i) in loopSteps"
              :key="step"
              class="flex items-center gap-2 rounded-lg border border-white/12 bg-white/8 px-2.5 py-2"
              :class="{ 'col-span-2': i === loopSteps.length - 1 }"
            >
              <span class="font-num flex size-5 shrink-0 items-center justify-center rounded-md bg-white/15 text-[11px] text-white">{{ i + 1 }}</span>
              <span class="text-[12.5px] font-semibold text-white">{{ step }}</span>
            </div>
          </div>
          <div class="mt-5 grid grid-cols-2 gap-3">
            <div class="surface-brand-inset rounded-xl p-4">
              <p class="font-num text-[2.6rem] leading-none text-white"><CommonCountUp :to="41" /><span class="align-top text-[1.5rem] text-blue-100">%</span></p>
              <p class="mt-2 text-[12.5px] text-blue-100">高意向线索占比</p>
            </div>
            <div class="surface-brand-inset rounded-xl p-4">
              <p class="font-num text-[2.6rem] leading-none text-white"><CommonCountUp :to="68" /><span class="align-top text-[1.5rem] text-blue-100">%</span></p>
              <p class="mt-2 text-[12.5px] text-blue-100">选型完成率</p>
            </div>
          </div>
          <p class="mt-4 flex items-center gap-1.5 text-[12px] text-blue-100/80">
            <i class="ri-information-line" /> 内部验证演示数据
          </p>
        </CommonReveal>
      </div>
    </section>

    <!-- 2. 为什么需要这个系统（痛点） -->
    <section class="mt-16 md:mt-20">
      <CommonReveal as="h2" class="section-heading">为什么多品牌代理业务需要一套<span class="hl">智能成交系统</span>？</CommonReveal>
      <CommonReveal as="p" :delay="0.08" class="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-7 text-slate-500">
        当前问题不是没有产品，而是用户不知道怎么选，销售难以高效承接，运营也很难看清转化链路。
      </CommonReveal>
      <div class="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="(item, i) in painPoints"
          :key="item.title"
          v-reveal="i * 80"
          class="surface-panel flex flex-col rounded-2xl p-6"
        >
          <span class="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
            <i :class="item.icon" />
          </span>
          <h3 class="mt-4 text-[16px] font-bold leading-6 text-slate-900">{{ item.title }}</h3>
          <p class="mt-2.5 text-[13.5px] leading-7 text-slate-600">{{ item.body }}</p>
        </div>
      </div>
    </section>

    <!-- 3. 为什么选择这套系统 -->
    <section class="full-bleed section-band mt-16 md:mt-24">
      <div class="shell py-16 md:py-20">
        <CommonReveal as="h2" class="section-heading">为什么不是继续堆官网页面，而是<span class="hl">做一套成交系统</span>？</CommonReveal>
        <CommonReveal as="p" :delay="0.08" class="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-7 text-slate-500">
          这套系统的重点不是替代现有中台，而是在已有内容和配置能力之上，补齐从场景流量到销售成交的转化层。
        </CommonReveal>
        <div class="mt-10 grid gap-5 md:grid-cols-2">
          <div
            v-for="(item, i) in advantages"
            :key="item.title"
            v-reveal="i * 80"
            class="surface-panel flex gap-4 rounded-2xl p-6"
          >
            <span class="icon-chip shrink-0 text-2xl">
              <i :class="item.icon" />
            </span>
            <div>
              <h3 class="text-[16px] font-bold text-slate-900">{{ item.title }}</h3>
              <p class="mt-2 text-[13.5px] leading-7 text-slate-600">{{ item.body }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. 系统核心价值 -->
    <section class="mt-16 md:mt-24">
      <CommonReveal as="h2" class="section-heading">系统的核心价值，不只是展示，而是<span class="hl">帮助成交</span></CommonReveal>
      <CommonReveal as="p" :delay="0.08" class="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-7 text-slate-500">
        让用户、销售、运营和管理者在同一条成交链路上协作。
      </CommonReveal>
      <div class="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(item, i) in values"
          :key="item.title"
          v-reveal="i * 80"
          class="product-card flex flex-col rounded-2xl p-6"
        >
          <div class="flex items-center justify-between">
            <span class="icon-chip text-2xl"><i :class="item.icon" /></span>
            <span class="rounded-full bg-[rgb(var(--brand-soft))] px-2.5 py-1 text-[12px] font-bold text-[rgb(var(--brand-strong))]">{{ item.role }}</span>
          </div>
          <h3 class="mt-4 text-[17px] font-bold text-slate-900">{{ item.title }}</h3>
          <p class="mt-2.5 text-[13.5px] leading-7 text-slate-600">{{ item.body }}</p>
        </div>
      </div>
    </section>

    <!-- 5. SEO 场景承接逻辑（左右对比） -->
    <section class="mt-16 md:mt-24">
      <CommonReveal as="h2" class="section-heading">用场景页承接 SEO 流量，<span class="hl">而不是让多个品牌重复抢同一批用户</span></CommonReveal>
      <CommonReveal as="p" :delay="0.08" class="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-7 text-slate-500">
        先承接用户搜索意图，再通过智能选型判断应该推荐哪个品牌、产品和套餐。
      </CommonReveal>
      <div v-reveal class="surface-panel mt-10 overflow-hidden rounded-3xl p-5 md:p-7">
        <div class="grid gap-5 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
          <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
            <div class="flex items-center gap-3">
              <span class="flex size-10 items-center justify-center rounded-xl bg-white text-xl text-slate-500 shadow-sm"><i class="ri-layout-masonry-line" /></span>
              <div>
                <p class="text-[12px] font-bold uppercase tracking-wider text-slate-400">Before</p>
                <h3 class="text-[17px] font-bold text-slate-800">传统多品牌官网方式</h3>
              </div>
            </div>
            <ul class="mt-5 space-y-3.5">
              <li v-for="item in seoTraditional" :key="item" class="flex gap-2.5 text-[13.5px] leading-7 text-slate-600">
                <i class="ri-close-circle-line mt-0.5 shrink-0 text-base text-slate-400" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>

          <div class="hidden items-center justify-center lg:flex">
            <span class="flex size-11 items-center justify-center rounded-full border border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] text-xl text-[rgb(var(--brand))]">
              <i class="ri-arrow-right-line" />
            </span>
          </div>

          <div class="rounded-2xl border border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] p-6">
            <div class="flex items-center gap-3">
              <span class="flex size-10 items-center justify-center rounded-xl bg-[rgb(var(--brand))] text-xl text-white shadow-lg shadow-blue-500/20"><i class="ri-flow-chart" /></span>
              <div>
                <p class="text-[12px] font-bold uppercase tracking-wider text-[rgb(var(--brand))]">After</p>
                <h3 class="text-[17px] font-bold text-[rgb(var(--brand-strong))]">智能成交系统方式</h3>
              </div>
            </div>
            <ul class="mt-5 space-y-3.5">
              <li v-for="item in seoSystem" :key="item" class="flex gap-2.5 text-[13.5px] leading-7 text-slate-700">
                <i class="ri-checkbox-circle-fill mt-0.5 shrink-0 text-base text-[rgb(var(--brand))]" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </div>

        <CommonReveal as="div" :delay="0.1" class="mt-5 rounded-2xl border border-[rgb(var(--brand-soft-border))] bg-white px-5 py-4 md:flex md:items-center md:justify-between md:gap-6">
          <div class="flex items-start gap-3">
            <span class="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-[rgb(var(--brand-soft))] text-lg text-[rgb(var(--brand))]">
              <i class="ri-focus-3-line" />
            </span>
            <p class="text-[14px] font-semibold leading-7 text-slate-800">
              SEO 的目标不只是带来访问，而是把访问转成可判断、可跟进、可复盘的结构化线索。
            </p>
          </div>
          <div class="mt-3 flex shrink-0 flex-wrap gap-2 md:mt-0">
            <span class="rounded-full bg-[rgb(var(--brand-soft))] px-3 py-1 text-[12px] font-bold text-[rgb(var(--brand-strong))]">可判断</span>
            <span class="rounded-full bg-[rgb(var(--brand-soft))] px-3 py-1 text-[12px] font-bold text-[rgb(var(--brand-strong))]">可跟进</span>
            <span class="rounded-full bg-[rgb(var(--brand-soft))] px-3 py-1 text-[12px] font-bold text-[rgb(var(--brand-strong))]">可复盘</span>
          </div>
        </CommonReveal>
      </div>
    </section>

    <!-- 6. 完整成交闭环 -->
    <section id="closing-loop" class="mt-16 scroll-mt-24 md:mt-24">
      <CommonReveal as="h2" class="section-heading">这是一个<span class="hl">完整成交闭环</span>，不是几个独立功能入口</CommonReveal>
      <CommonReveal as="p" :delay="0.08" class="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-7 text-slate-500">
        每一步都承接上一步的数据，并推动用户进入下一步。
      </CommonReveal>
      <div v-reveal="120" class="mt-10">
        <CommonFlowRail :items="mvpFlow" />
      </div>
      <div class="mt-6 flex items-center justify-center gap-2 text-[13px] font-semibold text-slate-500">
        <i class="ri-loop-left-line text-base text-[rgb(var(--brand))]" />
        <span>数据复盘的结论会反哺「场景承接」与「智能选型」，让闭环持续优化。</span>
      </div>

      <!-- 6.1 产品价值架构流程拓扑图 -->
      <div class="mt-12 md:mt-16">
        <CommonReveal as="h3" :delay="0.05" class="text-center text-xl font-extrabold tracking-tight text-slate-900 md:text-2xl">
          一张图看懂<span class="hl">系统如何把流量转成价值</span>
        </CommonReveal>
        <CommonReveal as="p" :delay="0.1" class="mx-auto mt-3 max-w-3xl text-center text-[14px] leading-7 text-slate-500">
          从流量入口到智能选型中枢，再到面向用户、销售、运营与管理者四类角色的价值产出，最后由数据复盘反哺闭环。
        </CommonReveal>
        <div v-reveal="120" class="surface-panel mt-8 rounded-3xl p-4 md:p-7">
          <CommonValueTopology />
        </div>
      </div>
    </section>

    <!-- 7. 三个首期验证场景 -->
    <section class="full-bleed section-band mt-16 md:mt-24">
      <div class="shell py-16 md:py-20">
        <CommonReveal as="h2" class="section-heading">首期优先验证 3 个<span class="hl">高价值业务场景</span></CommonReveal>
        <CommonReveal as="p" :delay="0.08" class="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-7 text-slate-500">
          不追求一开始覆盖所有品牌和产品，先验证最容易产生业务价值的成交路径。
        </CommonReveal>
        <div class="mt-10 grid gap-5 md:grid-cols-3">
          <div v-for="(scenario, sIndex) in scenarios" :key="scenario.id" v-reveal="sIndex * 110" class="product-card flex flex-col rounded-2xl p-6">
            <div class="flex items-center justify-between">
              <span class="icon-chip text-2xl"><i :class="scenarioIcons[scenario.key]" /></span>
              <span class="font-num text-3xl leading-none text-slate-200">{{ String(sIndex + 1).padStart(2, '0') }}</span>
            </div>
            <h3 class="mt-4 text-[17px] font-bold text-slate-900">{{ scenario.title }}</h3>
            <div class="mt-4 space-y-3 text-[13px] leading-6">
              <div>
                <p class="font-bold text-slate-500">典型用户</p>
                <p class="mt-1 text-slate-700">{{ scenarioValidation[scenario.key].audience }}</p>
              </div>
              <div>
                <p class="font-bold text-slate-500">主要需求</p>
                <p class="mt-1 text-slate-700">{{ scenarioValidation[scenario.key].needs }}</p>
              </div>
              <div class="rounded-lg bg-[rgb(var(--brand-soft))] p-3">
                <p class="font-bold text-[rgb(var(--brand-strong))]">系统验证价值</p>
                <p class="mt-1 text-slate-700">{{ scenarioValidation[scenario.key].value }}</p>
              </div>
            </div>
            <NuxtLink
              :to="`/scenarios/${scenario.key}`"
              class="micro-transition mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[rgb(var(--brand))] hover:text-[rgb(var(--brand-hover))]"
            >
              进入场景页 <i class="ri-arrow-right-line" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- 8. 当前阶段验证边界 -->
    <section class="mt-16 md:mt-24">
      <CommonReveal as="h2" class="section-heading">当前阶段<span class="hl">验证什么，不做什么</span></CommonReveal>
      <CommonReveal as="p" :delay="0.08" class="mx-auto mt-3 max-w-3xl text-center text-[15px] leading-7 text-slate-500">
        当前为 MVP 内部验证版，重点验证场景承接、智能选型、线索转化、销售跟进、试用诊断和数据复盘是否能形成最小成交闭环。当前数据用于产品、销售和运营评审，后续可接入正式数据库、权限系统和更完整业务链路。
      </CommonReveal>
      <div class="mt-10 grid gap-5 lg:grid-cols-2">
        <div v-reveal class="rounded-2xl border border-[rgb(var(--brand-soft-border))] bg-white p-7">
          <div class="flex items-center gap-2.5">
            <span class="flex size-9 items-center justify-center rounded-lg bg-[rgb(var(--brand))] text-lg text-white"><i class="ri-focus-3-line" /></span>
            <h3 class="text-[17px] font-bold text-slate-900">当前重点验证</h3>
          </div>
          <ul class="mt-5 grid gap-3">
            <li v-for="item in boundaryDo" :key="item" class="flex gap-2.5 text-[14px] leading-6 text-slate-700">
              <i class="ri-checkbox-circle-fill mt-0.5 shrink-0 text-base text-[rgb(var(--brand))]" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
        <div v-reveal="120" class="rounded-2xl border border-slate-200 bg-slate-50 p-7">
          <div class="flex items-center gap-2.5">
            <span class="flex size-9 items-center justify-center rounded-lg bg-slate-200 text-lg text-slate-600"><i class="ri-time-line" /></span>
            <h3 class="text-[17px] font-bold text-slate-700">后续阶段再纳入</h3>
          </div>
          <div class="mt-5 flex flex-wrap gap-2">
            <span v-for="item in boundaryLater" :key="item" class="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-500">{{ item }}</span>
          </div>
          <p class="mt-5 text-[13px] leading-6 text-slate-500">
            先把成交闭环的关键假设验证清楚，再决定哪些能力值得在下一阶段投入建设。
          </p>
        </div>
      </div>
    </section>

    <!-- 9. 底部强 CTA -->
    <section class="full-bleed cta-band -mb-8 mt-20 md:-mb-10 md:mt-28">
      <CommonAuroraBackground intensity="soft" />
      <div v-reveal class="shell relative z-10 flex flex-col items-center gap-6 py-20 text-center md:py-24">
        <h2 class="max-w-3xl text-3xl font-extrabold leading-tight text-white md:text-[2.6rem]">
          从场景承接到成交转化，现在就体验这套系统如何工作
        </h2>
        <p class="max-w-2xl text-[15px] leading-7 text-blue-50/90 md:text-base">
          完成一次智能选型，查看推荐方案、提交线索、进入销售跟进与试用诊断，体验代理业务最小成交闭环。
        </p>
        <div class="mt-2 flex flex-wrap justify-center gap-3">
          <NuxtLink
            to="/selection"
            class="micro-transition group inline-flex h-12 items-center gap-1.5 rounded-md bg-white px-7 text-[15px] font-bold text-[rgb(var(--brand-strong))] shadow-xl shadow-blue-950/30 hover:bg-blue-50"
          >
            立即开始智能选型
            <i class="ri-arrow-right-line transition-transform group-hover:translate-x-1" />
          </NuxtLink>
          <a
            href="#closing-loop"
            class="micro-transition inline-flex h-12 items-center rounded-md border border-white/45 px-7 text-[15px] font-bold text-white hover:bg-white/10"
          >
            查看成交闭环
          </a>
          <NuxtLink
            to="/diagnosis"
            class="micro-transition inline-flex h-12 items-center rounded-md px-6 text-[15px] font-bold text-blue-50 hover:bg-white/10"
          >
            体验试用诊断
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
