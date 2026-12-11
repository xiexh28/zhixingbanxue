import { motion } from 'framer-motion'
import { ArrowRight, CalendarCheck2, CalendarDays, CircleCheck, CircleX, FileStack, Pause, Play, Share2, TriangleAlert, Lightbulb, Flag } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { EChart, useChartTheme, type EChartsOption } from '../components/EChart'
import { FlowStepper, Footer, Page, PageHeader } from '../components/layout'
import { Sheet, toast } from '../components/Overlay'
import { RichText, Tex } from '../components/Tex'
import { Button, Card, SectionTitle, StatusPill, cn, hexA } from '../components/ui'
import { DEMO_TRACE, STAGES } from '../data/guide'
import { VARIANTS } from '../data/practice'
import { forgettingSeries, planDates } from '../lib/review'
import { ERROR_META, ERROR_ORDER } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { ErrorType, TraceStep, Verdict } from '../types'

const ROOT_CAUSE: Record<ErrorType, { cause: string; advice: string }> = {
  concept: {
    cause: '把「等价无穷小可以替换乘除因子」误推广到了加减运算，替换时丢掉了决定结果的高阶项。',
    advice: '先做一道变式题巩固「差式先化积或展开」，再做一道辨析题区分合法与不合法的替换。',
  },
  calc: {
    cause: '思路正确，但在展开式代入和合并同类项时符号处理不够细致。',
    advice: '代入展开式后逐项写出抵消过程，最后单独核对符号。',
  },
  method: {
    cause: '没有根据分母的阶数确定展开阶数，导致结果无法确定。',
    advice: '记住「分子展开到与分母同阶」这一原则，先判断分母阶数再动笔。',
  },
  prereq: {
    cause: '常用函数的麦克劳林公式记忆混淆，泰勒展开这一前置知识不牢。',
    advice: '用 2 天时间默写 sin x、cos x、eˣ、ln(1+x) 的展开式，再回到本题型。',
  },
}

const VERDICT_STYLE: Record<Verdict | 'start' | 'finish', { color: string; label: string }> = {
  correct: { color: '#22C55E', label: '正确' },
  partial: { color: '#F59E0B', label: '可行' },
  wrong: { color: '#EF4444', label: '错误' },
  hint: { color: '#F59E0B', label: '求助' },
  unclear: { color: '#94A3B8', label: '追问' },
  start: { color: '#1E5EFF', label: '开始' },
  finish: { color: '#1E5EFF', label: '完成' },
}

const mmss = (t: number) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`

function Journey({ trace }: { trace: TraceStep[] }) {
  const [cursor, setCursor] = useState(trace.length)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setCursor((c) => {
        if (c >= trace.length) {
          setPlaying(false)
          return c
        }
        return c + 1
      })
    }, 900)
    return () => window.clearInterval(id)
  }, [playing, trace.length])

  const play = () => {
    if (playing) return setPlaying(false)
    setCursor(cursor >= trace.length ? 0 : cursor)
    setPlaying(true)
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <Button variant="soft" className="px-3 py-2 text-[13px]" onClick={play}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {playing ? '暂停' : '回放作答过程'}
        </Button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div className="brand-gradient h-full" animate={{ width: `${(cursor / trace.length) * 100}%` }} />
        </div>
        <span className="text-[11px] tabular-nums text-fg-3">
          {cursor}/{trace.length}
        </span>
      </div>
      <ol className="relative ml-2 border-l-2 border-line pl-5">
        {trace.map((t, i) => {
          const key = t.kind === 'start' || t.kind === 'finish' ? t.kind : t.verdict ?? 'unclear'
          const st = VERDICT_STYLE[key]
          const visible = i < cursor
          const active = playing && i === cursor - 1
          return (
            <motion.li
              key={t.id}
              animate={{ opacity: visible ? 1 : 0.18, x: active ? 4 : 0 }}
              className={cn('relative mb-4 rounded-2xl p-2.5 transition-colors last:mb-0', active ? 'bg-brand-600/8' : '')}
            >
              <span className="absolute -left-[31px] top-3 grid h-4 w-4 place-items-center rounded-full ring-4 ring-[var(--surface-strong)]" style={{ background: st.color }} />
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-mono font-semibold text-fg-2">{mmss(t.t)}</span>
                {t.kind !== 'start' && t.kind !== 'finish' && <span className="rounded-full bg-muted px-1.5 py-0.5 text-fg-3">第 {t.stage + 1} 步 · {STAGES[t.stage].title}</span>}
                <span className="rounded-full px-1.5 py-0.5 font-semibold" style={{ background: hexA(st.color, 0.14), color: st.color }}>
                  {st.label}
                </span>
                {t.errorType && (
                  <span className="rounded-full px-1.5 py-0.5 font-semibold" style={{ background: hexA(ERROR_META[t.errorType].color, 0.14), color: ERROR_META[t.errorType].color }}>
                    {ERROR_META[t.errorType].label}
                  </span>
                )}
                {t.hintLevel > 0 && <span className="text-amber-500">提示 {t.hintLevel}/3</span>}
              </div>
              <div className="mt-1 text-[13.5px] font-medium text-fg">
                <RichText text={t.input} />
              </div>
              <div className="mt-0.5 text-[12px] text-fg-3">{t.note}</div>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}

export default function Diagnosis() {
  const navigate = useNavigate()
  const guide = useAppStore((s) => s.guide)
  const errorHistory = useAppStore((s) => s.errorHistory)
  const reviewPlanAt = useAppStore((s) => s.reviewPlanAt)
  const addReviewPlan = useAppStore((s) => s.addReviewPlan)
  const completeStep = useAppStore((s) => s.completeStep)
  const equiv = useAppStore((s) => s.nodes['equiv-inf'])
  const [journey, setJourney] = useState(false)
  const ct = useChartTheme()

  const done = guide.phase === 'done'
  const trace: TraceStep[] = done ? guide.trace : DEMO_TRACE.map((t, i) => ({ ...t, id: `demo-${i}` }))
  const confidence = done ? guide.confidence : 80
  const errors = trace.filter((t) => t.errorType)
  const counts = Object.fromEntries(ERROR_ORDER.map((e) => [e, errors.filter((x) => x.errorType === e).length])) as Record<ErrorType, number>
  const primary = errors.length
    ? [...ERROR_ORDER].sort((a, b) => counts[b] - counts[a] || trace.findIndex((t) => t.errorType === a) - trace.findIndex((t) => t.errorType === b))[0]
    : null
  const primaryStep = primary ? trace.find((t) => t.errorType === primary) : null

  useEffect(() => {
    if (done) completeStep('diagnosis')
  }, [done, completeStep])

  const totals = ERROR_ORDER.map((e) => ({ e, session: counts[e], total: errorHistory[e] + (done ? 0 : counts[e]) }))
  const maxTotal = Math.max(...totals.map((t) => t.total), 1)
  const plan = planDates(reviewPlanAt ?? Date.now())

  const curveOption = useMemo<EChartsOption>(() => {
    const { none, planned, marks } = forgettingSeries()
    return {
      grid: { left: 38, right: 12, top: 34, bottom: 26 },
      legend: { top: 0, right: 0, itemWidth: 14, itemHeight: 4, textStyle: { color: ct.text, fontSize: 11 }, data: ['不复习', '按计划复习'] },
      tooltip: { trigger: 'axis', ...ct.tooltip, valueFormatter: (v: unknown) => `${v}%` },
      xAxis: {
        type: 'value',
        min: 0,
        max: 20,
        interval: 5,
        axisLabel: { color: ct.sub, fontSize: 10, formatter: '第{value}天' },
        axisLine: { lineStyle: { color: ct.line } },
        splitLine: { show: false },
      },
      yAxis: { type: 'value', min: 0, max: 100, interval: 25, axisLabel: { color: ct.sub, fontSize: 10, formatter: '{value}%' }, splitLine: { lineStyle: { color: ct.line } } },
      series: [
        { name: '不复习', type: 'line', data: none, showSymbol: false, lineStyle: { type: 'dashed', width: 2, color: '#94A3B8' }, itemStyle: { color: '#94A3B8' } },
        {
          name: '按计划复习',
          type: 'line',
          data: planned,
          showSymbol: false,
          lineStyle: { width: 3, color: '#1E5EFF' },
          itemStyle: { color: '#1E5EFF' },
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(30,94,255,0.28)' }, { offset: 1, color: 'rgba(30,94,255,0)' }] } },
        },
        { name: '复习节点', type: 'scatter', data: marks.map(([d]) => [d, 100]), symbolSize: 10, itemStyle: { color: '#22C55E', borderColor: '#fff', borderWidth: 2 }, tooltip: { show: false }, z: 5 },
      ],
    }
  }, [ct])

  return (
    <Page>
      <PageHeader title="错因追踪" subtitle="定位错误根源，安排巩固与复习" />
      <FlowStepper current="diagnosis" />
      <div className="space-y-4 px-4">
        {!done && (
          <div className="flex items-center gap-2 rounded-2xl bg-amber-400/12 px-3 py-2.5 text-[12px] text-amber-700 dark:text-amber-300">
            <TriangleAlert size={15} className="shrink-0" />
            <span className="flex-1">尚未完成本次分层引导，以下展示示例作答数据。</span>
            <button onClick={() => navigate('/guide')} className="shrink-0 font-semibold underline underline-offset-2">
              去完成
            </button>
          </div>
        )}

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className={cn('relative overflow-hidden', primary ? 'bg-gradient-to-br from-red-500/10 to-transparent' : 'bg-gradient-to-br from-emerald-500/10 to-transparent')}>
            <div className="flex items-center gap-3">
              {primary ? <CircleX size={34} className="shrink-0 fill-red-500 text-white" /> : <CircleCheck size={34} className="shrink-0 fill-emerald-500 text-white" />}
              <div className="text-[18px] font-black text-fg">{primary ? `本次错误：${ERROR_META[primary].label}` : '本次表现：独立完成'}</div>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-fg-2">
              {primary && primaryStep ? (
                <>
                  在「{STAGES[primaryStep.stage].title}」这一步，{primaryStep.note}。{ROOT_CAUSE[primary].cause}
                </>
              ) : (
                '全程没有出现错误，保持当前节奏，按计划完成迁移验证即可。'
              )}
            </p>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => setJourney(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-red-500/12 px-3.5 py-1.5 text-[13px] font-semibold text-red-500 dark:bg-red-500/20 dark:text-red-300"
            >
              <Share2 size={14} /> 查看心路历程
            </motion.button>
          </Card>
        </motion.div>

        <Card>
          <SectionTitle icon={<Lightbulb size={16} />} title="AI 归因说明" />
          <ul className="space-y-2.5 text-[12.5px] leading-relaxed text-fg-2">
            <li className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
              <span>
                <b className="text-fg">信心校准：</b>
                开始作答时信心自评 {confidence}%，
                {errors.length && confidence >= 60
                  ? `实际出现 ${errors.length} 次错误。高信心下的错误说明这是「以为会、其实不会」的误区，比没把握时的错误更需要纠正。`
                  : errors.length
                    ? `出现 ${errors.length} 次错误，信心与表现基本一致，属于尚在学习中的知识点。`
                    : '表现与信心一致。'}
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
              <span>
                <b className="text-fg">过程证据：</b>共 {trace.filter((t) => t.kind === 'answer').length} 次作答，使用提示 {Math.max(...trace.map((t) => t.hintLevel))}/3，用时 {mmss(trace[trace.length - 1]?.t ?? 0)}。
              </span>
            </li>
            {primary && (
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                <span>
                  <b className="text-fg">改进建议：</b>
                  {ROOT_CAUSE[primary].advice}
                </span>
              </li>
            )}
          </ul>
        </Card>

        <Card>
          <SectionTitle icon={<Flag size={16} />} title="错因分布" extra={<span className="text-[11px] text-fg-3">本次 / 近 30 天累计</span>} />
          <div className="space-y-3">
            {totals.map(({ e, session, total }) => (
              <div key={e}>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className={cn('font-semibold', e === primary ? 'text-fg' : 'text-fg-2')}>
                    {ERROR_META[e].label}
                    {e === primary && <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white">本次主因</span>}
                  </span>
                  <span className="tabular-nums text-fg-3">
                    {session} / {total}
                  </span>
                </div>
                <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${((total - session) / maxTotal) * 100}%` }}
                    transition={{ duration: 0.8 }}
                    style={{ background: hexA(ERROR_META[e].color, 0.45) }}
                  />
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(session / maxTotal) * 100}%` }} transition={{ duration: 0.8, delay: 0.3 }} style={{ background: ERROR_META[e].color }} />
                </div>
                <div className="mt-0.5 text-[11px] text-fg-3">{ERROR_META[e].desc}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<FileStack size={16} />} title="同类变式" extra={<span className="text-[11px] text-fg-3">巩固相关概念，提升辨析能力</span>} />
          <div className="space-y-2">
            {VARIANTS.map((v, i) => (
              <motion.button
                key={v.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/transfer')}
                className="flex w-full items-center gap-3 rounded-2xl bg-muted p-3 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="rounded-full bg-brand-600 px-1.5 py-0.5 font-semibold text-white">{v.tag}</span>
                    <span className="text-fg-3">{v.level}</span>
                    {i === 0 && <span className="font-semibold text-brand-600 dark:text-brand-300">· 用于迁移验证</span>}
                  </div>
                  <div className="mt-1 overflow-x-auto text-fg">
                    <Tex tex={v.tex} />
                  </div>
                  <div className="text-[11.5px] text-fg-3">{v.point}</div>
                </div>
                <ArrowRight size={16} className="shrink-0 text-fg-3" />
              </motion.button>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<CalendarDays size={16} />} title="间隔复习" extra={<span className="text-[11px] text-fg-3">根据遗忘曲线安排</span>} />
          <EChart option={curveOption} height={190} />
          <ol className="mt-2 space-y-1.5">
            {plan.map((p) => (
              <li key={p.day} className="flex items-center gap-3 rounded-xl bg-muted px-3 py-2">
                <div className="w-12 shrink-0 text-center">
                  <div className="text-[13px] font-bold text-brand-600 dark:text-brand-300">第{p.day}天</div>
                  <div className="text-[10px] text-fg-3">
                    {p.date} {p.week}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold text-fg">{p.title}</div>
                  <div className="truncate text-[11px] text-fg-3">{p.detail}</div>
                </div>
              </li>
            ))}
          </ol>
          <Button
            variant={reviewPlanAt ? 'soft' : 'primary'}
            className="mt-3 w-full"
            disabled={!!reviewPlanAt}
            onClick={() => {
              addReviewPlan()
              toast('已加入间隔复习计划', '将在第 1、2、4、7、15 天提醒你复习', 'success')
            }}
          >
            <CalendarCheck2 size={17} /> {reviewPlanAt ? '已加入复习计划' : '加入复习计划'}
          </Button>
        </Card>

        <Card className="bg-gradient-to-br from-brand-600/10 to-transparent">
          <div className="text-[14px] font-bold text-fg">知识节点：等价无穷小</div>
          <div className="mt-2 flex items-center gap-2">
            <StatusPill status={equiv.status} className="px-2.5 py-1 text-[13px]" />
            <ArrowRight size={18} className="text-brand-500" />
            <StatusPill status="retesting" className="px-2.5 py-1 text-[13px]" />
            <ArrowRight size={18} className="text-fg-3" />
            <StatusPill status="mastered" className="px-2.5 py-1 text-[13px] opacity-60" />
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-fg-3">完成一道变式题即进入「复测中」，再通过复测题即可确认真正掌握。</p>
          <Button className="mt-3 w-full" onClick={() => navigate('/transfer')}>
            下一步：开始迁移验证 <ArrowRight size={17} />
          </Button>
        </Card>
        <Footer />
      </div>

      <Sheet open={journey} onClose={() => setJourney(false)} title="心路历程">
        <Journey trace={trace} />
      </Sheet>
    </Page>
  )
}
