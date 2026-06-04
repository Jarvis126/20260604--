<script setup lang="ts">
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'outline'
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    variant: 'primary',
    size: 'md',
  },
)

const variantClass = computed(() => {
  return {
    primary: 'cursor-pointer bg-[rgb(var(--brand))] text-[rgb(var(--brand-foreground))] hover:bg-[rgb(var(--brand-hover))] active:translate-y-px',
    secondary: 'cursor-pointer border border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand-strong))] hover:bg-white active:translate-y-px',
    ghost: 'cursor-pointer text-slate-700 hover:bg-slate-100 active:bg-slate-200/70',
    outline: 'cursor-pointer border border-[rgb(var(--border-strong))] bg-white text-slate-900 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))] active:translate-y-px',
  }[props.variant]
})

const sizeClass = computed(() => {
  return {
    sm: 'h-9 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-11 px-5 text-sm',
  }[props.size]
})
</script>

<template>
  <button
    v-bind="$attrs"
    :class="[
      'micro-transition inline-flex items-center justify-center rounded-md font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgb(var(--brand))] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
      variantClass,
      sizeClass,
      $attrs.class,
    ]"
  >
    <slot />
  </button>
</template>
