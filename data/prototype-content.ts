export const mvpFlow = [
  {
    title: '场景承接',
    description: '用 3 个高价值场景承接 SEO、广告和官网入口流量。',
    route: '/scenarios/tiktok',
    metric: '3 pages',
  },
  {
    title: '智能选型',
    description: '通过 7 个问题收集场景、地区、稳定性、接入和规模。',
    route: '/selection',
    metric: '7 questions',
  },
  {
    title: '推荐方案',
    description: '展示首选、备选、不推荐、风险提示和试用建议。',
    route: '/result',
    metric: '3 plans',
  },
  {
    title: '提交线索',
    description: '把选型结果和联系方式合并为销售可跟进画像。',
    route: '/lead',
    metric: 'lead form',
  },
  {
    title: '销售跟进',
    description: '给销售客户摘要、推荐理由、风险提醒和可复制话术。',
    route: '/sales/leads',
    metric: 'sales script',
  },
  {
    title: '试用诊断',
    description: '覆盖 API、白名单、账密、地区、延迟 5 类接入问题。',
    route: '/diagnosis',
    metric: '5 issues',
  },
  {
    title: '数据复盘',
    description: '用看板复盘流量、选型、线索、销售和诊断指标。',
    route: '/dashboard',
    metric: '6 KPIs',
  },
]

export const prototypePrinciples = [
  '内部验证版：使用浏览器本地演示数据，暂不接入数据库与真实 AI。',
  '优先跑通用户、销售、运营三条验收链路。',
  '每个页面都显示所处链路步骤、数据来源与明确下一步。',
  '推荐与线索分级由前端规则生成，便于逐页验收完整成交闭环。',
]

export const conversionEvents = [
  { name: 'click_start_selection', label: '开始选型', owner: '用户侧' },
  { name: 'selection_complete', label: '完成选型', owner: '用户侧' },
  { name: 'lead_submit', label: '提交线索', owner: '销售侧' },
  { name: 'sales_script_copy', label: '复制话术', owner: '销售侧' },
  { name: 'diagnosis_result_view', label: '查看诊断结果', owner: '试用侧' },
]

export const salesFeedbackOptions = ['推荐准确', '推荐不准确', '应推荐其他产品', '成交', '未成交']
