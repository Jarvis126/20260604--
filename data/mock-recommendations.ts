import type { RecommendationResult } from '~/types/recommendation'

export const mockRecommendation: RecommendationResult = {
  id: 'recommendation-mock-001',
  primaryPlan: {
    brandName: '品牌 A',
    productName: '海外静态住宅代理',
    productType: '静态住宅 / 长效住宅',
    packageSuggestion: '先开通目标地区小规模测试包',
    description: '适合跨境账号运营、地区一致性和长期稳定网络环境。',
  },
  alternativePlan: {
    brandName: '品牌 B',
    productName: '海外动态住宅代理',
    productType: '动态住宅',
    packageSuggestion: '适合多地区轮换和高频访问',
    description: '适合作为备选验证资源，但不建议作为账号长期固定环境首选。',
  },
  notRecommendedPlan: {
    productType: '国内短效动态代理',
    reason: '目标业务在海外，地区和稳定性不匹配。',
  },
  reasons: ['场景为跨境账号运营', '更关注稳定性和地区一致性', '使用规模具备批量扩展潜力'],
  riskTips: ['试用前需确认目标地区库存', '账号业务不建议频繁切换网络环境'],
  trialSuggestion: '建议先按目标地区开通小规模测试，验证稳定性后再扩展。',
  salesScript: {
    wechat: '您好，根据您填写的需求，建议先测试海外静态住宅或长效住宅资源。',
    phone: '重点确认目标地区、账号规模、接入方式和稳定性要求。',
    email: '我们建议先以小规模测试包验证地区稳定性，再根据结果扩展套餐。',
  },
  leadLevel: 'high',
  createdAt: '2026-06-03T00:00:00.000Z',
}
