import { motion } from 'framer-motion'
import { ArrowRight, CircleCheck, CircleX, Hand, Info, Timer } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { EChart, useChartTheme, type EChartsOption } from '../components/EChart'
import { KnowledgeGraph, type Celebrate } from '../components/KnowledgeGraph'
import { FlowStepper, Footer, Page, PageHeader, ThemeToggle } from '../components/layout'
import { Sheet, toast } from '../components/Overlay'
import { Button, HudSection, Readout, Stat, StatusLegend, StatusPill, cn, formatDate, hexA, relativeDay } from '../components/ui'
import { COURSE, LINKS, NODES, TARGET_NODE, nodeById } from '../data/course'
import { CONSOLIDATING_AT, MASTERED_AT, confidenceLabel, stepsLabel, summarize, timeLabel } from '../lib/mastery'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { NodeId } from '../types'

const WEIGHTS = [
  { k: '结果', v: 55, c: '#3B82F6' },
  { k: '步骤', v: 25, c: '#22D3EE' },
  { k: '用时', v: 10, c: '#A78BFA' },
  { k: '信心', v: 10, c: '#F5A524' },
]

function NodeDetail({ id, onJump }: { id: NodeId; onJump: (id: NodeId) => void }) {
  const navigate = useNavigate()
  const node = nodeById(id)
  const state = useAppStore((s) => s.nodes[id])
  const allAttempts = useAppStore((s) => s.attempts)
  const attempts = useMemo(() => allAttempts.filter((a) => a.nodeId === id), [allAttempts, id])
  const recent = attempts.slice(-5).reverse()
  const stats = summarize(attempts)
  const ct = useChartTheme()
  const pre = LINKS.filter((l) => l.target === id).map((l) => l.source)
  const post = LINKS.filter((l) => l.source === id).map((l) => l.target)
  const nodes = useAppStore((s) => s.nodes)

  const option = useMemo<EChartsOption>(() => {
    const color = STATUS_META[state.status].color
    return {
      grid: { left: 34, right: 12, top: 18, bottom: 24 },
      tooltip: { trigger: 'axis', ...ct.tooltip, valueFormatter: (v: unknown) => `${v}%` },
      xAxis: {
        type: 'category',
        data: state.curve.map((p) => formatDate(p.at)),
        axisLine: { lineStyle: { color: ct.line } },
        axisLabel: { color: ct.sub, fontSize: 10 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        interval: 25,
        splitLine: { lineStyle: { color: ct.line } },
        axisLabel: { color: ct.sub, fontSize: 10 },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          data: state.curve.map((p) => Math.round(p.v * 100)),
          symbolSize: 7,
          lineStyle: { width: 3, color },
          itemStyle: { color, borderColor: '#fff', borderWidth: 2 },
          areaStyle: {
            color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: hexA(color, 0.35) }, { offset: 1, color: hexA(color, 0) }] },
          },
          markLine: {
            symbol: 'none',
            silent: true,
            label: { color: ct.sub, fontSize: 10, position: 'insideEndTop' },
            data: [
              { yAxis: MASTERED_AT * 100, lineStyle: { color: '#22C55E', type: 'dashed' }, label: { formatter: '掌握线' } },
              { yAxis: CONSOLIDATING_AT * 100, lineStyle: { color: '#F59E0B', type: 'dashed' }, label: { formatter: '巩固线' } },
            ],
          },
        },
      ],
    }
  }, [state, ct])

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative grid h-20 w-20 shrink-0 place-items-center">
          <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90">
            <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="7" className="text-fg-3/15" />
            <motion.circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke={STATUS_META[state.status].color}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 34}
              initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - state.mastery) }}
              transition={{ duration: 0.9 }}
            />
          </svg>
          <div className="text-center">
            <div className="text-[20px] font-black leading-none text-fg">{Math.round(state.mastery * 100)}</div>
            <div className="text-[10px] text-fg-3">掌握度</div>
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[18px] font-bold text-fg">{node.name}</span>
            <StatusPill status={state.status} />
          </div>
          <p className="mt-1 text-[12.5px] leading-relaxed text-fg-2">{node.desc}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[12px]">
        {[
          { title: '前置知识', list: pre },
          { title: '后继知识', list: post },
        ].map((g) => (
          <div key={g.title} className="rounded-2xl bg-muted p-2.5">
            <div className="mb-1.5 text-fg-3">{g.title}</div>
            <div className="flex flex-wrap gap-1.5">
              {g.list.length ? (
                g.list.map((p) => (
                  <button key={p} onClick={() => onJump(p)} className="rounded-full px-2 py-0.5 font-medium" style={{ background: STATUS_META[nodes[p].status].color + '22', color: STATUS_META[nodes[p].status].color }}>
                    {nodeById(p).name}
                  </button>
                ))
              ) : (
                <span className="text-fg-3">无</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-1 text-[14px] font-bold text-fg">掌握度曲线</div>
        <EChart option={option} height={170} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="正确率" value={`${Math.round(stats.accuracy * 100)}%`} />
        <Stat label="步骤完整度" value={stepsLabel(stats.steps)} sub={`${Math.round(stats.steps * 100)}%`} />
        <Stat label="平均信心" value={confidenceLabel(stats.confidence)} sub={`${Math.round(stats.confidence * 100)}%`} />
      </div>

      <div>
        <div className="mb-2 text-[14px] font-bold text-fg">最近作答记录</div>
        <ul className="space-y-2">
          {recent.map((a) => (
            <li key={a.id} className="flex gap-2.5 rounded-2xl bg-muted p-2.5">
              {a.correct ? <CircleCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" /> : <CircleX size={18} className="mt-0.5 shrink-0 text-red-500" />}
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium text-fg">{a.title}</div>
                <div className="mt-0.5 flex flex-wrap gap-x-2.5 text-[11px] text-fg-3">
                  <span>
                    {a.source} · {relativeDay(a.at)}
                  </span>
                  <span>步骤 {Math.round(a.stepScore * 100)}%</span>
                  <span>用时 {a.timeSec}s</span>
                  <span className={cn(!a.correct && a.confidence >= 0.7 && 'font-semibold text-red-500')}>信心 {Math.round(a.confidence * 100)}%</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {id === TARGET_NODE && (
        <Button className="w-full" onClick={() => navigate('/guide')}>
          针对这个知识点开始分层引导 <ArrowRight size={17} />
        </Button>
      )}
    </div>
  )
}

export default function MapPage() {
  const navigate = useNavigate()
  const nodes = useAppStore((s) => s.nodes)
  const attempts = useAppStore((s) => s.attempts)
  const mapFx = useAppStore((s) => s.mapFx)
  const setMapFx = useAppStore((s) => s.setMapFx)
  const completeStep = useAppStore((s) => s.completeStep)
  const [selected, setSelected] = useState<NodeId | null>(null)
  const [revealKey, setRevealKey] = useState(0)
  const [celebrate, setCelebrate] = useState<Celebrate | null>(null)
  const stats = summarize(attempts)

  useEffect(() => {
    completeStep('map')
  }, [completeStep])

  const handled = useRef(0)
  useEffect(() => {
    if (!mapFx || handled.current === mapFx.at) return
    if (mapFx.kind === 'reveal') {
      handled.current = mapFx.at
      setRevealKey(mapFx.at)
      toast('知识状态模型已生成', '已综合答题步骤、作答用时与信心自评更新 13 个知识点', 'success')
      setMapFx(null)
      return
    }
    const fx = mapFx
    const t = window.setTimeout(() => {
      handled.current = fx.at
      setCelebrate({ id: fx.nodeId, key: fx.at })
      toast(`${nodeById(fx.nodeId).name}：${STATUS_META[fx.from].label} → ${STATUS_META[fx.to].label}`, '迁移验证通过，知识地图已同步更新', 'success')
      setMapFx(null)
    }, 600)
    return () => window.clearTimeout(t)
  }, [mapFx, setMapFx])

  const focusList = NODES.filter((n) => nodes[n.id].status !== 'mastered').sort((a, b) => nodes[a.id].mastery - nodes[b.id].mastery)
  const reasons: Partial<Record<NodeId, string>> = {
    'equiv-inf': '高信心答错 2 次：差式中直接替换',
    taylor: '展开式记忆不牢，是差式极限的关键工具',
    differential: '近 3 次作答 2 次错误，信心偏低',
    'higher-deriv': '泰勒展开的前置知识，n 阶导数规律不熟',
    mvt: '证明题步骤不完整',
    lhopital: '未检查使用条件就套用，信心偏高',
    derivative: '分段点可导性判断出错 1 次',
    'infinitesimal-order': '阶的判断偶有失误',
  }

  return (
    <Page tab>
      <PageHeader title="个人知识地图" subtitle={`${COURSE.name} · ${COURSE.chapter}`} back={false} right={<ThemeToggle />} />
      <FlowStepper current="map" />
      <div className="space-y-10 px-4">
        <section className="relative">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(30,94,255,0.22),rgba(30,94,255,0.06)_60%,transparent)]" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brand-400/15" />
          <div className="relative flex items-center justify-between">
            <StatusLegend withRetest />
            <span className="kicker text-[9px] opacity-70">13 Nodes</span>
          </div>
          <div className="relative -mx-2 mt-1">
            <KnowledgeGraph selectedId={selected} onSelect={setSelected} focusId={TARGET_NODE} revealKey={revealKey} celebrate={celebrate} />
          </div>
          <div className="relative flex items-center justify-center gap-1 text-[11px] text-fg-3">
            <Hand size={12} /> 点击星球查看详情，拖动星球观察依赖关系
          </div>
        </section>

        <HudSection index="01" en="Evidence" title="学习证据" extra={`共 ${stats.count} 次作答`}>
          <div className="grid grid-cols-3 divide-x divide-line-strong">
            <Readout label="正确率" value={`${Math.round(stats.accuracy * 100)}%`} color="#60A5FA" />
            <Readout label="解题步骤" value={stepsLabel(stats.steps)} sub={`完整度 ${Math.round(stats.steps * 100)}%`} />
            <Readout label="信心自评" value={confidenceLabel(stats.confidence)} sub={`均值 ${Math.round(stats.confidence * 100)}%`} />
          </div>
          <div className="mt-5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="inline-flex items-center gap-1.5 text-fg-2">
                <Timer size={14} className="text-accent" /> 作答用时 / 预期用时
              </span>
              <span className="font-mono font-bold text-fg">
                {Math.round(stats.timeRatio * 100)}% <span className="font-sans font-semibold text-emerald-400">· {timeLabel(stats.timeRatio)}</span>
              </span>
            </div>
            <div className="hud-ticks relative mt-2 h-2">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#1E5EFF] to-[#67E8F9] shadow-[0_0_12px_#3b82f6]"
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.min(stats.timeRatio, 1) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1 }}
              />
            </div>
          </div>
          <div className="relative mt-6 pl-3.5">
            <span className="absolute inset-y-0 left-0 w-[2px] bg-brand-500 shadow-[0_0_10px_#3b82f6]" />
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-fg">
              <Info size={14} className="text-accent" /> 诊断依据
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-fg-2">
              每次作答都会综合<b className="text-fg">答题步骤</b>、<b className="text-fg">作答用时</b>和<b className="text-fg">信心自评</b>计算证据分，而不只看对错：答对但信心很低会被视为不稳定，高信心答错会被标记为概念误区。
            </p>
            <div className="mt-3 flex h-1.5 gap-[3px]">
              {WEIGHTS.map((w) => (
                <span key={w.k} style={{ flexGrow: w.v, background: w.c, boxShadow: `0 0 8px ${w.c}` }} />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] text-fg-3">
              {WEIGHTS.map((w) => (
                <span key={w.k} className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rotate-45" style={{ background: w.c }} />
                  {w.k} <b className="font-mono text-fg-2">{w.v}%</b>
                </span>
              ))}
            </div>
          </div>
        </HudSection>

        <HudSection index="02" en="Watch List" title="待关注知识点" extra="按掌握度排序">
          <ul className="divide-y divide-line">
            {focusList.map((n) => {
              const st = nodes[n.id].status
              const m = Math.round(nodes[n.id].mastery * 100)
              const target = n.id === TARGET_NODE
              return (
                <motion.li key={n.id} layout onClick={() => setSelected(n.id)} className="relative flex cursor-pointer items-center gap-3 py-3">
                  {target && <span className="absolute -left-4 inset-y-2 w-[3px] bg-brand-500 shadow-[0_0_12px_#3b82f6]" />}
                  <span className="relative grid h-10 w-10 shrink-0 place-items-center">
                    <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
                      <circle cx="20" cy="20" r="17" fill="none" stroke="var(--line-strong)" strokeWidth="2.5" />
                      <circle cx="20" cy="20" r="17" fill="none" stroke={STATUS_META[st].color} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={`${(m / 100) * 106.8} 106.8`} style={{ filter: `drop-shadow(0 0 3px ${STATUS_META[st].color})` }} />
                    </svg>
                    <span className="font-mono text-[12px] font-black" style={{ color: STATUS_META[st].color }}>
                      {m}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13.5px] font-semibold text-fg">{n.name}</span>
                      <StatusPill status={st} />
                      {target && <span className="kicker text-[9px]">Target</span>}
                    </div>
                    <div className="mt-0.5 truncate text-[11.5px] text-fg-3">{reasons[n.id] ?? '继续保持练习'}</div>
                  </div>
                  <ArrowRight size={15} className="text-fg-3" />
                </motion.li>
              )
            })}
          </ul>
        </HudSection>

        <Button className="w-full" onClick={() => navigate('/guide')}>
          下一步：针对「等价无穷小」分层引导 <ArrowRight size={17} />
        </Button>
        <Footer />
      </div>

      <Sheet open={!!selected} onClose={() => setSelected(null)} title="知识点详情">
        {selected && <NodeDetail id={selected} onJump={setSelected} />}
      </Sheet>
    </Page>
  )
}
