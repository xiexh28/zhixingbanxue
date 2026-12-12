import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Portal } from '../Overlay'

interface Warp {
  path: string
  x?: number
  y?: number
}

const DURATION = 980
const PEAK = 540
const COLORS = ['#FFFFFF', '#E0ECFF', '#BFDBFE', '#93C5FD', '#60A5FA', '#3B82F6', '#FDE68A']

/** 以元素中心为起点触发跃迁过场，过场峰值时切换路由 */
export function warpTo(path: string, from?: Element | null) {
  const r = from?.getBoundingClientRect()
  const detail: Warp = r ? { path, x: r.left + r.width / 2, y: r.top + r.height / 2 } : { path }
  window.dispatchEvent(new CustomEvent('zx-warp', { detail }))
}

export function WarpLayer() {
  const navigate = useNavigate()
  const navRef = useRef(navigate)
  navRef.current = navigate
  const ref = useRef<HTMLCanvasElement>(null)
  const [warp, setWarp] = useState<Warp | null>(null)

  useEffect(() => {
    const onWarp = (e: Event) => {
      const d = (e as CustomEvent<Warp>).detail
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        navRef.current(d.path)
        return
      }
      setWarp((w) => w ?? d)
    }
    window.addEventListener('zx-warp', onWarp)
    return () => window.removeEventListener('zx-warp', onWarp)
  }, [])

  useEffect(() => {
    const canvas = ref.current
    if (!warp || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      navRef.current(warp.path)
      setWarp(null)
      return
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = canvas.getBoundingClientRect()
    const w = rect.width
    const h = rect.height
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const ox = warp.x != null ? warp.x - rect.left : w / 2
    const oy = warp.y != null ? warp.y - rect.top : h / 2
    const maxR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + 40
    const spawn = (d: number) => ({ a: Math.random() * Math.PI * 2, d, s: 0.5 + Math.random() * 1.2, c: COLORS[(Math.random() * COLORS.length) | 0] })
    const stars = Array.from({ length: 280 }, () => spawn(6 + Math.random() * maxR * 0.5))

    const t0 = performance.now()
    let last = t0
    let raf = 0
    let jumped = false
    const loop = (now: number) => {
      const t = now - t0
      const dt = Math.min(now - last, 40)
      last = now
      const k = Math.min(t / PEAK, 1)
      const speed = 0.04 + 2.6 * k ** 2.6
      const veil = t < PEAK ? 0.25 + 0.7 * k ** 1.4 : 0.95 * Math.max(0, 1 - (t - PEAK) / (DURATION - PEAK))

      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = `rgba(2,5,12,${veil})`
      ctx.fillRect(0, 0, w, h)

      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      const fade = t < PEAK ? 1 : Math.max(0, 1 - (t - PEAK) / (DURATION - PEAK))
      for (const st of stars) {
        st.d += dt * speed * st.s * (0.35 + st.d / maxR)
        if (st.d > maxR) {
          if (t > PEAK) continue
          Object.assign(st, spawn(4 + Math.random() * 30))
        }
        const len = Math.min(st.d, 4 + speed * st.s * 70)
        const cos = Math.cos(st.a)
        const sin = Math.sin(st.a)
        const depth = st.d / maxR
        ctx.globalAlpha = Math.min(1, 0.25 + depth * 1.4) * fade
        ctx.strokeStyle = st.c
        ctx.lineWidth = 0.6 + depth * 2.4 * st.s
        ctx.beginPath()
        ctx.moveTo(ox + cos * (st.d - len), oy + sin * (st.d - len))
        ctx.lineTo(ox + cos * st.d, oy + sin * st.d)
        ctx.stroke()
      }

      const core = t < PEAK ? k ** 3 : Math.max(0, 1 - (t - PEAK) / 260)
      if (core > 0.01) {
        const R = 30 + core * maxR * (t < PEAK ? 0.35 : 1.1)
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, R)
        g.addColorStop(0, `rgba(255,255,255,${core})`)
        g.addColorStop(0.25, `rgba(147,197,253,${core * 0.7})`)
        g.addColorStop(0.6, `rgba(30,94,255,${core * 0.3})`)
        g.addColorStop(1, 'rgba(30,94,255,0)')
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }
      ctx.globalAlpha = 1

      if (!jumped && t >= PEAK) {
        jumped = true
        navRef.current(warp.path)
      }
      if (t < DURATION) raf = requestAnimationFrame(loop)
      else setWarp(null)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [warp])

  return (
    <Portal>
      <canvas ref={ref} className="absolute inset-0 z-[55] h-full w-full" style={{ display: warp ? 'block' : 'none' }} aria-hidden />
    </Portal>
  )
}
