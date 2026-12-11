export const REVIEW_PLAN = [
  { day: 1, title: '等价无穷小 · 辨析小测', detail: '3 题，判断替换是否合法' },
  { day: 2, title: '泰勒展开 · 常用展开式默写', detail: 'sin x、cos x、eˣ、ln(1+x)' },
  { day: 4, title: '差式极限 · 变式练习', detail: '2 题，先化积或展开' },
  { day: 7, title: '综合复测 · 极限计算', detail: '5 题，混合多种方法' },
  { day: 15, title: '章节回顾 · 知识地图复诊', detail: '重新评估相关知识点状态' },
]

const S0 = 1.4
const GROWTH = 2.3

/** 艾宾浩斯式遗忘曲线：每次复习后记忆稳定性按倍数增长 */
export function forgettingSeries(totalDays = 20, step = 0.25) {
  const none: [number, number][] = []
  const planned: [number, number][] = []
  const reviews = REVIEW_PLAN.map((r) => r.day)
  for (let t = 0; t <= totalDays + 1e-9; t += step) {
    const day = Math.round(t * 100) / 100
    none.push([day, Math.round(Math.exp(-day / S0) * 1000) / 10])
    const done = reviews.filter((d) => d <= day)
    const last = done.length ? done[done.length - 1] : 0
    const s = S0 * Math.pow(GROWTH, done.length)
    planned.push([day, Math.round(Math.exp(-(day - last) / s) * 1000) / 10])
  }
  const marks = reviews.map((d) => {
    const k = REVIEW_PLAN.findIndex((r) => r.day === d)
    const prevLast = k === 0 ? 0 : reviews[k - 1]
    const s = S0 * Math.pow(GROWTH, k)
    return [d, Math.round(Math.exp(-(d - prevLast) / s) * 1000) / 10] as [number, number]
  })
  return { none, planned, marks }
}

const WEEK = ['日', '一', '二', '三', '四', '五', '六']

export function planDates(base: number) {
  return REVIEW_PLAN.map((r) => {
    const d = new Date(base + r.day * 86400000)
    return { ...r, date: `${d.getMonth() + 1}月${d.getDate()}日`, week: `周${WEEK[d.getDay()]}` }
  })
}
