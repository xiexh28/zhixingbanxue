import type { Attempt, ClusterId, CurvePoint, KnowledgeNode, NodeId, NodeState } from '../types'
import { evidenceScore, statusOf, updateMastery, clamp } from '../lib/mastery'

export const COURSE = {
  name: '高等数学',
  chapter: '极限与导数',
  term: '2026 秋季学期',
}

export const NODES: KnowledgeNode[] = [
  { id: 'seq-limit', name: '数列极限', cluster: 'limit', importance: 2, desc: '用 ε-N 语言刻画数列的收敛，是函数极限的基础。' },
  { id: 'func-limit', name: '函数极限', cluster: 'limit', importance: 3, desc: '自变量趋于某点或无穷时函数值的变化趋势，整章的核心概念。' },
  { id: 'important-limits', name: '重要极限', cluster: 'limit', importance: 2, desc: 'sin x / x → 1 与 (1+1/x)^x → e 两个基本极限。' },
  { id: 'infinitesimal-order', name: '无穷小比较', cluster: 'infinitesimal', importance: 2, desc: '用比值极限判断两个无穷小的高阶、同阶与等价关系。' },
  { id: 'equiv-inf', name: '等价无穷小', cluster: 'infinitesimal', importance: 3, desc: '乘除运算中可做等价替换以简化极限，但加减运算中直接替换会丢失高阶信息。' },
  { id: 'continuity', name: '连续性', cluster: 'continuity', importance: 2, desc: '函数在一点的极限等于函数值；间断点分类与闭区间性质。' },
  { id: 'derivative', name: '导数', cluster: 'derivative', importance: 3, desc: '函数增量与自变量增量之比的极限，刻画变化率与切线斜率。' },
  { id: 'diff-rules', name: '求导法则', cluster: 'derivative', importance: 2, desc: '四则运算、复合函数、隐函数与参数方程的求导方法。' },
  { id: 'higher-deriv', name: '高阶导数', cluster: 'derivative', importance: 1, desc: '导数的导数，莱布尼茨公式与常见函数的 n 阶导数。' },
  { id: 'differential', name: '微分', cluster: 'differential', importance: 2, desc: '函数增量的线性主部 dy = f′(x)dx，用于近似计算。' },
  { id: 'mvt', name: '中值定理', cluster: 'application', importance: 2, desc: '罗尔、拉格朗日、柯西中值定理，连接函数值与导数。' },
  { id: 'lhopital', name: '洛必达法则', cluster: 'application', importance: 2, desc: '0/0 或 ∞/∞ 型未定式可对分子分母分别求导后再求极限。' },
  { id: 'taylor', name: '泰勒展开', cluster: 'application', importance: 3, desc: '用多项式逼近函数，带佩亚诺余项的展开是求高阶无穷小极限的利器。' },
]

/** source 是 target 的前置知识 */
export const LINKS: { source: NodeId; target: NodeId }[] = [
  { source: 'seq-limit', target: 'func-limit' },
  { source: 'func-limit', target: 'important-limits' },
  { source: 'func-limit', target: 'infinitesimal-order' },
  { source: 'infinitesimal-order', target: 'equiv-inf' },
  { source: 'important-limits', target: 'equiv-inf' },
  { source: 'func-limit', target: 'continuity' },
  { source: 'continuity', target: 'derivative' },
  { source: 'derivative', target: 'diff-rules' },
  { source: 'diff-rules', target: 'higher-deriv' },
  { source: 'derivative', target: 'differential' },
  { source: 'derivative', target: 'mvt' },
  { source: 'mvt', target: 'lhopital' },
  { source: 'mvt', target: 'taylor' },
  { source: 'higher-deriv', target: 'taylor' },
  { source: 'infinitesimal-order', target: 'taylor' },
]

export const CLUSTERS: { id: ClusterId; name: string }[] = [
  { id: 'limit', name: '极限理论' },
  { id: 'infinitesimal', name: '无穷小分析' },
  { id: 'continuity', name: '连续性' },
  { id: 'derivative', name: '导数计算' },
  { id: 'differential', name: '微分' },
  { id: 'application', name: '中值定理与应用' },
]

export const TARGET_NODE: NodeId = 'equiv-inf'

export const nodeById = (id: NodeId) => NODES.find((n) => n.id === id)!

interface SeedSpec {
  pattern: string
  target: number
  conf: number
  wrongConf?: number
  expected: number
  span: [number, number]
  titles: string[]
}

const SEEDS: Record<NodeId, SeedSpec> = {
  'seq-limit': {
    pattern: '111111111111', target: 0.92, conf: 0.84, expected: 150, span: [30, 8],
    titles: ['求 lim(n→∞) (n²+1)/(2n²−n)', '用 ε-N 定义证明 lim 1/n = 0', '判断数列 (−1)ⁿ 的敛散性', '单调有界准则求递推数列极限', '夹逼准则求 lim n!/nⁿ', '求 lim(n→∞) (1+1/n)ⁿ'],
  },
  'func-limit': {
    pattern: '101111111', target: 0.88, conf: 0.8, expected: 160, span: [28, 6],
    titles: ['求 lim(x→2) (x²−4)/(x−2)', '左右极限判断 lim(x→0) |x|/x', '求 lim(x→∞) (3x²+1)/(x²−5)', 'ε-δ 定义证明 lim(x→1) (2x+1) = 3', '求 lim(x→0) x·sin(1/x)', '复合函数的极限运算'],
  },
  'important-limits': {
    pattern: '1111111111', target: 0.86, conf: 0.82, expected: 140, span: [26, 5],
    titles: ['求 lim(x→0) sin 5x / x', '求 lim(x→∞) (1+2/x)ˣ', '求 lim(x→0) (1−cos x)/x²', '求 lim(x→0) (1+3x)^(1/x)', '求 lim(x→0) tan x / x'],
  },
  'infinitesimal-order': {
    pattern: '110111', target: 0.72, conf: 0.66, expected: 180, span: [18, 3],
    titles: ['比较 x² 与 sin x 的阶', '判断 1−cos x 是 x 的几阶无穷小', '确定 tan x − sin x 的阶', '比较 √(1+x) − 1 与 x 的阶'],
  },
  'equiv-inf': {
    pattern: '11010', target: 0.68, conf: 0.84, wrongConf: 0.86, expected: 170, span: [16, 1],
    titles: ['求 lim(x→0) ln(1+2x)/sin 3x', '求 lim(x→0) (eˣ−1)/tan x', '求 lim(x→0) (tan x − sin x)/sin³x', '求 lim(x→0) (1−cos x)/(x·sin x)', '求 lim(x→0) (x − sin x)/x³'],
  },
  continuity: {
    pattern: '11111111', target: 0.84, conf: 0.5, expected: 150, span: [24, 4],
    titles: ['判断 sin x / x 在 x=0 处的间断点类型', '求 a 使分段函数连续', '零点定理证明方程有实根', '判断 |x| 的连续性', '介值定理的应用'],
  },
  derivative: {
    pattern: '1011111', target: 0.7, conf: 0.6, expected: 170, span: [14, 2],
    titles: ['用定义求 f(x)=x² 在 x=1 处的导数', '判断 |x| 在 x=0 处的可导性', '求曲线 y=√x 在 (4,2) 处的切线', '分段函数在分段点的可导性', '导数的几何意义'],
  },
  'diff-rules': {
    pattern: '111111111', target: 0.85, conf: 0.76, expected: 130, span: [13, 2],
    titles: ['求 y = x²·sin x 的导数', '求 y = ln(cos x) 的导数', '隐函数 x²+y²=1 求 dy/dx', '参数方程求导', '求 y = e^(2x)·cos x 的导数', '反函数求导'],
  },
  'higher-deriv': {
    pattern: '010', target: 0.5, conf: 0.42, expected: 220, span: [10, 2],
    titles: ['求 y = x·eˣ 的 n 阶导数', '莱布尼茨公式求 (x²·sin x)⁽ⁿ⁾', '求 y = ln(1+x) 的 n 阶导数'],
  },
  differential: {
    pattern: '001', target: 0.48, conf: 0.36, expected: 160, span: [9, 1],
    titles: ['求 y = x³ 在 x=2、Δx=0.01 时的微分', '用微分近似计算 √1.02', '微分形式不变性求 d(sin x²)'],
  },
  mvt: {
    pattern: '101', target: 0.62, conf: 0.55, expected: 260, span: [7, 1],
    titles: ['验证罗尔定理的条件', '用拉格朗日中值定理证明不等式', '柯西中值定理的应用'],
  },
  lhopital: {
    pattern: '1100', target: 0.64, conf: 0.8, wrongConf: 0.82, expected: 180, span: [6, 1],
    titles: ['求 lim(x→0) (eˣ − 1 − x)/x²', '求 lim(x→+∞) ln x / x', '求 lim(x→0⁺) x·ln x', '求 lim(x→∞) (x + sin x)/x'],
  },
  taylor: {
    pattern: '010', target: 0.42, conf: 0.4, expected: 240, span: [5, 1],
    titles: ['写出 eˣ 的三阶麦克劳林公式', '用泰勒公式求 lim (cos x − e^(−x²/2))/x⁴', '写出 ln(1+x) 带佩亚诺余项的展开'],
  },
}

const SOURCES: Attempt['source'][] = ['课后作业', '课堂练习', '课后作业', '章节测验']

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const DAY = 86400000

export function createSeed(now = Date.now()) {
  const attempts: Attempt[] = []
  const nodes = {} as Record<NodeId, NodeState>

  NODES.forEach((node, idx) => {
    const spec = SEEDS[node.id]
    const rand = rng(idx * 7919 + 17)
    const n = spec.pattern.length
    const list: Attempt[] = []
    let m = 0.3
    for (let i = 0; i < n; i++) {
      const correct = spec.pattern[i] === '1'
      const daysAgo = spec.span[0] - ((spec.span[0] - spec.span[1]) * i) / Math.max(n - 1, 1)
      const at = now - daysAgo * DAY - Math.round(rand() * 6 + 9) * 3600000
      const confidence = clamp((correct ? spec.conf : spec.wrongConf ?? spec.conf - 0.12) + (rand() - 0.5) * 0.12, 0.1, 0.98)
      const stepScore = clamp(correct ? 0.84 + rand() * 0.14 : 0.38 + rand() * 0.22)
      const timeSec = Math.round(spec.expected * (correct ? 0.6 + rand() * 0.4 : 1.15 + rand() * 0.45))
      const evidence = evidenceScore({ correct, stepScore, timeSec, expectedSec: spec.expected, confidence })
      m = updateMastery(m, evidence, 0.3)
      list.push({
        id: `${node.id}-${i}`,
        nodeId: node.id,
        at,
        source: SOURCES[i % SOURCES.length],
        title: spec.titles[i % spec.titles.length],
        correct,
        stepScore,
        timeSec,
        expectedSec: spec.expected,
        confidence,
        evidence,
        masteryAfter: m,
      })
    }
    const delta = spec.target - m
    list.forEach((a, i) => {
      a.masteryAfter = clamp(a.masteryAfter + (delta * (i + 1)) / n, 0.05, 0.99)
    })
    const curve: CurvePoint[] = list.map((a) => ({ at: a.at, v: a.masteryAfter }))
    nodes[node.id] = { mastery: spec.target, status: statusOf(spec.target), curve }
    attempts.push(...list)
  })

  attempts.sort((a, b) => a.at - b.at)
  return { attempts, nodes }
}

export const EXPECTED_SEC: Record<NodeId, number> = Object.fromEntries(
  NODES.map((n) => [n.id, SEEDS[n.id].expected]),
) as Record<NodeId, number>
