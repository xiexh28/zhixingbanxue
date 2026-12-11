import type { LlmConfig } from '../store/useAppStore'
import type { ChatMessage, ErrorType, Verdict } from '../types'
import { GUIDE_PROBLEM, type GuideReply, type GuideStage } from '../data/guide'

interface ApiMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export const llmReady = (cfg: LlmConfig) => cfg.enabled && !!cfg.apiKey.trim() && !!cfg.baseUrl.trim() && !!cfg.model.trim()

export async function chatCompletion(cfg: LlmConfig, messages: ApiMessage[], timeoutMs = 25000) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    let res: Response
    try {
      res = await fetch(`${cfg.baseUrl.trim().replace(/\/+$/, '')}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${cfg.apiKey.trim()}` },
        body: JSON.stringify({ model: cfg.model.trim(), messages, temperature: 0.4 }),
        signal: ctrl.signal,
      })
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw new Error(`请求超时（${Math.round(timeoutMs / 1000)} 秒）`)
      throw new Error('无法访问该地址，请检查 Base URL、网络，或服务商是否允许浏览器跨域调用')
    }
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`HTTP ${res.status} ${body.slice(0, 160)}`)
    }
    const data = await res.json()
    const content: unknown = data?.choices?.[0]?.message?.content
    if (typeof content !== 'string') throw new Error('响应中没有 choices[0].message.content')
    return content
  } finally {
    clearTimeout(timer)
  }
}

export async function testConnection(cfg: LlmConfig) {
  const t0 = performance.now()
  const text = await chatCompletion(cfg, [
    { role: 'system', content: '你是连通性测试助手。' },
    { role: 'user', content: '请只回复两个字：连通' },
  ])
  return { text: text.trim().slice(0, 40), ms: Math.round(performance.now() - t0) }
}

const VERDICTS: Verdict[] = ['correct', 'partial', 'wrong', 'hint', 'unclear']
const ERRORS: ErrorType[] = ['concept', 'calc', 'method', 'prereq']

function parseReply(text: string): GuideReply {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) throw new Error('模型没有返回 JSON')
  const obj = JSON.parse(text.slice(start, end + 1))
  const verdict: Verdict = VERDICTS.includes(obj.verdict) ? obj.verdict : 'unclear'
  const errorType: ErrorType | undefined = verdict === 'wrong' && ERRORS.includes(obj.errorType) ? obj.errorType : verdict === 'wrong' ? 'concept' : undefined
  const thinking = Array.isArray(obj.thinking) ? obj.thinking.filter((x: unknown) => typeof x === 'string').slice(0, 4) : []
  const reply = typeof obj.reply === 'string' && obj.reply.trim() ? obj.reply.trim() : '能再具体说说你的想法吗？'
  const note = typeof obj.note === 'string' && obj.note.trim() ? obj.note.trim().slice(0, 30) : '大模型评估'
  return { verdict, errorType, thinking, reply, note }
}

export async function evaluateWithLlm(
  cfg: LlmConfig,
  ctx: { stage: GuideStage; stageIndex: number; hintLevel: number; history: ChatMessage[]; input: string },
): Promise<GuideReply> {
  const system = [
    `你是「知行伴学」的苏格拉底式数学学习教练，正在引导一名大学生求解极限 ${GUIDE_PROBLEM.plain}（标准答案 ${GUIDE_PROBLEM.answer}）。`,
    '规则：',
    '1. 不直接给出最终答案或完整解法，用追问和提示引导学生自己想到下一步。',
    `2. 当前是第 ${ctx.stageIndex + 1}/3 阶段「${ctx.stage.title}」，本阶段目标：${ctx.stage.goal}。只评价学生针对本阶段的输入。`,
    `3. 学生已使用提示 ${ctx.hintLevel}/3。`,
    '4. verdict 取值：correct（本阶段目标已达成）、partial（方法可行但不是最佳，可进入下一阶段）、wrong（有错误）、unclear（信息不足）、hint（学生在请求提示）。',
    '5. verdict 为 wrong 时，errorType 取 concept（概念混淆）、calc（计算失误）、method（方法选择不当）、prereq（前置知识缺失）之一，否则为 null。',
    '6. reply 不超过 90 个汉字，语气友好；数学公式用 $...$ 包裹的 LaTeX。',
    '只输出如下 JSON，不要输出其他内容：',
    '{"verdict":"","errorType":null,"thinking":["2~4 条判断过程，每条不超过 25 字"],"reply":"","note":"不超过 20 字的步骤摘要"}',
  ].join('\n')

  const history: ApiMessage[] = ctx.history.slice(-8).map((m) => ({
    role: m.role === 'ai' ? 'assistant' : 'user',
    content: m.text,
  }))
  const text = await chatCompletion(cfg, [{ role: 'system', content: system }, ...history, { role: 'user', content: ctx.input }])
  return parseReply(text)
}
