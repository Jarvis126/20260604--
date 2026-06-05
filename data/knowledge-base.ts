/**
 * 产品知识库健康度摘要。
 * 数据口径来自 docs/product-knowledge（首轮官网抓取）与 missing_data_report.md。
 * 用于看板「知识库健康度」模块，让管理者看到系统是一个可持续完善的业务知识库，
 * 而不是一次性页面。数值为首轮抓取结果，后续随补数更新。
 */
export interface KnowledgeHealthItem {
  label: string
  value: string
  /** good=已较完整 / warn=需补充 / risk=缺失明显 */
  tone: 'good' | 'warn' | 'risk'
}

export const knowledgeBaseSummary = {
  source: 'docs/product-knowledge（首轮官网抓取）',
  lastCheckedAt: '2026-06-04',
}

export const knowledgeHealthItems: KnowledgeHealthItem[] = [
  { label: '已收录品牌', value: '10 个', tone: 'good' },
  { label: '已收录产品条目', value: '53 条', tone: 'good' },
  { label: '价格明示品牌', value: '仅 5 / 10', tone: 'warn' },
  { label: '并发上限', value: '几乎全部缺失', tone: 'risk' },
  { label: '试用额度明示', value: '仅 3 家', tone: 'warn' },
  { label: '推荐规则总数', value: '10 条', tone: 'good' },
  { label: '需销售确认规则', value: '10 / 10', tone: 'warn' },
  { label: '可直接上线规则', value: '0 条', tone: 'risk' },
]

export interface BrandCatalogItem {
  brand: string
  line: string
  positioning: string
  /** 价格披露程度 */
  priceStatus: '明示' | '仅折扣' | '缺失'
  department: string
}

/** 品牌目录：定位 + 价格披露 + 承接销售线（依据组织架构截图） */
export const brandCatalog: BrandCatalogItem[] = [
  { brand: '神龙HTTP', line: '神龙线', positioning: '国内 HTTP 代理（短效 / 长效 / 固定 IP）', priceStatus: '明示', department: '神龙销售部' },
  { brand: '神龙海外代理', line: '神龙线', positioning: '海外动态住宅（仅限境外环境）', priceStatus: '仅折扣', department: '神龙销售部' },
  { brand: 'LoongProxy', line: '神龙线', positioning: '海外静态 ISP / 数据中心', priceStatus: '缺失', department: '神龙销售部' },
  { brand: '神龙IP', line: '神龙线', positioning: '国内换 IP 软件（VPN 类，非采集型）', priceStatus: '明示', department: '神龙销售部' },
  { brand: '国内光络云', line: '光年线', positioning: '国内代理主站', priceStatus: '仅折扣', department: '光年销售部' },
  { brand: '天启HTTP', line: '光年线', positioning: '国内 HTTP / 企业套餐', priceStatus: '明示', department: '光年销售部' },
  { brand: 'IPIPGO', line: '光年线', positioning: '海外住宅 / TikTok 专线 / 静态 ISP', priceStatus: '明示', department: '光年销售部' },
  { brand: '全民代理', line: '光年线', positioning: '国内代理全线', priceStatus: '缺失', department: '光年销售部' },
  { brand: '海外光络云', line: '海外线', positioning: '海外住宅 / SERP API', priceStatus: '缺失', department: '出海商务部' },
  { brand: 'OkeyProxy', line: '海外线', positioning: '海外住宅 / 数据中心', priceStatus: '明示', department: '出海商务部' },
]

/** 缺失数据 / 冲突的处理状态 */
export type MissingDataStatus = 'pending' | 'confirmed' | 'completed' | 'expired'

export const missingDataStatusLabels: Record<MissingDataStatus, string> = {
  pending: '待确认',
  confirmed: '已确认',
  completed: '已补齐',
  expired: '已过期需复核',
}

/** 状态标签样式（沿用现有浅色后台风格） */
export const missingDataStatusClass: Record<MissingDataStatus, string> = {
  pending: 'border-amber-200 bg-amber-50 text-amber-700',
  confirmed: 'border-sky-200 bg-sky-50 text-sky-700',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  expired: 'border-red-200 bg-red-50 text-red-700',
}

export interface MissingDataItem {
  field: string
  scope: string
  action: string
  severity: 'risk' | 'warn'
  status: MissingDataStatus
}

/** 字段级缺失清单（来源：missing_data_report.md 第 5 节 + 并发） */
export const missingDataItems: MissingDataItem[] = [
  { field: '价格（price）', scope: '光络云 / GloryCloud / 神龙海外 / LoongProxy / 全民代理', action: '进二级定价页或销售报价', severity: 'risk', status: 'pending' },
  { field: '并发上限（concurrency）', scope: '几乎全部品牌', action: '查 API 文档 / 销售确认硬上限与限频', severity: 'risk', status: 'pending' },
  { field: '有效期（部分）', scope: 'GloryCloud.com、OkeyProxy', action: '查定价页', severity: 'warn', status: 'confirmed' },
  { field: '白名单支持', scope: 'GloryCloud.com、OkeyProxy、LoongProxy、神龙IP', action: '文档确认（海外站多为账密为主）', severity: 'warn', status: 'confirmed' },
  { field: '试用额度', scope: '光络云 / IPIPGO / 全民 / LoongProxy', action: '销售确认具体额度', severity: 'warn', status: 'completed' },
  { field: '文档 / FAQ 二级链接', scope: '全部（当前仅记录到站点首页）', action: '抓取帮助中心二级页 URL', severity: 'warn', status: 'expired' },
]

export interface DataConflictItem {
  text: string
  status: MissingDataStatus
}

/** 数据冲突 / 待核对点（来源：missing_data_report.md 第 3 节） */
export const dataConflicts: DataConflictItem[] = [
  { text: '城市数量口径不一致：全民代理首页 200+ 城市，长效静态文案写 400+；神龙HTTP / 天启 300+ 与 200+ 混用。', status: 'pending' },
  { text: '「神龙」系 4 个站（神龙HTTP / 神龙海外 / LoongProxy / 神龙IP）定位差异大，推荐系统需明确区分避免混淆。', status: 'confirmed' },
  { text: '神龙IP 为换 IP 软件（VPN 类），不属于采集型 HTTP 代理，不建议主推用于爬虫 / 数据采集。', status: 'confirmed' },
  { text: '天启首页提示「升级至光络云主站」，需确认天启是否仍独立售卖还是逐步并入光络云。', status: 'pending' },
  { text: '多家均称「9000万+」海外动态 IP，疑为同一上游资源或营销口径，需核实是否资源重叠。', status: 'pending' },
]
