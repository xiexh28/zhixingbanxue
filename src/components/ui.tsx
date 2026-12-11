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

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('glass rounded-3xl p-4', className)} {...rest}>
      {children}
    </div>
  )
}

const VARIANTS = {
  primary: 'brand-gradient text-white shadow-[0_10px_24px_-10px_rgba(30,94,255,0.8)]',
  soft: 'bg-brand-600/10 text-brand-600 dark:bg-brand-400/15 dark:text-brand-300',
  ghost: 'glass text-fg',
  success: 'bg-gradient-to-br from-emerald-500 to-green-500 text-white shadow-[0_10px_24px_-10px_rgba(34,197,94,0.8)]',
  danger: 'bg-red-500 text-white shadow-[0_10px_24px_-10px_rgba(239,68,68,0.8)]',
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
        'inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-[15px] font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-45',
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
    <div className={cn('mb-3 flex items-center justify-between', className)}>
      <div className="flex items-center gap-2 text-[15px] font-bold text-fg">
        {icon && <span className="grid h-7 w-7 place-items-center rounded-xl bg-brand-600/10 text-brand-600 dark:bg-brand-400/15 dark:text-brand-300">{icon}</span>}
        {title}
      </div>
      {extra}
    </div>
  )
}

export function StatusPill({ status, className }: { status: Status; className?: string }) {
  const m = STATUS_META[status]
  const dark = useIsDark()
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold', className)}
      style={{ background: hexA(m.color, dark ? 0.2 : 0.14), color: dark ? m.soft : m.text }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.color }} />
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
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_META[s].color }} />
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
        'rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors',
        active
          ? 'border-brand-600 bg-brand-600 text-white shadow-[0_6px_16px_-8px_rgba(30,94,255,0.9)]'
          : 'border-line bg-surface text-fg-2',
        className,
      )}
    >
      {children}
    </motion.button>
  )
}

export function Stat({ label, value, sub, icon }: { label: string; value: ReactNode; sub?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-muted px-2 py-3 text-center">
      {icon && <span className="text-brand-600 dark:text-brand-300">{icon}</span>}
      <span className="text-[11px] text-fg-3">{label}</span>
      <span className="text-[17px] font-bold leading-none text-fg">{value}</span>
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
