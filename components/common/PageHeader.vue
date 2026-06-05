<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  description: string
}>()
</script>

<template>
  <section class="surface-hero page-header-card relative mb-6 overflow-hidden rounded-xl p-5 md:mb-8 md:p-7">
    <span class="absolute inset-y-6 left-0 w-1 rounded-r bg-[rgb(var(--brand))]" />
    <div class="pointer-events-none absolute inset-0" aria-hidden="true">
      <span class="absolute right-0 top-0 h-32 w-72 bg-[radial-gradient(circle,rgba(43,90,237,0.11),transparent_62%)]" />
      <span class="absolute bottom-0 left-20 h-px w-2/3 bg-linear-to-r from-transparent via-blue-100 to-transparent" />
    </div>

    <div class="relative pl-3 md:pl-4">
      <p v-if="eyebrow" class="mb-2 text-eyebrow !text-[rgb(var(--brand))]">{{ eyebrow }}</p>
      <h1 class="text-[1.5rem] font-extrabold tracking-tight text-slate-950 md:text-[2.2rem]">{{ title }}</h1>
      <p class="mt-3 max-w-3xl text-[14px] leading-7 text-slate-700 md:text-[15px]">{{ description }}</p>
    </div>
  </section>
</template>
