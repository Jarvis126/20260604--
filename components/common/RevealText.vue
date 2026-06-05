<script setup lang="ts">
import { Motion } from 'motion-v'

/**
 * 分词/逐字进场标题（split-text）。每个字符依次淡入上浮，制造「眼前一亮」的首屏记忆点。
 * - a11y：整段真实文本放在 aria-label，逐字 span 设 aria-hidden，屏幕阅读器读到完整句子。
 * - SEO/SSR：文本始终在 DOM 中（仅初始透明），爬虫可读。
 * - reduced-motion：直接渲染静态文本，不做动画。
 */
const props = withDefaults(defineProps<{
  lines: string[]
  as?: string
  stagger?: number
  delay?: number
  duration?: number
}>(), {
  as: 'span',
  stagger: 0.04,
  delay: 0.05,
  duration: 0.55,
})

const reduced = useReducedMotion()
const fullText = computed(() => props.lines.join(' '))

// 为每个字符计算全局序号，保证跨行连续 stagger
const charPlan = computed(() => {
  let counter = 0
  return props.lines.map((line) =>
    Array.from(line).map((ch) => ({ ch, index: counter++ })),
  )
})
</script>

<template>
  <component :is="as" :aria-label="fullText">
    <template v-if="reduced">
      <span v-for="(line, li) in lines" :key="li" class="block">{{ line }}</span>
    </template>
    <template v-else>
      <span aria-hidden="true">
        <span v-for="(line, li) in charPlan" :key="li" class="block">
          <Motion
            v-for="item in line"
            :key="item.index"
            as="span"
            class="inline-block whitespace-pre will-change-transform"
            :initial="{ opacity: 0, y: '0.5em', rotateX: -55 }"
            :animate="{ opacity: 1, y: '0em', rotateX: 0 }"
            :transition="{ delay: delay + item.index * stagger, duration, ease: [0.21, 0.6, 0.35, 1] }"
          >{{ item.ch }}</Motion>
        </span>
      </span>
    </template>
  </component>
</template>
