<script setup lang="ts">
import { roleNav } from '~/data/roles'
import { roleLabels } from '~/types/role'

const { role, isAuthed, displayName, logout } = useRole()

const navGroups = computed(() => roleNav[role.value])

// 移动端：把带二级菜单的入口展开成扁平链接
const flatNav = computed(() =>
  navGroups.value.flatMap((item) => (item.children?.length ? item.children : [item])),
)

// 点击展开的二级菜单（记录当前打开的入口 to，null 表示全部收起）
const openMenu = ref<string | null>(null)
const toggleMenu = (key: string) => {
  openMenu.value = openMenu.value === key ? null : key
}
const closeMenu = () => {
  openMenu.value = null
}
// 路由变化时自动收起
const route = useRoute()
watch(() => route.fullPath, closeMenu)

// 点击下拉以外区域 / 按 Esc 关闭
const onDocPointer = (e: MouseEvent) => {
  if (!openMenu.value) return
  if (!(e.target as HTMLElement)?.closest('.nav-dropdown')) closeMenu()
}
const onDocKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') closeMenu()
}
onMounted(() => {
  document.addEventListener('click', onDocPointer)
  document.addEventListener('keydown', onDocKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocPointer)
  document.removeEventListener('keydown', onDocKey)
})

const onLogout = async () => {
  await logout()
  navigateTo('/')
}
</script>

<template>
  <div class="app-shell flex min-h-screen flex-col">
    <header class="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <nav class="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3">
        <NuxtLink to="/" class="flex shrink-0 items-center" aria-label="AgentPilot 首页">
          <img src="/agentpilot-logo.png" alt="AgentPilot" class="h-9 w-auto md:h-11" width="240" height="68">
        </NuxtLink>

        <div class="ml-2 hidden flex-1 flex-wrap items-center gap-1 lg:flex">
          <template v-for="item in navGroups" :key="item.to">
            <!-- 带二级菜单的下拉入口（点击展开，点击外部关闭） -->
            <div v-if="item.children?.length" class="nav-dropdown relative">
              <button
                type="button"
                :aria-expanded="openMenu === item.to"
                class="micro-transition flex cursor-pointer items-center gap-1.5 px-2 py-2 text-[13px] font-medium"
                :class="openMenu === item.to ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'"
                @click="toggleMenu(item.to)"
              >
                <i v-if="item.icon" :class="item.icon" class="text-sm opacity-70" />
                {{ item.label }}
                <i class="ri-arrow-down-s-line text-sm transition-transform" :class="{ 'rotate-180': openMenu === item.to }" />
              </button>
              <Transition name="menu-pop">
                <div v-if="openMenu === item.to" class="absolute left-0 top-full z-60 mt-2 w-64">
                  <div class="surface-panel overflow-hidden rounded-xl p-1.5">
                    <NuxtLink
                      v-for="child in item.children"
                      :key="child.to"
                      :to="child.to"
                      class="micro-transition flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-medium text-slate-600 hover:bg-[rgb(var(--brand-soft))] hover:text-[rgb(var(--brand-strong))]"
                      active-class="bg-[rgb(var(--brand-soft))] !text-[rgb(var(--brand-strong))] font-semibold"
                      @click="closeMenu"
                    >
                      <i v-if="child.icon" :class="child.icon" class="text-base opacity-80" />
                      {{ child.label }}
                    </NuxtLink>
                  </div>
                </div>
              </Transition>
            </div>
            <!-- 普通链接 -->
            <NuxtLink
              v-else
              :to="item.to"
              class="micro-transition flex cursor-pointer items-center gap-1.5 px-2 py-2 text-[13px] font-medium text-slate-600 hover:text-[rgb(var(--brand))]"
              active-class="!text-[rgb(var(--brand))] font-semibold"
            >
              <i v-if="item.icon" :class="item.icon" class="text-sm opacity-70" />
              {{ item.label }}
            </NuxtLink>
          </template>
        </div>

        <div class="ml-auto flex items-center gap-2">
          <span
            class="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[12px] font-semibold text-slate-600 sm:inline-flex"
            data-testid="current-role-badge"
          >
            <i class="ri-user-3-line text-[rgb(var(--brand))]" />
            {{ roleLabels[role] }}<template v-if="isAuthed"> · {{ displayName }}</template>
          </span>
          <button
            v-if="isAuthed"
            type="button"
            class="micro-transition hidden h-9 items-center rounded-md px-3 text-[13px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-red-600 sm:inline-flex"
            @click="onLogout"
          >
            退出
          </button>
          <NuxtLink
            v-else
            to="/login"
            class="micro-transition inline-flex h-9 items-center rounded-md border border-slate-200 px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-100"
          >
            登录
          </NuxtLink>
        </div>
      </nav>

      <!-- compact nav for small screens -->
      <div class="border-t border-slate-100 px-3 py-2 lg:hidden">
        <div class="flex gap-1 overflow-x-auto">
          <NuxtLink
            v-for="item in flatNav"
            :key="item.to"
            :to="item.to"
            class="micro-transition shrink-0 cursor-pointer px-2 py-1.5 text-[13px] font-medium text-slate-600"
            active-class="!text-[rgb(var(--brand))] font-semibold"
          >
            {{ item.label }}
          </NuxtLink>
        </div>
      </div>
    </header>

    <main class="reveal-in mx-auto w-full max-w-7xl flex-1 px-5 py-8 md:py-10">
      <slot />
    </main>

    <CommonSiteFooter />

    <CommonRoleContextBanner />
    <CommonFloatingRolePanel />
  </div>
</template>

<style scoped>
.menu-pop-enter-active,
.menu-pop-leave-active {
  transition: opacity 140ms ease, transform 140ms ease;
}
.menu-pop-enter-from,
.menu-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
