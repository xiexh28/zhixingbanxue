import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Check, GraduationCap, Hand, Layers3, Lightbulb, Sparkles, TriangleAlert } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Footer, Page, ThemeToggle } from '../components/layout'
import { StarField } from '../components/StarField'
import { Button, Card, StatusPill, cn } from '../components/ui'
import { COURSE, NODES, TARGET_NODE, nodeById } from '../data/course'
import { STEPS, nextStep } from '../lib/flow'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'
import type { Status } from '../types'

const FEATURES = [
  { icon: GraduationCap, title: '面向对象', desc: '本科生、硕士生及博士生' },
  { icon: Layers3, title: '核心场景', desc: '课程预习、课后复习、考前查漏补缺' },
  { icon: Lightbulb, title: '关键创新', desc: '结合答题步骤、作答用时与信心自评，动态识别薄弱点' },
]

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
          <div className="brand-gradient grid h-10 w-10 place-items-center rounded-2xl text-white shadow-[0_8px_20px_-8px_rgba(30,94,255,0.9)]">
            <BookOpen size={22} />
          </div>
          <div>
            <div className="text-[19px] font-black leading-tight tracking-wide text-fg">知行伴学</div>
            <div className="text-[11.5px] font-medium text-brand-600 dark:text-brand-300">面向高校课程的 AI 主动学习教练</div>
          </div>
        </div>
        <ThemeToggle />
      </div>

      <div className="px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0a1f6b] via-[#1238b8] to-[#1e5eff] shadow-[0_24px_50px_-24px_rgba(30,94,255,0.9)]"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
          <StarField className="relative block h-[300px] w-full" />
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-[#0a1f6b]/85 via-[#0a1f6b]/40 to-transparent p-4 pb-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
              <Sparkles size={12} /> 个人知识星图 · {COURSE.chapter}
            </span>
            <h2 className="mt-2 text-[21px] font-black leading-snug text-white drop-shadow">
              不止给出答案
              <br />
              更追踪每一次真正的掌握
            </h2>
          </div>
          <div className="pointer-events-none absolute right-4 top-[118px] flex items-center gap-1 text-[10.5px] text-white/60">
            <Hand size={12} /> 拖动旋转星图
          </div>
          <div className="absolute inset-x-3 bottom-3 grid grid-cols-3 gap-2">
            {counts.map(({ st, n }) => (
              <div key={st} className="rounded-2xl bg-white/12 px-2 py-2 text-center backdrop-blur-md">
                <div className="text-[20px] font-black leading-none text-white">{n}</div>
                <div className="mt-1 flex items-center justify-center gap-1 text-[10.5px] text-white/80">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[st].color }} />
                  {STATUS_META[st].label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <Button className="mt-4 w-full py-3.5 text-[16px]" onClick={() => navigate(next?.path ?? '/insights')}>
          {next ? (completed.length ? `继续学习：${next.name}` : '开始一次完整学习') : '闭环已完成，查看学情洞察'}
          <ArrowRight size={18} />
        </Button>

        <section className="mt-6">
          <div className="mb-3 flex items-end justify-between">
            <h3 className="text-[16px] font-bold text-fg">学习闭环</h3>
            <span className="text-[11.5px] text-fg-3">
              已完成 {completed.length}/{STEPS.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {STEPS.map((s, i) => {
              const done = completed.includes(s.id)
              const current = next?.id === s.id
              return (
                <motion.button
                  key={s.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 * i }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(s.path)}
                  className={cn('glass flex w-full items-center gap-3 rounded-2xl p-3 text-left', current && 'ring-2 ring-brand-500/60')}
                >
                  <span
                    className={cn(
                      'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
                      done ? 'bg-emerald-500 text-white' : current ? 'brand-gradient text-white' : 'bg-muted text-brand-600 dark:text-brand-300',
                    )}
                  >
                    {done ? <Check size={19} strokeWidth={3} /> : <s.icon size={19} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[14.5px] font-semibold text-fg">
                      <span className="text-fg-3">0{i + 1}</span>
                      {s.name}
                      {current && <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">下一步</span>}
                    </div>
                    <div className="truncate text-[12px] text-fg-3">{s.desc}</div>
                  </div>
                  <ArrowRight size={16} className="text-fg-3" />
                </motion.button>
              )
            })}
          </div>
        </section>

        <Card className="mt-5">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-500">
              <TriangleAlert size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-bold text-fg">今日建议：{nodeById(TARGET_NODE).name}</span>
                <StatusPill status={target.status} />
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-fg-2">
                近两周在差式极限中两次高信心答错，判断为「以为会、其实不会」。建议先做一次分层引导，再用变式题验证。
              </p>
              <button onClick={() => navigate('/guide')} className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-brand-600 dark:text-brand-300">
                去分层引导 <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </Card>

        <section className="mt-5 grid grid-cols-1 gap-2.5">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass flex items-center gap-3 rounded-2xl p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600/10 text-brand-600 dark:bg-brand-400/15 dark:text-brand-300">
                <f.icon size={18} />
              </span>
              <div>
                <div className="text-[13.5px] font-bold text-fg">{f.title}</div>
                <div className="text-[12px] text-fg-2">{f.desc}</div>
              </div>
            </div>
          ))}
        </section>

        <Footer />
      </div>
    </Page>
  )
}
