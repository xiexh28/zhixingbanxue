import type { GrowthEvent } from '../types'

const DAY = 86400000

export function createSeedEvents(now = Date.now()): GrowthEvent[] {
  const raw: (Omit<GrowthEvent, 'id' | 'at'> & { daysAgo: number })[] = [
    { daysAgo: 30, kind: 'start', title: '开始学习《高等数学 · 极限与导数》', detail: '导入课程知识图谱，共 13 个知识点、15 条前置依赖' },
    { daysAgo: 21, kind: 'mastered', title: '「数列极限」达成掌握', detail: '连续多次作答正确，解题步骤完整' },
    { daysAgo: 15, kind: 'test', title: '章节测验：函数极限 92 分', detail: '作答用时比预期少 18%' },
    { daysAgo: 9, kind: 'mastered', title: '「重要极限」达成掌握', detail: '迁移到复合函数极限时仍保持正确' },
    { daysAgo: 4, kind: 'warning', title: '发现前置薄弱：高阶导数、微分', detail: '高阶导数是泰勒展开的前置知识，建议优先巩固' },
    { daysAgo: 1, kind: 'streak', title: '连续学习 5 天', detail: '本周完成课后复习 6 次' },
  ]
  return raw.map((e, i) => ({
    id: `seed-${i}`,
    at: now - e.daysAgo * DAY - 3 * 3600000,
    kind: e.kind,
    title: e.title,
    detail: e.detail,
  }))
}

export const ERROR_HISTORY = { concept: 5, calc: 3, method: 2, prereq: 2 }
