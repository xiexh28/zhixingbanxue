import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BrainCircuit, ChevronDown, ChevronRight, Cpu, Lightbulb, PencilLine, RotateCcw, SendHorizonal, Sparkles, Timer } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { FlowStepper, Page, PageHeader } from '../components/layout'
import { toast } from '../components/Overlay'
import { RichText, Tex } from '../components/Tex'
import { TypeRich } from '../components/Typewriter'
import { Button, Card, cn, formatDuration } from '../components/ui'
import { GUIDE_PROBLEM, HINTS, STAGES, matchFreeText, type GuideReply } from '../data/guide'
import { evaluateWithLlm, llmReady } from '../lib/llm'
import { confidenceText } from '../lib/mastery'
import { ERROR_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { ChatMessage } from '../types'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const PLACEHOLDERS = ['试着写出第一步，例如你打算怎么处理分子', '写出 sin x 的展开式，如 sin x = x - …', '写出你算得的极限值']

function useElapsed(startedAt: number | null, endedAt: number | null) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!startedAt || endedAt) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [startedAt, endedAt])
  if (!startedAt) return 0
  return Math.max(0, Math.round(((endedAt ?? now) - startedAt) / 1000))
}

function ProblemCard({ hintLevel, onWrite }: { hintLevel: number; onWrite: () => void }) {
  const hint = hintLevel > 0 ? HINTS[hintLevel - 1] : null
  return (
    <Card className="p-0">
      <div className="px-4 pt-3.5">
        <span className="brand-gradient rounded-md px-2 py-0.5 text-[11px] font-bold text-white">题目</span>
        <div className="mt-1.5 flex items-center gap-2 text-fg">
          <span className="shrink-0 text-[14.5px] font-semibold">求极限</span>
          <div className="flex-1 text-center text-[17px]">
            <Tex tex={GUIDE_PROBLEM.tex} block />
          </div>
        </div>
      </div>
      <div className="border-t border-line px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-amber-500">
            <Lightbulb size={15} /> 提示
          </span>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[1, 2, 3].map((l) => (
                <span key={l} className={cn('h-1.5 w-5 rounded-full transition-colors', l <= hintLevel ? 'bg-amber-400' : 'bg-muted')} />
              ))}
            </div>
            <span className="text-[12px] font-semibold tabular-nums text-fg-2">提示 {hintLevel}/3</span>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={hintLevel}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mt-1.5 text-[13px] leading-relaxed text-fg-2"
          >
            {hint ? (
              <>
                <b className="text-fg">
                  提示 {hintLevel}（{hint.title}）：
                </b>
                <RichText text={hint.text} />
              </>
            ) : (
              '先独立思考。卡住时可以请求提示，提示共 3 层，由浅入深。'
            )}
          </motion.p>
        </AnimatePresence>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onWrite}
          className="mt-2.5 flex w-full items-center justify-between rounded-2xl bg-brand-600/8 px-3.5 py-2.5 text-[13.5px] font-semibold text-brand-700 dark:bg-brand-400/12 dark:text-brand-200"
        >
          <span className="inline-flex items-center gap-1.5">
            <PencilLine size={15} /> 试着写出第一步
          </span>
          <ChevronRight size={16} />
        </motion.button>
      </div>
    </Card>
  )
}

function ConfidenceCard({ onStart }: { onStart: (v: number) => void }) {
  const [v, setV] = useState(70)
  return (
    <Card>
      <div className="text-[15px] font-bold text-fg">开始前，先评估一下把握</div>
      <p className="mt-1 text-[12.5px] leading-relaxed text-fg-3">信心自评会和你的实际表现对比，用来识别「以为会、其实不会」的知识点。点击开始后计时。</p>
      <div className="mt-4 flex items-end justify-between">
        <span className="text-[12.5px] text-fg-2">信心自评</span>
        <span className="text-[15px] font-bold text-brand-600 dark:text-brand-300">
          {v}% · {confidenceText(v / 100)}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="range mt-3"
        style={{ ['--val' as string]: `${v}%` }}
        aria-label="信心自评"
      />
      <div className="mt-1.5 flex justify-between text-[10.5px] text-fg-3">
        <span>没把握</span>
        <span>一般</span>
        <span>很有把握</span>
      </div>
      <Button className="mt-4 w-full" onClick={() => onStart(v)}>
        <Timer size={17} /> 开始作答
      </Button>
    </Card>
  )
}

function Thinking({ steps, shown, live }: { steps: string[]; shown: number; live: boolean }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="mb-2 rounded-xl bg-muted px-2.5 py-2">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-[11.5px] font-semibold text-fg-3">
        <span className="inline-flex items-center gap-1">
          <BrainCircuit size={13} className={live ? 'animate-pulse text-brand-500' : ''} />
          <span className={live ? 'shimmer-text' : ''}>{live ? '正在分析你的步骤…' : '思考过程'}</span>
        </span>
        <ChevronDown size={14} className={cn('transition-transform', !open && '-rotate-90')} />
      </button>
      {open && (
        <ol className="mt-1.5 space-y-1">
          {steps.slice(0, shown).map((s, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex gap-1.5 text-[11.5px] leading-snug text-fg-2">
              <span className="mt-[3px] grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full bg-brand-500/15 text-[9px] font-bold text-brand-600 dark:text-brand-300">{i + 1}</span>
              {s}
            </motion.li>
          ))}
        </ol>
      )}
    </div>
  )
}

function AiBubble({ msg, animate, onDone }: { msg: ChatMessage; animate: boolean; onDone: () => void }) {
  const steps = msg.thinking ?? []
  const [shown, setShown] = useState(animate ? 0 : steps.length)
  const [replyOn, setReplyOn] = useState(!animate || steps.length === 0)
  const [typed, setTyped] = useState(!animate)

  useEffect(() => {
    if (!animate || steps.length === 0) return
    let i = 0
    const id = window.setInterval(() => {
      i++
      setShown(i)
      if (i >= steps.length) {
        window.clearInterval(id)
        window.setTimeout(() => setReplyOn(true), 280)
      }
    }, 380)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const hint = msg.hintLevel ? HINTS[msg.hintLevel - 1] : null
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2">
      <span className="brand-gradient mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-white shadow-[0_6px_14px_-6px_rgba(30,94,255,0.9)]">
        <Sparkles size={15} />
      </span>
      <div className="glass min-w-0 max-w-[86%] rounded-2xl rounded-tl-md px-3.5 py-2.5">
        {steps.length > 0 && <Thinking steps={steps} shown={shown} live={!replyOn} />}
        {replyOn && (
          <div className="whitespace-pre-line text-[14px] leading-relaxed text-fg">
            <TypeRich
              text={msg.text}
              animate={animate}
              onDone={() => {
                setTyped(true)
                onDone()
              }}
            />
          </div>
        )}
        {hint && typed && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="mt-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-[12.5px] leading-relaxed text-fg-2">
            <div className="mb-0.5 inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
              <Lightbulb size={13} /> 提示 {msg.hintLevel}/3 · {hint.title}
            </div>
            <div>
              <RichText text={hint.text} />
            </div>
          </motion.div>
        )}
        {msg.source === 'llm' && (
          <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-fg-3">
            <Cpu size={11} /> 由已配置的大模型生成
          </div>
        )}
      </div>
    </motion.div>
  )
}

function UserBubble({ msg }: { msg: ChatMessage }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
      <div className="brand-gradient max-w-[80%] rounded-2xl rounded-tr-md px-3.5 py-2.5 text-[14px] leading-relaxed text-white shadow-[0_8px_18px_-10px_rgba(30,94,255,0.9)] [&_.katex]:text-white">
        <RichText text={msg.text} />
      </div>
    </motion.div>
  )
}

function TypingBubble() {
  return (
    <div className="flex items-start gap-2">
      <span className="brand-gradient grid h-8 w-8 shrink-0 place-items-center rounded-full text-white">
        <Sparkles size={15} />
      </span>
      <div className="glass flex items-center gap-2 rounded-2xl rounded-tl-md px-3.5 py-3">
        <span className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-brand-500" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />
          ))}
        </span>
        <span className="shimmer-text text-[12px]">正在阅读你的作答</span>
      </div>
    </div>
  )
}

function Summary({ elapsed }: { elapsed: number }) {
  const navigate = useNavigate()
  const guide = useAppStore((s) => s.guide)
  const resetGuide = useAppStore((s) => s.resetGuide)
  const errors = guide.trace.filter((t) => t.errorType)
  const first = errors[0]?.errorType
  let remark = '信心自评与实际表现基本一致。'
  if (guide.confidence >= 60 && errors.length) remark = `开始时你的信心是 ${guide.confidence}%，过程中却出现了 ${errors.length} 次错误，这是「以为会、其实不会」的典型信号。`
  else if (guide.confidence < 50 && !errors.length) remark = `你开始时只有 ${guide.confidence}% 的把握，却没有出错，其实你比自己以为的更会。`
  return (
    <motion.div initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl" />
        <div className="text-[16px] font-bold text-fg">{errors.length ? '完成！你在引导下推出了结果' : '完成！你独立推出了结果'}</div>
        <div className="my-2 rounded-2xl bg-muted py-1 text-center text-[17px] text-fg">
          <Tex tex={`${GUIDE_PROBLEM.tex} = -\\dfrac{1}{6}`} block />
        </div>
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {[
            ['用时', formatDuration(elapsed)],
            ['提示', `${guide.hintLevel}/3`],
            ['错误', `${errors.length} 次`],
            ['信心', `${guide.confidence}%`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-muted px-1 py-2">
              <div className="text-[10.5px] text-fg-3">{k}</div>
              <div className="text-[12.5px] font-bold text-fg">{v}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-fg-2">
          {first && (
            <>
              初步归因：<b className="text-red-500">{ERROR_META[first].label}</b>。
            </>
          )}
          {remark}
        </p>
        <Button className="mt-3 w-full" onClick={() => navigate('/diagnosis')}>
          查看错因分析 <ArrowRight size={17} />
        </Button>
        <button onClick={resetGuide} className="mt-2 inline-flex w-full items-center justify-center gap-1 py-1.5 text-[12.5px] text-fg-3">
          <RotateCcw size={13} /> 重新作答
        </button>
      </Card>
    </motion.div>
  )
}

export default function Guide() {
  const guide = useAppStore((s) => s.guide)
  const llm = useAppStore((s) => s.llm)
  const startGuide = useAppStore((s) => s.startGuide)
  const [busy, setBusy] = useState(false)
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set())
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)
  const mountedAt = useRef(Date.now())
  const elapsed = useElapsed(guide.startedAt, guide.endedAt)
  const useLlm = llmReady(llm)

  const lastAi = [...guide.messages].reverse().find((m) => m.role === 'ai')
  const isAnimated = (m: ChatMessage) => m.createdAt >= mountedAt.current - 50
  const lastReady = !lastAi || !isAnimated(lastAi) || doneIds.has(lastAi.id)
  const canAnswer = guide.phase === 'chat' && !busy && lastReady
  const stage = STAGES[Math.min(guide.stage, STAGES.length - 1)]

  useLayoutEffect(() => {
    const el = chatRef.current
    const scroller = document.getElementById('scroller')
    if (!el || !scroller) return
    const ro = new ResizeObserver(() => scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' }))
    ro.observe(el)
    if (dockRef.current) ro.observe(dockRef.current)
    return () => ro.disconnect()
  }, [guide.phase])

  const start = (v: number) => {
    mountedAt.current = Date.now() - 100
    startGuide(v)
    useAppStore.getState().addTrace({ stage: 0, kind: 'start', input: `信心自评 ${v}%（${confidenceText(v / 100)}）`, hintLevel: 0, note: '开始作答，开始计时' })
    useAppStore.getState().addMessage({
      role: 'ai',
      text: `你好，我是你的学习教练。这道题我不会直接给出答案，我们一起一步步把它推出来。\n\n${STAGES[0].question}`,
      thinking: ['读取题目：x→0 时分子、分母都趋于 0', '识别题型：0/0 型未定式，分子是差式', '关联知识点：等价无穷小、泰勒展开', '引导策略：先请学生说出第一步的方法'],
    })
  }

  const respond = async (text: string, preset?: GuideReply) => {
    if (!canAnswer || !text.trim()) return
    const store = useAppStore.getState()
    setBusy(true)
    setInput('')
    store.addMessage({ role: 'user', text })
    const g = store.guide
    const stageIdx = g.stage
    let reply: GuideReply
    let source: ChatMessage['source'] = 'script'
    const t0 = Date.now()
    if (preset) reply = preset
    else if (useLlm) {
      try {
        reply = await evaluateWithLlm(llm, { stage: STAGES[stageIdx], stageIndex: stageIdx, hintLevel: g.hintLevel, history: g.messages, input: text })
        source = 'llm'
      } catch (e) {
        toast('大模型调用失败，已切换为内置引导', String((e as Error).message).slice(0, 80), 'warn')
        reply = matchFreeText(stageIdx, text)
      }
    } else reply = matchFreeText(stageIdx, text)
    await sleep(Math.max(0, 750 - (Date.now() - t0)))

    let hintLevel = g.hintLevel
    let wrongAt = g.wrongAtStage
    let advance = false
    let revealed = false
    if (reply.verdict === 'hint') hintLevel = Math.min(3, hintLevel + 1)
    else if (reply.verdict === 'wrong') {
      wrongAt += 1
      hintLevel = Math.min(3, Math.max(hintLevel, stageIdx + 1))
      if (wrongAt >= 2) {
        advance = true
        revealed = true
      }
    } else if (reply.verdict === 'correct' || reply.verdict === 'partial') advance = true

    store.addTrace({
      stage: stageIdx,
      kind: reply.verdict === 'hint' ? 'hint' : 'answer',
      input: text,
      verdict: reply.verdict,
      errorType: reply.errorType,
      hintLevel,
      note: reply.note,
    })

    const next = advance ? stageIdx + 1 : stageIdx
    const finished = next >= STAGES.length
    let aiText = reply.reply
    if (revealed) aiText += `\n\n${STAGES[stageIdx].reveal}`
    if (advance && !finished) aiText += `\n\n${STAGES[next].question}`
    if (finished) aiText += '\n\n整道题完成了。回顾一下：差式里不能直接做等价替换，要把展开阶数做到和分母一致。'

    store.addMessage({
      role: 'ai',
      text: aiText,
      thinking: reply.thinking,
      verdict: reply.verdict,
      hintLevel: hintLevel > g.hintLevel ? hintLevel : undefined,
      source,
    })
    store.patchGuide({ hintLevel, stage: finished ? stageIdx : next, wrongAtStage: advance ? 0 : wrongAt })
    if (finished) {
      store.addTrace({ stage: stageIdx, kind: 'finish', input: '完成作答', hintLevel, note: `共使用提示 ${hintLevel}/3` })
      store.finishGuide()
    }
    setBusy(false)
  }

  const requestHint = () => respond('请给我一点提示', STAGES[guide.stage].options.find((o) => o.verdict === 'hint'))

  const focusInput = () => {
    if (guide.phase === 'chat') inputRef.current?.focus()
    else if (guide.phase === 'idle') toast('先完成信心自评', '点击「开始作答」后即可输入你的步骤')
  }

  const options = useMemo(() => stage.options.filter((o) => o.verdict !== 'hint'), [stage])

  return (
    <Page>
      <PageHeader
        title="分层引导答疑"
        subtitle={useLlm ? '苏格拉底式引导 · 已接入大模型' : '苏格拉底式引导 · 内置引导脚本'}
        right={
          guide.phase !== 'idle' && (
            <span className={cn('glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12.5px] font-semibold tabular-nums', guide.phase === 'done' ? 'text-emerald-500' : 'text-fg')}>
              <Timer size={13} /> {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}
            </span>
          )
        }
      />
      <FlowStepper current="guide" />
      <div className="space-y-3 px-4">
        <ProblemCard hintLevel={guide.hintLevel} onWrite={focusInput} />
        {guide.phase === 'idle' && <ConfidenceCard onStart={start} />}
        {guide.phase !== 'idle' && (
          <div ref={chatRef} className="space-y-3 pt-1">
            {guide.messages.map((m) =>
              m.role === 'ai' ? (
                <AiBubble key={m.id} msg={m} animate={isAnimated(m)} onDone={() => setDoneIds((s) => new Set(s).add(m.id))} />
              ) : (
                <UserBubble key={m.id} msg={m} />
              ),
            )}
            {busy && <TypingBubble />}
            {guide.phase === 'done' && lastReady && <Summary elapsed={elapsed} />}
          </div>
        )}
      </div>

      {guide.phase === 'chat' && (
        <div ref={dockRef} className="sticky bottom-0 z-10 mt-3 bg-gradient-to-t from-[var(--bg-2)] via-[var(--bg-2)]/95 to-transparent px-4 pb-[calc(var(--safe-bottom)+10px)] pt-4">
          <AnimatePresence>
            {canAnswer && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="mb-2">
                <div className="mb-1.5 flex items-center justify-between text-[11.5px] text-fg-3">
                  <span>
                    第 {guide.stage + 1}/3 步 · {stage.title}：选择或自己写
                  </span>
                  <button disabled={guide.hintLevel >= 3} onClick={requestHint} className="inline-flex items-center gap-0.5 font-semibold text-amber-500 disabled:opacity-40">
                    <Lightbulb size={12} /> 再给一点提示
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {options.map((o) => (
                    <motion.button
                      key={o.id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => respond(o.label, o)}
                      className="glass rounded-xl px-3 py-2 text-left text-[13.5px] text-fg"
                    >
                      <RichText text={o.label} />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <form
            className="glass-strong flex items-center gap-2 rounded-2xl p-1.5 pl-3.5"
            onSubmit={(e) => {
              e.preventDefault()
              respond(input)
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={PLACEHOLDERS[guide.stage]}
              className="min-w-0 flex-1 bg-transparent text-[16px] text-fg outline-none placeholder:text-[13.5px] placeholder:text-fg-3"
              enterKeyHint="send"
            />
            <motion.button whileTap={{ scale: 0.9 }} disabled={!canAnswer || !input.trim()} className="brand-gradient grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white disabled:opacity-40" aria-label="发送">
              <SendHorizonal size={17} />
            </motion.button>
          </form>
        </div>
      )}
    </Page>
  )
}
