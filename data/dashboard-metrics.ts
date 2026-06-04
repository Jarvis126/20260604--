export const dashboardMetrics = [
  { label: '场景页访问量', value: '1,280', trend: '+12%' },
  { label: '选型开始数', value: '326', trend: '+8%' },
  { label: '选型完成率', value: '68%', trend: '+5%' },
  { label: '线索提交数', value: '84', trend: '+9%' },
  { label: '高意向线索占比', value: '41%', trend: '+6%' },
  { label: '诊断使用数', value: '57', trend: '+3%' },
]

export const scenarioPerformance = [
  { scenario: '跨境电商 / TikTok', visits: 520, selectionClicks: 148, leads: 42, rate: '8.1%' },
  { scenario: '爬虫 / 数据采集', visits: 430, selectionClicks: 102, leads: 25, rate: '5.8%' },
  { scenario: '国内稳定代理 / 企业客户', visits: 330, selectionClicks: 76, leads: 17, rate: '5.2%' },
]

export const dataSources = [
  { label: '场景页访问', desc: '三个场景承接页的访问与入口点击', icon: 'ri-window-line' },
  { label: '智能选型开始 / 完成', desc: '问卷开始数与 7 题完成率', icon: 'ri-compasses-2-line' },
  { label: '推荐结果生成', desc: '前端规则推荐的方案与意向分级', icon: 'ri-lightbulb-flash-line' },
  { label: '线索提交', desc: '用户提交并保存到本地的真实线索', icon: 'ri-user-add-line' },
  { label: '试用诊断记录', desc: '诊断问题类型与是否转人工', icon: 'ri-first-aid-kit-line' },
  { label: '销售查看 / 反馈', desc: '销售打开线索抽屉与反馈动作', icon: 'ri-customer-service-2-line' },
]

// Demo funnel baseline (演示数据). 真实线索提交数会在页面上叠加本地统计。
export const conversionFunnel = [
  { stage: '场景页访问', value: 1280 },
  { stage: '开始选型', value: 326 },
  { stage: '完成选型', value: 222 },
  { stage: '查看推荐', value: 198 },
  { stage: '提交线索', value: 84 },
  { stage: '试用诊断', value: 57 },
  { stage: '销售查看', value: 41 },
]

export const diagnosisIssueRanking = [
  { label: 'API 请求失败', value: 21 },
  { label: '延迟过高 / 超时', value: 14 },
  { label: '白名单不生效', value: 11 },
  { label: '账密认证失败', value: 7 },
  { label: '地区不匹配', value: 4 },
]
