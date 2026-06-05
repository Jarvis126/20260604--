<script setup lang="ts">
import { Motion } from 'motion-v'

/**
 * 通用滚动渐显容器：进入视口时淡入上浮，支持 delay 做错位 stagger。
 * reduced-motion / SSR 时直接显示，不隐藏内容。
 */
const props = withDefaults(defineProps<{
  as?: string
  delay?: number
  y?: number
  duration?: number
}>(), {
  as: 'div',
  delay: 0,
  y: 18,
  duration: 0.6,
})

const reduced = useReducedMotion()
</script>

<template>
  <component :is="as" v-if="reduced">
    <slot />
  </component>
  <Motion
    v-else
    :as="as"
    :initial="{ opacity: 0, y }"
    :while-in-view="{ opacity: 1, y: 0 }"
    :in-view-options="{ once: true, margin: '0px 0px -12% 0px' }"
    :transition="{ delay, duration, ease: [0.21, 0.6, 0.35, 1] }"
  >
    <slot />
  </Motion>
</template>
