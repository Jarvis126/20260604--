<script setup lang="ts">
const now = ref(new Date())
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date()
  }, 1000)
})
onBeforeUnmount(() => timer && clearInterval(timer))

const clock = computed(() =>
  now.value.toLocaleString('zh-CN', { hour12: false, month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }),
)
</script>

<template>
  <div class="min-h-screen bg-[#070b18] text-slate-100">
    <header class="sticky top-0 z-30 border-b border-white/10 bg-[#070b18]/85 backdrop-blur-md">
      <div class="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-6 py-3">
        <div class="flex items-center gap-3">
          <span class="flex items-center rounded-lg bg-white px-2.5 py-1.5">
            <img src="/agentpilot-logo.png" alt="AgentPilot" class="h-5 w-auto" width="240" height="68">
          </span>
          <div class="leading-tight">
            <p class="text-[10px] font-bold uppercase tracking-[0.12em] text-sky-300/80">Leadership Cockpit</p>
            <p class="text-sm font-bold text-white">领导决策大屏</p>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <span class="font-num hidden text-sm text-sky-200/80 sm:inline">{{ clock }}</span>
          <NuxtLink to="/dashboard" class="micro-transition hidden h-9 items-center rounded-md border border-white/15 px-3 text-[13px] font-semibold text-slate-200 hover:bg-white/10 sm:inline-flex">
            明细看板
          </NuxtLink>
          <NuxtLink to="/" class="micro-transition inline-flex h-9 items-center rounded-md bg-white/10 px-3 text-[13px] font-semibold text-white hover:bg-white/20">
            返回前台
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="mx-auto w-full max-w-[1600px] px-6 py-6">
      <slot />
    </main>

    <CommonRoleContextBanner />
    <CommonFloatingRolePanel />
  </div>
</template>
