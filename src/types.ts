export type Status = 'mastered' | 'consolidating' | 'weak' | 'retesting'

export type NodeId =
  | 'seq-limit'
  | 'func-limit'
  | 'important-limits'
  | 'infinitesimal-order'
  | 'equiv-inf'
  | 'continuity'
  | 'derivative'
  | 'diff-rules'
  | 'higher-deriv'
  | 'differential'
  | 'mvt'
  | 'lhopital'
  | 'taylor'

export type ClusterId = 'limit' | 'infinitesimal' | 'continuity' | 'derivative' | 'differential' | 'application'

export type ErrorType = 'concept' | 'calc' | 'method' | 'prereq'

export type AttemptSource = '课后作业' | '章节测验' | '课堂练习' | '快速前测' | '分层引导' | '迁移验证'

export type StepId = 'start' | 'map' | 'guide' | 'diagnosis' | 'transfer'

export type Scenario = 'preview' | 'review' | 'exam'

export interface KnowledgeNode {
  id: NodeId
  name: string
  cluster: ClusterId
  importance: 1 | 2 | 3
  desc: string
}

export interface Attempt {
  id: string
  nodeId: NodeId
  at: number
  source: AttemptSource
  title: string
  correct: boolean
  stepScore: number
  timeSec: number
  expectedSec: number
  confidence: number
  hints?: number
  evidence: number
  masteryAfter: number
}

export interface CurvePoint {
  at: number
  v: number
}

export interface NodeState {
  mastery: number
  status: Status
  curve: CurvePoint[]
}

export interface GrowthEvent {
  id: string
  at: number
  kind: 'start' | 'mastered' | 'test' | 'warning' | 'streak' | 'diagnosis' | 'guide' | 'plan' | 'transfer'
  title: string
  detail?: string
}

export type Verdict = 'correct' | 'partial' | 'wrong' | 'hint' | 'unclear'

export interface ChatMessage {
  id: string
  role: 'ai' | 'user'
  text: string
  thinking?: string[]
  verdict?: Verdict
  hintLevel?: number
  createdAt: number
  source?: 'script' | 'llm'
}

export interface TraceStep {
  id: string
  t: number
  stage: number
  kind: 'start' | 'answer' | 'hint' | 'finish'
  input: string
  verdict?: Verdict
  errorType?: ErrorType
  hintLevel: number
  note: string
}

export interface GuideSession {
  phase: 'idle' | 'chat' | 'done'
  confidence: number
  startedAt: number | null
  endedAt: number | null
  stage: number
  hintLevel: number
  wrongAtStage: number
  messages: ChatMessage[]
  trace: TraceStep[]
}
