<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'success' | 'warning' | 'danger'
  }>(),
  {
    tone: 'neutral',
  },
)
</script>

<template>
  <span
    :class="[
      'inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold',
      {
        neutral: 'border-slate-200 bg-slate-100 text-slate-600',
        success: 'border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand-strong))]',
        warning: 'border-amber-200 bg-amber-50 text-amber-800',
        danger: 'border-red-200 bg-red-50 text-red-700',
      }[tone],
    ]"
  >
    <slot />
  </span>
</template>
