import katex from 'katex'
import { memo, useMemo } from 'react'

export const Tex = memo(function Tex({ tex, block, className }: { tex: string; block?: boolean; className?: string }) {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: !!block, strict: false }),
    [tex, block],
  )
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
})

export type Segment = { type: 'text' | 'math'; value: string }

export function parseRich(text: string): Segment[] {
  const out: Segment[] = []
  const re = /\$([^$]+)\$/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ type: 'text', value: text.slice(last, m.index) })
    out.push({ type: 'math', value: m[1] })
    last = re.lastIndex
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) })
  return out
}

/** 渲染夹杂 $...$ 行内公式的文本 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const segs = useMemo(() => parseRich(text), [text])
  return (
    <span className={className}>
      {segs.map((s, i) => (s.type === 'math' ? <Tex key={i} tex={s.value} /> : <span key={i}>{s.value}</span>))}
    </span>
  )
}
