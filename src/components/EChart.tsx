import { useEffect, useMemo, useRef } from 'react'
import * as echarts from 'echarts/core'
import { LineChart, RadarChart, ScatterChart, BarChart, EffectScatterChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  MarkPointComponent,
  RadarComponent,
  TooltipComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useAppStore } from '../store/useAppStore'

echarts.use([
  LineChart,
  RadarChart,
  ScatterChart,
  EffectScatterChart,
  BarChart,
  GridComponent,
  LegendComponent,
  MarkAreaComponent,
  MarkLineComponent,
  MarkPointComponent,
  RadarComponent,
  TooltipComponent,
  CanvasRenderer,
])

export type EChartsOption = echarts.EChartsCoreOption

export function EChart({ option, height = 220, className }: { option: EChartsOption; height?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    const el = ref.current!
    const chart = echarts.init(el, undefined, { renderer: 'canvas' })
    chartRef.current = chart
    const ro = new ResizeObserver(() => chart.resize())
    ro.observe(el)
    return () => {
      ro.disconnect()
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    chartRef.current?.setOption(option, { notMerge: true })
  }, [option])

  return <div ref={ref} className={className} style={{ height, width: '100%' }} />
}

export function useChartTheme() {
  const dark = useAppStore((s) => s.theme === 'dark')
  return useMemo(
    () => ({
      dark,
      text: dark ? '#A8B5D6' : '#475779',
      sub: dark ? '#6C7A9C' : '#8593B0',
      line: dark ? 'rgba(140,170,255,0.14)' : 'rgba(30,94,255,0.10)',
      tooltip: {
        backgroundColor: dark ? 'rgba(16,26,56,0.96)' : 'rgba(255,255,255,0.97)',
        borderColor: dark ? 'rgba(140,170,255,0.2)' : 'rgba(30,94,255,0.15)',
        textStyle: { color: dark ? '#E8EEFF' : '#0B1B3F', fontSize: 12 },
        extraCssText: 'border-radius:12px;box-shadow:0 8px 24px -10px rgba(30,94,255,0.4);',
      },
    }),
    [dark],
  )
}
