import { useEffect, useMemo, useRef, useState } from 'react'
import { parseRich, Tex } from './Tex'

const MATH_COST = 4

/** 逐字显示富文本，公式整体出现；点击可直接显示全文 */
export function TypeRich({
  text,
  animate,
  speed = 26,
  onDone,
  className,
}: {
  text: string
  animate: boolean
  speed?: number
  onDone?: () => void
  className?: string
}) {
  const segs = useMemo(() => parseRich(text), [text])
  const total = useMemo(
    () => segs.reduce((n, s) => n + (s.type === 'text' ? Array.from(s.value).length : MATH_COST), 0),
    [segs],
  )
  const [shown, setShown] = useState(animate ? 0 : total)
  const doneRef = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  const finish = () => {
    if (doneRef.current) return
    doneRef.current = true
    setShown(total)
    onDoneRef.current?.()
  }

  useEffect(() => {
    if (!animate) {
      finish()
      return
    }
    let n = 0
    const id = window.setInterval(() => {
      n += 2
      if (n >= total) {
        window.clearInterval(id)
        finish()
      } else setShown(n)
    }, speed)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  let budget = shown
  const typing = shown < total
  return (
    <span className={className} onClick={finish}>
      {segs.map((s, i) => {
        if (budget <= 0) return null
        if (s.type === 'math') {
          if (budget < MATH_COST) {
            budget = 0
            return null
          }
          budget -= MATH_COST
          return <Tex key={i} tex={s.value} />
        }
        const chars = Array.from(s.value)
        const part = chars.slice(0, budget).join('')
        budget -= chars.length
        return <span key={i}>{part}</span>
      })}
      {typing && <span className="caret text-brand-500" />}
    </span>
  )
}
