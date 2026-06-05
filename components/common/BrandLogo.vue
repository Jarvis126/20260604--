<script setup lang="ts">
import { resolveBrandLogo } from '~/data/brand-logos'

const props = withDefaults(
  defineProps<{
    name: string
    /** logo 方块边长（px） */
    size?: number
    /** 仅显示 logo，不显示品牌名 */
    logoOnly?: boolean
  }>(),
  { size: 24, logoOnly: false },
)

const logo = computed(() => resolveBrandLogo(props.name))
const isPlaceholder = computed(() => !props.name || props.name === '—')
const monogram = computed(() => {
  const cleaned = (props.name || '').replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '')
  return cleaned.slice(0, 2) || '·'
})
</script>

<template>
  <span v-if="isPlaceholder" class="text-slate-400">{{ name || '—' }}</span>
  <span v-else class="inline-flex items-center gap-2">
    <span
      class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white"
      :style="{ width: `${size}px`, height: `${size}px` }"
    >
      <img
        v-if="logo"
        :src="logo.src"
        :alt="`${name} logo`"
        class="size-full object-contain p-0.5"
        loading="lazy"
        decoding="async"
      />
      <span v-else class="text-[10px] font-bold text-slate-500">{{ monogram }}</span>
    </span>
    <span v-if="!logoOnly"><slot>{{ name }}</slot></span>
  </span>
</template>
