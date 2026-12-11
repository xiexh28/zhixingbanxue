import { motion } from 'framer-motion'
import { ChevronLeft, Home, Moon, Network, Radar, Sparkles, Sun, UserRound, Check, BookOpen, FolderGit2 } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAppStore } from '../store/useAppStore'
import { STEPS, nextStep } from '../lib/flow'
import type { StepId } from '../types'
import { ParticleLayer, ToastHost } from './Overlay'
import { cn } from './ui'

export const REPO_URL = 'https://github.com/xiexh28/zhixingbanxue'

const TAB_PATHS = ['/', '/map', '/insights', '/settings']

function DesktopAside() {
  return (
    <aside className="hidden max-w-[400px] flex-col gap-6 lg:flex">
      <div className="flex items-center gap-3">
        <div className="brand-gradient grid h-14 w-14 place-items-center rounded-2xl text-white shadow-lg">
          <BookOpen size={30} />
        </div>
        <div>
          <div className="text-3xl font-black tracking-wide text-fg">知行伴学</div>
          <div className="text-[15px] font-semibold text-brand-600 dark:text-brand-300">面向高校课程的 AI 主动学习教练</div>
        </div>
      </div>
      <p className="border-l-4 border-brand-600 pl-3 text-[15px] italic text-fg-2">不止给出答案，更追踪每一次真正的掌握</p>
      <div className="glass rounded-3xl p-5">
        <div className="mb-3 text-sm font-bold text-fg">学习闭环</div>
        <ol className="space-y-2.5">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex items-center gap-3">
              <span className="brand-gradient grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white">
                <s.icon size={16} />
              </span>
              <div>
                <div className="text-sm font-semibold text-fg">
                  {i + 1}. {s.name}
                </div>
                <div className="text-xs text-fg-3">{s.desc}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="space-y-1 text-xs leading-5 text-fg-3">
        <p>推荐在手机浏览器中打开以获得完整体验，桌面端以手机外框模拟显示。</p>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-300">
          <FolderGit2 size={14} /> xiexh28/zhixingbanxue
        </a>
      </div>
    </aside>
  )
}

function FakeStatusBar() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[65] hidden h-11 items-center justify-between px-8 text-[14px] font-semibold text-fg md:flex">
      <span>9:41</span>
      <span className="absolute left-1/2 top-2 h-7 w-28 -translate-x-1/2 rounded-full bg-[#0b1020]" />
      <span className="flex items-center gap-1.5">
        <span className="flex items-end gap-[2px]">
          {[5, 7, 9, 11].map((h) => (
            <span key={h} className="w-[3px] rounded-sm bg-current" style={{ height: h }} />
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
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#050B1E' : '#EEF4FF')
  }, [theme])

  useEffect(() => {
    document.getElementById('scroller')?.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="app-backdrop min-h-dvh w-full md:flex md:items-center md:justify-center md:gap-16 md:p-6">
      <DesktopAside />
      <div className="relative mx-auto h-dvh w-full overflow-hidden md:mx-0 md:h-[min(880px,calc(100dvh-48px))] md:w-[404px] md:shrink-0 md:rounded-[56px] md:border-[11px] md:border-[#0d1430] md:shadow-[0_40px_90px_-30px_rgba(30,94,255,0.55)] md:[--safe-bottom:14px] md:[--safe-top:44px]">
        <div className="screen-backdrop absolute inset-0" />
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
    <nav className="glass-strong absolute inset-x-3 bottom-[calc(var(--safe-bottom)+10px)] z-30 flex h-[62px] items-center justify-around rounded-[24px] px-1">
      {items.map((it, i) =>
        it ? (
          <Link key={it.path} to={it.path} className="relative flex w-16 flex-col items-center gap-0.5 py-1">
            {pathname === it.path && (
              <motion.span layoutId="tab-dot" className="absolute -top-1 h-1 w-6 rounded-full bg-brand-600" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
            )}
            <it.icon size={21} className={pathname === it.path ? 'text-brand-600 dark:text-brand-300' : 'text-fg-3'} strokeWidth={pathname === it.path ? 2.4 : 2} />
            <span className={cn('text-[10.5px]', pathname === it.path ? 'font-semibold text-brand-600 dark:text-brand-300' : 'text-fg-3')}>{it.label}</span>
          </Link>
        ) : (
          <motion.button
            key={`fab-${i}`}
            whileTap={{ scale: 0.92 }}
            onClick={() => navigate(next?.path ?? '/insights')}
            className="relative -mt-9 flex flex-col items-center"
            aria-label="继续学习"
          >
            <span className="absolute top-0 h-[58px] w-[58px] animate-ping rounded-full bg-brand-500/25" style={{ animationDuration: '2.4s' }} />
            <span className="brand-gradient relative grid h-[58px] w-[58px] place-items-center rounded-full text-white shadow-[0_12px_28px_-8px_rgba(30,94,255,0.9)] ring-4 ring-[var(--bg)]">
              <Sparkles size={24} />
            </span>
            <span className="mt-1 text-[10.5px] font-semibold text-brand-600 dark:text-brand-300">{next ? next.name : '回顾成果'}</span>
          </motion.button>
        ),
      )}
    </nav>
  )
}

export function ThemeToggle() {
  const theme = useAppStore((s) => s.theme)
  const toggle = useAppStore((s) => s.toggleTheme)
  return (
    <motion.button whileTap={{ scale: 0.9, rotate: 20 }} onClick={toggle} className="glass grid h-9 w-9 place-items-center rounded-full text-fg-2" aria-label="切换主题">
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </motion.button>
  )
}

export function PageHeader({ title, subtitle, back = true, right }: { title: string; subtitle?: string; back?: boolean; right?: ReactNode }) {
  const navigate = useNavigate()
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/')
  }
  return (
    <header className="sticky top-0 z-20 bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/85 to-transparent px-4 pb-2 pt-[calc(var(--safe-top)+8px)] backdrop-blur-[6px]">
      <div className="flex h-11 items-center gap-2">
        {back && (
          <motion.button whileTap={{ scale: 0.9 }} onClick={goBack} className="glass -ml-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-fg" aria-label="返回">
            <ChevronLeft size={20} />
          </motion.button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[18px] font-bold text-fg">{title}</h1>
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
  const ci = STEPS.findIndex((s) => s.id === current)
  return (
    <div className="glass mx-4 mb-3 flex items-start justify-between rounded-2xl px-2 py-2.5">
      {STEPS.map((s, i) => {
        const done = completed.includes(s.id)
        const active = s.id === current
        return (
          <div key={s.id} className="relative flex flex-1 flex-col items-center">
            {i > 0 && (
              <span
                className={cn('absolute top-[14px] h-[2px] rounded-full', i <= ci || done ? 'bg-brand-500/60' : 'bg-line')}
                style={{ left: 'calc(-50% + 18px)', width: 'calc(100% - 36px)' }}
              />
            )}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => navigate(s.path)}
              className={cn(
                'relative z-10 grid h-[30px] w-[30px] place-items-center rounded-full transition-colors',
                active ? 'brand-gradient text-white shadow-[0_6px_16px_-6px_rgba(30,94,255,0.9)]' : done ? 'bg-emerald-500 text-white' : 'bg-muted text-fg-3',
              )}
            >
              {done && !active ? <Check size={15} strokeWidth={3} /> : <s.icon size={15} />}
            </motion.button>
            <span className={cn('mt-1 text-[10.5px]', active ? 'font-bold text-brand-600 dark:text-brand-300' : 'text-fg-3')}>{s.name}</span>
          </div>
        )
      })}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="mt-8 space-y-0.5 pb-6 text-center text-[11px] leading-5 text-fg-3">
      <p>参赛团队：EFFML LAB</p>
      <p>作品设计、开发与材料制作均由学生完成</p>
      <p>
        <Link to="/credits" className="text-brand-600 underline underline-offset-2 dark:text-brand-300">
          开源组件致谢
        </Link>
      </p>
    </footer>
  )
}

export function Page({ children, tab, className }: { children: ReactNode; tab?: boolean; className?: string }) {
  return <div className={cn('min-h-full', tab ? 'pb-[calc(var(--safe-bottom)+96px)]' : 'pb-[calc(var(--safe-bottom)+16px)]', className)}>{children}</div>
}
