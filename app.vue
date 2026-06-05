<script setup lang="ts">
const siteName = 'AgentPilot'
const defaultDesc = '多品牌代理 IP 智能成交系统：按业务场景统一承接 SEO 流量，7 题智能选型推荐合适品牌与套餐，结构化线索承接与试用诊断，降低选择与销售成本。'

useHead({
  htmlAttrs: { lang: 'zh-CN' },
  titleTemplate: (title) => (title ? `${title} · ${siteName}` : `${siteName} · 多品牌代理智能成交系统`),
  link: [{ rel: 'icon', type: 'image/png', href: '/agentpilot-logo.png' }],
})

useSeoMeta({
  description: defaultDesc,
  ogSiteName: siteName,
  ogType: 'website',
  ogImage: '/agentpilot-logo.png',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
