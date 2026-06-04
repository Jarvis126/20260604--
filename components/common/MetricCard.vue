<script setup lang="ts">
defineProps<{
  label: string
  value: string
  note?: string
  tone?: 'green' | 'sky' | 'stone'
}>()
</script>

<template>
  <div class="surface-panel relative overflow-hidden rounded-lg p-5">
    <span
      class="absolute left-0 top-4 bottom-4 w-1 rounded-r"
      :class="{
        green: 'bg-[rgb(var(--success))]',
        sky: 'bg-[rgb(var(--brand))]',
        stone: 'bg-slate-300',
      }[tone ?? 'stone']"
    />
    <p class="relative text-eyebrow">{{ label }}</p>
    <p class="relative mt-3 text-[1.9rem] font-extrabold text-slate-900">{{ value }}</p>
    <p v-if="note" class="relative mt-2 text-caption">{{ note }}</p>
  </div>
</template>
