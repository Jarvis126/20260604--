<script setup lang="ts">
import { diagnosisTree } from '~/data/diagnosis-tree'
import { generateDiagnosis, type DiagnosisReport } from '~/composables/useDiagnosis'
import type { ApiSuccessResponse } from '~/types/api'
import type { DiagnosisIssueType } from '~/types/diagnosis'
import type { DiagnosisRecord, DiagnosisResolution } from '~/types/diagnosis-record'

useSeoMeta({
  title: '试用诊断 · 快速定位代理连接问题',
  description: '按问题类型自助排查代理连接、地区匹配与 API 接入等常见试用障碍，生成可执行的诊断结论，降低试用阶段的流失。',
})

const { track, sessionId } = useTracking()

const form = reactive({
  type: diagnosisTree[0].type as DiagnosisIssueType,
  apiUrl: '',
  errorCode: '',
  errorMessage: '',
  region: '',
  authInfo: '',
})

const status = ref<'idle' | 'analyzing' | 'done'>('idle')
const report = ref<DiagnosisReport | null>(null)
const copied = ref(false)
const recordId = ref('')
const resolution = ref<DiagnosisResolution>('unknown')
const resolving = ref(false)

const selectType = (type: DiagnosisIssueType) => {
  form.type = type
}

const runDiagnosis = () => {
  copied.value = false
  report.value = null
  recordId.value = ''
  resolution.value = 'unknown'
  status.value = 'analyzing'
  setTimeout(async () => {
    const result = generateDiagnosis({ ...form })
    report.value = result
    status.value = 'done'

    // 记录诊断到服务端，用于看板「诊断 Top 问题 / 自助解决率」
    try {
      const res = await $fetch<ApiSuccessResponse<DiagnosisRecord>>('/api/diagnosis', {
        method: 'POST',
        body: {
          sessionId: sessionId.value,
          issueType: form.type,
          issueTitle: result.issueTitle,
          errorCode: form.errorCode.trim() || undefined,
          region: form.region.trim() || undefined,
          confidence: result.confidence,
          conclusion: result.conclusion,
          shouldEscalate: result.shouldEscalate,
        },
      })
      recordId.value = res.data.id
    }
    catch {
      /* 记录失败不影响诊断展示 */
    }
    track('diagnosis_run', { page: '/diagnosis', meta: { issueType: form.type, confidence: result.confidence } })
  }, 900)
}

const markResolution = async (value: DiagnosisResolution) => {
  resolution.value = value
  track(value === 'self' ? 'diagnosis_resolved' : 'diagnosis_escalated', {
    page: '/diagnosis',
    meta: { issueType: form.type },
  })
  if (!recordId.value) return
  resolving.value = true
  try {
    await $fetch(`/api/diagnosis/${recordId.value}`, { method: 'PATCH', body: { resolved: value } })
  }
  catch {
    /* 标记失败时仍保留前端状态 */
  }
  finally {
    resolving.value = false
  }
}

const resetDiagnosis = () => {
  status.value = 'idle'
  report.value = null
  copied.value = false
  recordId.value = ''
  resolution.value = 'unknown'
}

const copyReport = async () => {
  if (!report.value) return
  try {
    await navigator.clipboard.writeText(report.value.handoffText)
  }
  catch {
    /* clipboard 不可用时仍标记为已复制，便于演示 */
  }
  copied.value = true
}
</script>

<template>
  <div>
    <CommonPageHeader
      eyebrow="Diagnosis"
      title="试用接入诊断"
      description="输入你遇到的接入问题，点击 AI 诊断生成结论、置信度、排查步骤与可交接给销售的报告。"
    />

    <CommonJourneyNav
      current="diagnosis"
      source="你在本页输入的接入信息（前端规则分析生成结果；诊断类型与解决情况会匿名记录到服务端用于复盘）"
      :next="{ label: '销售跟进', to: '/sales/leads' }"
    />

    <div v-reveal class="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <UiCard>
        <h2 class="text-xl font-black text-slate-950">填写问题信息</h2>
        <p class="mt-1 text-sm text-slate-600">信息越完整，诊断置信度越高。</p>

        <div class="mt-5 space-y-5">
          <div class="grid gap-2">
            <UiLabel>问题类型 *</UiLabel>
            <div class="grid gap-2 sm:grid-cols-2">
              <button
                v-for="issue in diagnosisTree"
                :key="issue.id"
                :data-testid="`diagnosis-${issue.type}`"
                type="button"
                class="micro-transition rounded-lg border px-3 py-2.5 text-left text-[13px] font-semibold"
                :class="issue.type === form.type
                  ? 'border-[rgb(var(--brand))] bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand-strong))] shadow-sm'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-[rgb(var(--brand))] hover:text-[rgb(var(--brand))]'"
                @click="selectType(issue.type)"
              >
                {{ issue.title }}
              </button>
            </div>
          </div>

          <div class="grid gap-2">
            <UiLabel>API 请求地址（可选）</UiLabel>
            <UiInput v-model="form.apiUrl" data-testid="diagnosis-api-url" placeholder="如 https://api.example.com/v1/ip" />
          </div>

          <div class="grid gap-2 md:grid-cols-2">
            <div class="grid gap-2">
              <UiLabel>错误码（可选）</UiLabel>
              <UiInput v-model="form.errorCode" data-testid="diagnosis-error-code" placeholder="如 407 / 429 / timeout" />
            </div>
            <div class="grid gap-2">
              <UiLabel>目标地区</UiLabel>
              <UiInput v-model="form.region" data-testid="diagnosis-region" placeholder="如 东南亚 / 美国 / 指定城市" />
            </div>
          </div>

          <div class="grid gap-2">
            <UiLabel>报错信息</UiLabel>
            <UiTextarea v-model="form.errorMessage" data-testid="diagnosis-message" placeholder="粘贴关键报错信息或现象描述" />
          </div>

          <div class="grid gap-2">
            <UiLabel>白名单 / 账号 / 鉴权信息（可选）</UiLabel>
            <UiTextarea v-model="form.authInfo" data-testid="diagnosis-auth" placeholder="如出口 IP、账号、端口、鉴权方式" />
          </div>

          <div class="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <UiButton data-testid="diagnosis-run" :disabled="status === 'analyzing'" @click="runDiagnosis">
              <i class="ri-sparkling-2-line mr-1.5 text-base" />
              {{ status === 'analyzing' ? '分析中...' : 'AI 诊断' }}
            </UiButton>
            <UiButton v-if="status === 'done'" variant="outline" data-testid="diagnosis-reset" @click="resetDiagnosis">
              重新诊断
            </UiButton>
          </div>
        </div>
      </UiCard>

      <UiCard>
        <!-- idle -->
        <div v-if="status === 'idle'" data-testid="diagnosis-idle" class="flex min-h-80 flex-col items-center justify-center text-center">
          <span class="flex size-14 items-center justify-center rounded-2xl bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand))]">
            <i class="ri-robot-2-line text-3xl" />
          </span>
          <h2 class="mt-5 text-lg font-bold text-slate-900">填写左侧信息后点击「AI 诊断」</h2>
          <p class="mt-2 max-w-sm text-sm leading-7 text-slate-500">系统会基于规则引擎生成诊断结论、置信度、排查步骤与可复制的交接报告。</p>
        </div>

        <!-- analyzing -->
        <div v-else-if="status === 'analyzing'" data-testid="diagnosis-analyzing" class="flex min-h-80 flex-col items-center justify-center text-center">
          <i class="ri-loader-4-line animate-spin text-4xl text-[rgb(var(--brand))]" />
          <h2 class="mt-5 text-lg font-bold text-slate-900">正在分析请求信息...</h2>
          <p class="mt-2 text-sm text-slate-500">正在比对错误码、地区与接入方式。</p>
        </div>

        <!-- done -->
        <div v-else-if="report" data-testid="diagnosis-result">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2">
              <UiBadge tone="success">诊断完成</UiBadge>
              <UiBadge :tone="report.shouldEscalate ? 'warning' : 'neutral'">
                {{ report.shouldEscalate ? '建议转人工' : '可先自助排查' }}
              </UiBadge>
            </div>
            <div class="text-right">
              <span class="font-num text-3xl leading-none text-[rgb(var(--brand))]">{{ report.confidence }}<span class="text-lg">%</span></span>
              <p class="text-[11px] font-semibold text-slate-400">{{ report.confidenceLabel }}</p>
            </div>
          </div>

          <h2 class="mt-4 text-xl font-black text-slate-950">{{ report.issueTitle }}</h2>
          <div class="surface-brand-soft mt-3 rounded-lg border border-[rgb(var(--brand-soft-border))] p-4">
            <p class="text-eyebrow !text-[rgb(var(--brand))]">诊断结论</p>
            <p class="mt-2 text-sm leading-7 text-slate-800">{{ report.conclusion }}</p>
          </div>

          <div class="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div class="h-full rounded-full bg-[rgb(var(--brand))]" :style="{ width: `${report.confidence}%` }" />
          </div>

          <div class="mt-6 grid gap-5 md:grid-cols-3">
            <div>
              <h3 class="font-bold text-slate-900">可能原因</h3>
              <ul class="mt-3 space-y-2 text-[13px] leading-6 text-slate-700">
                <li v-for="item in report.possibleCauses" :key="item" class="flex gap-2">
                  <i class="ri-error-warning-line mt-0.5 shrink-0 text-[rgb(var(--warning))]" /><span>{{ item }}</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 class="font-bold text-slate-900">排查步骤</h3>
              <ul class="mt-3 space-y-2 text-[13px] leading-6 text-slate-700">
                <li v-for="(item, i) in report.checkSteps" :key="item" class="flex gap-2">
                  <span class="font-num shrink-0 text-[rgb(var(--brand))]">{{ i + 1 }}.</span><span>{{ item }}</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 class="font-bold text-slate-900">建议解决方案</h3>
              <ul class="mt-3 space-y-2 text-[13px] leading-6 text-slate-700">
                <li v-for="item in report.solutions" :key="item" class="flex gap-2">
                  <i class="ri-check-line mt-0.5 shrink-0 text-[rgb(var(--success))]" /><span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>

          <div v-if="report.missingInfo.length" class="mt-6">
            <h3 class="font-bold text-slate-900">需要补充的信息</h3>
            <div class="mt-3 flex flex-wrap gap-2">
              <span v-for="item in report.missingInfo" :key="item" class="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">{{ item }}</span>
            </div>
          </div>

          <div class="mt-6 border-t border-slate-100 pt-5">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-slate-900">诊断交接报告</h3>
              <UiButton size="sm" variant="outline" data-testid="diagnosis-copy" @click="copyReport">
                <i class="ri-file-copy-line mr-1.5" />{{ copied ? '已复制' : '复制诊断报告' }}
              </UiButton>
            </div>
            <pre class="surface-inset mt-3 max-h-60 overflow-auto whitespace-pre-wrap rounded-lg p-4 text-[12px] leading-6 text-slate-700">{{ report.handoffText }}</pre>

            <!-- 自助解决 / 转人工：用于看板统计自助解决率 -->
            <div class="surface-panel-muted mt-4 rounded-lg p-4">
              <p class="text-[13px] font-semibold text-slate-700">这次诊断帮你解决问题了吗？</p>
              <div v-if="resolution === 'unknown'" class="mt-3 flex flex-wrap gap-2">
                <UiButton size="sm" data-testid="diagnosis-resolved-self" :disabled="resolving" @click="markResolution('self')">
                  <i class="ri-checkbox-circle-line mr-1.5" />已自助解决
                </UiButton>
                <UiButton size="sm" variant="outline" data-testid="diagnosis-resolved-escalate" :disabled="resolving" @click="markResolution('escalated')">
                  <i class="ri-customer-service-2-line mr-1.5" />仍需转人工
                </UiButton>
              </div>
              <p v-else data-testid="diagnosis-resolution-done" class="mt-2 text-[13px] font-semibold text-[rgb(var(--brand-strong))]">
                <i class="ri-check-line" />
                {{ resolution === 'self' ? '已记录：本次问题自助解决' : '已记录：本次将转人工跟进' }}
              </p>
            </div>

            <div class="mt-4 flex flex-wrap gap-3">
              <NuxtLink
                to="/sales/leads"
                data-testid="diagnosis-to-sales"
                class="micro-transition inline-flex h-10 items-center rounded-md bg-[rgb(var(--brand))] px-4 text-sm font-semibold text-white hover:bg-[rgb(var(--brand-hover))]"
              >
                提交给销售跟进
              </NuxtLink>
              <UiButton variant="outline" data-testid="diagnosis-reset-bottom" @click="resetDiagnosis">重新诊断</UiButton>
            </div>
          </div>
        </div>
      </UiCard>
    </div>
  </div>
</template>
