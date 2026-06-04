<script setup lang="ts">
defineProps<{
  items: Array<{
    title: string
    description: string
    route: string
    metric: string
  }>
}>()
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-7">
    <NuxtLink
      v-for="(item, index) in items"
      :key="item.title"
      :to="item.route"
      class="surface-panel micro-transition group relative min-h-48 cursor-pointer overflow-hidden rounded-xl p-5 pb-12 hover:-translate-y-0.5 hover:border-[rgb(var(--brand))] hover:shadow-md"
    >
      <span
        class="font-num block bg-linear-to-br from-[rgb(var(--brand))] to-[rgb(var(--accent))] bg-clip-text text-[3.25rem] leading-[0.85] tracking-tight text-transparent transition group-hover:from-[rgb(var(--brand-hover))]"
      >{{ String(index + 1).padStart(2, '0') }}</span>
      <h3 class="mt-3 text-base font-bold text-slate-950">{{ item.title }}</h3>
      <p class="mt-2 text-[13px] leading-6 text-slate-600">{{ item.description }}</p>
      <span class="absolute bottom-4 left-5 rounded border border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] px-2 py-1 text-xs font-semibold text-[rgb(var(--brand-strong))]">{{ item.metric }}</span>
    </NuxtLink>
  </div>
</template>
