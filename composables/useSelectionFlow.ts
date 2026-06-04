import { selectionQuestions } from '~/data/selection-questions'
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
  wechat: `您好，结合您当前的${scenario}需求，我们建议先测试 ${primaryPlan.productName}，重点验证 ${region} 资源的稳定性。`,
  phone: `电话沟通时优先确认地区、接入方式、使用规模，并围绕这几个判断依据展开：${reasons.slice(0, 2).join('、')}。`,
  email: `建议先以 ${primaryPlan.packageSuggestion} 启动测试，确认成功率和延迟后再扩容到正式套餐。`,
})

export const generateRecommendation = (
  answers: SelectionAnswers,
  selectionSessionId?: string,
): RecommendationResult => {
  const scenario = scenarioLabels[answers.scenario ?? 'other'] ?? '其他'
  const region = answers.region ?? '待确认地区'
  const priority = answers.priority ?? '待确认优先项'
  const accessMethod = answers.accessMethod ?? '待确认接入方式'
  const usageScale = answers.usageScale ?? '先测试'
  const leadLevel = resolveLeadLevel(answers)
  const createdAt = new Date().toISOString()

  let primaryPlan: RecommendationPlan
  let alternativePlan: RecommendationPlan
  let notRecommendedPlan: RecommendationResult['notRecommendedPlan']
  let reasons: string[]
  let riskTips: string[]
  let trialSuggestion: string

  if (
    answers.scenario === 'tiktok'
    && ['海外', '东南亚', '美国', '日本', '马来西亚'].includes(region)
    && ['稳定性优先', '长期固定'].includes(priority)
  ) {
    primaryPlan = createPlan({
      brandName: '品牌 A',
      productName: '海外静态住宅代理',
      productType: '静态住宅代理',
      packageSuggestion: '东南亚/目标国家小规模稳定性测试包',
      description: '适合 TikTok 账号环境稳定、地区一致性和长期运营。',
    })
    alternativePlan = createPlan({
      brandName: '品牌 A',
      productName: '长效住宅代理',
      productType: '长效住宅代理',
      packageSuggestion: '用于长期固定账号环境的补充测试包',
      description: '适合需要更长会话和更稳定环境的账号型场景。',
    })
    notRecommendedPlan = {
      productType: '国内短效动态代理',
      reason: '地区不匹配且会增加账号环境波动。',
    }
    reasons = ['场景属于跨境账号运营', `目标地区为 ${region}`, '用户明确偏向稳定优先或长期固定']
    riskTips = ['试用前确认目标国家库存', '账号型场景避免频繁切换出口环境', '建议先小规模验证稳定性再扩容']
    trialSuggestion = '先验证目标地区可用率、登录稳定性和单账号连续使用表现。'
  }
  else if (
    answers.scenario === 'crawler'
    && accessMethod === 'API 提取'
    && ['批量使用', '企业级使用'].includes(usageScale)
  ) {
    primaryPlan = createPlan({
      brandName: '品牌 B',
      productName: '动态住宅代理',
      productType: '动态住宅代理',
      packageSuggestion: 'API 批量调用压测包',
      description: '适合高频轮换访问、采集任务和大批量 API 调用。',
    })
    alternativePlan = createPlan({
      brandName: '品牌 B',
      productName: '隧道代理',
      productType: '隧道代理',
      packageSuggestion: '企业级并发测试包',
      description: '适合把会话控制、轮换策略和认证方式统一到隧道侧。',
    })
    notRecommendedPlan = {
      productType: '长期固定静态代理',
      reason: '不适合高频采集和轮换策略。',
    }
    reasons = ['场景为爬虫 / 数据采集', '接入方式明确为 API 提取', `当前使用规模为 ${usageScale}`]
    riskTips = ['先确认目标站限频策略', '压测时逐步提升并发', '记录失败率与错误码，避免误判资源质量']
    trialSuggestion = '先做 API 稳定性和并发压测，再确定正式包的轮换策略和认证方式。'
  }
  else if (
    answers.scenario === 'domestic-enterprise'
    && ['国内', '指定城市 / 地区'].includes(region)
    && ['稳定性优先', '长期固定'].includes(priority)
  ) {
    primaryPlan = createPlan({
      brandName: '品牌 C',
      productName: '国内稳定代理产品线',
      productType: '国内稳定代理',
      packageSuggestion: '指定省市稳定性验证包',
      description: '适合企业客户按省市、运营商和稳定性指标进行长期使用。',
    })
    alternativePlan = createPlan({
      brandName: '品牌 C',
      productName: '国内动态代理',
      productType: '国内动态代理',
      packageSuggestion: '低成本灵活测试包',
      description: '适合作为资源补充和对照测试方案。',
    })
    notRecommendedPlan = {
      productType: '海外住宅代理',
      reason: '地区目标不匹配，会增加交付复杂度。',
    }
    reasons = ['属于国内稳定代理 / 企业客户场景', `地区需求为 ${region}`, '需求明确偏向长期稳定和指定地区']
    riskTips = ['提交前补充具体省市和运营商要求', '企业方案需提前确认库存', '建议销售优先确认 SLA 指标']
    trialSuggestion = '先按指定省市开通验证包，确认稳定性和资源覆盖，再推进企业级扩容。'
  }
  else {
    primaryPlan = createPlan({
      brandName: '品牌 A',
      productName: '通用测试代理方案',
      productType: '混合测试方案',
      packageSuggestion: '先测试 + 销售确认需求包',
      description: '适合作为未完全结构化需求时的最小试用起点。',
    })
    alternativePlan = createPlan({
      brandName: '品牌 B',
      productName: '场景补充方案',
      productType: '补充测试代理',
      packageSuggestion: '按场景再细分的补充测试包',
      description: '适合在进一步确认地区、规模和接入方式后再收敛方案。',
    })
    notRecommendedPlan = {
      productType: '与目标地区不匹配的代理资源',
      reason: '当前信息不足，先避免明显错配的测试方向。',
    }
    reasons = ['当前问卷信息还不够聚焦', `已识别的主要场景为 ${scenario}`, `当前关注点是 ${priority}`]
    riskTips = ['建议补充更明确的地区和使用规模', '先小规模试用验证关键指标', '销售需要继续确认接入方式和预算']
    trialSuggestion = '建议先提交线索，由销售协助完成二次需求澄清。'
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
