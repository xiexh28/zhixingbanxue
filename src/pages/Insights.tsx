import { motion } from 'framer-motion'
import {
  BrainCircuit,
  CalendarCheck2,
  CircleCheckBig,
  ClipboardCheck,
  Flag,
  Flame,
  Layers,
  TriangleAlert,
  Trophy,
  type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import { EChart, useChartTheme, type EChartsOption } from '../components/EChart'
import { Footer, Page, PageHeader, ThemeToggle } from '../components/layout'
import { NumberTicker } from '../components/magicui/number-ticker'
import { HudSection, Readout, StatusPill, hexA, relativeDay } from '../components/ui'
import { CLUSTERS, NODES } from '../data/course'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { GrowthEvent, NodeId, Status } from '../types'

const EVENT_STYLE: Record<GrowthEvent['kind'], { icon: LucideIcon; color: string }> = {
  start: { icon: Flag, color: '#3B82F6' },
  mastered: { icon: Trophy, color: '#22C55E' },
  test: { icon: ClipboardCheck, color: '#0EA5E9' },
  warning: { icon: TriangleAlert, color: '#EF4444' },
  streak: { icon: Flame, color: '#F97316' },
  diagnosis: { icon: BrainCircuit, color: '#818CF8' },
  guide: { icon: Layers, color: '#3B82F6' },
  plan: { icon: CalendarCheck2, color: '#A78BFA' },
  transfer: { icon: CircleCheckBig, color: '#22C55E' },
}

const DAY = 86400000
const STATUS_ORDER: Status[] = ['mastered', 'consolidating', 'weak', 'retesting']

function MasteryCore({ value }: { value: number }) {
  const R = 70
  const C = 2 * Math.PI * R
  const ticks = 60
  return (
    <div className="relative mx-auto h-[176px] w-[176px]">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(30,94,255,0.35)_0%,transparent_68%)] blur-md" />
      <div className="animate-orbit absolute inset-[6px] rounded-full border border-dashed border-brand-400/35" />
      <svg viewBox="0 0 176 176" className="absolute inset-0">
        <defs>
          <linearGradient id="core-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#67E8F9" />
            <stop offset="1" stopColor="#1E5EFF" />
          </linearGradient>
          <filter id="core-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {Array.from({ length: ticks }, (_, i) => {
          const a = (i / ticks) * Math.PI * 2 - Math.PI / 2
          const lit = i / ticks < value
          const r1 = i % 5 === 0 ? 80 : 83
          return (
            <line
              key={i}
              x1={88 + Math.cos(a) * r1}
              y1={88 + Math.sin(a) * r1}
              x2={88 + Math.cos(a) * 87}
              y2={88 + Math.sin(a) * 87}
              stroke={lit ? '#60A5FA' : 'var(--line-strong)'}
              strokeWidth={i % 5 === 0 ? 1.6 : 1}
            />
          )
        })}
        <circle cx="88" cy="88" r={R} fill="none" stroke="var(--line)" strokeWidth="9" />
        <motion.circle
          cx="88"
          cy="88"
          r={R}
          fill="none"
          stroke="url(#core-arc)"
          strokeWidth="9"
          strokeLinecap="round"
          transform="rotate(-90 88 88)"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - value) }}
          transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
          filter="url(#core-glow)"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="kicker text-[9px] opacity-80">Mastery</div>
          <div className="mt-1 flex items-baseline justify-center font-mono font-black text-fg">
            <NumberTicker value={Math.round(value * 100)} className="text-[44px] leading-none tracking-tight text-fg dark:text-white" />
            <span className="ml-0.5 text-[18px] text-accent">%</span>
          </div>
          <div className="mt-1 text-[11px] text-fg-2">综合掌握度</div>
        </div>
      </div>
    </div>
  )
}

function DualBar({ conf, acc }: { conf: number; acc: number }) {
  return (
    <div className="mt-2 space-y-1">
      {[
        { k: '信心', v: conf, c: '#F59E0B' },
        { k: '正确', v: acc, c: '#60A5FA' },
      ].map((b) => (
        <div key={b.k} className="flex items-center gap-2 text-[10.5px]">
          <span className="w-6 shrink-0 text-fg-3">{b.k}</span>
          <span className="relative h-[3px] flex-1 bg-line">
            <motion.span
              className="absolute inset-y-0 left-0"
              style={{ background: b.c, boxShadow: `0 0 8px ${b.c}` }}
              initial={{ width: 0 }}
              whileInView={{ width: `${b.v}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9 }}
            />
          </span>
          <span className="w-8 shrink-0 text-right font-mono text-fg-2">{b.v}%</span>
        </div>
      ))}
    </div>
  )
}

export default function Insights() {
  const nodes = useAppStore((s) => s.nodes)
  const attempts = useAppStore((s) => s.attempts)
  const events = useAppStore((s) => s.events)
  const ct = useChartTheme()

  const avg = NODES.reduce((s, n) => s + nodes[n.id].mastery, 0) / NODES.length
  const masteredCount = NODES.filter((n) => nodes[n.id].status === 'mastered').length
  const days = new Set(attempts.map((a) => new Date(a.at).toDateString())).size
  const dist = STATUS_ORDER.map((s) => ({ s, n: NODES.filter((n) => nodes[n.id].status === s).length }))

  const radar = useMemo(() => {
    const cutoff = Date.now() - 14 * DAY
    const before = (id: NodeId) => {
      const pts = nodes[id].curve.filter((p) => p.at <= cutoff)
      return pts.length ? pts[pts.length - 1].v : Math.max(0.2, (nodes[id].curve[0]?.v ?? 0.3) - 0.12)
    }
    return CLUSTERS.map((c) => {
      const ids = NODES.filter((n) => n.cluster === c.id).map((n) => n.id)
      return {
        name: c.name,
        now: Math.round((ids.reduce((s, id) => s + nodes[id].mastery, 0) / ids.length) * 100),
        before: Math.round((ids.reduce((s, id) => s + before(id), 0) / ids.length) * 100),
      }
    })
  }, [nodes])

  const calib = useMemo(
    () =>
      NODES.map((n) => {
        const list = attempts.filter((a) => a.nodeId === n.id)
        const conf = Math.round((list.reduce((s, a) => s + a.confidence, 0) / Math.max(list.length, 1)) * 100)
        const acc = Math.round((list.filter((a) => a.correct).length / Math.max(list.length, 1)) * 100)
        return { id: n.id, name: n.name, conf, acc, gap: conf - acc }
      }),
    [attempts],
  )
  const over = calib.filter((c) => c.gap >= 15).sort((a, b) => b.gap - a.gap)
  const under = calib.filter((c) => c.gap <= -25).sort((a, b) => a.gap - b.gap)

  const radarOption = useMemo<EChartsOption>(
    () => ({
      tooltip: { trigger: 'item', ...ct.tooltip },
      legend: { bottom: 0, itemWidth: 14, itemHeight: 3, textStyle: { color: ct.text, fontSize: 11 }, data: ['当前', '两周前'] },
      radar: {
        center: ['50%', '47%'],
        radius: '66%',
        shape: 'polygon',
        indicator: radar.map((r) => ({ name: r.name, max: 100 })),
        axisName: { color: ct.text, fontSize: 11 },
        splitNumber: 4,
        splitLine: { lineStyle: { color: ct.line } },
        splitArea: { areaStyle: { color: ['rgba(59,130,246,0.02)', 'rgba(59,130,246,0.06)'] } },
        axisLine: { lineStyle: { color: ct.line } },
      },
      series: [
        {
          type: 'radar',
          data: [
            { name: '两周前', value: radar.map((r) => r.before), symbolSize: 3, lineStyle: { color: '#94A3B8', type: 'dashed', width: 1.2 }, itemStyle: { color: '#94A3B8' }, areaStyle: { color: 'rgba(148,163,184,0.08)' } },
            {
              name: '当前',
              value: radar.map((r) => r.now),
              symbol: 'diamond',
              symbolSize: 8,
              lineStyle: { color: '#60A5FA', width: 2.5, shadowBlur: 14, shadowColor: '#3B82F6' },
              itemStyle: { color: '#E0F2FE', borderColor: '#3B82F6', borderWidth: 2, shadowBlur: 10, shadowColor: '#3B82F6' },
              areaStyle: {
                color: { type: 'radial', x: 0.5, y: 0.5, r: 0.6, colorStops: [{ offset: 0, color: 'rgba(103,232,249,0.08)' }, { offset: 1, color: 'rgba(30,94,255,0.42)' }] },
              },
            },
          ],
        },
      ],
    }),
    [radar, ct],
  )

  const calibOption = useMemo<EChartsOption>(() => {
    const notable = new Set([...over, ...under].map((c) => c.id))
    return {
      grid: { left: 42, right: 14, top: 14, bottom: 42 },
      tooltip: {
        trigger: 'item',
        ...ct.tooltip,
        formatter: (p: { data?: { value?: [number, number, string] } }) => {
          const v = p.data?.value
          return v ? `<b>${v[2]}</b><br/>信心自评 ${v[0]}%<br/>实际正确率 ${v[1]}%` : ''
        },
      },
      xAxis: {
        type: 'value',
        min: 0,
        max: 100,
        interval: 25,
        name: '信心自评（%）',
        nameLocation: 'middle',
        nameGap: 24,
        nameTextStyle: { color: ct.sub, fontSize: 11 },
        axisLabel: { color: ct.sub, fontSize: 10, fontFamily: 'monospace' },
        splitLine: { lineStyle: { color: ct.line, type: 'dashed' } },
        axisLine: { lineStyle: { color: ct.line } },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        interval: 25,
        name: '实际正确率（%）',
        nameLocation: 'middle',
        nameGap: 28,
        nameTextStyle: { color: ct.sub, fontSize: 11 },
        axisLabel: { color: ct.sub, fontSize: 10, fontFamily: 'monospace' },
        splitLine: { lineStyle: { color: ct.line, type: 'dashed' } },
      },
      series: [
        {
          type: 'line',
          data: [
            [0, 0],
            [100, 100],
          ],
          showSymbol: false,
          silent: true,
          tooltip: { show: false },
          lineStyle: { type: 'dashed', color: '#60A5FA', width: 1.2, opacity: 0.6 },
          areaStyle: { color: 'rgba(239,68,68,0.1)' },
          z: 1,
        },
        {
          type: 'effectScatter',
          z: 3,
          rippleEffect: { scale: 2.6, brushType: 'stroke' },
          data: calib
            .filter((c) => notable.has(c.id) && c.gap > 0)
            .map((c) => ({
              value: [c.conf, c.acc, c.name],
              symbolSize: 14,
              itemStyle: { color: STATUS_META[nodes[c.id].status].color, shadowBlur: 14, shadowColor: STATUS_META[nodes[c.id].status].color },
              label: { show: true, formatter: c.name, position: 'left', distance: 8, color: ct.text, fontSize: 11, fontWeight: 700 },
            })),
        },
        {
          type: 'scatter',
          z: 2,
          data: calib
            .filter((c) => !(notable.has(c.id) && c.gap > 0))
            .map((c) => ({
              value: [c.conf, c.acc, c.name],
              symbolSize: notable.has(c.id) ? 13 : 10,
              itemStyle: { color: STATUS_META[nodes[c.id].status].color, opacity: 0.9, shadowBlur: 8, shadowColor: STATUS_META[nodes[c.id].status].color },
            })),
        },
      ],
    }
  }, [calib, over, under, nodes, ct])

  const timeline = [...events].sort((a, b) => b.at - a.at)

  return (
    <Page tab>
      <PageHeader title="学情洞察" subtitle="掌握度、认知校准与成长轨迹" back={false} right={<ThemeToggle />} />
      <div className="space-y-10 px-4 pt-4">
        <section>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center">
            <Readout label="已掌握" value={`${masteredCount}/${NODES.length}`} color="#22C55E" sub="NODES" />
            <MasteryCore value={avg} />
            <Readout label="学习天数" value={days} color="#F5A524" sub="DAYS" />
          </div>
          <div className="mt-5">
            <div className="flex h-2 gap-[3px]">
              {dist
                .filter((d) => d.n > 0)
                .map((d, i) => (
                  <motion.span
                    key={d.s}
                    className="h-full origin-left"
                    style={{ flexGrow: d.n, background: STATUS_META[d.s].color, boxShadow: `0 0 10px ${hexA(STATUS_META[d.s].color, 0.7)}` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.3 + i * 0.12, duration: 0.6 }}
                  />
                ))}
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-y-1 text-[11px] text-fg-2">
              {dist.map((d) => (
                <span key={d.s} className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rotate-45" style={{ background: STATUS_META[d.s].color }} />
                  {STATUS_META[d.s].label}
                  <b className="font-mono text-fg">{d.n}</b>
                </span>
              ))}
            </div>
          </div>
        </section>

        <HudSection index="01" en="Mastery Radar" title="掌握度雷达" extra="按知识模块汇总">
          <EChart option={radarOption} height={270} />
          <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-3">
            {radar.map((r) => {
              const d = r.now - r.before
              return (
                <div key={r.name} className="border-l border-line-strong pl-2.5">
                  <div className="truncate text-[11px] text-fg-3">{r.name}</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5 font-mono">
                    <span className="text-[17px] font-bold text-fg">{r.now}</span>
                    <span className={d >= 0 ? 'text-[11px] text-emerald-400' : 'text-[11px] text-red-400'}>
                      {d >= 0 ? '▲' : '▼'}
                      {Math.abs(d)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </HudSection>

        <HudSection index="02" en="Calibration" title="认知校准" extra="信心自评 vs 实际正确率">
          <EChart option={calibOption} height={260} />
          <p className="mt-1 text-[11.5px] leading-relaxed text-fg-3">虚线表示信心与表现一致；落在红色区域的知识点，信心高于实际表现。</p>

          <div className="mt-6">
            <div className="flex items-center gap-2">
              <TriangleAlert size={15} className="text-red-400 drop-shadow-[0_0_6px_#ef4444]" />
              <span className="text-[14px] font-bold text-fg">以为会、其实不会</span>
              <span className="kicker ml-auto text-[9px] text-red-400">Overconfident</span>
            </div>
            <div className="mt-3 space-y-4">
              {over.length ? (
                over.map((c) => (
                  <div key={c.id} className="relative pl-3.5">
                    <span className="absolute inset-y-0.5 left-0 w-[2px] bg-red-500 shadow-[0_0_10px_#ef4444]" />
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-bold text-fg">{c.name}</span>
                      <StatusPill status={nodes[c.id].status} />
                      <span className="ml-auto font-mono text-[15px] font-black text-red-400">+{c.gap}</span>
                    </div>
                    <DualBar conf={c.conf} acc={c.acc} />
                    {nodes[c.id].status === 'mastered' && <div className="mt-1 text-[11px] text-emerald-500 dark:text-emerald-400">已通过迁移验证纠正，历史作答仍计入统计</div>}
                  </div>
                ))
              ) : (
                <div className="text-[12px] text-fg-3">暂无，信心与表现基本一致。</div>
              )}
            </div>
          </div>

          {under.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center gap-2">
                <CircleCheckBig size={15} className="text-emerald-400 drop-shadow-[0_0_6px_#22c55e]" />
                <span className="text-[14px] font-bold text-fg">其实会、但不够自信</span>
                <span className="kicker ml-auto text-[9px] text-emerald-400">Underconfident</span>
              </div>
              <div className="mt-3 space-y-4">
                {under.map((c) => (
                  <div key={c.id} className="relative pl-3.5">
                    <span className="absolute inset-y-0.5 left-0 w-[2px] bg-emerald-500 shadow-[0_0_10px_#22c55e]" />
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-bold text-fg">{c.name}</span>
                      <span className="ml-auto font-mono text-[15px] font-black text-emerald-400">{c.gap}</span>
                    </div>
                    <DualBar conf={c.conf} acc={c.acc} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </HudSection>

        <HudSection index="03" en="Growth Log" title="学习成长时间轴" extra={`${timeline.length} 条记录`}>
          <ol className="relative">
            <span className="absolute bottom-3 left-[71px] top-3 w-px bg-gradient-to-b from-brand-500 via-line-strong to-transparent" />
            {timeline.map((e, i) => {
              const st = EVENT_STYLE[e.kind]
              return (
                <motion.li
                  key={e.id}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: Math.min(i, 6) * 0.04 }}
                  className="relative grid grid-cols-[52px_40px_1fr] gap-x-0 pb-5 last:pb-0"
                >
                  <span className="pt-1.5 text-right font-mono text-[10.5px] text-fg-3">{relativeDay(e.at)}</span>
                  <span className="relative z-10 mx-auto mt-0.5 grid h-[26px] w-[26px] rotate-45 place-items-center border" style={{ borderColor: hexA(st.color, 0.7), background: 'var(--bg)', boxShadow: `0 0 12px ${hexA(st.color, 0.45)}` }}>
                    <st.icon size={13} className="-rotate-45" style={{ color: st.color }} />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <div className="text-[13.5px] font-semibold leading-snug text-fg">{e.title}</div>
                    {e.detail && <div className="mt-0.5 text-[12px] leading-snug text-fg-3">{e.detail}</div>}
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </HudSection>
        <Footer />
      </div>
    </Page>
  )
}
