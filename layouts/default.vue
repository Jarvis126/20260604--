<script setup lang="ts">
import { roleCta, roleNav } from '~/data/roles'
import { roleLabels } from '~/types/role'

const { role, isAuthed, displayName, logout } = useRole()

const navGroups = computed(() => roleNav[role.value])
const cta = computed(() => roleCta[role.value])

const onLogout = async () => {
  await logout()
  navigateTo('/')
}
</script>

<template>
  <div class="app-shell flex min-h-screen flex-col">
    <header class="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <nav class="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3">
        <NuxtLink to="/" class="flex shrink-0 items-center gap-2.5">
          <span class="flex size-9 items-center justify-center rounded-lg bg-[rgb(var(--brand))] text-[11px] font-black text-white">MVP</span>
          <div class="leading-tight">
            <p class="text-[10px] font-bold uppercase tracking-[0.08em] text-[rgb(var(--brand))]">Agent IP SaaS</p>
            <p class="text-sm font-bold text-slate-900">多品牌代理智能成交</p>
          </div>
        </NuxtLink>

        <div class="ml-2 hidden flex-1 flex-wrap items-center gap-1 lg:flex">
          <NuxtLink
            v-for="item in navGroups"
            :key="item.to"
            :to="item.to"
            class="micro-transition flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            active-class="!text-[rgb(var(--brand))] font-semibold"
          >
            <i v-if="item.icon" :class="item.icon" class="text-sm opacity-70" />
            {{ item.label }}
          </NuxtLink>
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
            class="micro-transition hidden h-9 items-center rounded-md px-3 text-[13px] font-semibold text-slate-700 hover:bg-slate-100 sm:inline-flex"
          >
            登录
          </NuxtLink>
          <NuxtLink
            :to="cta.to"
            class="micro-transition inline-flex h-9 items-center rounded-md bg-[rgb(var(--brand))] px-4 text-[13px] font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
          >
            {{ cta.label }}
          </NuxtLink>
        </div>
      </nav>

      <!-- compact nav for small screens -->
      <div class="border-t border-slate-100 px-3 py-2 lg:hidden">
        <div class="flex gap-1 overflow-x-auto">
          <NuxtLink
            v-for="item in navGroups"
            :key="item.to"
            :to="item.to"
            class="micro-transition shrink-0 cursor-pointer rounded-md px-2.5 py-1.5 text-[13px] font-medium text-slate-600 hover:bg-slate-100"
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

    <footer class="mt-12 border-t border-slate-200 bg-white">
      <div class="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 md:flex-row md:items-center md:justify-between">
        <div class="flex items-center gap-2.5">
          <span class="flex size-7 items-center justify-center rounded-md bg-[rgb(var(--brand))] text-[10px] font-black text-white">MVP</span>
          <p class="text-sm font-bold text-slate-900">多品牌代理业务智能成交系统</p>
        </div>
        <p class="max-w-2xl text-[13px] leading-6 text-slate-500">
          内部验证版：用于完整成交闭环验证与多角色承接演示。线索 / 埋点 / 销售反馈 / 诊断记录已持久化到服务端并跨设备共享，暂不接入真实 AI。
        </p>
      </div>
    </footer>

    <CommonRoleContextBanner />
    <CommonFloatingRolePanel />
  </div>
</template>
