import { motion } from 'framer-motion'
import { ChevronRight, Cpu, Eye, EyeOff, FolderGit2, Info, KeyRound, Moon, RotateCcw, ScrollText, ShieldCheck, Sun, Wifi } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Footer, Page, PageHeader, REPO_URL } from '../components/layout'
import { toast } from '../components/Overlay'
import { Button, Card, SectionTitle, cn } from '../components/ui'
import { COURSE } from '../data/course'
import { llmReady, testConnection } from '../lib/llm'
import { useAppStore } from '../store/useAppStore'

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', on ? 'bg-brand-600' : 'bg-fg-3/30')}>
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 32 }} className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow', on ? 'right-1' : 'left-1')} />
    </button>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-medium text-fg-2">{label}</span>
      {children}
    </label>
  )
}

const inputCls = 'w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-[16px] text-fg outline-none transition-colors focus:border-brand-500'

export default function Settings() {
  const navigate = useNavigate()
  const theme = useAppStore((s) => s.theme)
  const toggleTheme = useAppStore((s) => s.toggleTheme)
  const llm = useAppStore((s) => s.llm)
  const setLlm = useAppStore((s) => s.setLlm)
  const resetDemo = useAppStore((s) => s.resetDemo)
  const [showKey, setShowKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testMsg, setTestMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const ready = llmReady(llm)

  const runTest = async () => {
    setTesting(true)
    setTestMsg(null)
    try {
      const r = await testConnection({ ...llm, enabled: true })
      setTestMsg({ ok: true, text: `连接成功（${r.ms} ms），模型回复：${r.text}` })
    } catch (e) {
      setTestMsg({ ok: false, text: `连接失败：${(e as Error).message}` })
    } finally {
      setTesting(false)
    }
  }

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
          <SectionTitle
            icon={<Cpu size={16} />}
            title="大模型接入（可选）"
            extra={
              <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', ready ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-muted text-fg-3')}>
                {ready ? '已启用' : '使用内置脚本'}
              </span>
            }
          />
          <p className="text-[12.5px] leading-relaxed text-fg-2">
            填写 OpenAI 兼容接口后，分层引导中你自己输入的步骤会交给大模型判断并生成引导；不填写时使用内置的模拟数据和引导脚本，离线也能完整演示。
          </p>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-muted px-3 py-2.5">
            <span className="text-[13.5px] font-medium text-fg">启用大模型</span>
            <Switch on={llm.enabled} onChange={(v) => setLlm({ enabled: v })} label="启用大模型" />
          </div>
          <div className="mt-3 space-y-3">
            <Field label="Base URL">
              <input className={inputCls} value={llm.baseUrl} onChange={(e) => setLlm({ baseUrl: e.target.value })} placeholder="https://api.openai.com/v1" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
            </Field>
            <Field label="API Key">
              <div className="relative">
                <input
                  className={cn(inputCls, 'pr-11')}
                  type={showKey ? 'text' : 'password'}
                  value={llm.apiKey}
                  onChange={(e) => setLlm({ apiKey: e.target.value })}
                  placeholder="sk-..."
                  autoComplete="off"
                  spellCheck={false}
                />
                <button onClick={() => setShowKey(!showKey)} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-fg-3" aria-label={showKey ? '隐藏' : '显示'}>
                  {showKey ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </Field>
            <Field label="模型名称">
              <input className={inputCls} value={llm.model} onChange={(e) => setLlm({ model: e.target.value })} placeholder="gpt-4o-mini" autoCapitalize="off" spellCheck={false} />
            </Field>
          </div>
          <Button variant="soft" className="mt-3 w-full" disabled={testing || !llm.apiKey.trim() || !llm.baseUrl.trim()} onClick={runTest}>
            <Wifi size={16} /> {testing ? '正在测试…' : '测试连接'}
          </Button>
          {testMsg && <div className={cn('mt-2 rounded-xl px-3 py-2 text-[12px] leading-relaxed break-all', testMsg.ok ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-red-500/10 text-red-600 dark:text-red-300')}>{testMsg.text}</div>}
          <div className="mt-3 flex gap-2 rounded-xl bg-brand-600/6 px-3 py-2.5 text-[11.5px] leading-relaxed text-fg-3">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-brand-500" />
            <span>API Key 只保存在本机浏览器的 localStorage 中，请求从浏览器直接发往你填写的地址，不经过任何中转服务器。部分服务商不允许浏览器跨域调用，此时会自动回退到内置引导。</span>
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<RotateCcw size={16} />} title="演示控制" />
          <p className="text-[12.5px] text-fg-2">清除本机保存的学习进度，恢复到初始演示数据（主题和大模型设置会保留）。</p>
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
