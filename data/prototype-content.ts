export const mvpFlow = [
  {
    title: '场景承接',
    description: '用 TikTok、爬虫、国内企业等场景页承接 SEO、广告和销售入口流量。',
    route: '/scenarios/tiktok',
    metric: '3 场景',
  },
  {
    title: '智能选型',
    description: '通过 7 个问题识别用户的场景、地区、稳定性、接入方式、技术能力、使用规模和预算倾向。',
    route: '/selection',
    metric: '7 题',
  },
  {
    title: '推荐方案',
    description: '输出首选方案、备选方案和不推荐方案，让用户知道为什么推荐、为什么不推荐。',
    route: '/result',
    metric: '3 类方案',
  },
  {
    title: '提交线索',
    description: '把选型结果带入线索表单，减少用户重复填写，也让销售拿到结构化需求。',
    route: '/lead',
    metric: '结构化线索',
  },
  {
    title: '销售跟进',
    description: '销售在线索列表中查看客户画像、推荐产品、意向等级和可复制的话术。',
    route: '/sales/leads',
    metric: '可复制话术',
  },
  {
    title: '试用诊断',
    description: '用户遇到 API、白名单、账号、地区、延迟等问题时，可输入报错信息生成诊断结果和交接报告。',
    route: '/diagnosis',
    metric: '5 类问题',
  },
  {
    title: '数据复盘',
    description: '通过转化漏斗和诊断问题统计，判断哪些场景有效、哪里流失、下一阶段是否值得继续投入。',
    route: '/dashboard',
    metric: '转化漏斗',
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
