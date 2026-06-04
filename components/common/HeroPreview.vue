<script setup lang="ts">
type PreviewVariant =
  | 'tiktok'
  | 'crawler'
  | 'domestic-enterprise'
  | 'selection'
  | 'diagnosis'
  | 'sales'
  | 'dashboard'
  | 'result'
  | 'lead'
  | 'default'

const props = withDefaults(
  defineProps<{
    variant?: PreviewVariant
    label?: string
    metric?: string
    caption?: string
    compact?: boolean
  }>(),
  {
    variant: 'default',
    label: '',
    metric: '',
    caption: '',
    compact: false,
  },
)

const content = computed(() => {
  const map: Record<PreviewVariant, { label: string; metric: string; caption: string; icon: string }> = {
    tiktok: {
      label: 'Cross-border stability',
      metric: 'SEA',
      caption: '账号地区一致性、住宅 IP 稳定性与风控风险预判',
      icon: 'ri-global-line',
    },
    crawler: {
      label: 'API tunnel routing',
      metric: '429',
      caption: '并发请求、轮换策略、隧道代理与失败重试路径',
      icon: 'ri-code-box-line',
    },
    'domestic-enterprise': {
      label: 'Province-level routing',
      metric: 'CN',
      caption: '指定省市、运营商与企业级稳定代理方案匹配',
      icon: 'ri-building-4-line',
    },
    selection: {
      label: 'Questionnaire logic',
      metric: '7Q',
      caption: '场景、地区、接入方式、规模与预算共同驱动推荐',
      icon: 'ri-node-tree',
    },
    result: {
      label: 'Recommendation engine',
      metric: 'A+',
      caption: '首选、备选、不推荐、风险提醒与销售话术同步生成',
      icon: 'ri-git-merge-line',
    },
    lead: {
      label: 'Lead handoff',
      metric: 'ID',
      caption: '联系人、推荐摘要和意向等级进入本地销售线索队列',
      icon: 'ri-user-received-2-line',
    },
    diagnosis: {
      label: 'Access diagnosis',
      metric: '5T',
      caption: 'API、白名单、账密、地区和延迟五类问题快速定位',
      icon: 'ri-stethoscope-line',
    },
    sales: {
      label: 'Sales workspace',
      metric: 'CRM',
      caption: '线索列表、客户画像、推荐方案与跟进话术集中处理',
      icon: 'ri-customer-service-2-line',
    },
    dashboard: {
      label: 'Decision cockpit',
      metric: 'KPI',
      caption: '真实线索、意向分布、场景表现和诊断问题复盘',
      icon: 'ri-dashboard-3-line',
    },
    default: {
      label: 'Agent IP SaaS',
      metric: 'MVP',
      caption: '用轻量数据闭环验证多品牌代理成交链路',
      icon: 'ri-line-chart-line',
    },
  }

  const current = map[props.variant]
  return {
    label: props.label || current.label,
    metric: props.metric || current.metric,
    caption: props.caption || current.caption,
    icon: current.icon,
  }
})

const bars = computed(() => {
  if (props.variant === 'crawler') return [52, 78, 45, 88, 64, 92, 73]
  if (props.variant === 'domestic-enterprise') return [48, 58, 72, 66, 82, 76, 90]
  if (props.variant === 'dashboard') return [88, 70, 56, 42, 36, 28, 18]
  return [46, 66, 40, 76, 58, 84, 68]
})

const nodes = [
  { x: 86, y: 84 },
  { x: 168, y: 46 },
  { x: 250, y: 96 },
  { x: 338, y: 55 },
  { x: 430, y: 105 },
]
</script>

<template>
  <div
    class="relative overflow-hidden rounded-2xl border shadow-xl shadow-blue-950/20"
    :class="compact
      ? 'border-blue-100 bg-white/86 p-4'
      : 'border-white/25 bg-white/96 p-5 backdrop-blur'"
  >
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_10%,rgba(43,90,237,0.12),transparent_36%),linear-gradient(180deg,rgba(255,255,255,0.96),rgba(242,247,255,0.92))]" />
    <div class="relative">
      <div class="mb-5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 text-[12px] font-semibold text-slate-400">
          <span class="size-2.5 rounded-full bg-rose-300" />
          <span class="size-2.5 rounded-full bg-amber-300" />
          <span class="size-2.5 rounded-full bg-emerald-300" />
          <i class="ri-global-line ml-2" />
          demo.console
        </div>
        <span class="flex size-10 items-center justify-center rounded-xl bg-[rgb(var(--brand-soft))] text-[rgb(var(--brand))]">
          <i :class="content.icon" class="text-xl" />
        </span>
      </div>

      <div class="flex items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[rgb(var(--brand))]">{{ content.label }}</p>
          <p class="font-num mt-1 text-[2.9rem] leading-none text-slate-950">{{ content.metric }}</p>
        </div>
        <div class="hidden rounded-full border border-blue-100 bg-white px-3 py-1 text-[11px] font-semibold text-[rgb(var(--brand-strong))] sm:block">
          live rules
        </div>
      </div>

      <svg
        class="w-full"
        :class="compact ? 'mt-3 h-36' : 'mt-4 h-48'"
        viewBox="0 0 520 210"
        role="img"
        :aria-label="content.caption"
      >
        <defs>
          <linearGradient id="previewBlue" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="#2b5aed" />
            <stop offset="100%" stop-color="#b9cbff" />
          </linearGradient>
          <linearGradient id="previewCyan" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stop-color="#5fe1ff" />
            <stop offset="100%" stop-color="#2b5aed" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="12" stdDeviation="12" flood-color="#1d39b0" flood-opacity="0.16" />
          </filter>
        </defs>

        <template v-if="variant === 'tiktok'">
          <path d="M72 128 C154 42 288 44 408 132" fill="none" stroke="#c7d8ff" stroke-width="12" stroke-linecap="round" />
          <path d="M82 128 C160 68 286 66 398 132" fill="none" stroke="url(#previewCyan)" stroke-width="4" stroke-linecap="round" />
          <g v-for="node in nodes" :key="`${node.x}-${node.y}`">
            <circle :cx="node.x" :cy="node.y" r="13" fill="#ffffff" stroke="#9db8ff" stroke-width="2" />
            <circle :cx="node.x" :cy="node.y" r="5" fill="#2b5aed" />
          </g>
          <rect x="292" y="34" width="116" height="142" rx="18" fill="#ffffff" stroke="#d1e0ff" filter="url(#softShadow)" />
          <rect x="310" y="54" width="78" height="10" rx="5" fill="#dbe7ff" />
          <rect x="310" y="78" width="48" height="48" rx="14" fill="url(#previewBlue)" />
          <rect x="366" y="80" width="26" height="8" rx="4" fill="#b7c8ff" />
          <rect x="366" y="98" width="32" height="8" rx="4" fill="#dbe7ff" />
          <rect x="310" y="140" width="74" height="9" rx="4.5" fill="#edf3ff" />
        </template>

        <template v-else-if="variant === 'crawler'">
          <rect x="54" y="42" width="138" height="104" rx="16" fill="#ffffff" stroke="#d1e0ff" filter="url(#softShadow)" />
          <rect x="76" y="68" width="72" height="9" rx="4.5" fill="#2b5aed" />
          <rect x="76" y="90" width="94" height="9" rx="4.5" fill="#dbe7ff" />
          <rect x="76" y="112" width="58" height="9" rx="4.5" fill="#b7c8ff" />
          <path d="M194 94 H308" stroke="#2b5aed" stroke-width="10" stroke-linecap="round" />
          <path d="M194 118 H360" stroke="#79dcff" stroke-width="10" stroke-linecap="round" />
          <path d="M318 70 H424" stroke="#b7c8ff" stroke-width="10" stroke-linecap="round" />
          <circle cx="308" cy="94" r="22" fill="#ffffff" stroke="#2b5aed" stroke-width="3" />
          <circle cx="360" cy="118" r="22" fill="#ffffff" stroke="#5fe1ff" stroke-width="3" />
          <rect x="398" y="44" width="74" height="92" rx="16" fill="#eef3ff" stroke="#d1e0ff" />
          <path d="M420 78 l13 13 28 -32" fill="none" stroke="#2b5aed" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
        </template>

        <template v-else-if="variant === 'domestic-enterprise'">
          <path d="M108 132 C152 62 270 36 404 94 C378 136 278 170 174 156 Z" fill="#eef3ff" stroke="#b7c8ff" stroke-width="2" />
          <path d="M148 126 C202 100 276 92 360 112" fill="none" stroke="#2b5aed" stroke-width="4" stroke-linecap="round" />
          <g v-for="node in nodes" :key="`cn-${node.x}`">
            <path :d="`M${node.x} ${node.y + 38} c0 -12 18 -12 18 0 c0 12 -9 20 -9 20 s-9 -8 -9 -20`" fill="#ffffff" stroke="#2b5aed" stroke-width="2" />
            <circle :cx="node.x + 9" :cy="node.y + 38" r="4" fill="#2b5aed" />
          </g>
          <rect x="324" y="48" width="110" height="106" rx="16" fill="#ffffff" stroke="#d1e0ff" filter="url(#softShadow)" />
          <rect x="348" y="78" width="62" height="54" rx="10" fill="url(#previewBlue)" />
          <path d="M360 96 h37 M360 112 h25" stroke="#ffffff" stroke-width="6" stroke-linecap="round" />
        </template>

        <template v-else>
          <g class="origin-center">
            <rect
              v-for="(bar, i) in bars"
              :key="i"
              :x="54 + i * 64"
              :y="142 - bar"
              width="42"
              :height="bar"
              rx="6"
              fill="url(#previewBlue)"
            />
          </g>
          <path d="M50 164 H486" stroke="#e5ecff" stroke-width="3" />
          <path d="M80 54 C166 18 272 42 354 78 S444 132 488 92" fill="none" stroke="url(#previewCyan)" stroke-width="5" stroke-linecap="round" />
          <circle cx="80" cy="54" r="9" fill="#ffffff" stroke="#2b5aed" stroke-width="3" />
          <circle cx="354" cy="78" r="9" fill="#ffffff" stroke="#2b5aed" stroke-width="3" />
          <circle cx="488" cy="92" r="9" fill="#ffffff" stroke="#2b5aed" stroke-width="3" />
        </template>
      </svg>

      <p class="mt-1 text-[12px] leading-5 text-slate-500">{{ content.caption }}</p>
    </div>
  </div>
</template>
