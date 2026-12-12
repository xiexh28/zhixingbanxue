import { motion } from 'framer-motion'
import { ArrowRight, Check, Hand, Play, Star } from 'lucide-react'
import { useNavigate } from 'react-router'
import { warpTo } from '../components/fx/WarpLayer'
import { Footer, OrbitMark, Page, ThemeToggle } from '../components/layout'
import { BorderBeam } from '../components/magicui/border-beam'
import { Meteors } from '../components/magicui/meteors'
import { NumberTicker } from '../components/magicui/number-ticker'
import Galaxy from '../components/reactbits/Galaxy'
import { StarField } from '../components/StarField'
import { Button, Card, SectionTitle, StatusPill, cn } from '../components/ui'
import { COURSE, NODES, TARGET_NODE, nodeById } from '../data/course'
import { STEPS, nextStep } from '../lib/flow'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { Status } from '../types'

const FEATURES = [
  { title: '面向对象', desc: '本科生、硕士生及博士生' },
  { title: '核心场景', desc: '课程预习、课后复习、考前查漏补缺' },
  { title: '关键创新', desc: '结合答题步骤、作答用时与信心自评，动态识别薄弱点' },
]

const PLANETS = [
  { light: '#A5F3FC', base: '#0891B2', dark: '#083344', glow: '#22D3EE', ring: false },
  { light: '#BFDBFE', base: '#2563EB', dark: '#172554', glow: '#3B82F6', ring: true },
  { light: '#FEF08A', base: '#F59E0B', dark: '#78350F', glow: '#FBBF24', ring: false },
  { light: '#FECACA', base: '#EF4444', dark: '#7F1D1D', glow: '#F87171', ring: true },
  { light: '#BBF7D0', base: '#22C55E', dark: '#14532D', glow: '#4ADE80', ring: false },
]

const ROW = 118
const TOP = 86
const POS = [22, 72, 26, 70, 30]

function Planet({ i, size = 76 }: { i: number; size?: number }) {
  const p = PLANETS[i]
  return (
    <span data-planet className="relative block" style={{ width: size, height: size }}>
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 28%, ${p.light} 0%, ${p.base} 48%, ${p.dark} 100%)`,
          boxShadow: `inset -10px -12px 22px rgba(0,0,0,0.45), 0 0 34px -6px ${p.glow}`,
        }}
      />
      <span className="absolute left-[22%] top-[52%] h-[16%] w-[16%] rounded-full bg-black/15" />
      <span className="absolute left-[58%] top-[30%] h-[10%] w-[10%] rounded-full bg-black/12" />
      {p.ring && (
        <span
          className="absolute left-1/2 top-1/2 h-[34%] w-[150%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-[50%] border-[3px]"
          style={{ borderColor: `${p.light}aa`, boxShadow: `0 0 12px ${p.glow}66` }}
        />
      )}
    </span>
  )
}

function QuestMap() {
  const completed = useAppStore((s) => s.completed)
  const next = nextStep(completed)
  const height = ROW * STEPS.length + 50
  const pts = POS.map((x, i) => ({ x, y: TOP + i * ROW }))
  const path = pts.reduce((d, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`
    const prev = pts[i - 1]
    const my = (prev.y + p.y) / 2
    return `${d} C ${prev.x} ${my}, ${p.x} ${my}, ${p.x} ${p.y}`
  }, '')

  return (
    <div className="relative" style={{ height }}>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
        <path d={path} fill="none" stroke="rgba(147,197,253,0.18)" strokeWidth="6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
        <path d={path} fill="none" stroke="rgba(191,219,254,0.75)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" className="flow-dash" />
      </svg>
      {STEPS.map((s, i) => {
        const done = completed.includes(s.id)
        const current = next?.id === s.id
        const right = POS[i] > 50
        return (
          <motion.button
            key={s.id}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.1, type: 'spring', stiffness: 260, damping: 18 }}
            whileTap={{ scale: 0.94 }}
            onClick={(e) => warpTo(s.path, e.currentTarget.querySelector('[data-planet]'))}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${POS[i]}%`, top: TOP + i * ROW }}
          >
            {current && (
              <span className="absolute -top-8 z-10 inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-b from-[#FFD66B] to-[#F5A524] px-2.5 py-1 text-[11px] font-black text-[#5A2D00] shadow-[0_3px_0_#B86E00]">
                <Star size={11} fill="currentColor" /> 推荐挑战
              </span>
            )}
            <motion.span animate={current ? { y: [0, -5, 0] } : undefined} transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }} className="relative">
              {current && <span className="absolute -inset-3 animate-ping rounded-full bg-amber-300/25" style={{ animationDuration: '2.2s' }} />}
              <Planet i={i} />
              {done && (
                <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white shadow-[0_2px_0_#0b7a3b] ring-2 ring-[var(--bg)]">
                  <Check size={14} strokeWidth={3.5} />
                </span>
              )}
              {current && (
                <span className={cn('absolute top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-gradient-to-b from-[#FFD66B] to-[#F5A524] text-[#5A2D00] shadow-[0_3px_0_#B86E00]', right ? '-left-11' : '-right-11')}>
                  <Play size={16} fill="currentColor" />
                </span>
              )}
            </motion.span>
            <span className="mt-2.5 rounded-xl border border-white/15 bg-[#0B1838]/85 px-3 py-1 text-center shadow-[0_3px_0_rgba(0,0,0,0.35)] backdrop-blur">
              <span className="block font-mono text-[9.5px] leading-none tracking-[0.2em] text-sky-300/80">LV.0{i + 1}</span>
              <span className="mt-0.5 block text-[13.5px] font-black tracking-wide text-white">{s.name}</span>
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const nodes = useAppStore((s) => s.nodes)
  const completed = useAppStore((s) => s.completed)
  const next = nextStep(completed)
  const counts = (['mastered', 'consolidating', 'weak'] as Status[]).map((st) => ({
    st,
    n: NODES.filter((n) => (nodes[n.id].status === 'retesting' ? 'consolidating' : nodes[n.id].status) === st).length,
  }))
  const target = nodes[TARGET_NODE]

  return (
    <Page tab>
      <div className="flex items-center justify-between px-4 pb-3 pt-[calc(var(--safe-top)+12px)]">
        <div className="flex items-center gap-2.5">
          <OrbitMark size={40} />
          <div>
            <div className="text-[20px] font-black leading-tight tracking-[0.1em] text-fg">知行伴学</div>
            <div className="text-[11.5px] font-medium text-fg-2">面向高校课程的 AI 主动学习教练</div>
          </div>
        </div>
        <ThemeToggle />
      </div>

      <div className="px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[radial-gradient(120%_90%_at_50%_100%,#1442c9_0%,#0a1f6b_45%,#040b26_100%)] shadow-[0_6px_0_#06123a,0_26px_50px_-20px_rgba(30,94,255,0.8)]"
        >
          <div className="pointer-events-none absolute inset-0">
            <Galaxy
              focal={[0.5, 0.4]}
              starColors={['#FFFFFF', '#BFDBFE', '#7DD3FC', '#FDE68A']}
              density={1.1}
              glowIntensity={0.4}
              twinkleIntensity={0.6}
              starSpeed={0.35}
              speed={0.7}
              rotationSpeed={0.03}
              repulsionStrength={1.5}
              layers={4}
              dpr={1.25}
            />
          </div>
          <Meteors number={10} minDuration={4} maxDuration={9} className="bg-sky-200 [&>div]:from-sky-200" />
          <StarField className="relative block h-[300px] w-full" />
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-[#040b26] via-[#040b26]/60 to-transparent p-4 pb-10">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white">
              个人知识星图 · {COURSE.chapter}
            </span>
            <h2 className="mt-2.5 text-[23px] font-black leading-snug tracking-wide text-white">
              不止给出答案
              <br />
              更追踪每一次
              <span className="bg-gradient-to-b from-[#FFE08A] to-[#FF9F43] bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(255,159,67,0.45)]">真正的掌握</span>
            </h2>
          </div>
          <div className="pointer-events-none absolute right-4 top-[124px] flex items-center gap-1 text-[10.5px] text-white/60">
            <Hand size={12} /> 拖动旋转星图
          </div>
          <div className="absolute inset-x-3 bottom-3 grid grid-cols-3 gap-2">
            {counts.map(({ st, n }) => (
              <div key={st} className="rounded-2xl border border-white/12 bg-[#06123a]/70 px-2 py-2 text-center backdrop-blur-md">
                <NumberTicker value={n} className="font-mono text-[22px] font-black leading-none text-white dark:text-white" />
                <div className="mt-1 flex items-center justify-center gap-1 text-[10.5px] text-white/80">
                  <span className="h-1.5 w-1.5 rotate-45" style={{ background: STATUS_META[st].color, boxShadow: `0 0 6px ${STATUS_META[st].color}` }} />
                  {STATUS_META[st].label}
                </div>
              </div>
            ))}
          </div>
          <BorderBeam size={90} duration={7} colorFrom="#7dd3fc" colorTo="#1e5eff" borderWidth={1.5} />
        </motion.div>

        <Button className="mt-5 w-full py-4 text-[17px]" onClick={(e) => warpTo(next?.path ?? '/insights', e.currentTarget)}>
          {next ? (completed.length ? `继续闯关：${next.name}` : '开始一次完整学习') : '闭环已完成，查看学情洞察'}
          <ArrowRight size={19} />
        </Button>

        <section className="relative mt-8">
          <SectionTitle title="学习闭环 · 星际航线" extra={<span className="font-mono text-[11px] text-fg-3">{completed.length}/{STEPS.length}</span>} />
          <div className="pointer-events-none absolute -right-1 top-6 z-10 flex flex-col items-end">
            <div className="relative mb-1 max-w-[150px] rounded-2xl rounded-br-sm bg-white px-3 py-2 text-[11.5px] font-bold leading-snug text-[#0b1838] shadow-[0_3px_0_rgba(0,0,0,0.25)]">
              今天先攻克「{nodeById(TARGET_NODE).name}」吧！
            </div>
            <motion.img
              src={`${import.meta.env.BASE_URL}mascot.jpg`}
              alt="学习伙伴"
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className="h-[96px] w-[96px] [mask-image:radial-gradient(circle,black_52%,transparent_70%)]"
            />
          </div>
          <QuestMap />
        </section>

        <Card className="mt-4 overflow-hidden">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-[#FFD66B] to-[#F5A524] text-[#5A2D00] shadow-[0_3px_0_#B86E00]">
              <Star size={20} fill="currentColor" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-black text-fg">今日建议：{nodeById(TARGET_NODE).name}</span>
                <StatusPill status={target.status} />
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-fg-2">
                近两周在差式极限中两次高信心答错，判断为「以为会、其实不会」。建议先做一次分层引导，再用变式题验证。
              </p>
              <button onClick={() => navigate('/guide')} className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-accent">
                去分层引导 <ArrowRight size={14} />
              </button>
            </div>
          </div>
          <BorderBeam size={60} duration={8} colorFrom="#FFD66B" colorTo="#F5A524" />
        </Card>

        <section className="mt-6">
          <SectionTitle title="产品定位" />
          <ol className="glass divide-y divide-line overflow-hidden rounded-[22px]">
            {FEATURES.map((f, i) => (
              <li key={f.title} className="flex items-baseline gap-3.5 px-4 py-3.5">
                <span className="w-7 shrink-0 font-mono text-[20px] font-black leading-none text-[#F5A524]">{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-bold tracking-wide text-fg">{f.title}</div>
                  <div className="mt-0.5 text-[12px] leading-relaxed text-fg-2">{f.desc}</div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Footer />
      </div>
    </Page>
  )
}
