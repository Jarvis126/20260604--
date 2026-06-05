<script setup lang="ts">
/**
 * 克制版极光流光背景：用于深蓝 Hero 之上的动态层。
 * 纯 CSS 动画（模糊位移的渐变光团），不隐藏任何内容、不阻挡交互，SEO/可访问性安全。
 * 尊重 prefers-reduced-motion：自动暂停为静态光晕。
 */
withDefaults(defineProps<{ intensity?: 'soft' | 'normal' }>(), { intensity: 'normal' })
</script>

<template>
  <div class="aurora pointer-events-none absolute inset-0 overflow-hidden" :class="`is-${intensity}`" aria-hidden="true">
    <span class="aurora-blob aurora-blob-1" />
    <span class="aurora-blob aurora-blob-2" />
    <span class="aurora-blob aurora-blob-3" />
    <span class="aurora-grain" />
  </div>
</template>

<style scoped>
.aurora {
  mix-blend-mode: screen;
  opacity: 0.9;
}
.is-soft {
  opacity: 0.6;
}

.aurora-blob {
  position: absolute;
  border-radius: 9999px;
  filter: blur(60px);
  will-change: transform;
}

.aurora-blob-1 {
  top: -14%;
  left: 6%;
  width: 46%;
  height: 70%;
  background: radial-gradient(circle at 50% 50%, rgba(99, 140, 255, 0.55), transparent 66%);
  animation: aurora-drift-1 16s ease-in-out infinite;
}
.aurora-blob-2 {
  top: 8%;
  right: 2%;
  width: 40%;
  height: 64%;
  background: radial-gradient(circle at 50% 50%, rgba(124, 92, 224, 0.45), transparent 66%);
  animation: aurora-drift-2 20s ease-in-out infinite;
}
.aurora-blob-3 {
  bottom: -22%;
  left: 32%;
  width: 50%;
  height: 70%;
  background: radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.38), transparent 68%);
  animation: aurora-drift-3 24s ease-in-out infinite;
}

.aurora-grain {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(125deg, rgba(255, 255, 255, 0.05) 0 1px, transparent 1px 22px);
  opacity: 0.5;
}

@keyframes aurora-drift-1 {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(8%, 6%, 0) scale(1.12); }
}
@keyframes aurora-drift-2 {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1.05); }
  50% { transform: translate3d(-7%, 4%, 0) scale(0.92); }
}
@keyframes aurora-drift-3 {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  50% { transform: translate3d(4%, -8%, 0) scale(1.15); }
}

@media (prefers-reduced-motion: reduce) {
  .aurora-blob {
    animation: none !important;
  }
}
</style>
