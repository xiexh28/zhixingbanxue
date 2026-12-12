import { motion } from 'framer-motion'
import { Check, ChevronLeft, FolderGit2, Home, Moon, Network, Radar, Rocket, Sun, UserRound } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAppStore } from '../store/useAppStore'
import { STEPS, nextStep } from '../lib/flow'
import type { StepId } from '../types'
import { HyperText } from './magicui/hyper-text'
import { Particles } from './magicui/particles'
import { ParticleLayer, ToastHost } from './Overlay'
import { Corners, cn } from './ui'

export const REPO_URL = 'https://github.com/xiexh28/zhixingbanxue'

const TAB_PATHS = ['/', '/map', '/insights', '/settings']

const KICKERS: Record<string, string> = {
  '/start': '01 · Onboard',
  '/map': '02 · Diagnose',
  '/guide': '03 · Guide',
  '/diagnosis': '04 · Trace',
  '/transfer': '05 · Verify',
  '/insights': 'Insights',
  '/settings': 'Profile',
  '/credits': 'Credits',
}

export function OrbitMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="4" stroke="var(--line-strong)" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="10" stroke="#3B82F6" strokeOpacity="0.28" />
      <ellipse cx="20" cy="20" rx="15" ry="6" transform="rotate(-28 20 20)" stroke="#5B9BFF" strokeWidth="1.4" />
      <circle cx="20" cy="20" r="5" fill="#1E5EFF" />
      <circle cx="20" cy="20" r="5" fill="url(#om-g)" />
      <circle cx="33.2" cy="13" r="2.1" fill="#22C55E" />
      <defs>
        <radialGradient id="om-g" cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}

function DesktopAside() {
  return (
    <aside className="relative z-10 hidden max-w-[400px] flex-col gap-7 lg:flex">
      <div className="flex items-center gap-3.5">
        <OrbitMark size={56} />
        <div>
          <div className="text-[34px] font-black leading-none tracking-[0.12em] text-fg">知行伴学</div>
          <div className="mt-2 text-[14px] font-medium text-fg-2">面向高校课程的 AI 主动学习教练</div>
        </div>
      </div>
      <p className="border-l-2 border-brand-500 pl-3 text-[15px] text-fg-2">不止给出答案，更追踪每一次真正的掌握</p>
      <div className="glass relative rounded-[4px] p-5">
        <Corners />
        <div className="kicker mb-4">Learning Loop · 学习闭环</div>
        <ol className="relative space-y-3.5">
          <span className="absolute bottom-3 left-[15px] top-3 w-px bg-line-strong" />
          {STEPS.map((s, i) => (
            <li key={s.id} className="relative flex items-center gap-3">
              <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-[3px] border border-line-strong bg-surface-strong font-mono text-[11px] font-bold text-accent">
                0{i + 1}
              </span>
              <div>
                <div className="text-sm font-semibold text-fg">{s.name}</div>
                <div className="text-xs text-fg-3">{s.desc}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="space-y-1.5 text-xs leading-5 text-fg-3">
        <p>推荐在手机浏览器中打开以获得完整体验，桌面端以手机外框模拟显示。</p>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-accent">
          <FolderGit2 size={14} /> xiexh28/zhixingbanxue
        </a>
      </div>
    </aside>
  )
}

function FakeStatusBar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[65] hidden h-11 items-center justify-between px-8 font-mono text-[13px] font-semibold text-fg md:flex">
      <span>9:41</span>
      <span className="absolute left-1/2 top-2 h-7 w-28 -translate-x-1/2 rounded-full bg-black" />
      <span className="flex items-center gap-1.5">
        <span className="flex items-end gap-[2px]">
          {[5, 7, 9, 11].map((h) => (
            <span key={h} className="w-[3px] rounded-[1px] bg-current" style={{ height: h }} />
          ))}
        </span>
        <span className="relative ml-1 h-[11px] w-[22px] rounded-[3px] border border-current p-[1.5px]">
          <span className="block h-full w-[75%] rounded-[1px] bg-current" />
        </span>
      </span>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const theme = useAppStore((s) => s.theme)
  const { pathname } = useLocation()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#02050C' : '#EEF1F6')
  }, [theme])

  useEffect(() => {
    document.getElementById('scroller')?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app-backdrop relative min-h-dvh w-full md:flex md:items-center md:justify-center md:gap-16 md:p-6">
      <div className="pointer-events-none fixed inset-0 hidden lg:block">
        <Particles className="absolute inset-0" quantity={90} ease={70} size={0.5} color={theme === 'dark' ? '#9cc0ff' : '#1e5eff'} refresh={false} />
      </div>
      <DesktopAside />
      <div className="relative mx-auto h-dvh w-full overflow-hidden md:mx-0 md:h-[min(880px,calc(100dvh-48px))] md:w-[404px] md:shrink-0 md:rounded-[52px] md:border-[10px] md:border-[#05070d] md:shadow-[0_0_0_1px_rgba(120,156,235,0.35),0_40px_100px_-40px_rgba(30,94,255,0.6)] md:[--safe-bottom:12px] md:[--safe-top:44px]">
        <div className="screen-backdrop absolute inset-0" />
        <div className="screen-glow pointer-events-none absolute inset-0" />
        <FakeStatusBar />
        <main id="scroller" className="no-scrollbar absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain">
          {children}
        </main>
        <BottomNav />
        <div id="overlay-root" className="pointer-events-none absolute inset-0 z-40 [&>*]:pointer-events-auto" />
        <ParticleLayer />
        <ToastHost />
      </div>
    </div>
  )
}

function BottomNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const completed = useAppStore((s) => s.completed)
  if (!TAB_PATHS.includes(pathname)) return null
  const next = nextStep(completed)

  const items = [
    { path: '/', label: '首页', icon: Home },
    { path: '/map', label: '知识地图', icon: Network },
    null,
    { path: '/insights', label: '学情洞察', icon: Radar },
    { path: '/settings', label: '我的', icon: UserRound },
  ]

  return (
    <nav className="nav-bar absolute inset-x-0 bottom-0 z-30 border-t border-line pb-[var(--safe-bottom)]">
      <div className="flex h-[60px] items-center justify-around px-1">
        {items.map((it, i) =>
          it ? (
            <Link key={it.path} to={it.path} className="relative flex h-full w-16 flex-col items-center justify-center gap-1">
              {pathname === it.path && (
                <motion.span
                  layoutId="tab-line"
                  className="absolute -top-px h-[2px] w-9 bg-brand-500 shadow-[0_0_12px_2px_rgba(59,130,246,0.7)]"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <it.icon size={20} className={pathname === it.path ? 'text-accent' : 'text-fg-3'} strokeWidth={pathname === it.path ? 2.2 : 1.8} />
              <span className={cn('text-[10.5px] tracking-wide', pathname === it.path ? 'font-semibold text-accent' : 'text-fg-3')}>{it.label}</span>
            </Link>
          ) : (
            <motion.button
              key={`fab-${i}`}
              whileTap={{ scale: 0.92 }}
              onClick={() => navigate(next?.path ?? '/insights')}
              className="relative -mt-8 flex flex-col items-center"
              aria-label="继续学习"
            >
              <span className="relative grid h-[54px] w-[54px] place-items-center">
                <span className="absolute -inset-[7px] animate-orbit rounded-full border border-dashed border-brand-400/50">
                  <span className="absolute left-1/2 top-0 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,0.8)]" />
                </span>
                <span className="brand-gradient relative grid h-full w-full place-items-center rounded-full text-white shadow-[0_0_28px_-4px_rgba(59,130,246,0.95)] ring-[3px] ring-[var(--bg)]">
                  <Rocket size={22} />
                </span>
              </span>
              <span className="mt-2 text-[10.5px] font-semibold tracking-wide text-accent">{next ? next.name : '回顾成果'}</span>
            </motion.button>
          ),
        )}
      </div>
    </nav>
  )
}

export function ThemeToggle() {
  const theme = useAppStore((s) => s.theme)
  const toggle = useAppStore((s) => s.toggleTheme)
  return (
    <motion.button whileTap={{ scale: 0.9, rotate: 20 }} onClick={toggle} className="grid h-9 w-9 place-items-center rounded-[3px] border border-line bg-surface text-fg-2" aria-label="切换主题">
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </motion.button>
  )
}

export function PageHeader({ title, subtitle, back = true, right }: { title: string; subtitle?: string; back?: boolean; right?: ReactNode }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const kicker = KICKERS[pathname]
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/')
  }
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] px-4 pb-3 pt-[calc(var(--safe-top)+10px)] backdrop-blur-md">
      <div className="flex min-h-11 items-center gap-2.5">
        {back && (
          <motion.button whileTap={{ scale: 0.9 }} onClick={goBack} className="grid h-9 w-9 shrink-0 place-items-center rounded-[3px] border border-line bg-surface text-fg" aria-label="返回">
            <ChevronLeft size={20} />
          </motion.button>
        )}
        <div className="min-w-0 flex-1">
          {kicker && (
            <HyperText as="div" duration={700} animateOnHover={false} className="kicker mb-1 py-0 text-[10px] font-normal">
              {kicker}
            </HyperText>
          )}
          <h1 className="truncate text-[19px] font-bold leading-tight tracking-wide text-fg">{title}</h1>
          {subtitle && <p className="truncate text-[11.5px] text-fg-3">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}

export function FlowStepper({ current }: { current: StepId }) {
  const completed = useAppStore((s) => s.completed)
  const navigate = useNavigate()
  return (
    <div className="mx-4 mb-4 grid grid-cols-5 gap-1.5">
      {STEPS.map((s, i) => {
        const done = completed.includes(s.id)
        const active = s.id === current
        return (
          <motion.button key={s.id} whileTap={{ scale: 0.95 }} onClick={() => navigate(s.path)} className="flex flex-col items-start gap-1.5 text-left">
            <span
              className={cn(
                'relative h-[3px] w-full overflow-hidden rounded-[1px]',
                active ? 'bg-brand-500 shadow-[0_0_10px_rgba(59,130,246,0.85)]' : done ? 'bg-brand-500/50' : 'bg-line-strong/60',
              )}
            >
              {active && (
                <motion.span
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                  animate={{ x: ['-100%', '300%'] }}
                  transition={{ repeat: Infinity, duration: 1.8, ease: 'linear' }}
                />
              )}
            </span>
            <span className={cn('flex items-center gap-1 font-mono text-[10px] leading-none', active ? 'text-accent' : 'text-fg-3')}>
              0{i + 1}
              {done && !active && <Check size={10} strokeWidth={3} className="text-emerald-500" />}
            </span>
            <span className={cn('text-[11px] leading-none', active ? 'font-bold text-fg' : done ? 'text-fg-2' : 'text-fg-3')}>{s.name}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="mt-10 space-y-0.5 pb-6 text-center text-[11px] leading-5 text-fg-3">
      <div className="mx-auto mb-3 flex items-center justify-center gap-2">
        <span className="h-px w-10 bg-line-strong" />
        <span className="h-1.5 w-1.5 rotate-45 bg-brand-500" />
        <span className="h-px w-10 bg-line-strong" />
      </div>
      <p>参赛团队：EFFML LAB</p>
      <p>作品设计、开发与材料制作均由学生完成</p>
      <p>
        <Link to="/credits" className="text-accent underline underline-offset-2">
          开源组件致谢
        </Link>
      </p>
    </footer>
  )
}

export function Page({ children, tab, className }: { children: ReactNode; tab?: boolean; className?: string }) {
  return <div className={cn('relative min-h-full', tab ? 'pb-[calc(var(--safe-bottom)+92px)]' : 'pb-[calc(var(--safe-bottom)+16px)]', className)}>{children}</div>
}
