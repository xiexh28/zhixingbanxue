import { motion, type HTMLMotionProps } from 'framer-motion'
import type { HTMLAttributes, ReactNode } from 'react'
import type { Status } from '../types'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function hexA(hex: string, a: number) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

export const useIsDark = () => useAppStore((s) => s.theme === 'dark')

const CORNER_POS = {
  tl: 'left-0 top-0 border-l-[1.5px] border-t-[1.5px]',
  tr: 'right-0 top-0 border-r-[1.5px] border-t-[1.5px]',
  bl: 'bottom-0 left-0 border-b-[1.5px] border-l-[1.5px]',
  br: 'bottom-0 right-0 border-b-[1.5px] border-r-[1.5px]',
}

export function Corners({ which = ['tl', 'br'], color, size = 10 }: { which?: (keyof typeof CORNER_POS)[]; color?: string; size?: number }) {
  return (
    <span aria-hidden className="pointer-events-none absolute -inset-px z-[1]">
      {which.map((k) => (
        <span key={k} className={cn('absolute', CORNER_POS[k])} style={{ width: size, height: size, borderColor: color ?? 'var(--tick)' }} />
      ))}
    </span>
  )
}

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('glass relative rounded-3xl p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]', className)} {...rest}>
      {children}
    </div>
  )
}

const VARIANTS = {
  primary: 'bg-gradient-to-b from-[#4f8fff] to-[#1e5eff] text-white shadow-[0_4px_0_#0b37a3,0_14px_26px_-10px_rgba(30,94,255,0.85)] active:translate-y-[2px] active:shadow-[0_2px_0_#0b37a3]',
  soft: 'border border-brand-500/35 bg-brand-600/8 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300',
  ghost: 'border border-line bg-surface text-fg shadow-[0_3px_0_var(--line-strong)]',
  success: 'bg-gradient-to-b from-emerald-400 to-emerald-500 text-white shadow-[0_4px_0_#0b7a3b,0_14px_26px_-10px_rgba(34,197,94,0.8)]',
  danger: 'bg-gradient-to-b from-red-400 to-red-500 text-white shadow-[0_4px_0_#a51d1d]',
}

export function Button({
  variant = 'primary',
  className,
  children,
  ...rest
}: HTMLMotionProps<'button'> & { variant?: keyof typeof VARIANTS }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-[15px] font-bold tracking-wide transition-[opacity,transform] disabled:cursor-not-allowed disabled:opacity-45',
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

export function SectionTitle({ icon, title, extra, className }: { icon?: ReactNode; title: string; extra?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-3 flex items-center gap-2', className)}>
      {icon && <span className="grid shrink-0 place-items-center text-accent">{icon}</span>}
      <span className="shrink-0 text-[15px] font-bold tracking-wide text-fg">{title}</span>
      <span className="h-px min-w-4 flex-1 bg-gradient-to-r from-line-strong to-transparent" />
      {extra && <div className="shrink-0">{extra}</div>}
    </div>
  )
}

export function HudSection({ index, title, en, extra, className, children }: { index: string; title: string; en: string; extra?: ReactNode; className?: string; children?: ReactNode }) {
  return (
    <section className={cn('relative', className)}>
      <div className="flex items-end gap-2.5">
        <span className="font-mono text-[22px] font-black leading-none text-transparent [-webkit-text-stroke:1px_var(--accent-text)]">{index}</span>
        <div className="min-w-0 flex-1">
          <div className="kicker text-[9px] opacity-80">{en}</div>
          <h2 className="mt-1 text-[17px] font-black leading-none tracking-wide text-fg">{title}</h2>
        </div>
        {extra && <div className="shrink-0 pb-px text-[11px] text-fg-3">{extra}</div>}
      </div>
      <div className="relative mt-2.5 h-px bg-gradient-to-r from-brand-500 via-line-strong to-transparent">
        <span className="absolute -top-[2px] left-0 h-[5px] w-10 bg-brand-500 shadow-[0_0_12px_#3b82f6]" />
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function Readout({ label, value, sub, color }: { label: string; value: ReactNode; sub?: ReactNode; color?: string }) {
  return (
    <div className="min-w-0 px-2 text-center">
      <div className="font-mono text-[24px] font-black leading-none tracking-tight" style={{ color: color ?? 'var(--text)', textShadow: color ? `0 0 18px ${hexA(color, 0.55)}` : undefined }}>
        {value}
      </div>
      <div className="mt-1.5 text-[11px] text-fg-2">{label}</div>
      {sub && <div className="mt-0.5 font-mono text-[10px] text-fg-3">{sub}</div>}
    </div>
  )
}

export function StatusPill({ status, className }: { status: Status; className?: string }) {
  const m = STATUS_META[status]
  const dark = useIsDark()
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-[2px] border px-1.5 py-[1px] text-[11px] font-semibold', className)}
      style={{ borderColor: hexA(m.color, 0.5), background: hexA(m.color, dark ? 0.12 : 0.08), color: dark ? m.soft : m.text }}
    >
      <span className="h-1.5 w-1.5 rotate-45" style={{ background: m.color, boxShadow: `0 0 6px ${m.color}` }} />
      {m.label}
    </span>
  )
}

export function StatusLegend({ withRetest }: { withRetest?: boolean }) {
  const list: Status[] = withRetest ? ['mastered', 'consolidating', 'weak', 'retesting'] : ['mastered', 'consolidating', 'weak']
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-2">
      {list.map((s) => (
        <span key={s} className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rotate-45" style={{ background: STATUS_META[s].color }} />
          {STATUS_META[s].label}
        </span>
      ))}
    </div>
  )
}

export function Chip({ active, children, onClick, className }: { active?: boolean; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        'rounded-[3px] border px-3 py-1.5 text-[13px] font-medium transition-colors',
        active ? 'border-brand-500 bg-brand-600/12 text-brand-600 dark:bg-brand-400/15 dark:text-brand-200' : 'border-line bg-surface text-fg-2',
        className,
      )}
    >
      {children}
    </motion.button>
  )
}

export function Stat({ label, value, sub, icon }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-[3px] border border-line bg-muted px-2 py-3 text-center">
      {icon && <span className="text-accent">{icon}</span>}
      <span className="text-[11px] text-fg-3">{label}</span>
      <span className="font-mono text-[18px] font-bold leading-none tracking-tight text-fg">{value}</span>
      {sub && <span className="text-[10px] text-fg-3">{sub}</span>}
    </div>
  )
}

export function formatDuration(sec: number) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return m ? `${m} 分 ${s} 秒` : `${s} 秒`
}

export function formatDate(at: number) {
  const d = new Date(at)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

export function relativeDay(at: number) {
  const d0 = new Date()
  d0.setHours(0, 0, 0, 0)
  const diff = Math.floor((d0.getTime() - at) / 86400000) + 1
  if (at >= d0.getTime()) return '今天'
  if (diff === 1) return '昨天'
  return `${diff} 天前`
}
