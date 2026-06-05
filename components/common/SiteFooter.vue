<script setup lang="ts">
const capabilities = [
  { label: '场景承接', to: '/scenarios/tiktok' },
  { label: '智能选型', to: '/selection' },
  { label: '推荐方案', to: '/result' },
  { label: '线索提交', to: '/lead' },
  { label: '销售跟进', to: '/sales/leads' },
  { label: '试用诊断', to: '/diagnosis' },
  { label: '数据复盘', to: '/dashboard' },
]

const scenarios = [
  { label: '跨境电商 / TikTok', to: '/scenarios/tiktok' },
  { label: '爬虫 / 数据采集', to: '/scenarios/crawler' },
  { label: '国内稳定代理 / 企业客户', to: '/scenarios/domestic-enterprise' },
  { label: '海外住宅代理', to: '/scenarios/tiktok' },
  { label: 'API 接入诊断', to: '/diagnosis' },
  { label: '企业级稳定代理', to: '/scenarios/domestic-enterprise' },
]

const values = [
  '提升线索质量',
  '提升销售效率',
  '提升试用成功率',
  '降低重复解释成本',
  '缓解多品牌 SEO 内耗',
  '形成成交数据闭环',
]
</script>

<template>
  <footer class="full-bleed bg-[#0b1430] text-slate-300">
    <div class="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr] lg:py-14">
      <!-- 品牌与系统介绍 -->
      <div>
        <span class="inline-flex items-center rounded-lg bg-white px-3 py-2">
          <img src="/agentpilot-logo.png" alt="AgentPilot" class="h-6 w-auto" width="240" height="68">
        </span>
        <p class="mt-4 text-[15px] font-bold text-white">多品牌代理业务智能成交系统</p>
        <p class="mt-3 max-w-sm text-[13px] leading-6 text-slate-400">
          面向代理 IP 多品牌业务的场景承接、智能选型、线索分级、销售跟进与试用诊断系统。
        </p>
        <p class="mt-3 max-w-sm text-[13px] leading-6 text-slate-400">
          让用户更快选对产品，让销售更高效成交，让管理者看见从流量到线索、试用和成交的关键问题。
        </p>
      </div>

      <!-- 系统能力 -->
      <div>
        <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">系统能力</p>
        <ul class="mt-4 space-y-2.5">
          <li v-for="item in capabilities" :key="item.label">
            <NuxtLink :to="item.to" class="micro-transition text-[13px] text-slate-300 hover:text-white">{{ item.label }}</NuxtLink>
          </li>
        </ul>
      </div>

      <!-- 业务场景 -->
      <div>
        <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">业务场景</p>
        <ul class="mt-4 space-y-2.5">
          <li v-for="item in scenarios" :key="item.label">
            <NuxtLink :to="item.to" class="micro-transition text-[13px] text-slate-300 hover:text-white">{{ item.label }}</NuxtLink>
          </li>
        </ul>
      </div>

      <!-- 产品价值 -->
      <div>
        <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">产品价值</p>
        <ul class="mt-4 space-y-2.5">
          <li v-for="item in values" :key="item" class="text-[13px] text-slate-300">{{ item }}</li>
        </ul>
      </div>

      <!-- 行动入口 -->
      <div class="rounded-2xl border border-white/10 bg-white/5 p-6">
        <p class="text-base font-bold text-white">开始体验</p>
        <p class="mt-2 text-[13px] leading-6 text-slate-400">
          进入智能选型，体验从场景到推荐、线索与诊断的完整路径。
        </p>
        <div class="mt-5 flex flex-col gap-2.5">
          <NuxtLink
            to="/selection"
            class="micro-transition inline-flex h-10 items-center justify-center rounded-md bg-[rgb(var(--brand))] px-4 text-[13px] font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
          >
            立即体验
          </NuxtLink>
          <NuxtLink
            to="/result"
            class="micro-transition inline-flex h-10 items-center justify-center rounded-md border border-white/25 px-4 text-[13px] font-semibold text-white hover:bg-white/10"
          >
            查看演示
          </NuxtLink>
        </div>
      </div>
    </div>

    <div class="border-t border-white/10">
      <div class="shell py-5">
        <p class="text-[12px] leading-6 text-slate-500">
          多品牌代理业务智能成交系统 MVP 内部验证版。当前用于产品、销售与运营评审，后续可接入正式数据库、权限系统与更完整业务能力。
        </p>
      </div>
    </div>
  </footer>
</template>
