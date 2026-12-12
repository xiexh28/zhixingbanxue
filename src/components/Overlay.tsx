import confetti from 'canvas-confetti'
import { AnimatePresence, motion, useDragControls } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import { cn } from './ui'

function usePortalRoot() {
  const [el, setEl] = useState<HTMLElement | null>(null)
  useEffect(() => setEl(document.getElementById('overlay-root')), [])
  return el
}

export function Portal({ children }: { children: ReactNode }) {
  const root = usePortalRoot()
  return root ? createPortal(children, root) : null
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode }) {
  const controls = useDragControls()
  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="mask"
              className="pointer-events-auto absolute inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
            />
            <motion.div
              key="sheet"
              className="glass-strong pointer-events-auto absolute inset-x-0 bottom-0 z-50 flex max-h-[88%] flex-col rounded-t-[28px]"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              drag="y"
              dragListener={false}
              dragControls={controls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.7 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 500) onClose()
              }}
            >
              <div className="shrink-0 cursor-grab touch-none px-5 pt-2.5" onPointerDown={(e) => controls.start(e)}>
                <div className="mx-auto h-1.5 w-10 rounded-full bg-fg-3/40" />
                <div className="flex items-center justify-between py-3">
                  <div className="text-[17px] font-bold text-fg">{title}</div>
                  <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-muted text-fg-2" aria-label="关闭">
                    <X size={16} />
                  </button>
                </div>
              </div>
              <div className="no-scrollbar overflow-y-auto px-5 pb-[calc(var(--safe-bottom)+20px)]">{children}</div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Portal>
  )
}

type Tone = 'success' | 'info' | 'warn'
interface ToastItem {
  id: number
  title: string
  desc?: string
  tone: Tone
}
const useToastStore = create<{ items: ToastItem[]; push: (t: Omit<ToastItem, 'id'>) => void; remove: (id: number) => void }>((set) => ({
  items: [],
  push: (t) => {
    const id = Date.now() + Math.random()
    set((s) => ({ items: [...s.items.slice(-2), { ...t, id }] }))
    window.setTimeout(() => set((s) => ({ items: s.items.filter((x) => x.id !== id) })), 3200)
  },
  remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
}))

export const toast = (title: string, desc?: string, tone: Tone = 'info') => useToastStore.getState().push({ title, desc, tone })

const TONE = {
  success: 'bg-emerald-500',
  info: 'bg-brand-600',
  warn: 'bg-amber-500',
}

export function ToastHost() {
  const items = useToastStore((s) => s.items)
  const remove = useToastStore((s) => s.remove)
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[calc(var(--safe-top)+10px)] z-[60] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="glass-strong pointer-events-auto flex w-full max-w-[340px] items-start gap-2.5 rounded-2xl px-3.5 py-3"
            onClick={() => remove(t.id)}
          >
            <span className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', TONE[t.tone])} />
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-fg">{t.title}</div>
              {t.desc && <div className="mt-0.5 text-[12px] leading-snug text-fg-2">{t.desc}</div>}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
  rot: number
  vr: number
  rect: boolean
}
interface Ring {
  x: number
  y: number
  r: number
  life: number
  color: string
}

const BURST_COLORS = ['#22C55E', '#4ADE80', '#3B82F6', '#60A5FA', '#FACC15', '#FFFFFF']

export function burst(clientX: number, clientY: number, opts: { count?: number; colors?: string[] } = {}) {
  window.dispatchEvent(new CustomEvent('zx-burst', { detail: { x: clientX, y: clientY, ...opts } }))
}

export function burstAt(el: Element | null, opts?: { count?: number; colors?: string[] }) {
  if (!el) return
  const r = el.getBoundingClientRect()
  burst(r.left + r.width / 2, r.top + r.height / 2, opts)
}

/** 覆盖在手机屏幕上的粒子画布，只在有粒子时运行动画 */
export function ParticleLayer() {
  const ref = useRef<HTMLCanvasElement>(null)
  const confettiRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const shoot = confetti.create(confettiRef.current!, { resize: true, useWorker: false, disableForReducedMotion: true })
    let particles: Particle[] = []
    let rings: Ring[] = []
    let raf = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      canvas.width = r.width * dpr
      canvas.height = r.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const loop = () => {
      const r = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, r.width, r.height)
      rings = rings.filter((g) => g.life > 0)
      for (const g of rings) {
        g.r += 5.5
        g.life -= 0.022
        ctx.beginPath()
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2)
        ctx.strokeStyle = g.color
        ctx.globalAlpha = Math.max(g.life, 0) * 0.8
        ctx.lineWidth = 3
        ctx.stroke()
      }
      particles = particles.filter((p) => p.life < p.max)
      for (const p of particles) {
        p.life++
        p.vx *= 0.985
        p.vy = p.vy * 0.985 + 0.13
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.max)
        ctx.fillStyle = p.color
        if (p.rect) {
          ctx.save()
          ctx.translate(p.x, p.y)
          ctx.rotate(p.rot)
          ctx.fillRect(-p.size, -p.size / 2.5, p.size * 2, p.size / 1.25)
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
      raf = particles.length || rings.length ? requestAnimationFrame(loop) : 0
    }

    const onBurst = (e: Event) => {
      const d = (e as CustomEvent).detail as { x: number; y: number; count?: number; colors?: string[] }
      const r = canvas.getBoundingClientRect()
      const x = d.x - r.left
      const y = d.y - r.top
      const colors = d.colors ?? BURST_COLORS
      const count = d.count ?? 140
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2
        const sp = 2 + Math.random() * 8
        particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 2.5,
          life: 0,
          max: 55 + Math.random() * 60,
          size: 1.5 + Math.random() * 3,
          color: colors[i % colors.length],
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          rect: Math.random() > 0.55,
        })
      }
      rings.push({ x, y, r: 10, life: 1, color: '#22C55E' }, { x, y, r: 0, life: 0.85, color: '#3B82F6' })
      if (!raf) raf = requestAnimationFrame(loop)
      if (count >= 120) {
        const origin = { x: x / r.width, y: y / r.height }
        void shoot({ origin, colors, particleCount: 60, spread: 360, startVelocity: 26, gravity: 0.55, ticks: 170, scalar: 1.15, shapes: ['star'] })
        void shoot({ origin: { x: 0, y: 0.8 }, angle: 62, spread: 50, startVelocity: 58, particleCount: 55, colors, ticks: 220 })
        void shoot({ origin: { x: 1, y: 0.8 }, angle: 118, spread: 50, startVelocity: 58, particleCount: 55, colors, ticks: 220 })
      }
    }
    window.addEventListener('zx-burst', onBurst)
    return () => {
      window.removeEventListener('zx-burst', onBurst)
      ro.disconnect()
      cancelAnimationFrame(raf)
      shoot.reset()
    }
  }, [])

  return (
    <>
      <canvas ref={confettiRef} className="pointer-events-none absolute inset-0 z-[70] h-full w-full" />
      <canvas ref={ref} className="pointer-events-none absolute inset-0 z-[70] h-full w-full" />
    </>
  )
}
