<script setup lang="ts">
withDefaults(defineProps<{ value?: number }>(), { value: 0 })
</script>

<template>
  <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
    <div class="h-full rounded-full bg-[rgb(var(--brand))] transition-all" :style="{ width: `${Math.min(value, 100)}%` }" />
  </div>
</template>
