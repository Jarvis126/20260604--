import type { Product } from '~/types/product'

export const products: Product[] = [
  {
    id: 'product-static-residential',
    brandId: 'brand-alpha',
    name: '海外静态住宅代理',
    type: 'static-residential',
    description: '适合账号稳定性和长期固定网络环境需求。',
    suitableScenarios: ['跨境电商', 'TikTok'],
    suitableRegions: ['海外', '美国', '日本', '东南亚'],
    accessMethods: ['username-password', 'whitelist', 'browser-profile', 'sales-assisted'],
    strengths: ['稳定性高', '地区一致性强'],
    weaknesses: ['成本高于短效动态 IP'],
    isActive: true,
  },
  {
    id: 'product-tunnel',
    brandId: 'brand-beta',
    name: '隧道动态代理',
    type: 'tunnel-proxy',
    description: '适合高频请求、轮换代理和 API 接入场景。',
    suitableScenarios: ['爬虫', '数据采集'],
    suitableRegions: ['国内', '海外'],
    accessMethods: ['api', 'username-password', 'whitelist'],
    strengths: ['接入灵活', '轮换能力强'],
    weaknesses: ['不适合长期固定账号环境'],
    isActive: true,
  },
]
