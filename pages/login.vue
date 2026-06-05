<script setup lang="ts">
import { roleHome } from '~/types/role'

useSeoMeta({ title: '内部账号登录', robots: 'noindex, nofollow' })

const route = useRoute()
const { login } = useRole()

const form = reactive({ username: '', password: '' })
const error = ref('')
const submitting = ref(false)

const submit = async () => {
  error.value = ''
  if (!form.username.trim() || !form.password.trim()) {
    error.value = '请输入账号与密码'
    return
  }
  submitting.value = true
  try {
    const user = await login(form.username, form.password)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : roleHome[user.role]
    navigateTo(redirect)
  }
  catch {
    error.value = '账号或密码不正确'
  }
  finally {
    submitting.value = false
  }
}

const quickFill = (username: string, password: string) => {
  form.username = username
  form.password = password
}
</script>

<template>
  <div class="mx-auto flex max-w-md flex-col items-stretch gap-6 py-10 sm:py-14">
    <div class="surface-panel overflow-hidden rounded-2xl">
      <div class="hero-gradient px-7 py-7 text-white">
        <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">Internal Login</p>
        <h1 class="mt-2 text-2xl font-extrabold tracking-tight">内部账号登录</h1>
        <p class="mt-2 text-[13px] leading-6 text-white/85">
          销售 / 运营管理者登录后进入对应工作台；访客无需登录即可使用前台选型与诊断。
        </p>
      </div>

      <div class="p-7">
        <form class="grid gap-5" @submit.prevent="submit">
          <div class="grid gap-2">
            <UiLabel>账号</UiLabel>
            <UiInput v-model="form.username" data-testid="login-username" placeholder="如 demo01 / sales01 / admin01" />
          </div>
          <div class="grid gap-2">
            <UiLabel>密码</UiLabel>
            <UiInput v-model="form.password" type="password" data-testid="login-password" placeholder="请输入密码" />
          </div>
          <p v-if="error" data-testid="login-error" class="text-sm font-semibold text-red-600">{{ error }}</p>
          <UiButton type="submit" data-testid="login-submit" :disabled="submitting">
            {{ submitting ? '登录中...' : '登录' }}
          </UiButton>
        </form>

        <div class="mt-6 border-t border-slate-100 pt-5">
          <p class="text-eyebrow">内部验证版 · 预置体验账号</p>
          <div class="mt-3 grid gap-2">
            <button
              type="button"
              class="micro-transition flex items-center justify-between gap-3 rounded-lg border border-[rgb(var(--brand-soft-border))] bg-[rgb(var(--brand-soft))] p-3 text-left text-sm hover:border-[rgb(var(--brand))]"
              @click="quickFill('demo01', 'demo01')"
            >
              <span class="min-w-0">
                <span class="flex items-center gap-1.5 font-bold text-[rgb(var(--brand-strong))]">
                  <i class="ri-shield-star-line" />全局演示账号
                  <span class="rounded-full bg-[rgb(var(--brand))] px-1.5 py-0.5 text-[10px] font-bold text-white">推荐</span>
                </span>
                <span class="mt-0.5 block text-[12px] text-slate-500">demo01 / demo01 · 贯通全部角色，可走完 1–7 完整链路</span>
              </span>
              <i class="ri-arrow-right-up-line text-[rgb(var(--brand))]" />
            </button>
            <button
              type="button"
              class="micro-transition flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-left text-sm hover:border-[rgb(var(--brand))]"
              @click="quickFill('sales01', 'sales01')"
            >
              <span><span class="font-bold text-slate-900">销售</span> · sales01 / sales01</span>
              <i class="ri-arrow-right-up-line text-slate-400" />
            </button>
            <button
              type="button"
              class="micro-transition flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-left text-sm hover:border-[rgb(var(--brand))]"
              @click="quickFill('admin01', 'admin01')"
            >
              <span><span class="font-bold text-slate-900">运营 / 管理者</span> · admin01 / admin01</span>
              <i class="ri-arrow-right-up-line text-slate-400" />
            </button>
          </div>
          <p class="mt-3 text-[12px] leading-5 text-slate-400">提示：右下角「视角切换器」可在不登录的情况下，快速预览不同角色看到的界面（仅内部验证版）。</p>
        </div>
      </div>
    </div>
  </div>
</template>
