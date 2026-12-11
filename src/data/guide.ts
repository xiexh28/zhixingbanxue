import type { ErrorType, Verdict } from '../types'

export const GUIDE_PROBLEM = {
  tex: '\\lim_{x\\to 0}\\frac{\\sin x - x}{x^{3}}',
  plain: 'lim(x→0) (sin x − x)/x³',
  answer: '−1/6',
  expectedSec: 240,
}

export interface GuideReply {
  verdict: Verdict
  errorType?: ErrorType
  thinking: string[]
  reply: string
  note: string
}

export interface GuideOption extends GuideReply {
  id: string
  label: string
}

export interface GuideStage {
  id: string
  title: string
  goal: string
  question: string
  options: GuideOption[]
  reveal: string
}

export const HINTS = [
  {
    title: '判断题型',
    text: '先判断可使用哪个基本极限。这是 $\\frac{0}{0}$ 型，分子是两个无穷小的差，等价无穷小替换能直接用在加减运算里吗？',
  },
  {
    title: '确定展开阶数',
    text: '分母是 $x^3$，分子也要精确到 $x^3$ 阶。试着把 $\\sin x$ 展开到三次项：$\\sin x = x - \\,?\\, + o(x^3)$',
  },
  {
    title: '代入化简',
    text: '$\\sin x = x - \\frac{x^3}{6} + o(x^3)$，代入后分子 $= -\\frac{x^3}{6} + o(x^3)$，再除以 $x^3$ 会得到什么？',
  },
]

const hintOption = (id: string): GuideOption => ({
  id,
  label: '没有思路，给我一点提示',
  verdict: 'hint',
  thinking: [],
  reply: '没关系，我们一步一步来。先看看这条提示，再试着写出你的想法。',
  note: '主动请求提示',
})

export const STAGES: GuideStage[] = [
  {
    id: 'method',
    title: '选择方法',
    goal: '判断分子 sin x − x 是差式，不能直接做等价无穷小替换，应使用泰勒展开（洛必达法则可行但繁琐）',
    question: '我们先不急着算。这是一个 $\\frac{0}{0}$ 型极限，你打算第一步怎么处理分子 $\\sin x - x$？',
    options: [
      {
        id: 'equiv',
        label: '用 $\\sin x \\sim x$ 直接替换',
        verdict: 'wrong',
        errorType: 'concept',
        thinking: [
          '读取思路：把分子中的 sin x 换成 x',
          '检查使用条件：sin x 处在「sin x − x」这个差式里',
          '推演：替换后分子恒为 0，极限会被算成 0',
          '判断：x³ 阶的信息在替换时被丢掉，属于概念混淆',
        ],
        reply:
          '这是很多同学的第一反应。不过想一想：把 $\\sin x$ 换成 $x$ 之后分子变成 $0$，可 $\\sin x - x$ 真的恒等于 $0$ 吗？$\\sin x$ 与 $x$ 只在一阶上相同，它们的差恰好藏在更高阶里。先看第 1 层提示，再想想第一步怎么走。',
        note: '在差式中使用等价替换 sin x ~ x，分子被算成 0',
      },
      {
        id: 'taylor',
        label: '把 $\\sin x$ 做泰勒展开',
        verdict: 'correct',
        thinking: [
          '读取思路：对 sin x 做泰勒展开',
          '检查：分子是两个无穷小的差，展开能保留相减后剩下的高阶项',
          '判断：方法与题目结构匹配',
        ],
        reply: '方向很准！展开能保留那些在相减时留下来的高阶项。',
        note: '选择泰勒展开处理差式',
      },
      {
        id: 'lhopital',
        label: '连续使用洛必达法则',
        verdict: 'partial',
        thinking: [
          '读取思路：对 0/0 型使用洛必达法则',
          '推演：需要连续求导三次，每次都要重新验证 0/0 条件',
          '判断：方法可行，但步骤多、易出错，泰勒展开更直接',
        ],
        reply:
          '洛必达法则确实能做，不过要连续用三次，每一步都要确认仍是 $\\frac{0}{0}$ 型，计算量不小。这道题有更直接的工具：把 $\\sin x$ 展开，我们沿着这个方向走。',
        note: '选择洛必达法则（可行但较繁琐）',
      },
      hintOption('hint-0'),
    ],
    reveal:
      '我们换个角度：等价无穷小只能替换乘除运算中的因子；遇到差式，需要用泰勒展开保留高阶项。下面就用展开来做。',
  },
  {
    id: 'expand',
    title: '写出展开式',
    goal: '写出 sin x = x − x³/6 + o(x³)，展开阶数要与分母 x³ 一致',
    question: '那么 $\\sin x$ 需要展开到第几项？分母是 $x^3$，试着写出展开式。',
    options: [
      {
        id: 'order1',
        label: '$\\sin x = x + o(x)$',
        verdict: 'wrong',
        errorType: 'method',
        thinking: [
          '读取展开式：只保留到一阶',
          '代入：分子 = o(x)，与分母 x³ 比较无法确定极限',
          '判断：展开阶数低于分母阶数，方法使用不当',
        ],
        reply:
          '只展开到一阶时，分子变成 $o(x)$，而分母是 $x^3$，$\\frac{o(x)}{x^3}$ 没法确定结果。展开的阶数至少要和分母一致，再试试？',
        note: '展开阶数不足，只写到一阶',
      },
      {
        id: 'order3',
        label: '$\\sin x = x - \\frac{x^3}{6} + o(x^3)$',
        verdict: 'correct',
        thinking: ['读取展开式：展开到三阶，带佩亚诺余项', '核对系数：x³ 项系数为 −1/3! = −1/6', '判断：阶数与分母匹配，系数正确'],
        reply: '完全正确，阶数和系数都对。',
        note: '正确写出三阶麦克劳林展开',
      },
      {
        id: 'cos-mix',
        label: '$\\sin x = x - \\frac{x^2}{2} + o(x^2)$',
        verdict: 'wrong',
        errorType: 'prereq',
        thinking: [
          '读取展开式：出现 x²/2 项',
          '对照常用展开：x²/2 来自 cos x = 1 − x²/2 + …',
          '判断：sin x 是奇函数，只含奇次项，泰勒公式这一前置知识不牢',
        ],
        reply:
          '注意，$\\frac{x^2}{2}$ 是 $\\cos x$ 展开式里的项。$\\sin x$ 是奇函数，展开式里只有奇次幂。回忆一下 $\\sin x$ 的麦克劳林公式？',
        note: '把 cos x 的展开项混入 sin x',
      },
      hintOption('hint-1'),
    ],
    reveal: '$\\sin x$ 的三阶麦克劳林公式是 $x - \\frac{x^3}{6} + o(x^3)$，我们直接用它往下算。',
  },
  {
    id: 'result',
    title: '代入求值',
    goal: '代入得 sin x − x = −x³/6 + o(x³)，极限为 −1/6',
    question: '把展开式代回去，分子化简成什么？最终极限等于多少？',
    options: [
      {
        id: 'neg',
        label: '$-\\frac{1}{6}$',
        verdict: 'correct',
        thinking: ['代入：sin x − x = −x³/6 + o(x³)', '化简：除以 x³ 得 −1/6 + o(1)', '判断：结果正确，过程完整'],
        reply: '漂亮！$\\sin x - x = -\\frac{x^3}{6} + o(x^3)$，所以极限为 $-\\frac{1}{6}$。',
        note: '得到正确结果 −1/6',
      },
      {
        id: 'pos',
        label: '$\\frac{1}{6}$',
        verdict: 'wrong',
        errorType: 'calc',
        thinking: ['读取结果：1/6', '核对符号：sin x − x 中一次项抵消，剩下 −x³/6', '判断：思路正确，符号出错，属于计算失误'],
        reply: '思路完全正确，只是符号再检查一下：$\\sin x - x$ 里一次项抵消后，剩下的是 $-\\frac{x^3}{6}$ 还是 $+\\frac{x^3}{6}$？',
        note: '符号错误，得到 1/6',
      },
      {
        id: 'zero',
        label: '$0$',
        verdict: 'wrong',
        errorType: 'concept',
        thinking: ['读取结果：0', '推演：只有丢掉 x³ 项时分子才会是 o(x³)', '判断：仍在用一阶近似处理差式，概念混淆尚未消除'],
        reply: '如果结果是 $0$，说明 $x^3$ 项又被丢掉了。展开式里的 $-\\frac{x^3}{6}$ 在相减后并不会消失，再算一次？',
        note: '再次丢失高阶项，得到 0',
      },
      hintOption('hint-2'),
    ],
    reveal: '代入得 $\\frac{-\\frac{x^3}{6} + o(x^3)}{x^3} \\to -\\frac{1}{6}$，这就是最终结果。',
  },
]

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[−–—]/g, '-')
    .replace(/[（]/g, '(')
    .replace(/[）]/g, ')')
    .replace(/[＝]/g, '=')
    .replace(/＋/g, '+')
    .replace(/\s+/g, '')

const unclear = (reply: string): GuideReply => ({
  verdict: 'unclear',
  thinking: ['读取你的输入', '尝试匹配可能的解题思路', '信息不足以判断，继续追问'],
  reply,
  note: '表述不完整，AI 追问',
})

const pick = (stage: number, id: string): GuideReply => {
  const o = STAGES[stage].options.find((x) => x.id === id)!
  return { verdict: o.verdict, errorType: o.errorType, thinking: o.thinking, reply: o.reply, note: o.note }
}

const HINT_RE = /不会|不知道|没思路|没有思路|提示|不懂|help|hint|卡住/

/** 离线模式下对自由输入做关键词匹配，返回与选项一致的判定 */
export function matchFreeText(stage: number, raw: string): GuideReply {
  const t = norm(raw)
  if (HINT_RE.test(t)) return pick(stage, `hint-${stage}`)

  if (stage === 0) {
    if (/泰勒|taylor|展开|麦克劳林|maclaurin|佩亚诺/.test(t)) return pick(0, 'taylor')
    if (/洛必达|lhopital|l'hospital|hospital|求导/.test(t)) return pick(0, 'lhopital')
    if (/等价|替换|代换|~|∼|sinx=x|sinx≈x|换成x/.test(t) || /^=?0$|(为|是|等于)0$/.test(t)) return pick(0, 'equiv')
    if (/-1\/6|负六分之一/.test(t))
      return unclear('结果是对的！不过我们更关心过程：你用了什么方法得到它？是替换、展开还是求导？')
    return unclear('我还没完全看懂你的思路。可以说说你打算对分子 $\\sin x - x$ 做什么变形吗？比如替换、展开或者求导。')
  }

  if (stage === 1) {
    const cubic = /x(\^|\*\*)?3\/(6|3!)|x³\/(6|3!)|1\/6x(\^)?3|1\/6x³|x(\^)?3\/3!/.test(t)
    if (cubic && /-/.test(t)) return pick(1, 'order3')
    if (cubic)
      return {
        verdict: 'wrong',
        errorType: 'calc',
        thinking: ['读取展开式：三次项系数为 +1/6', '核对：sin x 的三次项系数为 −1/3!', '判断：阶数正确，符号出错'],
        reply: '阶数对了，再看看三次项的符号：$\\sin x$ 展开式中各项正负交替，$x^3$ 项前面是正号还是负号？',
        note: '三次项符号错误',
      }
    if (/x(\^)?2\/2|x²\/2/.test(t)) return pick(1, 'cos-mix')
    if (/o\(x\)$|^sinx=x$|^sinx=x\+o\(x\)$|^x$|一阶/.test(t)) return pick(1, 'order1')
    if (/三阶|3阶|三次|x\^?3|x³/.test(t))
      return unclear('阶数判断对了，要展开到三次项。能把 $\\sin x$ 的展开式完整写出来吗？例如 $\\sin x = x - \\ldots + o(x^3)$')
    return unclear('能把 $\\sin x$ 的展开式写完整吗？例如 $\\sin x = x - \\ldots + o(x^3)$')
  }

  if (/^=?-1\/6$|=-1\/6$|-1\/6|负六分之一|-0\.16/.test(t)) return pick(2, 'neg')
  if (/1\/6|六分之一|0\.16/.test(t) && !/x/.test(t)) return pick(2, 'pos')
  if (/^=?0$|=0$|(是|为|等于)0$/.test(t)) return pick(2, 'zero')
  if (/-x(\^)?3\/6|-x³\/6/.test(t))
    return unclear('分子化简得完全正确：$-\\frac{x^3}{6} + o(x^3)$。那么除以 $x^3$ 之后，最终极限是多少？')
  return {
    verdict: 'wrong',
    errorType: 'calc',
    thinking: ['读取结果', '与推导结果比对：不一致', '判断：化简过程可能有误'],
    reply: '这个结果和推导对不上。分子化简后是 $-\\frac{x^3}{6} + o(x^3)$，除以 $x^3$ 会得到什么？',
    note: `给出结果 ${raw.slice(0, 12)}，与推导不一致`,
  }
}

/** 未完成引导时用于错因页展示的示例心路历程 */
export const DEMO_TRACE = [
  { t: 0, stage: 0, kind: 'start' as const, input: '信心自评 80%（比较有把握）', hintLevel: 0, note: '开始作答' },
  { t: 38, stage: 0, kind: 'answer' as const, input: '用 sin x ~ x 直接替换', verdict: 'wrong' as const, errorType: 'concept' as const, hintLevel: 1, note: '在差式中使用等价替换 sin x ~ x，分子被算成 0' },
  { t: 71, stage: 0, kind: 'answer' as const, input: '把 sin x 做泰勒展开', verdict: 'correct' as const, hintLevel: 1, note: '选择泰勒展开处理差式' },
  { t: 118, stage: 1, kind: 'answer' as const, input: 'sin x = x − x²/2 + o(x²)', verdict: 'wrong' as const, errorType: 'prereq' as const, hintLevel: 2, note: '把 cos x 的展开项混入 sin x' },
  { t: 146, stage: 1, kind: 'answer' as const, input: 'sin x = x − x³/6 + o(x³)', verdict: 'correct' as const, hintLevel: 2, note: '正确写出三阶麦克劳林展开' },
  { t: 175, stage: 2, kind: 'answer' as const, input: '−1/6', verdict: 'correct' as const, hintLevel: 2, note: '得到正确结果 −1/6' },
]
