import type { BrandJudgement, Confidence, SalesRouting } from '~/types/recommendation'

/**
 * 场景规则包：把 docs/product-knowledge（首轮官网抓取的真实知识库）+ 业务贴合度分析
 * 转成推荐引擎可用的结构。第一轮优先覆盖 3 个 MVP 场景：
 * 跨境电商 / TikTok、爬虫 / 数据采集、国内稳定代理 / 企业客户。
 *
 * 注意：
 * - 所有规则均来自官网事实 + 业务推断，confidence 标注可信度。
 * - 推荐规则为初稿，需销售 / 产品 / 运营确认后才视为最终方案（needHumanReview）。
 * - 销售部门已按「小西科技集团 · 代理业务销售部」组织架构校准（见 data/sales-routing.ts）。
 */
export interface SceneRulePack {
  scene: string
  /** 多品牌适配判断（推荐页「为什么不是其他品牌」） */
  brandComparison: BrandJudgement[]
  /** 销售承接路由 */
  salesRouting: SalesRouting
  /** 销售需向客户确认的问题 */
  confirmQuestions: string[]
  /** 推荐可信度 */
  confidence: Confidence
  /** 帮助文档 / 品牌官网 */
  helpDocUrl: string
}

export type SceneKey = 'tiktok' | 'crawler' | 'domestic-enterprise' | 'other'

export const sceneRulePacks: Record<SceneKey, SceneRulePack> = {
  'tiktok': {
    scene: '跨境电商 / TikTok 账号运营',
    brandComparison: [
      { brand: 'IPIPGO', verdict: '首选', reason: '提供 TikTok 专线 / 独享静态，原生海外住宅，适合账号长期稳定运营。' },
      { brand: 'LoongProxy', verdict: '备选', reason: '海外静态住宅 ISP，适合跨境电商店铺防关联、长期固定本土身份。' },
      { brand: 'OkeyProxy', verdict: '备选', reason: '海外静态住宅资源，适合美元结算和海外社媒运营客户。' },
      { brand: '神龙海外代理', verdict: '暂不首推', reason: '更偏动态住宅和大规模采集，不是账号稳定型场景的首选。' },
      { brand: '神龙IP', verdict: '不推荐', reason: '偏国内换 IP / 网络加速软件（IKEv2/L2TP 等），不适合海外 TikTok 账号。' },
    ],
    salesRouting: {
      department: 'TK 销售部（TikTok 账号运营）/ 光年销售部（IPIPGO）/ 出海商务部（OkeyProxy 海外线）',
      region: '海外',
      note: '账号运营优先 TK 销售部，按推荐品牌分流到对应品牌线销售。',
    },
    confirmQuestions: [
      '目标国家 / 城市与所需资源',
      '账号数量与扩容节奏',
      '是否已有失败试用经历',
      '是否需要发票 / 合同',
      '是否接受海外产品仅限境外环境使用',
    ],
    confidence: 'medium',
    helpDocUrl: 'https://www.ipipgo.com/',
  },
  'crawler': {
    scene: '爬虫 / 数据采集',
    brandComparison: [
      { brand: '神龙海外代理', verdict: '首选', reason: '海外动态住宅 IP 池大、支持高并发、按流量计费，适合大规模采集。' },
      { brand: '光络云', verdict: '备选', reason: '提供 SERP API / 网页爬取，能直接产出结构化数据，适合搜索类采集。' },
      { brand: 'IPIPGO', verdict: '备选', reason: '动态住宅 / 数据中心可选，成本与地区覆盖灵活。' },
      { brand: '神龙HTTP', verdict: '备选', reason: '国内短效动态按 IP 计费、单价低，适合国内高频轮换采集。' },
      { brand: 'LoongProxy', verdict: '不推荐', reason: '主打静态 ISP，不适合高频轮换的采集任务。' },
    ],
    salesRouting: {
      department: '神龙销售部（神龙海外 / 神龙HTTP）/ SERP API 销售部（光络云 SERP）',
      region: '国内 / 海外',
      note: '按国内外与是否需要结构化数据分流：海外光络云走出海商务部，SERP 走 SERP API 销售部。',
    },
    confirmQuestions: [
      '目标站点类型与限频策略',
      '并发量与日请求规模',
      '国内还是海外目标',
      '是否需要结构化数据（SERP API）',
      '预算上限与计费方式偏好（流量 / IP 数）',
    ],
    confidence: 'medium',
    helpDocUrl: 'https://www.shenlongproxy.com/',
  },
  'domestic-enterprise': {
    scene: '国内稳定代理 / 企业客户',
    brandComparison: [
      { brand: '神龙HTTP', verdict: '首选', reason: '固定 IP 可用率高、可指定城市 / 运营商，支持企业定制资源池。' },
      { brand: '天启HTTP', verdict: '备选', reason: '企业套餐独享带宽、可用率高，适合对稳定性要求严格的企业。' },
      { brand: '光络云', verdict: '备选', reason: '长效动态可指定省份，适合国内稳定 + 灵活轮换的折中需求。' },
      { brand: '全民代理', verdict: '备选', reason: '提供独享资源池 / 移动套餐，适合特定运营商场景。' },
      { brand: '神龙海外代理 / LoongProxy', verdict: '不推荐', reason: '为境外资源，地区不匹配国内企业需求。' },
    ],
    salesRouting: {
      department: '神龙销售部（神龙HTTP）/ 光年销售部（天启 / 全民 / 国内光络云）',
      region: '国内',
      note: '按目标省市分配区域销售：华东 / 华北 / 华南 / 西南。',
    },
    confirmQuestions: [
      '目标省市与运营商要求',
      '并发与带宽需求',
      'SLA / 发票 / 合同要求',
      '账号 / 端口数量',
      '是否需要独享资源',
    ],
    confidence: 'medium',
    helpDocUrl: 'https://h.shenlongip.com/',
  },
  'other': {
    scene: '其他 / 需求待澄清',
    brandComparison: [
      { brand: '—', verdict: '暂不首推', reason: '当前问卷信息不足，建议先由销售协助澄清场景、地区与规模。' },
    ],
    salesRouting: {
      department: '售前 / 解决方案部统一承接',
      note: '需求澄清后再按场景路由到对应品牌线销售。',
    },
    confirmQuestions: [
      '具体业务场景',
      '目标地区',
      '使用规模与预算',
      '接入方式',
    ],
    confidence: 'low',
    helpDocUrl: 'https://www.shenlongproxy.com/',
  },
}
