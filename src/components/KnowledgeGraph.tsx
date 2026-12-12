import { AnimatePresence, motion } from 'framer-motion'
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LINKS, NODES } from '../data/course'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { NodeId, Status } from '../types'
import { burstAt } from './Overlay'
import { hexA, useIsDark } from './ui'

interface SimNode extends SimulationNodeDatum {
  id: NodeId
  name: string
  r: number
  ax: number
  ay: number
}
type SimLink = SimulationLinkDatum<SimNode> & { sid: NodeId; tid: NodeId }

const W = 360

/** 全图的手工锚点：前置在上、后继在下，避免长连线穿过节点 */
const ANCHORS: Record<NodeId, [number, number]> = {
  'seq-limit': [-110, -165],
  'func-limit': [10, -165],
  'important-limits': [-122, -95],
  'infinitesimal-order': [-25, -95],
  continuity: [95, -95],
  'equiv-inf': [-108, -22],
  derivative: [95, -25],
  mvt: [-60, 45],
  'diff-rules': [58, 52],
  differential: [148, 40],
  lhopital: [-122, 115],
  'higher-deriv': [95, 118],
  taylor: [18, 170],
}

const LABELS: Partial<Record<NodeId, string[]>> = {
  'infinitesimal-order': ['无穷小', '比较'],
  'equiv-inf': ['等价', '无穷小'],
  lhopital: ['洛必达', '法则'],
}

const PLANET: Record<Status | 'hidden', [string, string, string]> = {
  mastered: ['#BBF7D0', '#16A34A', '#052E16'],
  consolidating: ['#FEF3C7', '#F59E0B', '#5C2A06'],
  weak: ['#FECACA', '#DC2626', '#450A0A'],
  retesting: ['#DBEAFE', '#2563EB', '#0B1B4D'],
  hidden: ['#CBD5E1', '#475569', '#0F172A'],
}

const labelLines = (id: NodeId, name: string) => LABELS[id] ?? (name.length <= 3 ? [name] : [name.slice(0, 2), name.slice(2)])

function autoLayout(ids: NodeId[]) {
  const links = LINKS.filter((l) => ids.includes(l.source) && ids.includes(l.target))
  const depth = new Map<NodeId, number>()
  const visit = (id: NodeId): number => {
    if (depth.has(id)) return depth.get(id)!
    const pre = links.filter((l) => l.target === id).map((l) => l.source)
    const d = pre.length ? Math.max(...pre.map(visit)) + 1 : 0
    depth.set(id, d)
    return d
  }
  ids.forEach(visit)
  const maxD = Math.max(...depth.values())
  const rows = 78
  const pos = {} as Record<NodeId, [number, number]>
  for (let d = 0; d <= maxD; d++) {
    const row = ids.filter((id) => depth.get(id) === d)
    const gap = Math.min(96, (W - 70) / Math.max(row.length, 1))
    row.forEach((id, i) => {
      pos[id] = [(i - (row.length - 1) / 2) * gap, (d - maxD / 2) * rows]
    })
  }
  return { pos, height: maxD * rows + 110 }
}

export interface Celebrate {
  id: NodeId
  key: number
}

export function KnowledgeGraph({
  subset,
  selectedId,
  onSelect,
  focusId,
  revealKey,
  celebrate,
  overrides,
  className,
}: {
  subset?: NodeId[]
  selectedId?: NodeId | null
  onSelect?: (id: NodeId) => void
  focusId?: NodeId
  revealKey?: number
  celebrate?: Celebrate | null
  overrides?: Partial<Record<NodeId, Status>>
  className?: string
}) {
  const nodeStates = useAppStore((s) => s.nodes)
  const dark = useIsDark()
  const svgRef = useRef<SVGSVGElement>(null)
  const simRef = useRef<Simulation<SimNode, SimLink> | null>(null)
  const [, setFrame] = useState(0)
  const rafRef = useRef(0)
  const subsetKey = subset?.join(',') ?? 'all'

  const { simNodes, simLinks, height } = useMemo(() => {
    const ids = subset ?? NODES.map((n) => n.id)
    const layout = subset ? autoLayout(ids) : { pos: ANCHORS, height: 400 }
    const simNodes: SimNode[] = NODES.filter((n) => ids.includes(n.id)).map((n) => {
      const [ax, ay] = layout.pos[n.id]
      return { id: n.id, name: n.name, r: n.importance === 3 ? 25 : n.importance === 2 ? 21 : 19, ax, ay, x: ax, y: ay }
    })
    const simLinks: SimLink[] = LINKS.filter((l) => ids.includes(l.source) && ids.includes(l.target)).map((l) => ({
      source: l.source,
      target: l.target,
      sid: l.source,
      tid: l.target,
    }))
    return { simNodes, simLinks, height: layout.height }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subsetKey])

  const H = height
  const clampNode = (n: SimNode) => {
    const pad = n.r + 6
    n.x = Math.max(-W / 2 + pad, Math.min(W / 2 - pad, n.x ?? 0))
    n.y = Math.max(-H / 2 + pad, Math.min(H / 2 - pad, n.y ?? 0))
  }

  useEffect(() => {
    const sim = forceSimulation<SimNode, SimLink>(simNodes)
      .force(
        'link',
        forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance((l) => {
            const s = l.source as SimNode
            const t = l.target as SimNode
            return Math.hypot(s.ax - t.ax, s.ay - t.ay)
          })
          .strength(0.12),
      )
      .force('charge', forceManyBody<SimNode>().strength(-90).distanceMax(110))
      .force('collide', forceCollide<SimNode>((d) => d.r + 7))
      .force('x', forceX<SimNode>((d) => d.ax).strength(0.22))
      .force('y', forceY<SimNode>((d) => d.ay).strength(0.22))
      .stop()
    for (let i = 0; i < 200; i++) {
      sim.tick()
      simNodes.forEach(clampNode)
    }
    sim.on('tick', () => {
      simNodes.forEach(clampNode)
      if (!rafRef.current)
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = 0
          setFrame((f) => f + 1)
        })
    })
    simRef.current = sim
    setFrame((f) => f + 1)
    return () => {
      sim.stop()
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simNodes, simLinks])

  const [revealed, setRevealed] = useState(() => (revealKey ? 0 : simNodes.length))
  useEffect(() => {
    if (!revealKey) return
    setRevealed(0)
    const order = [...simNodes].sort((a, b) => a.ay - b.ay || a.ax - b.ax)
    let i = 0
    const id = window.setInterval(() => {
      i++
      setRevealed(i)
      if (i >= order.length) window.clearInterval(id)
    }, 130)
    return () => window.clearInterval(id)
  }, [revealKey, simNodes])
  const revealOrder = useMemo(() => [...simNodes].sort((a, b) => a.ay - b.ay || a.ax - b.ax).map((n) => n.id), [simNodes])

  const [ripples, setRipples] = useState<{ id: NodeId; key: number; color: string }[]>([])
  const prevStatus = useRef<Partial<Record<NodeId, Status>>>({})
  useEffect(() => {
    const changed: { id: NodeId; key: number; color: string }[] = []
    simNodes.forEach((n) => {
      const st = overrides?.[n.id] ?? nodeStates[n.id].status
      const prev = prevStatus.current[n.id]
      if (prev && prev !== st) changed.push({ id: n.id, key: Date.now() + Math.random(), color: STATUS_META[st].color })
      prevStatus.current[n.id] = st
    })
    if (changed.length) setRipples((r) => [...r, ...changed])
  }, [nodeStates, overrides, simNodes])

  useEffect(() => {
    if (!celebrate) return
    setRipples((r) => [...r, { id: celebrate.id, key: celebrate.key, color: '#22C55E' }])
    const t = window.setTimeout(() => {
      burstAt(svgRef.current?.querySelector(`[data-node="${celebrate.id}"] .core`) ?? null, { count: 160 })
    }, 120)
    return () => window.clearTimeout(t)
  }, [celebrate])

  const drag = useRef<{ node: SimNode; x: number; y: number; moved: boolean } | null>(null)
  const toSvg = (e: React.PointerEvent) => {
    const svg = svgRef.current!
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    return pt.matrixTransform(svg.getScreenCTM()!.inverse())
  }
  const onNodeDown = (e: React.PointerEvent, n: SimNode) => {
    e.stopPropagation()
    svgRef.current?.setPointerCapture(e.pointerId)
    drag.current = { node: n, x: e.clientX, y: e.clientY, moved: false }
    n.fx = n.x
    n.fy = n.y
    simRef.current?.alphaTarget(0.3).restart()
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) d.moved = true
    const p = toSvg(e)
    d.node.fx = p.x
    d.node.fy = p.y
  }
  const onUp = () => {
    const d = drag.current
    if (!d) return
    d.node.fx = null
    d.node.fy = null
    simRef.current?.alphaTarget(0)
    if (!d.moved) onSelect?.(d.node.id)
    drag.current = null
  }

  const byId = new Map(simNodes.map((n) => [n.id, n]))
  const lineColor = dark ? 'rgba(147,197,253,0.35)' : 'rgba(30,94,255,0.28)'

  return (
    <svg
      ref={svgRef}
      viewBox={`${-W / 2} ${-H / 2} ${W} ${H}`}
      className={className}
      style={{ width: '100%', height: 'auto', touchAction: 'none', userSelect: 'none' }}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <defs>
        {[
          ['arrow', lineColor],
          ['arrow-weak', '#EF4444'],
          ['arrow-hl', '#1E5EFF'],
        ].map(([id, c]) => (
          <marker key={id} id={`${id}-${subsetKey}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 9 5 L 0 9 z" fill={c} />
          </marker>
        ))}
        {(Object.keys(STATUS_META) as Status[]).map((st) => (
          <radialGradient key={st} id={`halo-${st}-${subsetKey}`}>
            <stop offset="0.45" stopColor={STATUS_META[st].color} stopOpacity={dark ? 0.5 : 0.3} />
            <stop offset="1" stopColor={STATUS_META[st].color} stopOpacity={0} />
          </radialGradient>
        ))}
        {(Object.keys(PLANET) as (Status | 'hidden')[]).map((k) => (
          <radialGradient key={k} id={`planet-${k}-${subsetKey}`} cx="0.34" cy="0.3" r="0.78">
            <stop offset="0" stopColor={PLANET[k][0]} />
            <stop offset="0.5" stopColor={PLANET[k][1]} />
            <stop offset="1" stopColor={PLANET[k][2]} />
          </radialGradient>
        ))}
        <linearGradient id={`planet-band-${subsetKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {simLinks.map((l, li) => {
        const s = byId.get(l.sid)!
        const t = byId.get(l.tid)!
        const dx = (t.x ?? 0) - (s.x ?? 0)
        const dy = (t.y ?? 0) - (s.y ?? 0)
        const len = Math.hypot(dx, dy) || 1
        const ux = dx / len
        const uy = dy / len
        const x1 = (s.x ?? 0) + ux * (s.r + 6)
        const y1 = (s.y ?? 0) + uy * (s.r + 6)
        const x2 = (t.x ?? 0) - ux * (t.r + 8)
        const y2 = (t.y ?? 0) - uy * (t.r + 8)
        const sStatus = overrides?.[l.sid] ?? nodeStates[l.sid].status
        const weak = sStatus === 'weak' && revealed >= simNodes.length
        const hl = selectedId && (l.sid === selectedId || l.tid === selectedId)
        const kind = hl ? 'arrow-hl' : weak ? 'arrow-weak' : 'arrow'
        const beam = revealed >= simNodes.length && (hl || !weak)
        const beamColor = hl ? (dark ? '#BFDBFE' : '#1E5EFF') : dark ? '#E0F2FE' : '#3B82F6'
        const beamStyle = { animationDuration: hl ? '1.2s' : '2.6s', animationDelay: `${-((li * 0.61) % 2.6)}s` }
        return (
          <g key={`${l.sid}-${l.tid}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={hl ? '#1E5EFF' : weak ? '#EF4444' : lineColor}
              strokeWidth={hl ? 2.2 : 1.5}
              strokeOpacity={weak && !hl ? 0.75 : 1}
              className={weak && !hl ? 'flow-dash' : undefined}
              markerEnd={`url(#${kind}-${subsetKey})`}
            />
            {beam && (
              <g style={{ pointerEvents: 'none' }}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} pathLength={100} stroke={beamColor} strokeWidth={6} strokeOpacity={0.22} strokeLinecap="round" className="energy-beam" style={beamStyle} />
                <line x1={x1} y1={y1} x2={x2} y2={y2} pathLength={100} stroke={beamColor} strokeWidth={1.8} strokeLinecap="round" className="energy-beam" style={beamStyle} />
              </g>
            )}
          </g>
        )
      })}

      {simNodes.map((n, ni) => {
        const visible = revealOrder.indexOf(n.id) < revealed
        const st: Status = overrides?.[n.id] ?? nodeStates[n.id].status
        const meta = STATUS_META[st]
        const color = visible ? meta.color : dark ? '#475569' : '#94A3B8'
        const textColor = visible ? '#FFFFFF' : '#CBD5E1'
        const mastery = nodeStates[n.id].mastery
        const C = 2 * Math.PI * (n.r + 4.5)
        const selected = selectedId === n.id
        const lines = labelLines(n.id, n.name)
        return (
          <g
            key={n.id}
            data-node={n.id}
            transform={`translate(${n.x ?? 0},${n.y ?? 0})`}
            onPointerDown={(e) => onNodeDown(e, n)}
            style={{ cursor: 'pointer' }}
          >
            {visible && (
              <circle
                r={n.r * 1.85}
                fill={`url(#halo-${st}-${subsetKey})`}
                className="node-halo"
                style={{ pointerEvents: 'none', animationDelay: `${-((ni * 0.47) % 3.2)}s` }}
              />
            )}
            {visible && (st === 'weak' || st === 'retesting' || n.id === focusId) && (
              <circle r={n.r} fill="none" stroke={color} strokeWidth={2} className="pulse-ring" />
            )}
            <circle r={n.r + 4.5} fill="none" stroke={dark ? 'rgba(255,255,255,0.08)' : 'rgba(30,94,255,0.08)'} strokeWidth={3} />
            <motion.circle
              r={n.r + 4.5}
              fill="none"
              strokeWidth={3}
              strokeLinecap="round"
              transform="rotate(-90)"
              strokeDasharray={C}
              initial={false}
              animate={{ strokeDashoffset: visible ? C * (1 - mastery) : C, stroke: color }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            />
            <motion.g initial={false} animate={{ scale: visible ? 1 : 0.86 }} transition={{ duration: 0.6 }} filter={selected ? 'url(#glow)' : undefined}>
              <circle
                className="core"
                r={n.r}
                fill={`url(#planet-${visible ? st : 'hidden'}-${subsetKey})`}
                stroke={selected ? '#FFFFFF' : hexA(visible ? meta.soft : '#94A3B8', 0.55)}
                strokeWidth={selected ? 2.2 : 0.8}
              />
              <ellipse cy={n.r * 0.28} rx={n.r * 0.94} ry={n.r * 0.2} fill={`url(#planet-band-${subsetKey})`} style={{ pointerEvents: 'none' }} />
              <ellipse cx={-n.r * 0.36} cy={-n.r * 0.42} rx={n.r * 0.3} ry={n.r * 0.16} transform={`rotate(-32 ${-n.r * 0.36} ${-n.r * 0.42})`} fill="#fff" opacity={0.38} style={{ pointerEvents: 'none' }} />
            </motion.g>
            <text
              textAnchor="middle"
              fontSize={lines.length > 1 ? 10.5 : 11.5}
              fontWeight={800}
              fill={textColor}
              stroke="rgba(2,6,23,0.6)"
              strokeWidth={2.6}
              strokeLinejoin="round"
              paintOrder="stroke"
              style={{ pointerEvents: 'none' }}
            >
              {lines.map((t, i) => (
                <tspan key={i} x={0} dy={i === 0 ? (lines.length > 1 ? -2 : 4) : 12.5}>
                  {t}
                </tspan>
              ))}
            </text>
            {n.id === focusId && visible && (
              <g className="orbit-spark" style={{ pointerEvents: 'none' }}>
                <circle cx={n.r + 9} r={5.5} fill="#60A5FA" opacity={0.35} />
                <circle cx={n.r + 9} r={2.4} fill="#FFFFFF" />
                <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="3.4s" repeatCount="indefinite" />
              </g>
            )}
            {n.id === focusId && visible && (
              <g transform={`translate(0,${n.r + 17})`} style={{ pointerEvents: 'none' }}>
                <rect x={-27} y={-9} width={54} height={17} rx={8.5} fill="#1E5EFF" />
                <text textAnchor="middle" y={3.5} fontSize={9.5} fontWeight={700} fill="#fff">
                  本次目标
                </text>
              </g>
            )}
          </g>
        )
      })}

      <AnimatePresence>
        {ripples.map((rp) => {
          const n = byId.get(rp.id)
          if (!n) return null
          return (
            <motion.circle
              key={rp.key}
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill="none"
              stroke={rp.color}
              strokeWidth={3}
              initial={{ scale: 1, opacity: 0.9 }}
              animate={{ scale: 3.2, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center', pointerEvents: 'none' }}
              onAnimationComplete={() => setRipples((r) => r.filter((x) => x.key !== rp.key))}
            />
          )
        })}
      </AnimatePresence>
    </svg>
  )
}
