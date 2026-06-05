import { selectionQuestions } from '~/data/selection-questions'
import { sceneRulePacks } from '~/data/recommendation-rules'
import type { SceneKey } from '~/data/recommendation-rules'
import type { RecommendationResult } from '~/types/recommendation'
import type { LeadLevel, RecommendationPlan, SalesScriptPreview } from '~/types/recommendation'
import type { SelectionAnswers, SelectionSession } from '~/types/selection'

export const scenarioLabels: Record<string, string> = {
  tiktok: '跨境电商 / TikTok',
  crawler: '爬虫 / 数据采集',
  'domestic-enterprise': '国内稳定代理 / 企业客户',
  other: '其他',
}

const createSessionId = () => `selection-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const createEmptySelectionSession = (): SelectionSession => ({
  id: createSessionId(),
  answers: {},
  currentStep: 1,
  isCompleted: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

const createPlan = (input: RecommendationPlan): RecommendationPlan => input

const resolveLeadLevel = (answers: SelectionAnswers): LeadLevel => {
  if (
    ['批量使用', '企业级使用'].includes(answers.usageScale ?? '')
    && ['稳定优先，可接受较高预算', '企业定制'].includes(answers.budgetPreference ?? '')
  ) {
    return 'high'
  }

  if (['批量使用', '企业级使用'].includes(answers.usageScale ?? '') || answers.accessMethod === 'API 提取') {
    return 'medium'
  }

  return 'low'
}

const buildSalesScript = (
  scenario: string,
  region: string,
  primaryPlan: RecommendationPlan,
  reasons: string[],
): SalesScriptPreview => ({
  wechat: `您好，结合您当前的${scenario}需求，我们建议先测试 ${primaryPlan.brandName} 的${primaryPlan.productName}，重点验证 ${region} 资源的稳定性与账号存活率。`,
  phone: `电话沟通时优先确认地区、接入方式、使用规模，并围绕这几个判断依据展开：${reasons.slice(0, 2).join('、')}。`,
  email: `建议先以「${primaryPlan.packageSuggestion}」启动小规模测试，确认成功率和延迟后再扩容到正式套餐。价格与试用额度以销售确认为准。`,
})

const resolveSceneKey = (scenario?: string): SceneKey => {
  if (scenario === 'tiktok' || scenario === 'crawler' || scenario === 'domestic-enterprise') {
    return scenario
  }
  return 'other'
}

export const generateRecommendation = (
  answers: SelectionAnswers,
  selectionSessionId?: string,
): RecommendationResult => {
  const scenario = scenarioLabels[answers.scenario ?? 'other'] ?? '其他'
  const region = answers.region ?? '待确认地区'
  const priority = answers.priority ?? '待确认优先项'
  const usageScale = answers.usageScale ?? '先测试'
  const budget = answers.budgetPreference ?? ''
  const ipUsage = answers.ipUsage ?? ''
  const trialExperience = answers.trialExperience ?? ''
  const leadLevel = resolveLeadLevel(answers)
  const createdAt = new Date().toISOString()

  const sceneKey = resolveSceneKey(answers.scenario)
  const pack = sceneRulePacks[sceneKey]

  let primaryPlan: RecommendationPlan
  let alternativePlan: RecommendationPlan
  let notRecommendedPlan: RecommendationResult['notRecommendedPlan']
  let reasons: string[]
  let riskTips: string[]
  let trialSuggestion: string
  let conflictNote = ''

  if (sceneKey === 'tiktok') {
    primaryPlan = createPlan({
      brandName: 'IPIPGO',
      productName: 'TikTok 专线 / 独享静态',
      productType: '海外原生住宅 / 独享静态',
      packageSuggestion: `${region} 小规模独享静态稳定性测试包`,
      description: '面向 TikTok 直播、多账号运营，提供长期一致的海外原生住宅 IP。',
      priceHint: null,
      confidence: 'medium',
    })
    alternativePlan = createPlan({
      brandName: 'LoongProxy',
      productName: '优质静态 ISP',
      productType: '海外静态住宅 ISP',
      packageSuggestion: '跨境电商店铺防关联长期固定 IP 包',
      description: '适合跨境电商店铺防关联、需要长期固定本土 ISP 身份的账号。',
      priceHint: null,
      confidence: 'medium',
    })
    notRecommendedPlan = {
      productType: '神龙IP 动态高级套餐',
      reason: '偏国内换 IP / 网络加速软件，不适合海外 TikTok 账号长期稳定运营。',
    }
    reasons = ['场景属于 TikTok / 跨境账号运营', `目标地区为 ${region}`, '账号稳定性比低价更重要，需长期一致的原生住宅 IP', '适合先小规模测试再批量扩展']
    riskTips = ['试用前确认目标国家 / 城市资源是否可用', '延迟与账号存活率需要实测', '海外产品仅适合境外环境使用', '价格与套餐需销售最终确认']
    trialSuggestion = '先开少量独享静态 / 专线资源验证账号存活率，再按账号数量扩容。'
    if (ipUsage === 'rotate') {
      conflictNote = '你选择了「自动轮换大量 IP」，但 TikTok 多账号运营需要长期固定的原生住宅 IP。频繁轮换会增加账号关联风险，建议改用独享静态 / 专线。'
    }
    else if (budget === '低成本测试' && !['稳定性优先', '长期固定'].includes(priority)) {
      conflictNote = '你选择了「低成本测试」，但 TikTok 多账号运营对账号稳定性要求较高。系统建议先做小规模稳定性验证，不建议直接上低价动态代理。'
    }
  }
  else if (sceneKey === 'crawler') {
    const wantStructured = priority === '纯净度' || answers.technicalAbility === '技术团队接入'
    primaryPlan = createPlan({
      brandName: '神龙海外代理',
      productName: '海外动态住宅代理',
      productType: '动态住宅 / 按流量计费',
      packageSuggestion: 'API 批量调用 + 并发压测包',
      description: '海外动态住宅 IP 池大、支持高并发轮换，适合大规模采集任务。',
      priceHint: null,
      confidence: 'medium',
    })
    alternativePlan = wantStructured
      ? createPlan({
          brandName: '光络云',
          productName: 'SERP API / 网页爬取',
          productType: '结构化采集 API',
          packageSuggestion: '搜索结果结构化采集测试包',
          description: '直接返回结构化数据，适合搜索类、需要解析结果的采集场景。',
          priceHint: null,
          confidence: 'medium',
        })
      : createPlan({
          brandName: '神龙HTTP',
          productName: '国内短效动态',
          productType: '国内动态 / 按 IP 计费',
          packageSuggestion: '国内高频轮换低成本测试包',
          description: '国内短效动态单价低，适合国内高频轮换采集。',
          priceHint: '0.0023 元 / IP 起（官网示例，需销售确认）',
          confidence: 'low',
        })
    notRecommendedPlan = {
      productType: '长期固定静态 IP / 静态 ISP',
      reason: '不适合高频轮换的采集任务，容易被限频且成本不划算。',
    }
    reasons = ['场景为爬虫 / 数据采集', `使用规模为 ${usageScale}`, '需要高频轮换与高并发能力', '按流量 / IP 数计费更贴合采集成本']
    riskTips = ['先确认目标站限频策略', '压测时逐步提升并发，记录失败率与错误码', '区分国内 / 海外目标以匹配资源', '并发上限与计费方式需销售确认']
    trialSuggestion = '先做 API 稳定性和并发压测，确认成功率后再确定轮换策略与正式套餐。'
  }
  else if (sceneKey === 'domestic-enterprise') {
    primaryPlan = createPlan({
      brandName: '神龙HTTP',
      productName: '固定 IP / 企业定制资源池',
      productType: '国内静态 / 可指定城市',
      packageSuggestion: '指定省市稳定性验证包',
      description: '固定 IP 可用率高、可指定城市 / 运营商，支持企业定制资源池。',
      priceHint: null,
      confidence: 'medium',
    })
    alternativePlan = createPlan({
      brandName: '天启HTTP',
      productName: '企业独享套餐',
      productType: '国内独享 / 高可用',
      packageSuggestion: '企业独享带宽测试包',
      description: '独享带宽、可用率高，适合对稳定性要求严格的企业客户。',
      priceHint: null,
      confidence: 'medium',
    })
    notRecommendedPlan = {
      productType: '海外住宅代理（神龙海外 / LoongProxy）',
      reason: '为境外资源，地区不匹配国内企业需求。',
    }
    reasons = ['属于国内稳定代理 / 企业客户场景', `地区需求为 ${region}`, '偏向长期稳定与指定省市 / 运营商', '企业级常需 SLA、发票与合同']
    riskTips = ['提交前补充具体省市和运营商要求', '企业方案需提前确认资源库存', '并发与带宽需求需明确', '建议销售优先确认 SLA 指标']
    trialSuggestion = '先按指定省市开通验证包，确认可用率与资源覆盖，再推进企业级扩容。'
  }
  else {
    primaryPlan = createPlan({
      brandName: '待销售确认',
      productName: '需求澄清后再定方案',
      productType: '待澄清',
      packageSuggestion: '先提交线索 + 销售协助澄清需求',
      description: '当前问卷信息不足以收敛到具体品牌，建议由销售协助二次澄清。',
      priceHint: null,
      confidence: 'low',
    })
    alternativePlan = createPlan({
      brandName: '待销售确认',
      productName: '场景补充方案',
      productType: '待澄清',
      packageSuggestion: '按场景再细分的补充测试包',
      description: '在进一步确认地区、规模和接入方式后再收敛方案。',
      priceHint: null,
      confidence: 'low',
    })
    notRecommendedPlan = {
      productType: '与目标地区不匹配的代理资源',
      reason: '当前信息不足，先避免明显错配的测试方向。',
    }
    reasons = ['当前问卷信息还不够聚焦', `已识别的主要场景为 ${scenario}`, `当前关注点是 ${priority}`]
    riskTips = ['建议补充更明确的地区和使用规模', '先小规模试用验证关键指标', '销售需要继续确认接入方式和预算']
    trialSuggestion = '建议先提交线索，由销售协助完成二次需求澄清。'
  }

  if (trialExperience && trialExperience !== '还没试过') {
    riskTips = [...riskTips, `客户已有「${trialExperience}」试用失败经历，需销售优先排查后再推进。`]
  }

  return {
    id: `recommendation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    selectionSessionId,
    primaryPlan,
    alternativePlan,
    notRecommendedPlan,
    reasons,
    riskTips,
    trialSuggestion,
    salesScript: buildSalesScript(scenario, region, primaryPlan, reasons),
    leadLevel,
    createdAt,
    brandComparison: pack.brandComparison,
    salesRouting: pack.salesRouting,
    confirmQuestions: pack.confirmQuestions,
    confidence: pack.confidence,
    needHumanReview: true,
    conflictNote,
    helpDocUrl: pack.helpDocUrl,
  }
}

export const useSelectionFlow = () => {
  const session = useState<SelectionSession>('selection-session', createEmptySelectionSession)
  const recommendation = useState<RecommendationResult | null>('selection-recommendation', () => null)

  const requiredQuestionIds = selectionQuestions.filter((question) => question.required).map((question) => question.id)
  const completedCount = computed(() => Object.keys(session.value.answers).length)
  const isComplete = computed(() => requiredQuestionIds.every((questionId) => Boolean(session.value.answers[questionId as keyof SelectionAnswers])))

  const touchSession = () => {
    session.value = {
      ...session.value,
      updatedAt: new Date().toISOString(),
    }
  }

  const setAnswer = (questionId: string, value: string) => {
    session.value = {
      ...session.value,
      answers: {
        ...session.value.answers,
        [questionId]: value,
      },
      updatedAt: new Date().toISOString(),
    }
  }

  const setCurrentStep = (step: number) => {
    session.value = {
      ...session.value,
      currentStep: Math.min(Math.max(step, 1), selectionQuestions.length),
      updatedAt: new Date().toISOString(),
    }
  }

  const resetSelection = () => {
    session.value = createEmptySelectionSession()
    recommendation.value = null
  }

  const ensureRecommendation = () => {
    if (!isComplete.value) {
      return null
    }

    if (!recommendation.value || recommendation.value.selectionSessionId !== session.value.id) {
      recommendation.value = generateRecommendation(session.value.answers, session.value.id)
    }

    return recommendation.value
  }

  const completeSelection = () => {
    session.value = {
      ...session.value,
      isCompleted: true,
      currentStep: selectionQuestions.length,
      updatedAt: new Date().toISOString(),
    }
    recommendation.value = generateRecommendation(session.value.answers, session.value.id)
    touchSession()
    return recommendation.value
  }

  const getOptionLabel = (questionId: string, value?: string) => {
    if (!value) {
      return '待选择'
    }

    const question = selectionQuestions.find((item) => item.id === questionId)
    return question?.options.find((option) => option.value === value)?.label ?? value
  }

  return {
    session,
    recommendation,
    completedCount,
    isComplete,
    setAnswer,
    setCurrentStep,
    resetSelection,
    completeSelection,
    ensureRecommendation,
    getOptionLabel,
    scenarioLabels,
  }
}
