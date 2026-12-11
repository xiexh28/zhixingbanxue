import { AnimatePresence, animate, motion } from 'framer-motion'
import { ArrowRight, CircleCheck, CircleX, Network, Radar, RotateCcw, Timer, Trophy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { KnowledgeGraph, type Celebrate } from '../components/KnowledgeGraph'
import { FlowStepper, Footer, Page, PageHeader } from '../components/layout'
import { Portal, burstAt, toast } from '../components/Overlay'
import { RichText, Tex } from '../components/Tex'
import { Button, Card, Chip, StatusPill, cn } from '../components/ui'
import { nodeById } from '../data/course'
import { TRANSFER } from '../data/practice'
import { MASTERED_AT, statusOf } from '../lib/mastery'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { NodeId, Status } from '../types'

const SUBSET: NodeId[] = ['important-limits', 'infinitesimal-order', 'higher-deriv', 'mvt', 'equiv-inf', 'taylor']
const TRACKED: NodeId[] = ['equiv-inf', 'taylor']
const CONF_LEVELS = [
  { label: '没把握', v: 0.3 },
  { label: '有点把握', v: 0.6 },
  { label: '很有把握', v: 0.9 },
]

function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const prev = useRef(value)
  useEffect(() => {
    const ctrl = animate(prev.current, value, {
      duration: 1.1,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v))
      },
    })
    prev.current = value
    return () => ctrl.stop()
  }, [value])
  return <span ref={ref}>{Math.round(value)}</span>
}

function StageTrack({ status }: { status: Status }) {
  const idx = status === 'mastered' ? 2 : status === 'retesting' ? 1 : 0
  const labels: { st: Status; label: string }[] = [
    { st: status === 'weak' ? 'weak' : 'consolidating', label: status === 'weak' ? '前置薄弱' : '待巩固' },
    { st: 'retesting', label: '复测中' },
    { st: 'mastered', label: '已掌握' },
  ]
  return (
    <div className="relative mt-3 flex justify-between px-2">
      <div className="absolute left-8 right-8 top-[13px] h-1 rounded-full bg-muted" />
      <motion.div
        className="absolute left-8 top-[13px] h-1 rounded-full bg-gradient-to-r from-amber-400 via-blue-500 to-emerald-500"
        initial={false}
        animate={{ width: `calc((100% - 4rem) * ${idx / 2})` }}
        transition={{ duration: 0.8 }}
      />
      {labels.map((l, i) => (
        <div key={l.label} className="relative z-10 flex w-16 flex-col items-center">
          <motion.span
            initial={false}
            animate={{ scale: i === idx ? 1.18 : 1, backgroundColor: i <= idx ? STATUS_META[l.st].color : 'rgba(148,163,184,0.35)' }}
            className="grid h-7 w-7 place-items-center rounded-full text-[12px] font-bold text-white shadow"
          >
            {i < idx ? '✓' : i + 1}
          </motion.span>
          <span className={cn('mt-1 text-[11.5px]', i === idx ? 'font-bold text-fg' : 'text-fg-3')}>{l.label}</span>
        </div>
      ))}
    </div>
  )
}

function ResultModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const transfer = useAppStore((s) => s.transfer)
  const nodes = useAppStore((s) => s.nodes)
  const mastered = transfer.result === 'mastered'
  return (
    <Portal>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-50 grid place-items-center bg-slate-950/55 px-6 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.6, y: 40, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', damping: 16, stiffness: 220 }}
          className="glass-strong relative w-full overflow-hidden rounded-[28px] p-6 text-center"
        >
          <div className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-48 w-48 rounded-full bg-emerald-400/30 blur-3xl" />
          <motion.div
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.15, damping: 10, stiffness: 200 }}
            className={cn('relative mx-auto grid h-20 w-20 place-items-center rounded-full text-white shadow-[0_16px_36px_-12px_rgba(34,197,94,0.9)]', mastered ? 'bg-gradient-to-br from-emerald-400 to-green-600' : 'brand-gradient')}
          >
            <Trophy size={38} />
          </motion.div>
          <div className="mt-4 text-[13px] font-semibold text-fg-3">迁移验证{mastered ? '通过' : '完成'}</div>
          <div className="mt-1 text-[22px] font-black text-fg">
            等价无穷小 · <span className={mastered ? 'text-emerald-500' : 'text-brand-600'}>{mastered ? '已掌握' : STATUS_META[nodes['equiv-inf'].status].label}</span>
          </div>
          <div className="mt-4 space-y-2 text-left">
            {TRACKED.map((id) => {
              const snap = transfer.snapshot?.[id]
              if (!snap) return null
              return (
                <div key={id} className="flex items-center justify-between rounded-2xl bg-muted px-3 py-2.5">
                  <span className="text-[13px] font-semibold text-fg">{nodeById(id).name}</span>
                  <span className="flex items-center gap-1.5">
                    <StatusPill status={snap.status} />
                    <ArrowRight size={13} className="text-fg-3" />
                    <StatusPill status={nodes[id].status} />
                  </span>
                </div>
              )
            })}
            <div className="flex items-center justify-between rounded-2xl bg-muted px-3 py-2.5 text-[13px]">
              <span className="font-semibold text-fg">掌握度</span>
              <span className="font-bold tabular-nums text-fg">
                {Math.round((transfer.snapshot?.['equiv-inf']?.mastery ?? 0) * 100)}% → <span className="text-emerald-500">{Math.round(nodes['equiv-inf'].mastery * 100)}%</span>
              </span>
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-fg-3">
            {mastered ? '从「做对一道题」到「掌握一类题」：变式题与辨析题都已通过，知识地图已同步更新。' : '还差一点，已为你保留复测状态，按间隔复习计划再练一次。'}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="ghost" className="text-[14px]" onClick={() => navigate('/insights')}>
              <Radar size={16} /> 学情洞察
            </Button>
            <Button variant={mastered ? 'success' : 'primary'} className="text-[14px]" onClick={() => navigate('/map')}>
              <Network size={16} /> 知识地图
            </Button>
          </div>
          <button onClick={onClose} className="mt-2 py-1 text-[12px] text-fg-3">
            留在本页
          </button>
        </motion.div>
      </motion.div>
    </Portal>
  )
}

export default function Transfer() {
  const transfer = useAppStore((s) => s.transfer)
  const equiv = useAppStore((s) => s.nodes['equiv-inf'])
  const patchTransfer = useAppStore((s) => s.patchTransfer)
  const [choice, setChoice] = useState<number | null>(null)
  const [conf, setConf] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ correct: boolean; text: string } | null>(null)
  const [tries, setTries] = useState(0)
  const [celebrate, setCelebrate] = useState<Celebrate | null>(null)
  const [modal, setModal] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef(Date.now())
  const qCardRef = useRef<HTMLDivElement>(null)
  const q = TRANSFER[Math.min(transfer.index, TRANSFER.length - 1)]

  useEffect(() => {
    const s = useAppStore.getState()
    if (!s.transfer.startedAt || !s.transfer.snapshot) {
      s.patchTransfer({
        startedAt: Date.now(),
        snapshot: Object.fromEntries(TRACKED.map((id) => [id, { status: s.nodes[id].status, mastery: s.nodes[id].mastery }])),
      })
    }
  }, [])

  useEffect(() => {
    startRef.current = Date.now()
    setElapsed(0)
    if (transfer.done) return
    const id = window.setInterval(() => setElapsed(Math.round((Date.now() - startRef.current) / 1000)), 1000)
    return () => window.clearInterval(id)
  }, [transfer.index, transfer.done])

  const finalize = () => {
    const s = useAppStore.getState()
    const m = s.nodes['equiv-inf'].mastery
    const mastered = m >= MASTERED_AT
    const from = s.transfer.snapshot?.['equiv-inf']?.status ?? 'consolidating'
    const to: Status = mastered ? 'mastered' : 'retesting'
    s.setStatus('equiv-inf', to)
    s.patchTransfer({ done: true, result: mastered ? 'mastered' : 'pending' })
    s.addEvent({
      kind: 'transfer',
      title: mastered ? '迁移验证通过：「等价无穷小」达成掌握' : '迁移验证：「等价无穷小」继续复测',
      detail: `掌握度 ${Math.round((s.transfer.snapshot?.['equiv-inf']?.mastery ?? m) * 100)}% → ${Math.round(m * 100)}%`,
    })
    s.completeStep('transfer')
    s.setMapFx({ kind: 'levelup', nodeId: 'equiv-inf', from, to, at: Date.now() })
    if (mastered) {
      setCelebrate({ id: 'equiv-inf', key: Date.now() })
      window.setTimeout(() => burstAt(qCardRef.current, { count: 120 }), 450)
    }
    window.setTimeout(() => setModal(true), mastered ? 1300 : 400)
  }

  const submit = () => {
    if (choice === null || conf === null) return
    const s = useAppStore.getState()
    const correct = choice === q.answer
    const timeSec = Math.max(1, Math.round((Date.now() - startRef.current) / 1000))
    const title = q.title
    s.recordAttempt({
      nodeId: q.nodeId,
      source: '迁移验证',
      title,
      correct,
      stepScore: correct ? (tries ? 0.7 : 0.9) : 0.5,
      timeSec,
      expectedSec: q.expectedSec,
      confidence: conf,
      alpha: correct ? 0.45 : 0.2,
    })
    if (correct && q.secondary) {
      s.recordAttempt({ nodeId: q.secondary.nodeId, source: '迁移验证', title, correct, stepScore: 0.85, timeSec, expectedSec: q.expectedSec, confidence: conf, alpha: q.secondary.alpha })
    }
    s.patchTransfer({ log: [...s.transfer.log, { qid: q.id, choice, correct, at: Date.now() }] })
    if (!correct) {
      setFeedback({ correct: false, text: q.wrongExplain?.[choice] ?? q.explain })
      setTries((t) => t + 1)
      return
    }
    setFeedback({ correct: true, text: q.explain })
    if (transfer.index === 0) {
      s.setStatus('equiv-inf', 'retesting')
      toast('等价无穷小：进入复测', '变式题已通过，节点状态更新为「复测中」', 'info')
    } else {
      const m = useAppStore.getState().nodes['equiv-inf'].mastery
      if (m >= MASTERED_AT || transfer.index >= TRANSFER.length - 1) finalize()
    }
  }

  const next = () => {
    patchTransfer({ index: transfer.index + 1 })
    setChoice(null)
    setConf(null)
    setFeedback(null)
    setTries(0)
  }

  const retry = () => {
    setChoice(null)
    setFeedback(null)
  }

  const restart = () => {
    const s = useAppStore.getState()
    s.resetTransfer()
    s.patchTransfer({
      startedAt: Date.now(),
      snapshot: Object.fromEntries(TRACKED.map((id) => [id, { status: s.nodes[id].status, mastery: s.nodes[id].mastery }])),
    })
    if (s.nodes['equiv-inf'].status === 'retesting') s.setStatus('equiv-inf', statusOf(s.nodes['equiv-inf'].mastery))
    setChoice(null)
    setConf(null)
    setFeedback(null)
    setTries(0)
  }

  const showNext = feedback?.correct && !transfer.done

  return (
    <Page>
      <PageHeader
        title="迁移验证"
        subtitle="用变式题确认真正掌握"
        right={
          !transfer.done && (
            <span className="glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12.5px] font-semibold tabular-nums text-fg">
              <Timer size={13} /> {elapsed}s
            </span>
          )
        }
      />
      <FlowStepper current="transfer" />
      <div className="space-y-4 px-4">
        <Card className="relative overflow-hidden p-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[14px] font-bold text-fg">知识节点：等价无穷小</span>
            <span className="text-[12px] text-fg-2">
              掌握度{' '}
              <b className="text-[16px] tabular-nums" style={{ color: STATUS_META[equiv.status].color }}>
                <AnimatedNumber value={equiv.mastery * 100} />%
              </b>
            </span>
          </div>
          <StageTrack status={equiv.status} />
          <KnowledgeGraph subset={SUBSET} focusId="equiv-inf" celebrate={celebrate} className="mt-1" />
        </Card>

        {!transfer.done ? (
          <div ref={qCardRef}>
            <Card>
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-semibold text-white">{q.tag}</span>
                <span className="text-[11.5px] text-fg-3">
                  第 {transfer.index + 1} 题 · {transfer.index === 0 ? '通过后进入复测' : '通过后确认掌握'}
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
                  <div className="text-[14.5px] font-semibold text-fg">
                    <RichText text={q.prompt} />
                  </div>
                  {q.tex && (
                    <div className="my-1 text-center text-[17px] text-fg">
                      <Tex tex={q.tex} block />
                    </div>
                  )}
                  <div className={cn('mt-2 grid gap-2', q.tex ? 'grid-cols-2' : 'grid-cols-1')}>
                    {q.options.map((o, i) => {
                      const isAns = feedback?.correct && i === q.answer
                      const isWrong = feedback && !feedback.correct && i === choice
                      return (
                        <motion.button
                          key={i}
                          data-opt={i}
                          whileTap={{ scale: 0.97 }}
                          disabled={!!feedback}
                          onClick={() => setChoice(i)}
                          className={cn(
                            'overflow-x-auto rounded-2xl border px-3 py-2.5 text-[14px] text-fg transition-colors',
                            q.tex ? 'text-center' : 'text-left',
                            isAns ? 'border-emerald-500 bg-emerald-500/12' : isWrong ? 'border-red-500 bg-red-500/10' : choice === i ? 'border-brand-600 bg-brand-600/10' : 'border-line bg-surface',
                          )}
                        >
                          {!q.tex && <span className="mr-1.5 font-semibold text-fg-3">{String.fromCharCode(65 + i)}.</span>}
                          <RichText text={o} />
                        </motion.button>
                      )
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {!feedback && (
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
              )}

              {feedback && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                  <div className={cn('flex items-start gap-2 rounded-2xl p-3 text-[13px]', feedback.correct ? 'bg-emerald-500/10' : 'bg-red-500/10')}>
                    {feedback.correct ? <CircleCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" /> : <CircleX size={18} className="mt-0.5 shrink-0 text-red-500" />}
                    <div className="leading-relaxed text-fg-2">
                      <span className="font-semibold text-fg">{feedback.correct ? '回答正确。' : '再想一想。'}</span>
                      <RichText text={feedback.text} />
                    </div>
                  </div>
                  {!feedback.correct && (
                    <Button variant="soft" className="mt-3 w-full" onClick={retry}>
                      <RotateCcw size={16} /> 再试一次
                    </Button>
                  )}
                  {showNext && (
                    <Button className="mt-3 w-full" onClick={next}>
                      {transfer.index === 0 ? '下一题：辨析复测' : '再做一道复测题'} <ArrowRight size={17} />
                    </Button>
                  )}
                </motion.div>
              )}
            </Card>
          </div>
        ) : (
          <Card className={cn(transfer.result === 'mastered' ? 'bg-gradient-to-br from-emerald-500/12 to-transparent' : '')}>
            <div className="flex items-center gap-3">
              <span className={cn('grid h-12 w-12 place-items-center rounded-2xl text-white', transfer.result === 'mastered' ? 'bg-gradient-to-br from-emerald-400 to-green-600' : 'brand-gradient')}>
                <Trophy size={24} />
              </span>
              <div>
                <div className="text-[16px] font-bold text-fg">{transfer.result === 'mastered' ? '迁移验证已通过' : '迁移验证已完成'}</div>
                <div className="text-[12px] text-fg-3">
                  共作答 {transfer.log.length} 次，正确 {transfer.log.filter((l) => l.correct).length} 次
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="ghost" className="text-[14px]" onClick={() => setModal(true)}>
                查看结果
              </Button>
              <Button variant="soft" className="text-[14px]" onClick={restart}>
                <RotateCcw size={15} /> 再练一组
              </Button>
            </div>
          </Card>
        )}
        <Footer />
      </div>
      <AnimatePresence>{modal && <ResultModal onClose={() => setModal(false)} />}</AnimatePresence>
    </Page>
  )
}
