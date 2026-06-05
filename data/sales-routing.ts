/**
 * 销售组织映射（依据「小西科技集团 · 代理业务销售部」组织架构截图）。
 *
 * 代理业务销售部
 * ├─ 神龙销售部（神龙线）：神龙HTTP、神龙IP、神龙海外、LoongProxy
 * ├─ 光年销售部（光年线）：国内光络云、IPIPGO、天启IP、全民HTTP
 * ├─ 云计算销售部 ├─ TK 销售部 ├─ 云服务器销售部 ├─ SERP API 销售部
 * ├─ 海外业务部
 * ├─ 出海商务部（海外线）：海外光络云、OkeyProxy ├─ 华东/华北/华南/西南区域
 * └─ 解决方案部
 */

/** 品牌 → 承接销售部门（品牌线归属） */
export const brandSalesDepartment: Record<string, string> = {
  '神龙HTTP': '神龙销售部',
  '神龙IP': '神龙销售部',
  '神龙海外代理': '神龙销售部',
  'LoongProxy': '神龙销售部',
  '国内光络云': '光年销售部',
  'IPIPGO': '光年销售部',
  '天启HTTP': '光年销售部',
  '全民代理': '光年销售部',
  '海外光络云': '出海商务部',
  'OkeyProxy': '出海商务部',
  '光络云': 'SERP API 销售部 / 出海商务部',
}

/** 国内企业场景按目标省市分配的区域销售 */
export const regionalSalesTeams = ['华东区域', '华北区域', '华南区域', '西南区域']

export const resolveBrandDepartment = (brand?: string) =>
  (brand && brandSalesDepartment[brand]) || '售前 / 解决方案部'
