import type { Attempt, Status } from '../types'

export const MASTERED_AT = 0.8
export const CONSOLIDATING_AT = 0.55

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

export interface EvidenceInput {
  correct: boolean
  stepScore: number
  timeSec: number
  expectedSec: number
  confidence: number
  hints?: number
}

/**
 * 单次作答的证据分：答对时综合步骤完整度、用时和信心；
 * 答错时信心越高分数越低，用于识别「以为会、其实不会」的误区。
 */
export function evidenceScore(a: EvidenceInput) {
  const timeFactor = clamp(a.expectedSec / Math.max(a.timeSec, 1))
  const hintPenalty = 0.08 * (a.hints ?? 0)
  if (a.correct) {
    return clamp(0.55 + 0.25 * a.stepScore + 0.1 * timeFactor + 0.1 * a.confidence - hintPenalty, 0.1, 1)
  }
  return clamp(0.3 * a.stepScore + 0.1 * (1 - a.confidence), 0, 0.5)
}

export const updateMastery = (m: number, e: number, alpha: number) => clamp(m + alpha * (e - m))

export function statusOf(m: number): Status {
  if (m >= MASTERED_AT) return 'mastered'
  if (m >= CONSOLIDATING_AT) return 'consolidating'
  return 'weak'
}

export function summarize(attempts: Attempt[]) {
  const n = attempts.length || 1
  const accuracy = attempts.filter((a) => a.correct).length / n
  const steps = attempts.reduce((s, a) => s + a.stepScore, 0) / n
  const confidence = attempts.reduce((s, a) => s + a.confidence, 0) / n
  const timeRatio = attempts.reduce((s, a) => s + a.timeSec / a.expectedSec, 0) / n
  return { accuracy, steps, confidence, timeRatio, count: attempts.length }
}

export const stepsLabel = (v: number) => (v >= 0.8 ? '详尽' : v >= 0.6 ? '较完整' : '待完善')
export const confidenceLabel = (v: number) => (v >= 0.72 ? '高' : v >= 0.45 ? '中' : '低')
export const timeLabel = (r: number) => (r <= 0.9 ? '高效' : r <= 1.15 ? '适中' : '偏慢')

export function confidenceText(v: number) {
  if (v <= 0.2) return '完全没把握'
  if (v <= 0.4) return '不太确定'
  if (v <= 0.6) return '一般'
  if (v <= 0.8) return '比较有把握'
  return '很有把握'
}
