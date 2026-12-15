'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { localeHref, type Locale } from '@/lib/i18n'

type LabField = {
  tab: string
  titleTop: string
  titleSub: string
  desc: string
  axis: string
  productLabel: string
  productSlug: string
}

const LAB_FIELDS: Record<Locale, readonly LabField[]> = {
  zh: [
    {
      tab: '光谱分析',
      titleTop: '一束光，',
      titleSub: '读出物质分子差异',
      desc: '改变观察位置，比较不同波段的拉曼与分光特征信号。真实现场检测需结合样品前处理、谱库校准与方法学验证。',
      axis: '观察波段',
      productLabel: 'EFD-F 便携式拉曼光谱仪',
      productSlug: 'efd-f',
    },
    {
      tab: '质谱分析',
      titleTop: '读懂谱峰，',
      titleSub: '分辨痕量挥发组分',
      desc: '沿横轴移动游标，查看不同质荷比位置的相对离子响应。在线直接进样让痕量气体波动在秒级时间尺度上被捕捉。',
      axis: '观察位置',
      productLabel: '飞行时间实时在线监测质谱仪',
      productSlug: 'ptr-tof-ms-6500-vocs',
    },
    {
      tab: '在线监测',
      titleTop: '回到时间轴，',
      titleSub: '追踪连续工况波动',
      desc: '在连续曲线中定位工况变化的时刻。把时间戳、设备运行状态和采集记录放在同一套中台，便于工程复核与预警。',
      axis: '时间进度',
      productLabel: '设备数据管理平台',
      productSlug: 'device-data-platform',
    },
  ],
  en: [
    {
      tab: 'Spectroscopy',
      titleTop: 'One beam of light,',
      titleSub: 'reading molecular differences',
      desc: 'Move the cursor across spectral bands to compare relative responses. Field screening combines sample conditioning, calibration and library matching.',
      axis: 'Spectral band',
      productLabel: 'EFD-F Portable Raman Spectrometer',
      productSlug: 'efd-f',
    },
    {
      tab: 'Mass spectrometry',
      titleTop: 'Resolving peaks,',
      titleSub: 'capturing trace volatiles',
      desc: 'Scrub along the axis to inspect sharp mass-to-charge peaks. Direct-inlet TOF-MS tracks pptv-level gas fluctuations within seconds.',
      axis: 'Mass position',
      productLabel: 'PTR-TOF MS 6500 VOCs Online Analyser',
      productSlug: 'ptr-tof-ms-6500-vocs',
    },
    {
      tab: 'Online monitoring',
      titleTop: 'Back on the timeline,',
      titleSub: 'following process shifts',
      desc: 'Locate process transitions along a continuous trend line. Linking timestamps, instrument status and readings streamlines engineering review.',
      axis: 'Timeline',
      productLabel: 'Equipment Data Management Platform',
      productSlug: 'device-data-platform',
    },
  ],
}

const PEAK_SETS: readonly (readonly (readonly [number, number, number])[])[] = [
  [
    [0.18, 0.067, 0.26],
    [0.43, 0.037, 0.81],
    [0.59, 0.06, 0.27],
    [0.78, 0.047, 0.5],
  ],
  [
    [0.15, 0.008, 0.29],
    [0.23, 0.003, 0.38],
    [0.34, 0.005, 0.16],
    [0.43, 0.004, 0.78],
    [0.47, 0.004, 0.36],
    [0.56, 0.004, 0.27],
    [0.63, 0.005, 0.6],
    [0.77, 0.005, 0.26],
    [0.82, 0.004, 0.41],
  ],
  [
    [0.21, 0.15, 0.25],
    [0.43, 0.06, 0.45],
    [0.48, 0.14, 0.27],
    [0.8, 0.08, 0.35],
  ],
]

function computeSignal(x: number, kind: number, z = 0) {
  let sum = 0.045 + 0.013 * Math.sin(33 * x + z) + 0.011 * Math.cos(61 * x - z)
  for (const [m, s, h] of PEAK_SETS[kind]) {
    sum += h * Math.exp(-0.5 * ((x - m) / s) ** 2)
  }
  return sum
}

function buildRidgePaths(kind: number) {
  return Array.from({ length: 24 }, (_, i) => {
    const shift = 23 - i
    const d = Array.from({ length: 241 }, (_, j) => {
      const x = j / 240
      const px = (38 + x * 585 + shift * 3.8).toFixed(1)
      const py = (
        348 -
        shift * 5.1 -
        computeSignal(x + Math.sin(shift / 14) * 0.036, kind, shift * 0.28) * 232 * (1 - 0.01 * shift)
      ).toFixed(1)
      return `${j ? 'L' : 'M'}${px} ${py}`
    }).join('')
    return {
      key: i,
      d,
      width: shift === 0 ? 3.2 : 1,
      opacity: Number((0.2 + (0.8 * i) / 23).toFixed(2)),
    }
  })
}

export function ResearchSpectrumStage({ locale }: { locale: Locale }) {
  const en = locale === 'en'
  const [lab, setLab] = useState(0)
  const [cursor, setCursor] = useState(43)

  const current = LAB_FIELDS[locale][lab]
  const t = cursor / 100
  const probeX = 38 + t * 585
  const respVal = computeSignal(t, lab)
  const probeY = 348 - 232 * respVal
  const paths = buildRidgePaths(lab)

  return (
    <section className="research-spectrum" aria-label={en ? 'Interactive analytical signal demonstration' : '分析信号交互示意'}>
      <div className="container research-spectrum__grid">
        <div className="research-spectrum__copy">
          <div className="research-spectrum__eyebrow">
            <i />
            {en ? 'ANALYTICAL PRINCIPLES' : '核心检测原理演示'}
          </div>
          <div className="research-spectrum__tabs" role="group" aria-label={en ? 'Analytical method' : '切换检测技术方向'}>
            {LAB_FIELDS[locale].map((item, idx) => (
              <button
                key={item.tab}
                type="button"
                aria-pressed={lab === idx}
                onClick={() => setLab(idx)}
              >
                {item.tab}
              </button>
            ))}
          </div>
          <h2>
            {current.titleTop}
            <span>{current.titleSub}</span>
          </h2>
          <p>{current.desc}</p>
          <Link className="research-spectrum__link" href={localeHref(`/products/${current.productSlug}`, locale)}>
            {current.productLabel} <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="research-spectrum__chart">
          <div className="research-spectrum__head">
            <span>{en ? `Signal diagram / ${current.tab}` : `信号示意 / ${current.tab}`}</span>
            <span>
              {en ? 'Relative response ' : '相对响应 '}
              <b>{respVal.toFixed(2)}</b>
            </span>
          </div>
          <svg viewBox="0 0 730 390" role="img" aria-label={en ? `${current.tab} waveform` : `${current.tab}谱峰曲线`}>
            <defs>
              <linearGradient id="zhz-spec-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#35a7e8" />
                <stop offset="52%" stopColor="#72f3d6" />
                <stop offset="100%" stopColor="#46b9ea" />
              </linearGradient>
              <linearGradient id="zhz-spec-beam" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#89f6dc" stopOpacity="0.08" />
                <stop offset="65%" stopColor="#89f6dc" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#89f6dc" stopOpacity="0.16" />
              </linearGradient>
            </defs>
            {[0, 20, 40, 60, 80, 100].map(mark => {
              const gx = 38 + (mark / 100) * 585
              return (
                <g key={mark}>
                  <line x1={gx} y1="350" x2={gx} y2="356" stroke="#5c8cb0" strokeWidth="1" />
                  <text x={gx} y="374" fill="#8fb3cf" fontSize="12" textAnchor="middle" fontFamily="Consolas, monospace">
                    {mark}
                  </text>
                </g>
              )
            })}
            <line x1="38" y1="350" x2="623" y2="350" stroke="#3c6788" strokeWidth="1" />
            {paths.map(p => (
              <path
                key={p.key}
                d={p.d}
                fill="none"
                stroke="url(#zhz-spec-line)"
                strokeWidth={p.width}
                opacity={p.opacity}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            <path d={`M${probeX.toFixed(1)} 44V350`} stroke="url(#zhz-spec-beam)" strokeWidth="1.6" strokeDasharray="4 3" />
            <circle cx={probeX} cy={probeY} r="9" fill="#72f3d6" opacity="0.24" />
            <circle cx={probeX} cy={probeY} r="4.5" fill="#ffffff" stroke="#52e8c6" strokeWidth="2.2" />
          </svg>
          <label className="research-spectrum__scrub">
            <span>{current.axis}</span>
            <input
              type="range"
              aria-label={current.axis}
              min={0}
              max={100}
              value={cursor}
              onChange={e => setCursor(Number(e.target.value))}
            />
            <b>{cursor}%</b>
          </label>
          <small className="research-spectrum__note">
            {en
              ? 'Drag the slider to inspect peak shapes · Simulated waveform, not measured instrument performance'
              : '拖动游标观察峰形 · 模拟数据，不代表设备实测性能'}
          </small>
        </div>
      </div>
    </section>
  )
}
