import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, CircleCheck, CircleX, CloudDownload, Lock, Timer, BrainCircuit } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { FlowStepper, Footer, Page, PageHeader } from '../components/layout'
import { Portal } from '../components/Overlay'
import { RichText, Tex } from '../components/Tex'
import { Button, Card, Chip, SectionTitle, cn } from '../components/ui'
import { COURSES, PRETEST, SCENARIOS, SYNC_ITEMS } from '../data/practice'
import { useAppStore } from '../store/useAppStore'

const CONF_LEVELS = [
  { label: '没把握', v: 0.3 },
  { label: '有点把握', v: 0.6 },
  { label: '很有把握', v: 0.9 },
]

function SyncCard() {
  const synced = useAppStore((s) => s.synced)
  const markSynced = useAppStore((s) => s.markSynced)
  const [progress, setProgress] = useState(synced ? 1 : 0)
  const [running, setRunning] = useState(false)

  const run = () => {
    setRunning(true)
    const t0 = performance.now()
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / 1600)
      setProgress(p)
      if (p < 1) requestAnimationFrame(tick)
      else {
        setRunning(false)
        markSynced()
      }
    }
    requestAnimationFrame(tick)
  }

  return (
    <Card>
      <SectionTitle icon={<CloudDownload size={16} />} title="同步课堂学习记录" extra={synced && <span className="text-[12px] font-semibold text-emerald-500">已同步</span>} />
      <p className="mb-3 text-[12.5px] leading-relaxed text-fg-2">把课堂中已有的作业、练习和测验迁移进来，作为知识诊断的初始证据。</p>
      <div className="grid grid-cols-4 gap-2">
        {SYNC_ITEMS.map((it) => (
          <div key={it.label} className="rounded-2xl bg-muted py-2.5 text-center">
            <div className="text-[18px] font-black text-fg">{Math.round(it.count * progress)}</div>
            <div className="text-[10.5px] text-fg-3">{it.label}</div>
          </div>
        ))}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="brand-gradient h-full rounded-full" style={{ width: `${progress * 100}%` }} />
      </div>
      {!synced && (
        <Button className="mt-3 w-full" onClick={run} disabled={running}>
          {running ? '正在同步…' : '一键同步'}
        </Button>
      )}
    </Card>
  )
}

interface Result {
  choice: number
  correct: boolean
  confidence: number
  timeSec: number
}

function Diagnosing({ onDone }: { onDone: () => void }) {
  const steps = ['解析作答步骤与结果', '对比作答用时与预期用时', '校准信心自评与实际表现', '沿前置依赖传播知识状态']
  const [i, setI] = useState(0)
  const fired = useRef(false)
  useEffect(() => {
    const id = window.setInterval(() => setI((x) => x + 1), 520)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => {
    if (i >= steps.length + 1 && !fired.current) {
      fired.current = true
      onDone()
    }
  }, [i, onDone, steps.length])
  return (
    <Portal>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-50 grid place-items-center bg-slate-950/55 px-8 backdrop-blur-md">
        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="glass-strong w-full rounded-3xl p-6 text-center">
          <div className="relative mx-auto mb-4 grid h-20 w-20 place-items-center">
            <span className="absolute inset-0 animate-spin rounded-full border-4 border-brand-500/20 border-t-brand-500" />
            <BrainCircuit size={34} className="text-brand-600 dark:text-brand-300" />
          </div>
          <div className="text-[16px] font-bold text-fg">正在构建个人知识状态模型</div>
          <ul className="mt-4 space-y-2 text-left">
            {steps.map((s, k) => (
              <li key={s} className={cn('flex items-center gap-2 text-[13px] transition-opacity', k < i ? 'text-fg' : 'text-fg-3 opacity-50')}>
                {k < i ? <CircleCheck size={16} className="text-emerald-500" /> : <span className="h-4 w-4 rounded-full border-2 border-fg-3/40" />}
                {s}
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>
    </Portal>
  )
}

function Pretest() {
  const navigate = useNavigate()
  const synced = useAppStore((s) => s.synced)
  const pretestDone = useAppStore((s) => s.pretestDone)
  const recordAttempt = useAppStore((s) => s.recordAttempt)
  const finishPretest = useAppStore((s) => s.finishPretest)
  const [qi, setQi] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [conf, setConf] = useState<number | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [diagnosing, setDiagnosing] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef(Date.now())

  useEffect(() => {
    startRef.current = Date.now()
    setElapsed(0)
    const id = window.setInterval(() => setElapsed(Math.round((Date.now() - startRef.current) / 1000)), 1000)
    return () => window.clearInterval(id)
  }, [qi])

  if (!synced && !pretestDone) {
    return (
      <Card className="opacity-70">
        <SectionTitle icon={<Timer size={16} />} title="快速前测（3 题）" />
        <p className="text-[12.5px] text-fg-3">同步课堂记录后开始前测，约 1 分钟。</p>
      </Card>
    )
  }

  if (pretestDone && !diagnosing) {
    return (
      <Card>
        <SectionTitle icon={<Timer size={16} />} title="快速前测（3 题）" extra={<span className="text-[12px] font-semibold text-emerald-500">已完成</span>} />
        <p className="mb-3 text-[12.5px] text-fg-2">前测结果已并入你的知识状态模型。</p>
        <Button className="w-full" onClick={() => navigate('/map')}>
          查看知识诊断 <ArrowRight size={17} />
        </Button>
      </Card>
    )
  }

  const q = PRETEST[qi]
  const submit = () => {
    if (choice === null || conf === null) return
    const timeSec = Math.max(1, Math.round((Date.now() - startRef.current) / 1000))
    const correct = choice === q.answer
    recordAttempt({
      nodeId: q.nodeId,
      source: '快速前测',
      title: q.title,
      correct,
      stepScore: correct ? 0.86 : 0.45,
      timeSec,
      expectedSec: q.expectedSec,
      confidence: conf,
      alpha: 0.3,
    })
    setResults((r) => [...r, { choice, correct, confidence: conf, timeSec }])
    setSubmitted(true)
  }
  const nextQ = () => {
    if (qi < PRETEST.length - 1) {
      setQi(qi + 1)
      setChoice(null)
      setConf(null)
      setSubmitted(false)
    } else setDiagnosing(true)
  }
  const last = results[qi]

  return (
    <Card>
      <SectionTitle
        icon={<Timer size={16} />}
        title={`快速前测 ${qi + 1}/${PRETEST.length}`}
        extra={
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[12px] tabular-nums text-fg-2">
            <Timer size={12} /> {submitted && last ? last.timeSec : elapsed}s
          </span>
        }
      />
      <div className="mb-3 flex gap-1">
        {PRETEST.map((_, i) => (
          <span key={i} className={cn('h-1 flex-1 rounded-full', i < qi || (i === qi && submitted) ? 'bg-brand-500' : 'bg-muted')} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={q.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <div className="mb-1 text-[11px] font-semibold text-brand-600 dark:text-brand-300">{q.tag}</div>
          <div className="text-[14.5px] font-semibold text-fg">
            <RichText text={q.prompt} />
          </div>
          {q.tex && (
            <div className="my-1 text-center text-fg">
              <Tex tex={q.tex} block />
            </div>
          )}
          <div className="mt-2 grid grid-cols-2 gap-2">
            {q.options.map((o, i) => {
              const isAns = submitted && i === q.answer
              const isWrong = submitted && i === choice && i !== q.answer
              return (
                <motion.button
                  key={i}
                  data-opt={i}
                  whileTap={{ scale: 0.97 }}
                  disabled={submitted}
                  onClick={() => setChoice(i)}
                  className={cn(
                    'rounded-2xl border px-3 py-2.5 text-[14px] text-fg transition-colors',
                    isAns
                      ? 'border-emerald-500 bg-emerald-500/12'
                      : isWrong
                        ? 'border-red-500 bg-red-500/10'
                        : choice === i
                          ? 'border-brand-600 bg-brand-600/10'
                          : 'border-line bg-surface',
                  )}
                >
                  <RichText text={o} />
                </motion.button>
              )
            })}
          </div>
          {!submitted ? (
            <>
              <div className="mt-4 text-[12.5px] font-semibold text-fg-2">这道题你有多大把握？</div>
              <div className="mt-2 flex gap-2">
                {CONF_LEVELS.map((c) => (
                  <Chip key={c.label} active={conf === c.v} onClick={() => setConf(c.v)}>
                    {c.label}
                  </Chip>
                ))}
              </div>
              <Button className="mt-4 w-full" disabled={choice === null || conf === null} onClick={submit}>
                提交答案
              </Button>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
              <div className={cn('flex items-start gap-2 rounded-2xl p-3 text-[13px]', last?.correct ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                {last?.correct ? <CircleCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" /> : <CircleX size={18} className="mt-0.5 shrink-0 text-red-500" />}
                <div className="leading-relaxed text-fg-2">
                  <span className="font-semibold text-fg">{last?.correct ? '回答正确。' : '回答有误。'}</span>
                  <RichText text={q.explain} />
                </div>
              </div>
              <Button className="mt-3 w-full" onClick={nextQ}>
                {qi < PRETEST.length - 1 ? '下一题' : '生成知识状态模型'} <ArrowRight size={17} />
              </Button>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
      {diagnosing && (
        <Diagnosing
          onDone={() => {
            finishPretest()
            navigate('/map')
          }}
        />
      )}
    </Card>
  )
}

export default function Start() {
  const scenario = useAppStore((s) => s.scenario)
  const setScenario = useAppStore((s) => s.setScenario)
  return (
    <Page>
      <PageHeader title="学习迁移" subtitle="从课堂进入个人学习" />
      <FlowStepper current="start" />
      <div className="space-y-4 px-4">
        <Card>
          <SectionTitle title="选择学习场景" />
          <div className="grid gap-2">
            {SCENARIOS.map((s) => (
              <motion.button
                key={s.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => setScenario(s.id)}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors',
                  scenario === s.id ? 'border-brand-600 bg-brand-600/8' : 'border-line bg-surface',
                )}
              >
                <span className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full border-2', scenario === s.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-fg-3/40')}>
                  {scenario === s.id && <Check size={12} strokeWidth={3.5} />}
                </span>
                <div>
                  <div className="text-[14px] font-semibold text-fg">{s.name}</div>
                  <div className="text-[12px] text-fg-3">{s.desc}</div>
                </div>
              </motion.button>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle title="课程" />
          <div className="space-y-2">
            {COURSES.map((c) => (
              <div key={c.name} className={cn('flex items-center justify-between rounded-2xl px-3 py-2.5', c.available ? 'bg-brand-600/10' : 'bg-muted opacity-60')}>
                <div>
                  <div className={cn('text-[13.5px] font-semibold', c.available ? 'text-brand-700 dark:text-brand-200' : 'text-fg-2')}>{c.name}</div>
                  <div className="text-[11px] text-fg-3">{c.nodes} 个知识点</div>
                </div>
                {c.available ? <span className="text-[11.5px] font-semibold text-brand-600 dark:text-brand-300">当前课程</span> : <Lock size={15} className="text-fg-3" />}
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-fg-3">演示版本开放「高等数学」课程，其余课程为规划中的示例。</p>
        </Card>

        <SyncCard />
        <Pretest />
        <Footer />
      </div>
    </Page>
  )
}
