export interface Credit {
  name: string
  pkg: string
  version: string
  license: string
  use: string
  url: string
}

export const RUNTIME_CREDITS: Credit[] = [
  { name: 'React', pkg: 'react / react-dom', version: '19.3', license: 'MIT', use: '界面组件与渲染', url: 'https://github.com/facebook/react' },
  { name: 'React Router', pkg: 'react-router', version: '8.5', license: 'MIT', use: 'HashRouter 页面路由', url: 'https://github.com/remix-run/react-router' },
  { name: 'Zustand', pkg: 'zustand', version: '5.1', license: 'MIT', use: '全局状态管理与 localStorage 持久化', url: 'https://github.com/pmndrs/zustand' },
  { name: 'Framer Motion', pkg: 'framer-motion', version: '15.0', license: 'MIT', use: '页面转场、弹出面板与状态动画', url: 'https://github.com/motiondivision/motion' },
  { name: 'Magic UI', pkg: 'magicui（源码引入）', version: '2026', license: 'MIT', use: '边框流光、流星、数字滚动、字符解码、粒子背景等动效组件', url: 'https://github.com/magicuidesign/magicui' },
  { name: 'React Bits', pkg: 'Galaxy（源码引入）', version: '2026', license: 'MIT + Commons Clause', use: '首页知识星图背后的 WebGL 星系背景', url: 'https://github.com/DavidHDev/react-bits' },
  { name: 'canvas-confetti', pkg: 'canvas-confetti', version: '1.9', license: 'ISC', use: '掌握度升级与迁移验证通过时的庆祝彩带', url: 'https://github.com/catdad/canvas-confetti' },
  { name: 'clsx / tailwind-merge', pkg: 'clsx / tailwind-merge', version: '2.1 / 3.7', license: 'MIT', use: 'Magic UI 组件的类名合并', url: 'https://github.com/dcastil/tailwind-merge' },
  { name: 'Apache ECharts', pkg: 'echarts', version: '6.1', license: 'Apache-2.0', use: '掌握度曲线、雷达图、认知校准图、遗忘曲线', url: 'https://github.com/apache/echarts' },
  { name: 'ZRender', pkg: 'zrender', version: '6.1', license: 'BSD-3-Clause', use: 'ECharts 的底层渲染引擎', url: 'https://github.com/ecomfe/zrender' },
  { name: 'KaTeX', pkg: 'katex', version: '0.19', license: 'MIT', use: '数学公式渲染（含 KaTeX 字体）', url: 'https://github.com/KaTeX/KaTeX' },
  { name: 'd3-force', pkg: 'd3-force', version: '3.0', license: 'ISC', use: '知识地图力导向布局（依赖 d3-dispatch、d3-quadtree、d3-timer，均为 ISC）', url: 'https://github.com/d3/d3-force' },
  { name: 'Lucide', pkg: 'lucide-react', version: '1.90', license: 'ISC', use: '界面图标', url: 'https://github.com/lucide-icons/lucide' },
  { name: 'tslib', pkg: 'tslib', version: '2.3', license: '0BSD', use: 'ECharts 的运行时辅助函数', url: 'https://github.com/microsoft/tslib' },
]

export const BUILD_CREDITS: Credit[] = [
  { name: 'Vite', pkg: 'vite', version: '8.4', license: 'MIT', use: '开发服务器与生产构建', url: 'https://github.com/vitejs/vite' },
  { name: '@vitejs/plugin-react', pkg: '@vitejs/plugin-react', version: '6.3', license: 'MIT', use: 'React 构建插件', url: 'https://github.com/vitejs/vite-plugin-react' },
  { name: 'Tailwind CSS', pkg: 'tailwindcss / @tailwindcss/vite', version: '4.3', license: 'MIT', use: '原子化样式', url: 'https://github.com/tailwindlabs/tailwindcss' },
  { name: 'TypeScript', pkg: 'typescript', version: '7.0', license: 'Apache-2.0', use: '类型检查', url: 'https://github.com/microsoft/TypeScript' },
]
