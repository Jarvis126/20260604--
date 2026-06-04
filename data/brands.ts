import type { Brand } from '~/types/brand'

export const brands: Brand[] = [
  {
    id: 'brand-alpha',
    name: '品牌 A',
    description: '覆盖海外住宅代理与跨境账号稳定性场景。',
    targetRegion: ['海外', '美国', '日本', '东南亚'],
    targetScenarios: ['跨境电商', 'TikTok'],
    isActive: true,
  },
  {
    id: 'brand-beta',
    name: '品牌 B',
    description: '覆盖动态住宅、隧道代理和 API 数据采集场景。',
    targetRegion: ['国内', '海外'],
    targetScenarios: ['爬虫', '数据采集'],
    isActive: true,
  },
]
