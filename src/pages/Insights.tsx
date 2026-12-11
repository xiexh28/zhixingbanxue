import { motion } from 'framer-motion'
import {
  BrainCircuit,
  CalendarCheck2,
  ChartScatter,
  CircleCheckBig,
  ClipboardCheck,
  Flag,
  Flame,
  History,
  Layers,
  Radar,
  TriangleAlert,
  Trophy,
  type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import { EChart, useChartTheme, type EChartsOption } from '../components/EChart'
import { Footer, Page, PageHeader, ThemeToggle } from '../components/layout'
import { Card, SectionTitle, StatusPill, hexA, relativeDay } from '../components/ui'
import { CLUSTERS, NODES } from '../data/course'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { GrowthEvent, NodeId } from '../types'

const EVENT_STYLE: Record<GrowthEvent['kind'], { icon: LucideIcon; color: string }> = {
  start: { icon: Flag, color: '#1E5EFF' },
  mastered: { icon: Trophy, color: '#22C55E' },
  test: { icon: ClipboardCheck, color: '#0EA5E9' },
  warning: { icon: TriangleAlert, color: '#EF4444' },
  streak: { icon: Flame, color: '#F97316' },
  diagnosis: { icon: BrainCircuit, color: '#6366F1' },
  guide: { icon: Layers, color: '#1E5EFF' },
  plan: { icon: CalendarCheck2, color: '#8B5CF6' },
  transfer: { icon: CircleCheckBig, color: '#22C55E' },
}

const DAY = 86400000

export default function Insights() {
  const nodes = useAppStore((s) => s.nodes)
  const attempts = useAppStore((s) => s.attempts)
  const events = useAppStore((s) => s.events)
  const ct = useChartTheme()

  const avg = NODES.reduce((s, n) => s + nodes[n.id].mastery, 0) / NODES.length
  const masteredCount = NODES.filter((n) => nodes[n.id].status === 'mastered').length
  const days = new Set(attempts.map((a) => new Date(a.at).toDateString())).size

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
      legend: { bottom: 0, itemWidth: 14, itemHeight: 4, textStyle: { color: ct.text, fontSize: 11 }, data: ['当前', '两周前'] },
      radar: {
        center: ['50%', '47%'],
        radius: '64%',
        indicator: radar.map((r) => ({ name: r.name, max: 100 })),
        axisName: { color: ct.text, fontSize: 11 },
        splitNumber: 4,
        splitLine: { lineStyle: { color: ct.line } },
        splitArea: { areaStyle: { color: ['transparent'] } },
        axisLine: { lineStyle: { color: ct.line } },
      },
      series: [
        {
          type: 'radar',
          data: [
            { name: '两周前', value: radar.map((r) => r.before), symbolSize: 4, lineStyle: { color: '#94A3B8', type: 'dashed', width: 1.5 }, itemStyle: { color: '#94A3B8' }, areaStyle: { color: 'rgba(148,163,184,0.15)' } },
            { name: '当前', value: radar.map((r) => r.now), symbolSize: 6, lineStyle: { color: '#1E5EFF', width: 2.5 }, itemStyle: { color: '#1E5EFF' }, areaStyle: { color: 'rgba(30,94,255,0.25)' } },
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
        axisLabel: { color: ct.sub, fontSize: 10 },
        splitLine: { lineStyle: { color: ct.line } },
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
        axisLabel: { color: ct.sub, fontSize: 10 },
        splitLine: { lineStyle: { color: ct.line } },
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
          lineStyle: { type: 'dashed', color: ct.sub, width: 1.2 },
          areaStyle: { color: 'rgba(239,68,68,0.09)' },
          z: 1,
        },
        {
          type: 'scatter',
          z: 3,
          data: calib.map((c) => ({
            value: [c.conf, c.acc, c.name],
            symbolSize: notable.has(c.id) ? 16 : 11,
            itemStyle: { color: STATUS_META[nodes[c.id].status].color, borderColor: '#fff', borderWidth: 1.5, shadowBlur: notable.has(c.id) ? 10 : 0, shadowColor: STATUS_META[nodes[c.id].status].color },
            label: { show: notable.has(c.id) && c.gap > 0, formatter: c.name, position: 'left', distance: 6, color: ct.text, fontSize: 11, fontWeight: 600 },
          })),
        },
      ],
    }
  }, [calib, over, under, nodes, ct])

  const timeline = [...events].sort((a, b) => b.at - a.at)

  return (
    <Page tab>
      <PageHeader title="学情洞察" subtitle="掌握度、认知校准与成长轨迹" back={false} right={<ThemeToggle />} />
      <div className="space-y-4 px-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { k: '综合掌握度', v: `${Math.round(avg * 100)}%` },
            { k: '已掌握', v: `${masteredCount}/${NODES.length}` },
            { k: '学习天数', v: `${days} 天` },
          ].map((s, i) => (
            <motion.div key={s.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass rounded-2xl px-2 py-3 text-center">
              <div className="text-[20px] font-black text-fg">{s.v}</div>
              <div className="text-[11px] text-fg-3">{s.k}</div>
            </motion.div>
          ))}
        </div>

        <Card>
          <SectionTitle icon={<Radar size={16} />} title="掌握度雷达" extra={<span className="text-[11px] text-fg-3">按知识模块汇总</span>} />
          <EChart option={radarOption} height={260} />
        </Card>

        <Card>
          <SectionTitle icon={<ChartScatter size={16} />} title="认知校准" extra={<span className="text-[11px] text-fg-3">信心自评 vs 实际正确率</span>} />
          <EChart option={calibOption} height={260} />
          <p className="mt-1 text-[11.5px] leading-relaxed text-fg-3">虚线表示信心与表现一致；落在红色区域的知识点，信心高于实际表现。</p>
          <div className="mt-3 space-y-2">
            <div className="rounded-2xl bg-red-500/8 p-3">
              <div className="text-[13px] font-bold text-red-600 dark:text-red-400">以为会、其实不会</div>
              <div className="mt-1.5 space-y-1.5">
                {over.length ? (
                  over.map((c) => (
                    <div key={c.id} className="text-[12px]">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 font-semibold text-fg">
                          {c.name} <StatusPill status={nodes[c.id].status} />
                        </span>
                        <span className="tabular-nums text-fg-2">
                          信心 {c.conf}% · 正确率 {c.acc}%
                        </span>
                      </div>
                      {nodes[c.id].status === 'mastered' && <div className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">已通过迁移验证纠正，历史作答仍计入统计</div>}
                    </div>
                  ))
                ) : (
                  <div className="text-[12px] text-fg-3">暂无，信心与表现基本一致。</div>
                )}
              </div>
            </div>
            {under.length > 0 && (
              <div className="rounded-2xl bg-emerald-500/8 p-3">
                <div className="text-[13px] font-bold text-emerald-600 dark:text-emerald-400">其实会、但不够自信</div>
                <div className="mt-1.5 space-y-1.5">
                  {under.map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-fg">{c.name}</span>
                      <span className="tabular-nums text-fg-2">
                        信心 {c.conf}% · 正确率 {c.acc}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<History size={16} />} title="学习成长时间轴" />
          <ol className="relative">
            {timeline.map((e, i) => {
              const st = EVENT_STYLE[e.kind]
              return (
                <motion.li key={e.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 8) * 0.05 }} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < timeline.length - 1 && <span className="absolute left-[15px] top-8 bottom-0 w-[2px] bg-line" />}
                  <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full" style={{ background: hexA(st.color, 0.15), color: st.color }}>
                    <st.icon size={15} />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[13.5px] font-semibold leading-snug text-fg">{e.title}</span>
                      <span className="shrink-0 text-[11px] text-fg-3">{relativeDay(e.at)}</span>
                    </div>
                    {e.detail && <div className="mt-0.5 text-[12px] leading-snug text-fg-3">{e.detail}</div>}
                  </div>
                </motion.li>
              )
            })}
          </ol>
        </Card>
        <Footer />
      </div>
    </Page>
  )
}
