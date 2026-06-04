<script setup lang="ts">
import { roleHome, roleLabels, roleDescriptions, type Role } from '~/types/role'

const { role, session, isAuthed, displayName, setDemoRole, logout } = useRole()
const open = ref(false)

const roles: Role[] = ['super', 'guest', 'sales', 'manager']

const roleIcon: Record<Role, string> = {
  guest: 'ri-user-line',
  sales: 'ri-user-star-line',
  manager: 'ri-vip-crown-2-line',
  super: 'ri-shield-star-line',
}

const switchRole = (next: Role) => {
  setDemoRole(next)
  navigateTo(roleHome[next])
  open.value = false
}

const onLogout = async () => {
  await logout()
  navigateTo('/')
  open.value = false
}
</script>

<template>
  <Teleport to="body">
  <div class="fixed bottom-5 right-5 z-60 flex flex-col items-end gap-3">
    <Transition name="role-pop">
      <section
        v-if="open"
        data-testid="role-panel"
        class="w-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        role="dialog"
        aria-label="视角切换"
      >
        <header class="flex items-center justify-between bg-[rgb(var(--brand))] px-4 py-3 text-white">
          <div>
            <p class="text-[11px] font-semibold uppercase tracking-wide text-white/80">演示视角切换</p>
            <p class="text-sm font-bold">当前：{{ roleLabels[role] }}</p>
          </div>
          <button type="button" class="micro-transition flex size-7 items-center justify-center rounded-md hover:bg-white/20" @click="open = false">
            <i class="ri-subtract-line text-lg" />
          </button>
        </header>

        <div class="space-y-2 p-3">
          <button
            v-for="item in roles"
            :key="item"
            type="button"
            :data-testid="`role-switch-${item}`"
            class="micro-transition flex w-full items-start gap-3 rounded-xl border p-3 text-left"
            :class="role === item
              ? 'border-[rgb(var(--brand))] bg-[rgb(var(--brand-soft))]'
              : 'border-slate-200 bg-white hover:border-[rgb(var(--brand))]'"
            @click="switchRole(item)"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-lg text-lg"
              :class="role === item ? 'bg-[rgb(var(--brand))] text-white' : 'bg-slate-100 text-slate-500'"
            >
              <i :class="roleIcon[item]" />
            </span>
            <span class="min-w-0">
              <span class="flex items-center gap-2 text-sm font-bold text-slate-900">
                {{ roleLabels[item] }}
                <i v-if="role === item" class="ri-check-line text-[rgb(var(--brand))]" />
              </span>
              <span class="mt-0.5 block text-[12px] leading-5 text-slate-500">{{ roleDescriptions[item] }}</span>
            </span>
          </button>
        </div>

        <footer class="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3">
          <p class="text-[12px] text-slate-500">
            <i class="ri-shield-user-line" />
            {{ isAuthed ? displayName : '未登录（演示态）' }}
          </p>
          <NuxtLink v-if="!isAuthed" to="/login" class="text-[12px] font-semibold text-[rgb(var(--brand))] hover:underline" @click="open = false">
            账号登录
          </NuxtLink>
          <button v-else type="button" class="text-[12px] font-semibold text-slate-500 hover:text-red-600" @click="onLogout">退出登录</button>
        </footer>
      </section>
    </Transition>

    <button
      type="button"
      data-testid="role-fab"
      class="micro-transition flex h-12 items-center gap-2 rounded-full bg-[rgb(var(--brand))] px-4 text-white shadow-xl hover:bg-[rgb(var(--brand-hover))]"
      @click="open = !open"
    >
      <i :class="open ? 'ri-close-line' : 'ri-user-settings-line'" class="text-xl" />
      <span class="text-[13px] font-bold">{{ roleLabels[role] }}视角</span>
    </button>
  </div>
  </Teleport>
</template>

<style scoped>
.role-pop-enter-active,
.role-pop-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.role-pop-enter-from,
.role-pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.96);
}
</style>
