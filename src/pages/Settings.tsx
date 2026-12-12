import { motion } from 'framer-motion'
import { ChevronRight, FolderGit2, Info, KeyRound, Moon, RotateCcw, ScrollText, Sun } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Footer, Page, PageHeader, REPO_URL } from '../components/layout'
import { toast } from '../components/Overlay'
import { Button, Card, SectionTitle, cn } from '../components/ui'
import { COURSE } from '../data/course'
import { useAppStore } from '../store/useAppStore'

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', on ? 'bg-brand-600' : 'bg-fg-3/30')}>
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow', on ? 'right-1' : 'left-1')} />
    </button>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const theme = useAppStore((s) => s.theme)
  const toggleTheme = useAppStore((s) => s.toggleTheme)
  const resetDemo = useAppStore((s) => s.resetDemo)
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <Page tab>
      <PageHeader title="我的" subtitle="设置与关于" back={false} />
      <div className="space-y-4 px-4">
        <Card className="flex items-center gap-3">
          <div className="brand-gradient grid h-14 w-14 place-items-center rounded-2xl text-[20px] font-black text-white">学</div>
          <div className="min-w-0">
            <div className="text-[16px] font-bold text-fg">示例学生</div>
            <div className="text-[12px] text-fg-3">本科二年级 · 演示账号</div>
            <div className="mt-1 text-[11.5px] text-brand-600 dark:text-brand-300">
              {COURSE.name} · {COURSE.chapter} · {COURSE.term}
            </div>
          </div>
        </Card>

        <Card className="py-2">
          <div className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2.5 text-[14px] font-medium text-fg">
              {theme === 'dark' ? <Moon size={18} className="text-brand-500" /> : <Sun size={18} className="text-amber-500" />}
              暗色模式
            </span>
            <Switch on={theme === 'dark'} onChange={toggleTheme} label="暗色模式" />
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<RotateCcw size={16} />} title="演示控制" />
          <p className="text-[12.5px] text-fg-2">清除本机保存的学习进度，恢复到初始演示数据（主题设置会保留）。</p>
          {!confirmReset ? (
            <Button variant="ghost" className="mt-3 w-full text-red-500" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={16} /> 重置演示
            </Button>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                取消
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  resetDemo()
                  setConfirmReset(false)
                  toast('演示已重置', '可以从首页重新开始完整流程', 'success')
                  navigate('/')
                }}
              >
                确认重置
              </Button>
            </div>
          )}
        </Card>

        <Card className="py-1">
          {[
            { icon: ScrollText, label: '开源组件致谢', to: '/credits' },
            { icon: FolderGit2, label: '项目仓库', href: REPO_URL },
          ].map((it) =>
            it.to ? (
              <Link key={it.label} to={it.to} className="flex items-center justify-between border-b border-line py-3 last:border-0">
                <span className="flex items-center gap-2.5 text-[14px] text-fg">
                  <it.icon size={18} className="text-brand-500" /> {it.label}
                </span>
                <ChevronRight size={16} className="text-fg-3" />
              </Link>
            ) : (
              <a key={it.label} href={it.href} target="_blank" rel="noreferrer" className="flex items-center justify-between border-b border-line py-3 last:border-0">
                <span className="flex items-center gap-2.5 text-[14px] text-fg">
                  <it.icon size={18} className="text-brand-500" /> {it.label}
                </span>
                <ChevronRight size={16} className="text-fg-3" />
              </a>
            ),
          )}
          <div className="flex items-center justify-between py-3">
            <span className="flex items-center gap-2.5 text-[14px] text-fg">
              <Info size={18} className="text-brand-500" /> 版本
            </span>
            <span className="text-[13px] text-fg-3">v1.0.0</span>
          </div>
        </Card>

        <div className="flex items-center justify-center gap-1 text-[11px] text-fg-3">
          <KeyRound size={12} /> 本应用为纯前端演示，所有数据保存在本机浏览器
        </div>
        <Footer />
      </div>
    </Page>
  )
}
