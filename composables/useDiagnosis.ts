import { diagnosisTree } from '~/data/diagnosis-tree'
import type { DiagnosisIssue, DiagnosisIssueType } from '~/types/diagnosis'

export interface DiagnosisInput {
  type: DiagnosisIssueType
  apiUrl?: string
  errorCode?: string
  errorMessage?: string
  region?: string
  authInfo?: string
}

export interface DiagnosisReport {
  issueTitle: string
  conclusion: string
  possibleCauses: string[]
  confidence: number
  confidenceLabel: string
  checkSteps: string[]
  solutions: string[]
  shouldEscalate: boolean
  missingInfo: string[]
  handoffText: string
}

interface CodeHint {
  match: RegExp
  cause: string
  solution: string
}

// Common proxy / API error code patterns → refined cause + fix (rule-based, no real AI).
const codeHints: CodeHint[] = [
  { match: /407/, cause: '代理认证未通过（407 Proxy Authentication Required），通常是账密或白名单未生效。', solution: '重新核对代理账号密码，或确认当前出口 IP 已加入白名单后重试。' },
  { match: /403/, cause: '目标返回 403，多为权限不足、被风控或地区不匹配。', solution: '更换更贴近目标地区的资源，并确认账号是否有访问权限。' },
  { match: /429/, cause: '触发目标站限频（429 Too Many Requests），并发或频率过高。', solution: '降低并发、增加轮换间隔，必要时联系销售扩容资源池。' },
  { match: /401/, cause: '认证失败（401），账号、密码或鉴权方式不正确。', solution: '重置认证信息并改用最新配置，确认套餐在有效期内。' },
  { match: /50[24]|timeout|超时|ETIMEDOUT|ECONNREFUSED/i, cause: '网关错误或连接超时，可能是节点距离远、目标站不稳定或协议不匹配。', solution: '更换更近的地区节点、确认协议与端口，并降低单次并发。' },
]

const labelKeyHints: Record<string, (input: DiagnosisInput) => boolean> = {
  '请求 URL': (i) => Boolean(i.apiUrl?.trim()),
  '错误码': (i) => Boolean(i.errorCode?.trim()),
  '目标地区': (i) => Boolean(i.region?.trim()),
  '测试地区': (i) => Boolean(i.region?.trim()),
  '当前出口 IP': (i) => Boolean(i.authInfo?.trim()),
  '白名单截图': (i) => Boolean(i.authInfo?.trim()),
  '账号': (i) => Boolean(i.authInfo?.trim()),
  '账号 ID': (i) => Boolean(i.authInfo?.trim()),
}

const confidenceLabel = (value: number) => {
  if (value >= 80) return '高置信'
  if (value >= 65) return '中等置信'
  return '偏低置信（建议补充信息）'
}

export const generateDiagnosis = (input: DiagnosisInput): DiagnosisReport => {
  const base: DiagnosisIssue = diagnosisTree.find((item) => item.type === input.type) ?? diagnosisTree[0]

  const matchedHint = input.errorCode
    ? codeHints.find((hint) => hint.match.test(input.errorCode ?? ''))
    : undefined
  const messageHint = input.errorMessage
    ? codeHints.find((hint) => hint.match.test(input.errorMessage ?? ''))
    : undefined
  const hint = matchedHint ?? messageHint

  let confidence = 60
  if (input.errorCode?.trim()) confidence += 16
  if (hint) confidence += 8
  if ((input.errorMessage?.trim()?.length ?? 0) > 3) confidence += 8
  if (input.region?.trim()) confidence += 4
  if (input.apiUrl?.trim()) confidence += 4
  if (input.authInfo?.trim()) confidence += 4
  confidence = Math.max(45, Math.min(96, confidence))

  const regionText = input.region?.trim() ? `目标地区「${input.region.trim()}」、` : ''
  const codeText = input.errorCode?.trim() ? `错误码「${input.errorCode.trim()}」` : '当前未提供错误码'
  const conclusion = hint
    ? `${base.title}：结合${regionText}${codeText}，最可能原因是 ${hint.cause}`
    : `${base.title}：结合${regionText}${codeText}与你的描述，初步判断属于「${base.description}」范畴，建议按下方步骤排查。`

  const possibleCauses = hint ? [hint.cause, ...base.possibleCauses] : [...base.possibleCauses]

  const solutions = hint ? [hint.solution, ...base.solutions] : [...base.solutions]

  const missingInfo = base.requiredInfoForSupport.filter((label) => {
    const provided = labelKeyHints[label]?.(input)
    return !provided
  })

  const shouldEscalate = base.shouldEscalateToHuman || confidence < 60

  const handoffText = [
    '【试用诊断交接报告】',
    `问题类型：${base.title}`,
    `请求地址：${input.apiUrl?.trim() || '未提供'}`,
    `错误码：${input.errorCode?.trim() || '未提供'}`,
    `报错信息：${input.errorMessage?.trim() || '未提供'}`,
    `目标地区：${input.region?.trim() || '未提供'}`,
    `白名单 / 账号 / 鉴权：${input.authInfo?.trim() || '未提供'}`,
    '',
    `诊断结论：${conclusion}`,
    `置信度：${confidence}%（${confidenceLabel(confidence)}）`,
    `建议解决方案：${solutions.slice(0, 3).join('；')}`,
    `是否建议转人工：${shouldEscalate ? '是' : '可先自助排查'}`,
    missingInfo.length ? `仍需补充：${missingInfo.join('、')}` : '信息较完整，可直接转人工跟进',
  ].join('\n')

  return {
    issueTitle: base.title,
    conclusion,
    possibleCauses,
    confidence,
    confidenceLabel: confidenceLabel(confidence),
    checkSteps: base.checkSteps,
    solutions,
    shouldEscalate,
    missingInfo,
    handoffText,
  }
}
