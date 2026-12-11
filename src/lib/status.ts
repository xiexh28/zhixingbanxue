import type { ErrorType, Status } from '../types'

export const STATUS_META: Record<Status, { label: string; color: string; soft: string; text: string }> = {
  mastered: { label: '已掌握', color: '#22C55E', soft: '#BBF7D0', text: '#15803D' },
  consolidating: { label: '待巩固', color: '#F59E0B', soft: '#FDE68A', text: '#B45309' },
  weak: { label: '前置薄弱', color: '#EF4444', soft: '#FECACA', text: '#B91C1C' },
  retesting: { label: '复测中', color: '#3B82F6', soft: '#BFDBFE', text: '#1D4ED8' },
}

export const ERROR_META: Record<ErrorType, { label: string; desc: string; color: string }> = {
  concept: { label: '概念混淆', desc: '对概念或定理的适用条件理解有偏差', color: '#EF4444' },
  calc: { label: '计算失误', desc: '思路正确，但在运算、符号或化简中出错', color: '#F59E0B' },
  method: { label: '方法选择不当', desc: '所选方法与题目结构不匹配，过程繁琐或无法推进', color: '#8B5CF6' },
  prereq: { label: '前置知识缺失', desc: '所依赖的前置知识点尚未掌握牢固', color: '#0EA5E9' },
}

export const ERROR_ORDER: ErrorType[] = ['concept', 'calc', 'method', 'prereq']
