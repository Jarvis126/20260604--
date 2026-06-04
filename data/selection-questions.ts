import type { SelectionQuestion } from '~/types/selection'

export const selectionQuestions: SelectionQuestion[] = [
  {
    id: 'scenario',
    order: 1,
    title: '你的主要使用场景是什么？',
    type: 'single',
    required: true,
    options: [
      { label: '跨境电商 / TikTok / 账号运营', value: 'tiktok' },
      { label: '爬虫 / 数据采集', value: 'crawler' },
      { label: '国内稳定代理 / 企业业务', value: 'domestic-enterprise' },
      { label: '其他', value: 'other' },
    ],
  },
  {
    id: 'region',
    order: 2,
    title: '你需要哪个地区的 IP？',
    type: 'single',
    required: true,
    options: ['国内', '海外', '美国', '日本', '东南亚', '马来西亚', '指定城市 / 地区'].map((label) => ({
      label,
      value: label,
    })),
  },
  {
    id: 'priority',
    order: 3,
    title: '你更关注什么？',
    type: 'single',
    required: true,
    options: ['稳定性优先', '成本优先', '高并发', '纯净度', '地区精准', '长期固定'].map((label) => ({
      label,
      value: label,
    })),
  },
  {
    id: 'accessMethod',
    order: 4,
    title: '你希望如何接入？',
    type: 'single',
    required: true,
    options: ['API 提取', '账密认证', '白名单', '客户端', '指纹浏览器', '需要客户经理协助'].map((label) => ({
      label,
      value: label,
    })),
  },
  {
    id: 'technicalAbility',
    order: 5,
    title: '你的技术能力如何？',
    type: 'single',
    required: true,
    options: ['小白，需要指导', '会基础配置', '会 API 接入', '技术团队接入'].map((label) => ({ label, value: label })),
  },
  {
    id: 'usageScale',
    order: 6,
    title: '你的使用规模？',
    type: 'single',
    required: true,
    options: ['先测试', '小规模使用', '批量使用', '企业级使用'].map((label) => ({ label, value: label })),
  },
  {
    id: 'budgetPreference',
    order: 7,
    title: '你的预算倾向？',
    type: 'single',
    required: true,
    options: ['低成本测试', '性价比优先', '稳定优先，可接受较高预算', '企业定制'].map((label) => ({
      label,
      value: label,
    })),
  },
]
