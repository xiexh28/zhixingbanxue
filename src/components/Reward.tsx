import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { cn } from '../lib/utils'

const MASCOT = `${import.meta.env.BASE_URL}mascot.jpg`

export function MascotAvatar({ className }: { className?: string }) {
  return (
    <span className={cn('block h-8 w-8 shrink-0 overflow-hidden rounded-full bg-[#0B1B3F] shadow-[0_6px_14px_-6px_rgba(30,94,255,0.9)] ring-2 ring-brand-400/60', className)}>
      <img src={MASCOT} alt="学习伙伴" className="h-full w-full scale-125 object-cover" />
    </span>
  )
}

export function RewardStars({ earned, delay = 0.35, small, className }: { earned: number; delay?: number; small?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-end justify-center gap-1.5', className)}>
      {[0, 1, 2].map((i) => {
        const on = i < earned
        const mid = i === 1
        return (
          <motion.span
            key={i}
            initial={{ scale: 0, rotate: -60, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: 'spring', damping: 9, stiffness: 260, delay: delay + i * 0.22 }}
            className={cn(
              'grid place-items-center rounded-full',
              small ? (mid ? 'mb-1 h-9 w-9' : 'h-8 w-8') : mid ? 'mb-2 h-12 w-12' : 'h-10 w-10',
              on ? 'bg-gradient-to-b from-[#FFD66B] to-[#F5A524] text-[#5A2D00] shadow-[0_3px_0_#B86E00,0_0_18px_-2px_rgba(255,200,80,0.8)]' : 'bg-muted text-fg-3',
            )}
          >
            <Star size={small ? (mid ? 19 : 16) : mid ? 26 : 21} fill="currentColor" strokeWidth={1.5} />
          </motion.span>
        )
      })}
    </div>
  )
}

export function RewardMascot({ size = 88, className }: { size?: number; className?: string }) {
  return (
    <motion.img
      src={MASCOT}
      alt="学习伙伴"
      initial={{ scale: 0.4, y: 20, opacity: 0 }}
      animate={{ scale: 1, y: [0, -5, 0], opacity: 1 }}
      transition={{ scale: { type: 'spring', damping: 12, stiffness: 200 }, opacity: { duration: 0.3 }, y: { repeat: Infinity, duration: 3, ease: 'easeInOut', delay: 0.6 } }}
      style={{ width: size, height: size }}
      className={cn('mx-auto block [mask-image:radial-gradient(circle,black_52%,transparent_70%)]', className)}
    />
  )
}
