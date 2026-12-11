import { useEffect, useRef } from 'react'
import { LINKS, NODES } from '../data/course'
import { STATUS_META } from '../lib/status'
import { useAppStore } from '../store/useAppStore'

interface P3 {
  x: number
  y: number
  z: number
}

function rand(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** 首页 Hero：可拖拽旋转的 3D 知识星系 */
export function StarField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const nodes = useAppStore((s) => s.nodes)
  const nodesRef = useRef(nodes)
  nodesRef.current = nodes

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const r = rand(42)
    const N = NODES.length
    const kn = NODES.map((n, i) => {
      const y = 1 - ((i + 0.5) / N) * 2
      const rad = Math.sqrt(1 - y * y)
      const th = i * 2.399963
      return { id: n.id, name: n.name, imp: n.importance, p: { x: Math.cos(th) * rad, y: y * 0.92, z: Math.sin(th) * rad } as P3 }
    })
    const index = new Map(kn.map((k, i) => [k.id, i]))
    const links = LINKS.map((l) => [index.get(l.source)!, index.get(l.target)!] as const)

    const stars: (P3 & { s: number; tw: number })[] = []
    for (let i = 0; i < 170; i++) {
      const u = r() * 2 - 1
      const t = r() * Math.PI * 2
      const rr = 0.55 + r() * 0.75
      const q = Math.sqrt(1 - u * u)
      stars.push({ x: Math.cos(t) * q * rr, y: u * rr, z: Math.sin(t) * q * rr, s: 0.4 + r() * 1.1, tw: r() * Math.PI * 2 })
    }
    const ring: (P3 & { s: number })[] = []
    for (let i = 0; i < 220; i++) {
      const a = r() * Math.PI * 2
      const rr = 1.3 + Math.pow(r(), 1.6) * 0.65
      ring.push({ x: Math.cos(a) * rr, y: (r() - 0.5) * 0.06, z: Math.sin(a) * rr, s: 0.3 + r() * 1.1 })
    }

    const sprites = new Map<string, HTMLCanvasElement>()
    const sprite = (color: string) => {
      let c = sprites.get(color)
      if (c) return c
      c = document.createElement('canvas')
      c.width = c.height = 96
      const g = c.getContext('2d')!
      const grad = g.createRadialGradient(48, 48, 0, 48, 48, 48)
      grad.addColorStop(0, color)
      grad.addColorStop(0.25, color + 'aa')
      grad.addColorStop(1, color + '00')
      g.fillStyle = grad
      g.fillRect(0, 0, 96, 96)
      sprites.set(color, c)
      return c
    }

    let rotY = 0.4
    let rotX = -0.38
    let vel = 0.0032
    let dragging = false
    let lastX = 0
    let lastY = 0
    const onDown = (e: PointerEvent) => {
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      canvas.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      rotY += dx * 0.008
      vel = dx * 0.002
      rotX = Math.max(-1.1, Math.min(0.6, rotX + dy * 0.004))
    }
    const onUp = () => {
      dragging = false
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    const project = (p: P3, R: number) => {
      const cy = Math.cos(rotY)
      const sy = Math.sin(rotY)
      const x1 = p.x * cy - p.z * sy
      const z1 = p.x * sy + p.z * cy
      const cx = Math.cos(rotX)
      const sx = Math.sin(rotX)
      const y1 = p.y * cx - z1 * sx
      const z2 = p.y * sx + z1 * cx
      const f = 2.8 / (2.8 + z2)
      return { x: w / 2 + x1 * R * f, y: h * 0.6 + y1 * R * f, z: z2, f }
    }

    let raf = 0
    let visible = true
    let t = 0
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(loop)
    })
    io.observe(canvas)

    function loop() {
      raf = 0
      if (!visible || document.hidden) return
      t += 1
      if (!dragging) {
        rotY += vel
        vel += (0.0032 - vel) * 0.03
      }
      const R = Math.min(w * 0.34, h * 0.36)
      ctx.clearRect(0, 0, w, h)

      const core = ctx.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, R * 1.1)
      core.addColorStop(0, 'rgba(96,165,250,0.35)')
      core.addColorStop(0.5, 'rgba(30,94,255,0.12)')
      core.addColorStop(1, 'rgba(30,94,255,0)')
      ctx.fillStyle = core
      ctx.fillRect(0, 0, w, h)

      for (const s of ring) {
        const p = project(s, R)
        ctx.globalAlpha = 0.25 + (1 - (p.z + 2) / 4) * 0.5
        ctx.fillStyle = '#93C5FD'
        ctx.fillRect(p.x, p.y, s.s * p.f, s.s * p.f)
      }
      for (const s of stars) {
        const p = project(s, R)
        ctx.globalAlpha = (0.35 + 0.45 * Math.sin(t * 0.04 + s.tw) ** 2) * (p.z < 0 ? 1 : 0.55)
        ctx.fillStyle = '#E0ECFF'
        ctx.beginPath()
        ctx.arc(p.x, p.y, s.s * p.f, 0, Math.PI * 2)
        ctx.fill()
      }

      const pts = kn.map((k) => project(k.p, R))
      ctx.lineWidth = 1
      links.forEach(([a, b], i) => {
        const pa = pts[a]
        const pb = pts[b]
        const depth = 1 - ((pa.z + pb.z) / 2 + 1) / 2
        ctx.globalAlpha = 0.12 + depth * 0.4
        ctx.strokeStyle = '#93C5FD'
        ctx.beginPath()
        ctx.moveTo(pa.x, pa.y)
        ctx.lineTo(pb.x, pb.y)
        ctx.stroke()
        const k = ((t * 0.008 + i * 0.137) % 1 + 1) % 1
        ctx.globalAlpha = 0.4 + depth * 0.6
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(pa.x + (pb.x - pa.x) * k, pa.y + (pb.y - pa.y) * k, 1.4, 0, Math.PI * 2)
        ctx.fill()
      })

      const order = kn.map((_, i) => i).sort((a, b) => pts[b].z - pts[a].z)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      for (const i of order) {
        const k = kn[i]
        const p = pts[i]
        const status = nodesRef.current[k.id].status
        const color = STATUS_META[status].color
        const depth = 1 - (p.z + 1) / 2
        const pulse = status === 'weak' || status === 'retesting' ? 1 + 0.25 * Math.sin(t * 0.08 + i) : 1
        const size = (8 + k.imp * 4) * p.f * pulse
        ctx.globalAlpha = 0.35 + depth * 0.65
        ctx.drawImage(sprite(color), p.x - size * 2, p.y - size * 2, size * 4, size * 4)
        ctx.globalAlpha = 0.6 + depth * 0.4
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(p.x, p.y, size * 0.32, 0, Math.PI * 2)
        ctx.fill()
        if (p.z < 0.35) {
          ctx.globalAlpha = Math.min(1, 0.25 + depth * 0.9)
          ctx.font = `600 ${Math.round(10 + 2 * p.f)}px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`
          ctx.fillStyle = '#F1F6FF'
          ctx.fillText(k.name, p.x, p.y + size * 0.75)
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const onVis = () => {
      if (!document.hidden && !raf) raf = requestAnimationFrame(loop)
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
    }
  }, [])

  return <canvas ref={ref} className={className} style={{ touchAction: 'pan-y' }} />
}
