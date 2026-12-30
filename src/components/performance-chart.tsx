'use client'

import { useEffect, useRef, useState } from 'react'
import type { EChartsType } from 'echarts/core'
import type { NutrientPerformanceRow } from '@/lib/nutrient-performance'

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] || char))
}

/**
 * ECharts 按需加载：只有滚动到产品参数区附近时才下载 echarts/core、柱状图与 Canvas 渲染器，
 * 不进入首屏公共包。图表数据由服务端从产品参数表提取，保持单一事实来源。
 */
export function PerformanceChart({ rows, locale }: { rows: NutrientPerformanceRow[]; locale: 'zh' | 'en' }) {
  const en = locale === 'en'
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'idle' | 'ready' | 'error'>('idle')

  useEffect(() => {
    const element = containerRef.current
    if (!element || rows.length === 0) return
    // 手机 / 平板 / 触屏直接显示下方同源的静态条形图（服务端已输出），
    // 不下载 ECharts、不初始化 Canvas，避免长任务与滚动掉帧。
    if (window.matchMedia('(max-width: 700px), (hover: none) and (pointer: coarse)').matches) return
    let cancelled = false
    let chart: EChartsType | null = null
    let resizeObserver: ResizeObserver | null = null

    const draw = async () => {
      try {
        const [core, charts, components, renderers] = await Promise.all([
          import('echarts/core'),
          import('echarts/charts'),
          import('echarts/components'),
          import('echarts/renderers'),
        ])
        if (cancelled) return
        const echarts = core
        echarts.use([charts.BarChart, components.GridComponent, components.TooltipComponent, renderers.CanvasRenderer])
        chart = echarts.init(element, undefined, { renderer: 'canvas' })
        const ordered = [...rows].reverse()
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        chart.setOption({
          animation: !reduceMotion,
          animationDuration: 900,
          animationEasing: 'cubicOut',
          grid: { left: 8, right: 58, top: 26, bottom: 24, containLabel: true },
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(12, 79, 156, 0.06)' } },
            backgroundColor: 'rgba(5, 24, 39, 0.94)',
            borderWidth: 0,
            padding: [12, 16],
            textStyle: { color: '#f4fbff', fontSize: 12, lineHeight: 20 },
            extraCssText: 'border-radius:12px;box-shadow:0 12px 32px rgba(4,24,38,.24);',
            formatter: (params: unknown) => {
              const first = (Array.isArray(params) ? params[0] : params) as { dataIndex?: number } | undefined
              const row = rows[rows.length - 1 - (first?.dataIndex ?? 0)]
              if (!row) return ''
              return `<div style="font-weight:700;margin-bottom:5px">${escapeHtml(row.name)}</div>`
                + `<div>${en ? 'Detection limit' : '检出限'}：<b>${row.lod} μg/L</b></div>`
                + `<div>${en ? 'Measuring range' : '量程'}：${escapeHtml(row.range)}</div>`
                + `<div>${en ? 'Repeatability' : '重复性'}：${escapeHtml(row.precision)}</div>`
            },
          },
          xAxis: {
            type: 'value',
            name: en ? 'LOD · μg/L' : '检出限 · μg/L',
            nameTextStyle: { color: '#607b8c', fontSize: 11, padding: [0, 0, 4, 0] },
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#607b8c', fontSize: 11 },
            splitLine: { lineStyle: { color: 'rgba(7, 35, 54, 0.08)', type: 'dashed' } },
          },
          yAxis: {
            type: 'category',
            data: ordered.map(row => row.name),
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#173a52', fontSize: 12, lineHeight: 18, width: 150, overflow: 'truncate' },
          },
          series: [{
            type: 'bar',
            barWidth: '42%',
            data: ordered.map(row => ({
              value: row.lod,
              itemStyle: {
                borderRadius: [0, 8, 8, 0],
                color: {
                  type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
                  colorStops: [{ offset: 0, color: '#0b4f9c' }, { offset: 1, color: '#20b8c7' }],
                },
              },
            })),
            label: {
              show: true,
              position: 'right',
              color: '#071f30',
              fontWeight: 700,
              fontSize: 12,
              formatter: '{c} μg/L',
            },
            emphasis: { itemStyle: { shadowBlur: 16, shadowColor: 'rgba(16, 125, 168, 0.25)' } },
          }],
        })
        resizeObserver = new ResizeObserver(() => chart?.resize())
        resizeObserver.observe(element)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    let observer: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        entries => {
          if (entries.some(entry => entry.isIntersecting)) {
            observer?.disconnect()
            void draw()
          }
        },
        { rootMargin: '220px 0px' },
      )
      observer.observe(element)
    } else {
      void draw()
    }

    return () => {
      cancelled = true
      observer?.disconnect()
      resizeObserver?.disconnect()
      chart?.dispose()
    }
  }, [en, rows])

  const orderedRows = [...rows].reverse()
  const maxLod = Math.max(...rows.map(row => row.lod), 0.1)
  const ariaLabel = rows.map(row => `${row.name} ${en ? 'detection limit' : '检出限'} ${row.lod} μg/L`).join('; ')

  return (
    <figure className="nutrient-chart">
      <figcaption className="nutrient-chart__head">
        <div>
          <span className="nutrient-chart__eyebrow">{en ? 'Method performance' : '检测性能一览'}</span>
          <h3>{en ? 'Detection limits at a glance' : '五项营养盐 · 方法检出限'}</h3>
        </div>
        <p>{en ? 'Lower is sharper — data read directly from this product page.' : '数值越低，对痕量营养盐的捕捉越敏锐。数据直接读取自本页参数表。'}</p>
      </figcaption>
      <div
        ref={containerRef}
        className="nutrient-chart__canvas"
        role="img"
        aria-label={ariaLabel}
      />
      <div className="nutrient-chart__bars" role="img" aria-label={ariaLabel}>
        {orderedRows.map(row => (
          <div className="nutrient-bars__row" key={row.name}>
            <span className="nutrient-bars__name">{row.name}</span>
            <span className="nutrient-bars__track" aria-hidden="true">
              <i style={{ width: `${Math.max(4, (row.lod / maxLod) * 100)}%` }} />
            </span>
            <strong>{row.lod} μg/L</strong>
          </div>
        ))}
      </div>
      {status === 'error' && <p className="nutrient-chart__fallback" role="note">{en ? 'Chart unavailable. The full table is shown below.' : '图表暂不可用，完整参数表见下方。'}</p>}
    </figure>
  )
}
