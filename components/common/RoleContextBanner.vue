<script setup lang="ts">
import { pageContextForPath } from '~/data/roles'

/**
 * 「全局演示」账号专用视角提醒：
 * 当账号在 1–7 链路中跨页面、查看/编辑权限发生变化时，
 * 顶部居中浮条会实时提示当前所处的权限视角（销售 / 管理者 / 前台），
 * 并在每次视角切换时重新进场动画以引起注意。fixed 定位，不占据布局。
 */
const { role } = useRole()
const route = useRoute()

const ctx = computed(() => pageContextForPath(route.path))
const show = computed(() => role.value === 'super')
</script>

<template>
  <Teleport to="body">
    <Transition name="ctx-pop">
      <div
        v-if="show"
        :key="ctx.label"
        data-testid="role-context-banner"
        class="fixed bottom-5 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-full border border-[rgb(var(--brand-soft-border))] bg-white/95 px-4 py-2 shadow-lg backdrop-blur"
      >
        <span class="flex items-center gap-1.5 text-[12px] font-bold text-[rgb(var(--brand))]">
          <i class="ri-shield-star-line text-sm" />
          全局演示
        </span>
        <span class="h-3.5 w-px bg-slate-200" />
        <span class="text-[12px] font-semibold text-slate-700">
          当前：{{ ctx.label }}
        </span>
        <span
          class="rounded-full px-2 py-0.5 text-[11px] font-semibold"
          :class="ctx.canEdit ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'"
        >
          {{ ctx.canEdit ? '可查看 · 可编辑' : '仅查看' }}
        </span>
        <span class="hidden text-[12px] text-slate-400 sm:inline">{{ ctx.scope }}</span>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ctx-pop-enter-active,
.ctx-pop-leave-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}
.ctx-pop-enter-from,
.ctx-pop-leave-to {
  opacity: 0;
  transform: translate(-50%, 14px) scale(0.96);
}
</style>
