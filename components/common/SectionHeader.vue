<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  description?: string
  inverse?: boolean
}>()
</script>

<template>
  <div class="mb-6">
    <p v-if="eyebrow" class="mb-2 text-eyebrow" :class="inverse ? '!text-blue-200' : '!text-[rgb(var(--brand))]'">{{ eyebrow }}</p>
    <h2 class="text-[1.4rem] font-black md:text-[1.7rem]" :class="inverse ? 'text-white' : 'text-slate-950'">{{ title }}</h2>
    <p v-if="description" class="mt-3 max-w-3xl text-sm leading-7" :class="inverse ? 'text-slate-200' : 'text-slate-600'">{{ description }}</p>
  </div>
</template>
