<script setup lang="ts">
const props = defineProps<{
  eyebrow?: string
  title: string
  description: string
}>()

const visualVariant = computed(() => {
  const key = (props.eyebrow || props.title).toLowerCase()
  if (key.includes('selection') || props.title.includes('选型')) return 'selection'
  if (key.includes('diagnosis') || props.title.includes('诊断')) return 'diagnosis'
  if (key.includes('sales') || props.title.includes('销售')) return 'sales'
  if (key.includes('dashboard') || props.title.includes('看板')) return 'dashboard'
  if (key.includes('recommendation') || props.title.includes('推荐')) return 'result'
  if (key.includes('lead') || props.title.includes('线索')) return 'lead'
  return 'default'
})
</script>

<template>
  <section class="surface-hero page-header-card relative mb-8 overflow-hidden rounded-xl p-5 md:p-7">
    <span class="absolute inset-y-6 left-0 w-1 rounded-r bg-[rgb(var(--brand))]" />
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <span class="absolute right-0 top-0 h-32 w-72 bg-[radial-gradient(circle,rgba(43,90,237,0.11),transparent_62%)]" />
      <span class="absolute bottom-0 left-20 h-px w-2/3 bg-linear-to-r from-transparent via-blue-100 to-transparent" />
    </div>

    <div class="relative grid items-center gap-6 pl-4 lg:grid-cols-[1fr_340px]">
      <div class="max-w-4xl">
        <p v-if="eyebrow" class="mb-2 text-eyebrow !text-[rgb(var(--brand))]">{{ eyebrow }}</p>
        <h1 class="text-[1.75rem] font-extrabold tracking-tight text-slate-950 md:text-[2.2rem]">{{ title }}</h1>
        <p class="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700 md:text-[15px]">{{ description }}</p>
      </div>

      <CommonHeroPreview
        class="hidden lg:block"
        :variant="visualVariant"
        compact
      />
    </div>
  </section>
</template>
