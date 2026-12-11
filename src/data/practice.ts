import type { NodeId } from '../types'

export interface ChoiceQuestion {
  id: string
  nodeId: NodeId
  tag: string
  title: string
  prompt: string
  tex?: string
  options: string[]
  answer: number
  expectedSec: number
  explain: string
  wrongExplain?: Record<number, string>
  secondary?: { nodeId: NodeId; alpha: number }
}

export const PRETEST: ChoiceQuestion[] = [
  {
    id: 'p1',
    title: '求 lim(x→0) sin 3x / x',
    nodeId: 'important-limits',
    tag: '重要极限',
    prompt: '求极限',
    tex: '\\lim_{x\\to 0}\\frac{\\sin 3x}{x}',
    options: ['$1$', '$3$', '$\\frac{1}{3}$', '$0$'],
    answer: 1,
    expectedSec: 40,
    explain: '令 $t = 3x$，$\\frac{\\sin 3x}{x} = 3\\cdot\\frac{\\sin t}{t} \\to 3$。',
  },
  {
    id: 'p2',
    title: '判断 y = |x| 在 x = 0 处的连续性与可导性',
    nodeId: 'derivative',
    tag: '连续与可导',
    prompt: '函数 $y = |x|$ 在 $x = 0$ 处：',
    options: ['连续且可导', '连续但不可导', '不连续'],
    answer: 1,
    expectedSec: 45,
    explain: '左导数为 $-1$，右导数为 $1$，两者不相等，所以连续但不可导。',
  },
  {
    id: 'p3',
    title: 'x→0 时与 x 等价的无穷小',
    nodeId: 'equiv-inf',
    tag: '等价无穷小',
    prompt: '当 $x \\to 0$ 时，下列与 $x$ 等价的无穷小是：',
    options: ['$1 - \\cos x$', '$\\ln(1+x)$', '$x^2$', '$\\sin^2 x$'],
    answer: 1,
    expectedSec: 40,
    explain: '$\\lim\\limits_{x\\to 0}\\frac{\\ln(1+x)}{x} = 1$，所以 $\\ln(1+x) \\sim x$。',
  },
]

export const TRANSFER: ChoiceQuestion[] = [
  {
    id: 't1',
    title: '变式题：求 lim(x→0) (tan x − sin x)/x³',
    nodeId: 'equiv-inf',
    tag: '变式题 · 巩固概念',
    prompt: '求极限',
    tex: '\\lim_{x\\to 0}\\frac{\\tan x - \\sin x}{x^{3}}',
    options: ['$0$', '$\\frac{1}{2}$', '$\\frac{1}{6}$', '$1$'],
    answer: 1,
    expectedSec: 120,
    explain: '先把差化成积：$\\tan x - \\sin x = \\tan x\\,(1 - \\cos x) \\sim x \\cdot \\frac{x^2}{2}$，结果为 $\\frac{1}{2}$。',
    wrongExplain: {
      0: '又遇到了同一个陷阱：$\\tan x$ 与 $\\sin x$ 相减时不能各自替换成 $x$。试着先提取公因式 $\\tan x$。',
      2: '$\\frac{1}{6}$ 只来自 $\\sin x$ 的展开。别忘了 $\\tan x = x + \\frac{x^3}{3} + o(x^3)$ 也有三次项。',
      3: '注意 $1 - \\cos x \\sim \\frac{x^2}{2}$，系数 $\\frac{1}{2}$ 不能漏掉。',
    },
    secondary: { nodeId: 'taylor', alpha: 0.35 },
  },
  {
    id: 't2',
    title: '辨析题：判断等价替换是否合法',
    nodeId: 'equiv-inf',
    tag: '辨析题 · 提高辨析',
    prompt: '下列运算中，等价无穷小替换使用正确的是：',
    options: [
      '$\\lim\\limits_{x\\to 0}\\frac{e^{x} - 1 - x}{x^{2}} = \\lim\\limits_{x\\to 0}\\frac{x - x}{x^{2}} = 0$',
      '$\\lim\\limits_{x\\to 0}\\frac{\\sin 2x}{\\ln(1+3x)} = \\lim\\limits_{x\\to 0}\\frac{2x}{3x} = \\frac{2}{3}$',
      '$\\lim\\limits_{x\\to 0}\\frac{\\tan x - \\sin x}{x^{3}} = \\lim\\limits_{x\\to 0}\\frac{x - x}{x^{3}} = 0$',
    ],
    answer: 1,
    expectedSec: 90,
    explain: '只有第二项是在乘除中整体替换因子，替换合法；另外两项都在差式中替换，丢失了高阶信息。',
    wrongExplain: {
      0: '$e^x - 1 - x$ 是差式，替换后丢掉了 $\\frac{x^2}{2}$ 项，正确结果是 $\\frac{1}{2}$。',
      2: '这正是刚才的变式题，在差式中替换会得到错误的 $0$，正确结果是 $\\frac{1}{2}$。',
    },
  },
  {
    id: 't3',
    title: '复测题：求 lim(x→0) (x − ln(1+x))/x²',
    nodeId: 'equiv-inf',
    tag: '复测题 · 迁移应用',
    prompt: '求极限',
    tex: '\\lim_{x\\to 0}\\frac{x - \\ln(1+x)}{x^{2}}',
    options: ['$0$', '$\\frac{1}{2}$', '$1$', '$-\\frac{1}{2}$'],
    answer: 1,
    expectedSec: 100,
    explain: '$\\ln(1+x) = x - \\frac{x^2}{2} + o(x^2)$，分子 $= \\frac{x^2}{2} + o(x^2)$，结果为 $\\frac{1}{2}$。',
    wrongExplain: {
      0: '差式中不能把 $\\ln(1+x)$ 直接换成 $x$，需要展开到二阶。',
      3: '注意符号：$x - \\left(x - \\frac{x^2}{2}\\right) = +\\frac{x^2}{2}$。',
    },
  },
]

export const VARIANTS = [
  { id: 'v1', tag: '巩固概念', level: '基础', tex: '\\lim_{x\\to 0}\\frac{\\tan x - \\sin x}{x^{3}}', point: '差式先化成积，再做等价替换' },
  { id: 'v2', tag: '提高辨析', level: '进阶', tex: '\\lim_{x\\to 0}\\frac{x - \\ln(1+x)}{x^{2}}', point: '判断展开到几阶才足够' },
  { id: 'v3', tag: '迁移应用', level: '挑战', tex: '\\lim_{x\\to 0}\\frac{e^{x} - 1 - x}{x^{2}}', point: '对比泰勒展开与洛必达两种解法' },
]

export const SCENARIOS = [
  { id: 'preview' as const, name: '课程预习', desc: '新课前梳理前置知识，标记潜在薄弱点' },
  { id: 'review' as const, name: '课后复习', desc: '针对当天内容做分层练习，及时纠正误区' },
  { id: 'exam' as const, name: '考前查漏补缺', desc: '按知识状态排序复习，优先补齐薄弱前置' },
]

export const COURSES = [
  { name: '高等数学 · 极限与导数', available: true, nodes: 13 },
  { name: '线性代数 · 矩阵与线性方程组', available: false, nodes: 16 },
  { name: '概率论 · 随机变量及其分布', available: false, nodes: 14 },
  { name: '机器学习导论 · 监督学习', available: false, nodes: 18 },
]

export const SYNC_ITEMS = [
  { label: '课后作业', count: 24 },
  { label: '课堂练习', count: 18 },
  { label: '章节测验', count: 12 },
  { label: '教材章节', count: 6 },
]
