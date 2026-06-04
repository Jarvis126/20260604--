import type { Scenario } from '~/types/scenario'

export const scenarios: Scenario[] = [
  {
    id: 'scenario-tiktok',
    key: 'tiktok',
    title: '跨境电商 / TikTok 账号运营',
    subtitle: '为海外账号稳定性和地区一致性做选型验证',
    description: '帮助跨境团队判断是否应优先测试静态住宅、长效住宅或海外动态住宅资源。',
    painPoints: ['账号网络环境不稳定', '目标地区资源难确认', '低价短效 IP 容易误选'],
    recommendedProductTypes: ['海外静态住宅代理', '长效住宅代理'],
    unsuitableProductTypes: ['国内短效动态代理'],
    primaryCtaText: '立即智能选型',
    secondaryCtaText: '咨询销售',
    faq: [
      { question: '是否适合 TikTok 多账号？', answer: '本阶段先完成选型承接，具体资源由销售确认。' },
      { question: '是否支持东南亚地区？', answer: '已预留东南亚、日本、美国等目标地区的演示数据。' },
    ],
    seo: {
      searchIntent: '用户在搜索「TikTok 防关联 IP / 跨境多账号代理 / 海外住宅代理」等问题，核心诉求是账号环境稳定与目标地区一致。',
      keywords: ['tiktok 防关联代理', '海外静态住宅 IP', '跨境电商 代理 IP', '东南亚 住宅代理', '长效住宅 代理'],
      routeBrands: ['品牌 A 住宅代理', '海外动态住宅', '长效住宅'],
    },
  },
  {
    id: 'scenario-crawler',
    key: 'crawler',
    title: '爬虫 / 数据采集',
    subtitle: '为 API 接入、高并发和轮换代理做初步判断',
    description: '帮助技术型用户快速区分动态住宅、隧道代理和数据中心代理的适用边界。',
    painPoints: ['API 接入失败排查成本高', '高并发稳定性难预估', '固定 IP 与轮换 IP 容易混淆'],
    recommendedProductTypes: ['动态住宅代理', '隧道代理'],
    unsuitableProductTypes: ['长期固定静态 IP'],
    primaryCtaText: '立即智能选型',
    secondaryCtaText: '咨询销售',
    faq: [
      { question: '是否支持 API 提取？', answer: '页面先做入口承接，后续由真实套餐能力决定。' },
      { question: '能否诊断 API 问题？', answer: '试用诊断页支持输入报错信息后生成 API 排查结果。' },
    ],
    seo: {
      searchIntent: '用户在搜索「爬虫代理 IP / API 轮换代理 / 高并发采集代理 / 隧道代理」，核心诉求是稳定轮换与高并发成功率。',
      keywords: ['爬虫 代理 IP', 'API 轮换代理', '高并发 采集 代理', '隧道代理', '数据中心 代理'],
      routeBrands: ['品牌 B 动态住宅', '隧道代理', '数据中心代理'],
    },
  },
  {
    id: 'scenario-domestic',
    key: 'domestic-enterprise',
    title: '国内稳定代理 / 企业客户',
    subtitle: '为企业级稳定性、地区精准和销售方案做验证',
    description: '帮助企业客户表达目标省市、运营商、规模和稳定性要求，降低销售前期判断成本。',
    painPoints: ['省市资源要求复杂', '企业需求信息不完整', '销售方案生成效率低'],
    recommendedProductTypes: ['国内稳定代理产品线', '国内动态代理'],
    unsuitableProductTypes: ['海外住宅代理'],
    primaryCtaText: '立即智能选型',
    secondaryCtaText: '咨询销售',
    faq: [
      { question: '是否支持指定省市？', answer: '先展示选型入口，后续接入真实资源配置。' },
      { question: '是否支持企业定制？', answer: '线索表单已预留公司、规模和预算字段。' },
    ],
    seo: {
      searchIntent: '用户在搜索「国内稳定代理 / 指定城市 IP / 企业级代理 / 运营商定向资源」，核心诉求是省市精准与长期稳定。',
      keywords: ['国内 稳定代理', '指定城市 IP', '企业级 代理 IP', '运营商定向代理', '省市 静态 IP'],
      routeBrands: ['品牌 C 国内稳定代理', '国内动态代理', '企业定制资源'],
    },
  },
]

export const getScenarioByKey = (key: string) => scenarios.find((scenario) => scenario.key === key)
