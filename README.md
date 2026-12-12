<p align="center">
  <a href="https://xiexh28.github.io/zhixingbanxue/">
    <img src="docs/banner.jpg" alt="立即体验知行伴学" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://xiexh28.github.io/zhixingbanxue/"><b>点击上方按钮，或打开 xiexh28.github.io/zhixingbanxue 立即体验</b></a><br>
  <sub>建议用手机浏览器打开，无需登录，所有演示数据保存在本机</sub>
</p>

# 知行伴学

**面向高校课程的 AI 主动学习教练 —— 不止给出答案，更追踪每一次真正的掌握。**

知行伴学以「高等数学 · 极限与导数」为示例课程，把一次学习拆成五个环节：学习迁移、知识诊断、分层引导、错因定位、迁移验证。系统不直接给出答案，而是根据答题步骤、作答用时和信心自评判断学生对每个知识点的真实掌握程度，再用逐层追问引导学生自己完成推导，最后通过变式题确认知识已经迁移。

<p align="center">
  <img src="docs/preview-1.jpg" alt="个人知识地图与分层引导" width="760">
</p>

<p align="center">
  <img src="docs/preview-2.jpg" alt="错因追踪与迁移验证" width="760">
</p>

<p align="center">
  <img src="docs/preview-3.jpg" alt="知识星系首页与认知校准分析" width="760">
</p>

## 学习闭环

1. **学习迁移**：选择学习场景，一键同步课堂记录，完成 3 道前测题，每题记录作答用时和信心自评。
2. **知识诊断**：生成个人知识地图。13 个知识点按前置依赖连接，用绿、黄、红三色区分「已掌握」「待巩固」「前置薄弱」，点击节点可查看掌握度曲线和最近作答记录。
3. **分层引导**：以 $\lim_{x\to 0}\frac{\sin x - x}{x^3}$ 为例，先做信心自评再开始计时。AI 不给答案，按「提示 1/3 → 2/3 → 3/3」逐层追问，可以点选选项，也可以自己写出步骤，回复附带思考过程。
4. **错因定位**：把错误归入概念混淆、计算失误、方法选择不当、前置知识缺失四类，可回放「心路历程」时间线，推荐同类变式题，并按遗忘曲线生成间隔复习日程。
5. **迁移验证**：完成变式题和辨析题，目标知识点从「待巩固」变为「复测中」，再变为「已掌握」，知识地图同步更新并播放点亮动画。

## 功能亮点

- **3D 知识星图**：首页用粒子星系展示全部知识点，可拖动旋转，颜色随掌握状态变化。
- **学习证据面板**：展示正确率、解题步骤完整度、信心自评和作答用时，并说明掌握度由答题结果、步骤、用时、信心四项证据综合更新。
- **认知校准图**：对比每个知识点的信心自评和实际正确率，找出「以为会、其实不会」和「其实会、但不够自信」的知识点。
- **学情洞察**：掌握度雷达图（与两周前对比）和学习成长时间轴。
- **间隔复习**：基于遗忘曲线安排第 1、2、4、7、15 天的复习，可一键加入复习计划。
- **星际闯关首页**：五个学习环节以星球航线呈现，配合学习伙伴吉祥物引导。
- **暗色与亮色主题**，移动端优先，桌面端以手机外框居中显示。内置完整的模拟数据和引导脚本，离线也能完整演示。

## 演示说明

- 首页点击「开始一次完整学习」即可按顺序走完五个环节，底部中间的按钮始终指向下一步。
- 学习进度保存在浏览器本地，刷新页面不会丢失。在「我的 → 演示控制」中可以重置演示，恢复到初始数据。
- 本作品为纯前端应用，没有后端服务，不收集任何用户数据。

## 技术栈

- Vite + React + TypeScript
- Tailwind CSS（主题变量、玻璃拟态样式）
- Framer Motion（页面转场与状态动画）、[Magic UI](https://github.com/magicuidesign/magicui) 动效组件
- Apache ECharts（掌握度曲线、雷达图、校准图、遗忘曲线）
- d3-force（知识地图布局）与 Canvas（3D 星图）
- KaTeX（公式渲染）
- Zustand（状态管理与 localStorage 持久化）
- React Router（HashRouter），GitHub Actions 自动部署到 GitHub Pages

## 本地运行

需要 Node.js 22 或更高版本。

```bash
git clone https://github.com/xiexh28/zhixingbanxue.git
cd zhixingbanxue
npm install
npm run dev
```

启动后打开终端中显示的地址（默认为 `http://localhost:5173/zhixingbanxue/`）。执行 `npm run build` 生成生产版本，输出目录为 `dist/`。

主要目录：

```text
src/
├── data/        课程知识点、题目、引导脚本、种子作答记录
├── pages/       各页面（首页、前测、知识地图、分层引导、错因追踪、迁移验证、学情洞察、设置、致谢）
├── components/  知识地图、星图、图表、公式、弹出面板等组件
├── lib/         掌握度模型、遗忘曲线、大模型接口
└── store/       全局状态与持久化
```

## 开源致谢

本项目使用了以下开源软件，感谢各项目的作者和维护者。应用内「我的 → 开源组件致谢」页面列出了完整信息。

- [React](https://github.com/facebook/react)（MIT）
- [React Router](https://github.com/remix-run/react-router)（MIT）
- [Zustand](https://github.com/pmndrs/zustand)（MIT）
- [Framer Motion](https://github.com/motiondivision/motion)（MIT）
- [Magic UI](https://github.com/magicuidesign/magicui)（MIT）、[clsx](https://github.com/lukeed/clsx)（MIT）、[tailwind-merge](https://github.com/dcastil/tailwind-merge)（MIT）
- [React Bits](https://github.com/DavidHDev/react-bits) 的 Galaxy 组件（MIT + Commons Clause）
- [canvas-confetti](https://github.com/catdad/canvas-confetti)（ISC）
- [Apache ECharts](https://github.com/apache/echarts)（Apache-2.0）及 [ZRender](https://github.com/ecomfe/zrender)（BSD-3-Clause）
- [KaTeX](https://github.com/KaTeX/KaTeX)（MIT）
- [d3-force](https://github.com/d3/d3-force)（ISC）
- [Lucide](https://github.com/lucide-icons/lucide)（ISC）
- [Vite](https://github.com/vitejs/vite)（MIT）、[Tailwind CSS](https://github.com/tailwindlabs/tailwindcss)（MIT）、[TypeScript](https://github.com/microsoft/TypeScript)（Apache-2.0）

## 团队

参赛团队：EFFML LAB

作品设计、开发与材料制作均由学生完成。
