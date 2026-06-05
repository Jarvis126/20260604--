<script setup lang="ts">
/**
 * 数字滚动累加：滚动进入视口时从 0 平滑增长到目标值。
 * - 配合 .font-num 显示更有设计感。
 * - reduced-motion / SSR：直接显示终值，不做动画。
 */
const props = withDefaults(defineProps<{
  to: number
  duration?: number
  decimals?: number
}>(), {
  duration: 1.4,
  decimals: 0,
})

const reduced = useReducedMotion()
const el = ref<HTMLElement | null>(null)
const display = ref(0)

const format = (n: number) => n.toFixed(props.decimals)

let raf = 0
const run = () => {
  const start = performance.now()
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / (props.duration * 1000))
    // easeOutExpo
    const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
    display.value = props.to * eased
    if (t < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

onMounted(() => {
  if (reduced.value) {
    display.value = props.to
    return
  }
  if (!el.value || typeof IntersectionObserver === 'undefined') {
    display.value = props.to
    return
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        run()
        io.disconnect()
      }
    }
  }, { threshold: 0.4 })
  io.observe(el.value)
  onBeforeUnmount(() => {
    io.disconnect()
    cancelAnimationFrame(raf)
  })
})
</script>

<template>
  <span ref="el">{{ format(display) }}</span>
</template>
