/**
 * 品牌 Logo 映射：把推荐规则 / 知识库中出现的品牌名解析为本地 logo 资源，
 * 方便销售在场景页、推荐页、工作台、看板中一眼分辨品牌。
 * logo 取自各品牌官网站标（public/images/brands/）。
 */
export interface BrandLogo {
  src: string
  /** 强调色，用于无 logo 时的字母占位底色 */
  color?: string
}

const base = '/images/brands'

/**
 * 解析顺序：先匹配更具体的名称（如「海外光络云」先于「光络云」、
 * 「神龙海外代理」先于「神龙IP/HTTP」），避免子串误命中。
 */
const matchers: Array<{ keys: string[], logo: BrandLogo }> = [
  { keys: ['IPIPGO'], logo: { src: `${base}/ipipgo.png`, color: '#2fb3a6' } },
  { keys: ['LoongProxy', 'Loongproxy'], logo: { src: `${base}/loongproxy.png`, color: '#1f5fff' } },
  { keys: ['OkeyProxy', 'Okeyproxy'], logo: { src: `${base}/okeyproxy.png`, color: '#5b6cff' } },
  { keys: ['海外光络云'], logo: { src: `${base}/glorycloud-com.png`, color: '#19c37d' } },
  { keys: ['国内光络云', '光络云'], logo: { src: `${base}/glorycloud-cn.png`, color: '#1aa8e0' } },
  { keys: ['天启HTTP', '天启'], logo: { src: `${base}/tianqi.png`, color: '#2f7bff' } },
  { keys: ['全民代理', '全民'], logo: { src: `${base}/quanmin.png`, color: '#ff6a3d' } },
  { keys: ['神龙海外代理', '神龙海外'], logo: { src: `${base}/shenlong-overseas.png`, color: '#1f5fff' } },
  { keys: ['神龙HTTP'], logo: { src: `${base}/shenlong-http.png`, color: '#1f5fff' } },
  { keys: ['神龙IP'], logo: { src: `${base}/shenlong-ip.png`, color: '#1f5fff' } },
]

/** 返回品牌 logo；无法识别（如「—」或组合占位）时返回 null，由调用方降级为字母占位。 */
export const resolveBrandLogo = (name?: string): BrandLogo | null => {
  if (!name) return null
  for (const m of matchers) {
    if (m.keys.some((key) => name === key || name.includes(key))) return m.logo
  }
  return null
}
