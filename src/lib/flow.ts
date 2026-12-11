import { ClipboardList, Crosshair, CircleCheckBig, Layers, Search, type LucideIcon } from 'lucide-react'
import type { StepId } from '../types'

export const STEPS: { id: StepId; name: string; path: string; icon: LucideIcon; desc: string }[] = [
  { id: 'start', name: '学习迁移', path: '/start', icon: ClipboardList, desc: '同步课堂记录，快速前测' },
  { id: 'map', name: '知识诊断', path: '/map', icon: Search, desc: '生成个人知识状态模型' },
  { id: 'guide', name: '分层引导', path: '/guide', icon: Layers, desc: '苏格拉底式逐层追问' },
  { id: 'diagnosis', name: '错因定位', path: '/diagnosis', icon: Crosshair, desc: '回放心路历程，归因错误' },
  { id: 'transfer', name: '迁移验证', path: '/transfer', icon: CircleCheckBig, desc: '变式复测，确认真正掌握' },
]

export function nextStep(completed: StepId[]) {
  return STEPS.find((s) => !completed.includes(s.id)) ?? null
}
