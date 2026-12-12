import { AnimatePresence, motion } from 'framer-motion'
import { BrainCircuit, ChevronRight, CircleCheckBig, Crosshair, Flame, FolderGit2, Info, KeyRound, Layers, Lock, Moon, RotateCcw, ScrollText, Sun, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Footer, Page, PageHeader, REPO_URL } from '../components/layout'
import { NumberTicker } from '../components/magicui/number-ticker'
import { toast } from '../components/Overlay'
import { Button, HudSection, Readout, cn } from '../components/ui'
import { COURSE, NODES } from '../data/course'
import { useAppStore } from '../store/useAppStore'
import type { StepId } from '../types'

const LEVEL_XP = 200
const TITLES = ['新手学员', '入门学员', '进阶学员', '极限探索者', '导数猎手', '微积分领航员']

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', on ? 'bg-brand-600 shadow-[0_0_14px_rgba(59,130,246,0.6)]' : 'bg-fg-3/30')}>
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow', on ? 'right-1' : 'left-1')} />
    </button>
  )
}

function Avatar({ level, progress }: { level: number; progress: number }) {
  const R = 52
  const C = 2 * Math.PI * R
  return (
    <div className="relative h-[120px] w-[120px] shrink-0">
      <div className="absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(30,94,255,0.45),transparent_70%)] blur-md" />
      <div className="animate-orbit absolute inset-0 rounded-full border border-dashed border-[#FFD66B]/40" />
      <svg viewBox="0 0 120 120" className="absolute inset-0">
        <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line-strong)" strokeWidth="4" />
        <motion.circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke="#FFC53D"
          strokeWidth="4"
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - progress) }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{ filter: 'drop-shadow(0 0 5px #F5A524)' }}
        />
      </svg>
      <img src={`${import.meta.env.BASE_URL}mascot.jpg`} alt="学习伙伴" className="absolute inset-[14px] h-[92px] w-[92px] rounded-full object-cover" />
      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-b from-[#FFD66B] to-[#F5A524] px-2.5 py-0.5 font-mono text-[12px] font-black text-[#5A2D00] shadow-[0_3px_0_#B86E00,0_0_16px_rgba(245,165,36,0.6)]">
        LV.{level}
      </span>
    </div>
  )
}

const BADGES: { step: StepId; name: string; icon: LucideIcon; color: string }[] = [
  { step: 'map', name: '首次诊断', icon: BrainCircuit, color: '#3B82F6' },
  { step: 'guide', name: '引导通关', icon: Layers, color: '#22D3EE' },
  { step: 'diagnosis', name: '错因溯源', icon: Crosshair, color: '#A78BFA' },
  { step: 'transfer', name: '迁移验证', icon: CircleCheckBig, color: '#22C55E' },
]

function Badge({ name, icon: Icon, color, on }: { name: string; icon: LucideIcon; color: string; on: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-[58px] w-[52px]" style={{ filter: on ? `drop-shadow(0 0 10px ${color})` : undefined }}>
        <div className="absolute inset-0 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]" style={{ background: on ? color : 'var(--line-strong)' }} />
        <div
          className="absolute inset-[2px] grid place-items-center [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
          style={{ background: on ? `radial-gradient(circle at 50% 30%, ${color}66, #050b1c 80%)` : 'var(--bg-2)' }}
        >
          {on ? <Icon size={20} style={{ color }} /> : <Lock size={16} className="text-fg-3" />}
        </div>
      </div>
      <span className={cn('text-[11px]', on ? 'font-semibold text-fg' : 'text-fg-3')}>{name}</span>
    </div>
  )
}

function Row({ icon: Icon, label, sub, right, danger }: { icon: LucideIcon; label: string; sub?: string; right?: ReactNode; danger?: boolean }) {
  return (
    <div className="flex min-h-[54px] items-center gap-3 py-2.5">
      <Icon size={18} className={cn('shrink-0', danger ? 'text-red-400' : 'text-accent')} />
      <div className="min-w-0 flex-1">
        <div className={cn('text-[14px] font-medium', danger ? 'text-red-400' : 'text-fg')}>{label}</div>
        {sub && <div className="mt-0.5 text-[11.5px] text-fg-3">{sub}</div>}
      </div>
      {right ?? <ChevronRight size={16} className="text-fg-3" />}
    </div>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const theme = useAppStore((s) => s.theme)
  const toggleTheme = useAppStore((s) => s.toggleTheme)
  const resetDemo = useAppStore((s) => s.resetDemo)
  const nodes = useAppStore((s) => s.nodes)
  const attempts = useAppStore((s) => s.attempts)
  const completed = useAppStore((s) => s.completed)
  const [confirmReset, setConfirmReset] = useState(false)

  const xp = Math.round(NODES.reduce((s, n) => s + nodes[n.id].mastery, 0) * 100)
  const level = Math.floor(xp / LEVEL_XP) + 1
  const inLevel = xp % LEVEL_XP
  const masteredCount = NODES.filter((n) => nodes[n.id].status === 'mastered').length
  const days = new Set(attempts.map((a) => new Date(a.at).toDateString())).size

  return (
    <Page tab>
      <PageHeader title="我的" subtitle="学习档案与设置" back={false} />
      <div className="space-y-10 px-4 pt-5">
        <section className="relative">
          <div className="pointer-events-none absolute -top-10 left-1/2 h-[220px] w-[360px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(30,94,255,0.28),transparent)]" />
          <div className="relative flex items-center gap-4">
            <Avatar level={level} progress={inLevel / LEVEL_XP} />
            <div className="min-w-0 flex-1">
              <div className="kicker text-[9px] opacity-80">Player · 001</div>
              <div className="mt-1.5 text-[22px] font-black leading-none tracking-wide text-fg">示例学生</div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#FFC53D] [text-shadow:0_0_12px_rgba(245,165,36,0.6)]">
                <span className="h-1.5 w-1.5 rotate-45 bg-[#FFC53D]" />
                {TITLES[Math.min(level - 1, TITLES.length - 1)]}
              </div>
              <div className="mt-2 text-[11.5px] leading-relaxed text-fg-3">
                本科二年级 · 演示账号
                <br />
                {COURSE.name} · {COURSE.term}
              </div>
            </div>
          </div>

          <div className="relative mt-5">
            <div className="flex items-baseline justify-between font-mono text-[11px]">
              <span className="tracking-[0.2em] text-[#FFC53D]">EXP</span>
              <span className="text-fg-2">
                <NumberTicker value={inLevel} className="text-fg dark:text-white" /> / {LEVEL_XP}
              </span>
            </div>
            <div className="relative mt-1.5 h-2.5 overflow-hidden bg-line [clip-path:polygon(6px_0,100%_0,calc(100%-6px)_100%,0_100%)]">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#F5A524] to-[#FFE58A] shadow-[0_0_14px_#F5A524]"
                initial={{ width: 0 }}
                animate={{ width: `${(inLevel / LEVEL_XP) * 100}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              >
                <motion.span className="absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/70 to-transparent" animate={{ x: ['-40px', '400px'] }} transition={{ repeat: Infinity, duration: 2.2, ease: 'linear' }} />
              </motion.div>
            </div>
            <div className="mt-1 text-right text-[10.5px] text-fg-3">经验值按各知识点掌握度累计</div>
          </div>

          <div className="relative mt-5 grid grid-cols-3 divide-x divide-line-strong">
            <Readout label="已掌握知识点" value={masteredCount} color="#22C55E" />
            <Readout label="学习天数" value={days} color="#60A5FA" />
            <Readout label="累计作答" value={attempts.length} color="#FFC53D" />
          </div>
        </section>

        <HudSection index="01" en="Badges" title="成就徽章" extra={`${BADGES.filter((b) => completed.includes(b.step)).length}/${BADGES.length}`}>
          <div className="grid grid-cols-4 gap-2">
            {BADGES.map((b) => (
              <Badge key={b.step} name={b.name} icon={b.icon} color={b.color} on={completed.includes(b.step)} />
            ))}
          </div>
          {!BADGES.some((b) => completed.includes(b.step)) && <div className="mt-3 text-center text-[11.5px] text-fg-3">完成学习闭环中的对应环节即可点亮徽章</div>}
          {days >= 7 && (
            <div className="mt-4 flex items-center gap-2 text-[12px] text-fg-2">
              <Flame size={15} className="text-orange-400 drop-shadow-[0_0_6px_#f97316]" />
              已累计学习 <b className="font-mono text-fg">{days}</b> 天
            </div>
          )}
        </HudSection>

        <HudSection index="02" en="System" title="设置与关于">
          <div className="divide-y divide-line">
            <Row icon={theme === 'dark' ? Moon : Sun} label="暗色模式" right={<Switch on={theme === 'dark'} onChange={toggleTheme} label="暗色模式" />} />
            <Link to="/credits" className="block">
              <Row icon={ScrollText} label="开源组件致谢" />
            </Link>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="block">
              <Row icon={FolderGit2} label="项目仓库" />
            </a>
            <Row icon={Info} label="版本" right={<span className="font-mono text-[12px] text-fg-3">v1.0.0</span>} />
            <div>
              <button className="block w-full text-left" onClick={() => setConfirmReset((v) => !v)}>
                <Row icon={RotateCcw} label="重置演示" sub="清除本机学习进度，主题设置会保留" danger right={<ChevronRight size={16} className={cn('text-fg-3 transition-transform', confirmReset && 'rotate-90')} />} />
              </button>
              <AnimatePresence initial={false}>
                {confirmReset && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="flex items-center gap-3 pb-3 pl-[30px]">
                      <span className="flex-1 text-[12px] text-fg-2">确定恢复到初始演示数据？</span>
                      <button className="px-2 py-1.5 text-[13px] text-fg-3" onClick={() => setConfirmReset(false)}>
                        取消
                      </button>
                      <Button
                        variant="danger"
                        className="px-3.5 py-2 text-[13px]"
                        onClick={() => {
                          resetDemo()
                          setConfirmReset(false)
                          toast('演示已重置', '可以从首页重新开始完整流程', 'success')
                          navigate('/')
                        }}
                      >
                        确认重置
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </HudSection>

        <div className="flex items-center justify-center gap-1 text-[11px] text-fg-3">
          <KeyRound size={12} /> 本应用为纯前端演示，所有数据保存在本机浏览器
        </div>
        <Footer />
      </div>
    </Page>
  )
}
