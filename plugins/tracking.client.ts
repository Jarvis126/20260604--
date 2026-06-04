import type { LeadSource } from '~/types/lead'

const firstString = (value: unknown): string | undefined => {
  if (Array.isArray(value)) return value[0] ? String(value[0]) : undefined
  return value ? String(value) : undefined
}

/**
 * 阶段 4B：自动埋点。落地即捕获来源（utm / referrer），并在每次路由变化上报 page_view / scenario_view。
 */
export default defineNuxtPlugin(() => {
  const { track, source } = useTracking()
  const router = useRouter()
  const route = useRoute()

  const query = route.query
  const captured: LeadSource = {
    referrer: document.referrer || undefined,
    utmSource: firstString(query.utm_source),
    utmMedium: firstString(query.utm_medium),
    utmCampaign: firstString(query.utm_campaign),
    keyword: firstString(query.utm_term) ?? firstString(query.keyword) ?? firstString(query.q),
    channel: firstString(query.utm_source) ?? (document.referrer ? 'referral' : 'direct'),
  }
  source.value = captured

  const scenarioKeyOf = (path: string) =>
    path.startsWith('/scenarios/') ? path.split('/').filter(Boolean).pop() : undefined

  const report = (path: string) => {
    const scenarioKey = scenarioKeyOf(path)
    track(scenarioKey ? 'scenario_view' : 'page_view', { page: path, scenarioKey })
  }

  // 首屏（hydration 后）补一次，再监听后续导航
  report(route.path)
  router.afterEach((to) => report(to.path))
})
