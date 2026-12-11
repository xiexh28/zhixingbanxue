import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Attempt,
  AttemptSource,
  ChatMessage,
  ErrorType,
  GrowthEvent,
  GuideSession,
  NodeId,
  NodeState,
  Scenario,
  Status,
  StepId,
  TraceStep,
} from '../types'
import { createSeed } from '../data/course'
import { createSeedEvents, ERROR_HISTORY } from '../data/events'
import { evidenceScore, statusOf, updateMastery } from '../lib/mastery'

export interface LlmConfig {
  enabled: boolean
  baseUrl: string
  apiKey: string
  model: string
}

export type MapFx = { kind: 'reveal'; at: number } | { kind: 'levelup'; nodeId: NodeId; from: Status; to: Status; at: number }

export interface TransferState {
  index: number
  done: boolean
  startedAt: number | null
  result: 'mastered' | 'pending' | null
  log: { qid: string; choice: number; correct: boolean; at: number }[]
  snapshot: Partial<Record<NodeId, { status: Status; mastery: number }>> | null
}

export interface AttemptInput {
  nodeId: NodeId
  source: AttemptSource
  title: string
  correct: boolean
  stepScore: number
  timeSec: number
  expectedSec: number
  confidence: number
  hints?: number
  alpha: number
}

export interface AttemptResult {
  from: Status
  to: Status
  before: number
  after: number
}

interface LearningData {
  scenario: Scenario | null
  synced: boolean
  pretestDone: boolean
  nodes: Record<NodeId, NodeState>
  attempts: Attempt[]
  guide: GuideSession
  transfer: TransferState
  reviewPlanAt: number | null
  events: GrowthEvent[]
  errorHistory: Record<ErrorType, number>
  completed: StepId[]
  mapFx: MapFx | null
}

interface AppState extends LearningData {
  theme: 'light' | 'dark'
  llm: LlmConfig
  toggleTheme: () => void
  setLlm: (p: Partial<LlmConfig>) => void
  setScenario: (s: Scenario) => void
  markSynced: () => void
  recordAttempt: (input: AttemptInput) => AttemptResult
  setStatus: (id: NodeId, status: Status) => void
  completeStep: (step: StepId) => void
  addEvent: (e: Omit<GrowthEvent, 'id' | 'at'>) => void
  finishPretest: () => void
  startGuide: (confidence: number) => void
  patchGuide: (p: Partial<GuideSession>) => void
  addMessage: (m: Omit<ChatMessage, 'id' | 'createdAt'>) => void
  addTrace: (t: Omit<TraceStep, 'id' | 't'>) => void
  finishGuide: () => void
  resetGuide: () => void
  patchTransfer: (p: Partial<TransferState>) => void
  resetTransfer: () => void
  addReviewPlan: () => void
  setMapFx: (fx: MapFx | null) => void
  resetDemo: () => void
}

let uid = 0
const newId = (p: string) => `${p}-${Date.now().toString(36)}-${(uid++).toString(36)}`

export const initialGuide = (): GuideSession => ({
  phase: 'idle',
  confidence: 60,
  startedAt: null,
  endedAt: null,
  stage: 0,
  hintLevel: 0,
  wrongAtStage: 0,
  messages: [],
  trace: [],
})

const initialTransfer = (): TransferState => ({ index: 0, done: false, startedAt: null, result: null, log: [], snapshot: null })

function createLearningData(): LearningData {
  const now = Date.now()
  const { attempts, nodes } = createSeed(now)
  return {
    scenario: null,
    synced: false,
    pretestDone: false,
    nodes,
    attempts,
    guide: initialGuide(),
    transfer: initialTransfer(),
    reviewPlanAt: null,
    events: createSeedEvents(now),
    errorHistory: { ...ERROR_HISTORY },
    completed: [],
    mapFx: null,
  }
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...createLearningData(),
      theme: 'light',
      llm: { enabled: false, baseUrl: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o-mini' },

      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setLlm: (p) => set((s) => ({ llm: { ...s.llm, ...p } })),
      setScenario: (scenario) => set({ scenario }),
      markSynced: () => set({ synced: true }),

      recordAttempt: (input) => {
        const s = get()
        const node = s.nodes[input.nodeId]
        const evidence = evidenceScore(input)
        const after = updateMastery(node.mastery, evidence, input.alpha)
        const to: Status = node.status === 'retesting' ? 'retesting' : statusOf(after)
        const at = Date.now()
        const attempt: Attempt = {
          id: newId('att'),
          nodeId: input.nodeId,
          at,
          source: input.source,
          title: input.title,
          correct: input.correct,
          stepScore: input.stepScore,
          timeSec: input.timeSec,
          expectedSec: input.expectedSec,
          confidence: input.confidence,
          hints: input.hints,
          evidence,
          masteryAfter: after,
        }
        set({
          attempts: [...s.attempts, attempt],
          nodes: {
            ...s.nodes,
            [input.nodeId]: { mastery: after, status: to, curve: [...node.curve, { at, v: after }] },
          },
        })
        return { from: node.status, to, before: node.mastery, after }
      },

      setStatus: (id, status) =>
        set((s) => ({ nodes: { ...s.nodes, [id]: { ...s.nodes[id], status } } })),

      completeStep: (step) =>
        set((s) => (s.completed.includes(step) ? s : { completed: [...s.completed, step] })),

      addEvent: (e) => set((s) => ({ events: [...s.events, { ...e, id: newId('ev'), at: Date.now() }] })),

      finishPretest: () => {
        get().addEvent({ kind: 'diagnosis', title: '完成快速前测，知识地图已更新', detail: '综合答题结果、作答用时与信心自评重新计算了 13 个知识点的状态' })
        get().completeStep('start')
        set({ pretestDone: true, mapFx: { kind: 'reveal', at: Date.now() } })
      },

      startGuide: (confidence) =>
        set({
          guide: { ...initialGuide(), phase: 'chat', confidence, startedAt: Date.now() },
        }),

      patchGuide: (p) => set((s) => ({ guide: { ...s.guide, ...p } })),

      addMessage: (m) =>
        set((s) => ({
          guide: { ...s.guide, messages: [...s.guide.messages, { ...m, id: newId('msg'), createdAt: Date.now() }] },
        })),

      addTrace: (t) =>
        set((s) => {
          const start = s.guide.startedAt ?? Date.now()
          const step: TraceStep = { ...t, id: newId('tr'), t: Math.round((Date.now() - start) / 1000) }
          return { guide: { ...s.guide, trace: [...s.guide.trace, step] } }
        }),

      finishGuide: () => {
        const s = get()
        const g = s.guide
        const endedAt = Date.now()
        const timeSec = Math.max(1, Math.round((endedAt - (g.startedAt ?? endedAt)) / 1000))
        const errors = g.trace.filter((t) => t.errorType)
        const confidence = g.confidence / 100
        const stepScore = Math.max(0.2, 1 - 0.2 * errors.length - 0.1 * g.hintLevel)
        const common = {
          source: '分层引导' as const,
          title: '求 lim(x→0) (sin x − x)/x³',
          correct: errors.length === 0,
          stepScore,
          timeSec,
          expectedSec: 240,
          confidence,
          hints: g.hintLevel,
        }
        s.recordAttempt({ ...common, nodeId: 'equiv-inf', alpha: 0.2 })
        get().recordAttempt({ ...common, nodeId: 'taylor', alpha: 0.15 })
        const hist = { ...get().errorHistory }
        errors.forEach((e) => {
          hist[e.errorType!] += 1
        })
        set({ guide: { ...get().guide, phase: 'done', endedAt }, errorHistory: hist })
        get().addEvent({
          kind: 'guide',
          title: errors.length ? '分层引导：定位到错因并完成纠正' : '分层引导：独立完成求解',
          detail: `用时 ${Math.floor(timeSec / 60)} 分 ${timeSec % 60} 秒，使用提示 ${g.hintLevel}/3，出现错误 ${errors.length} 次`,
        })
        get().completeStep('guide')
      },

      resetGuide: () => set({ guide: initialGuide() }),

      patchTransfer: (p) => set((s) => ({ transfer: { ...s.transfer, ...p } })),
      resetTransfer: () => set({ transfer: initialTransfer() }),

      addReviewPlan: () => {
        if (get().reviewPlanAt) return
        set({ reviewPlanAt: Date.now() })
        get().addEvent({ kind: 'plan', title: '加入间隔复习计划', detail: '按遗忘曲线安排第 1、2、4、7、15 天复习' })
      },

      setMapFx: (mapFx) => set({ mapFx }),

      resetDemo: () => set({ ...createLearningData() }),
    }),
    {
      name: 'zhixue-demo',
      version: 1,
      partialize: (s) => {
        const { mapFx: _fx, ...rest } = s
        void _fx
        return rest
      },
    },
  ),
)
