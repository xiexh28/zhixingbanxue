import { ExternalLink } from 'lucide-react'
import { Footer, Page, PageHeader } from '../components/layout'
import { Card, SectionTitle } from '../components/ui'
import { BUILD_CREDITS, RUNTIME_CREDITS, type Credit } from '../data/credits'

function CreditList({ list }: { list: Credit[] }) {
  return (
    <ul className="divide-y divide-line">
      {list.map((c) => (
        <li key={c.name} className="py-3 first:pt-0 last:pb-0">
          <div className="flex items-start justify-between gap-2">
            <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[14px] font-semibold text-fg">
              {c.name}
              <ExternalLink size={12} className="text-fg-3" />
            </a>
            <span className="shrink-0 rounded-full bg-brand-600/10 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-400/15 dark:text-brand-200">{c.license}</span>
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-fg-3">
            {c.pkg} · v{c.version}
          </div>
          <div className="mt-0.5 text-[12px] text-fg-2">{c.use}</div>
        </li>
      ))}
    </ul>
  )
}

export default function Credits() {
  return (
    <Page>
      <PageHeader title="开源组件致谢" subtitle="第三方开源组件及许可证" />
      <div className="space-y-4 px-4">
        <p className="px-1 text-[12.5px] leading-relaxed text-fg-2">
          知行伴学的界面与交互由参赛团队自主设计和开发。以下第三方开源组件按各自许可证使用，在此致谢并标注来源，许可证全文随各软件包分发。
        </p>
        <Card>
          <SectionTitle title="运行时组件" extra={<span className="text-[11px] text-fg-3">打包进应用</span>} />
          <CreditList list={RUNTIME_CREDITS} />
        </Card>
        <Card>
          <SectionTitle title="构建与开发工具" extra={<span className="text-[11px] text-fg-3">仅用于构建</span>} />
          <CreditList list={BUILD_CREDITS} />
        </Card>
        <Card>
          <SectionTitle title="其他说明" />
          <ul className="list-disc space-y-1.5 pl-4 text-[12.5px] leading-relaxed text-fg-2">
            <li>界面文字使用操作系统自带的中文字体，未打包第三方中文字体。</li>
            <li>示例题目为高等数学课程中的常见教学题型，学习记录均为演示用模拟数据。</li>
            <li>应用通过 GitHub Pages 托管，使用 GitHub Actions 自动构建部署。</li>
          </ul>
        </Card>
        <Footer />
      </div>
    </Page>
  )
}
