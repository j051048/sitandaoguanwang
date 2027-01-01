'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { InquiryForm } from '@/components/inquiry-form'

export type HomeSdCatalogItem = {
  slug: string
  title: string
  date?: string | null
  publishedDate?: string | null
  category?: string | null
  groupSlug?: string | null
}

export type HomeSdCatalog = {
  products: HomeSdCatalogItem[]
  solutions: HomeSdCatalogItem[]
  cases: HomeSdCatalogItem[]
  articles: HomeSdCatalogItem[]
}

type HomeSdProps = {
  phone: string
  salesPhone: string
  email: string
  available: boolean
  catalog: HomeSdCatalog
}

type DetailKind = 'product' | 'case'
type DetailSpec = {
  kind: DetailKind
  cat: string
  title: string
  intro: string
  sub: string
  facts: string[]
  tags: string[]
  source: string
  image: string
  imageAlt: string
  fit: 'cover' | 'contain'
  href: string
  officialLabel: string
  consultLabel: string
}

type ProductSeed = {
  key: string
  category: 'marine' | 'food'
  idx: string
  cardCat: string
  title: string
  spec: string
  tag: string
  image: string
  imageAlt: string
  width: number
  height: number
  fit: 'cover' | 'contain'
  imagePos?: string
  detail: DetailSpec
}

type CaseSeed = {
  key: string
  image: string
  imageAlt: string
  width: number
  height: number
  catLabel: string
  date: string
  title: string
  desc: string
  detail: DetailSpec
}

const PRODUCT_INFO_NOTE = '产品信息依据斯坦道官网公开资料整理；具体参数与配置请以官方资料及技术顾问说明为准。'
const CASE_INFO_NOTE = '项目信息依据斯坦道官网公开内容整理；完整项目资料请联系销售顾问。'

const SOLUTIONS = [
  {
    num: '01',
    title: '海洋生态与防灾减灾',
    desc: '以生态预警浮标、潮位站与剖面监测系统，构建从近岸到外海的长期连续观测网络，为海洋生态保护与防灾减灾提供一线数据。',
    kicker: '海洋监测与观测',
    caps: ['海洋生态预警监测浮标', '海上平台防灾减灾综合观测', '多功能潮位站综合观测'],
    image: '/spaq/home/solution-ocean.webp',
    alt: '近岸海域中的黄色海洋生态监测浮标',
    width: 882,
    height: 662,
    pos: '68% 50%',
    href: '/solutions/338',
  },
  {
    num: '02',
    title: '海水养殖数字化',
    desc: '面向渔排、网箱与养殖尾水，把原位水质监测与数字化管理带入养殖现场，让投喂、增氧与尾水排放都有数据可依。',
    kicker: '海水养殖监测',
    caps: ['渔排基剖面监测', '数字水产养殖过程健康监测', '养殖尾水在线监测'],
    image: '/spaq/home/solution-aqua.webp',
    alt: '海水养殖区的圆形网箱航拍',
    width: 1200,
    height: 900,
    pos: '50% 50%',
    href: '/solutions/389',
  },
  {
    num: '03',
    title: '水源地与湖库生态',
    desc: '覆盖饮用水源地、湖库与入河排口，以浮标、浮船站与在线监测系统，全天候守护从源头到水龙头的水质安全。',
    kicker: '地表水监测',
    caps: ['饮用水源水质安全监测预警', '湖库生态健康预警监测', '入河排口自动监测'],
    image: '/spaq/home/solution-water.webp',
    alt: '湖库水面上的黄色监测浮标',
    width: 1125,
    height: 1500,
    pos: '50% 45%',
    href: '/solutions/386',
  },
  {
    num: '04',
    title: '食品安全智慧管理',
    desc: '从农贸市场到校园食堂，把快速检测设备、智慧管理与日常监管连接起来，为一线食品安全管理提供及时、可视的数据依据。',
    kicker: '食品安全检测与智慧管理',
    caps: ['农贸市场食品安全快检', '校园食堂智慧管理', '食用农产品快速检测'],
    image: '/spaq/home/solution-food.webp',
    alt: '农贸市场内的食品安全检测室',
    width: 1400,
    height: 1050,
    pos: '56% 50%',
    href: '/solutions/362',
  },
]

const PRODUCT_SEEDS: ProductSeed[] = [
  {
    key: '422',
    category: 'marine',
    idx: '01',
    cardCat: '海洋监测 / 走航与实验室分析',
    title: '走航式（实验室）海水营养盐自动分析仪',
    spec: 'iSEA 系列 · 流动序批式技术（FBA）· 纳摩尔级浓度测量',
    tag: '营养盐 · 走航监测',
    image: '/spaq/home/product-isea.webp',
    imageAlt: 'iSEA 走航式海水营养盐自动分析仪',
    width: 1200,
    height: 751,
    fit: 'contain',
    detail: {
      kind: 'product',
      cat: '产品中心 / 走航与实验室分析',
      title: '走航式（实验室）海水营养盐自动分析仪',
      intro:
        'iSEA 系列走航式（实验室）海水营养盐自动分析仪，系厦门斯坦道科学仪器与厦门大学产学研成果转化。可实现海水中痕量—常量营养盐参数的实验室或船载监测分析：基于经典分光光度法和流动序批式技术（FBA），结合高精度注射泵实现纳摩尔级别浓度准确测量，是模块化和集成一体式的全自动化学分析仪器。已在国内外多个航次的走航监测及水质监测站连续监测应用。',
      sub: 'KEY FACTS',
      facts: [
        '基于经典分光光度法与流动序批式技术（FBA）',
        '高精度注射泵，支持纳摩尔级浓度准确测量',
        '模块化、一体化设计，适用于实验室与船载走航监测',
      ],
      tags: ['海水营养盐', '走航监测', '船载 / 实验室'],
      source: PRODUCT_INFO_NOTE,
      image: '/spaq/home/product-isea.webp',
      imageAlt: 'iSEA 走航式海水营养盐自动分析仪',
      fit: 'contain',
      href: '/products/422',
      officialLabel: '查看完整产品页',
      consultLabel: '咨询该产品',
    },
  },
  {
    key: '42',
    category: 'marine',
    idx: '02',
    cardCat: '海洋监测 / 原位分析',
    title: '海水原位多参数分析仪',
    spec: '溶解氧、温度、pH、盐度、浊度、叶绿素 a、蓝绿藻等参数',
    tag: '水质多参数',
    image: '/spaq/home/product-multi.webp',
    imageAlt: '工程师在浮标上布放原位多参数监测仪器',
    width: 1200,
    height: 900,
    fit: 'cover',
    imagePos: '56% 50%',
    detail: {
      kind: 'product',
      cat: '产品中心 / 原位海洋监测',
      title: '海水原位多参数分析仪',
      intro:
        '海水原位多参数分析仪于 2012 年在转化厦门大学 863 项目的基础上自主研发，经过多次升级迭代，产品稳定可靠，已在国内多个海域广泛应用。产品基于光学、电化学、纳米材料学等原理，适用于海洋生态环境的长期原位稳定监测，可监测溶解氧、温度、pH、盐度、浊度、叶绿素 a、蓝绿藻等多个参数。',
      sub: 'KEY FACTS',
      facts: [
        '可监测溶解氧、温度、pH、盐度、浊度等常规参数',
        '同时支持叶绿素 a、蓝绿藻等生态指标',
        '面向海洋生态环境的长期原位稳定监测',
      ],
      tags: ['溶解氧', 'pH / 盐度', '叶绿素 a / 蓝绿藻'],
      source: PRODUCT_INFO_NOTE,
      image: '/spaq/home/product-multi.webp',
      imageAlt: '工程师在浮标上布放原位多参数监测仪器',
      fit: 'cover',
      href: '/products/42',
      officialLabel: '查看完整产品页',
      consultLabel: '咨询该产品',
    },
  },
  {
    key: '45',
    category: 'marine',
    idx: '03',
    cardCat: '海洋监测 / 原位分析',
    title: '海水原位营养盐分析仪',
    spec: '近海、入海口与海水养殖 · 无人值守原位在线监测',
    tag: '营养盐 · 赤潮预警',
    image: '/spaq/home/product-nutrients.webp',
    imageAlt: '手提取并布放海水原位营养盐分析仪',
    width: 1218,
    height: 1300,
    fit: 'cover',
    imagePos: '50% 42%',
    detail: {
      kind: 'product',
      cat: '产品中心 / 原位海洋监测',
      title: '海水原位营养盐分析仪',
      intro:
        '海水原位营养盐分析仪是一款用于监测近海、入海口、海水养殖等水体中水质营养盐浓度的在线监测设备。它可用于船载走航式监测，亦可集成于浮标、渔排基等系统，进行无人值守的原位在线监测，为水体富营养化研究、赤潮预警、养殖水体预警监测和环境变化监测提供数据支撑。',
      sub: 'KEY FACTS',
      facts: [
        '面向近海、入海口与海水养殖水体',
        '可船载走航，也可集成于浮标与渔排基',
        '适用于富营养化研究、赤潮预警与养殖水体预警',
      ],
      tags: ['营养盐', '赤潮预警', '原位在线'],
      source: PRODUCT_INFO_NOTE,
      image: '/spaq/home/product-nutrients.webp',
      imageAlt: '手提取并布放海水原位营养盐分析仪',
      fit: 'cover',
      href: '/products/45',
      officialLabel: '查看完整产品页',
      consultLabel: '咨询该产品',
    },
  },
  {
    key: '304',
    category: 'marine',
    idx: '04',
    cardCat: '海洋监测 / 浮标系统',
    title: '浮标监测系统',
    spec: '以浮标为载体，实现水质、水文、气象一体化在线监测',
    tag: '水质 · 水文 · 气象',
    image: '/spaq/home/product-buoy.webp',
    imageAlt: '水面上的浮标监测系统',
    width: 975,
    height: 1300,
    fit: 'cover',
    imagePos: '50% 46%',
    detail: {
      kind: 'product',
      cat: '产品中心 / 原位海洋监测',
      title: '浮标监测系统',
      intro:
        '浮标监测系统采用实时、原位在线自动监测技术及多参数集成技术，以浮标为载体，搭载多种传感器与仪器设备，实现水质、水文、气象一体化实时在线监测。数据通过无线网络传输至接收终端，可对海洋、湖泊、水库等水体进行长期监测与综合评价，并能在恶劣环境下长期、连续、全天候工作。',
      sub: 'KEY FACTS',
      facts: [
        '以浮标为载体，集成传感器与仪器设备',
        '支持 GPRS / CDMA / 北斗 / 4G 等方式无线传输',
        '适用于海洋、湖泊、水库的长期、连续、全天候监测',
      ],
      tags: ['水质', '水文', '气象'],
      source: PRODUCT_INFO_NOTE,
      image: '/spaq/home/product-buoy.webp',
      imageAlt: '水面上的浮标监测系统',
      fit: 'cover',
      href: '/products/304',
      officialLabel: '查看完整产品页',
      consultLabel: '咨询该产品',
    },
  },
  {
    key: '415',
    category: 'marine',
    idx: '05',
    cardCat: '海洋监测 / 海水养殖',
    title: '渔排基剖面监测系统',
    spec: '可安装于现有渔排或新建浮台，全天候、长期连续定点在线监测',
    tag: '渔排基 · 无人值守',
    image: '/spaq/home/product-raft.webp',
    imageAlt: '工作人员在海水养殖渔排上布设剖面监测设备',
    width: 294,
    height: 208,
    fit: 'contain',
    detail: {
      kind: 'product',
      cat: '产品中心 / 海水养殖监测',
      title: '渔排基剖面监测系统',
      intro:
        '渔排基剖面监测系统可安装在现有养殖渔排设施或新建浮台上，准确、稳定地对养殖水体各项参数进行全天候、长期连续定点无人值守在线监测，替换手工抽检方式，解决传统养殖过程中水质监测抽检频繁、数据间断、人力投入大等问题。',
      sub: 'KEY FACTS',
      facts: [
        '可安装在现有养殖渔排设施或新建浮台上',
        '全天候、长期连续、定点无人值守在线监测',
        '替换手工抽检，减少数据间断与人力投入',
      ],
      tags: ['渔排基', '剖面监测', '无人值守'],
      source: PRODUCT_INFO_NOTE,
      image: '/spaq/home/product-raft.webp',
      imageAlt: '工作人员在海水养殖渔排上布设剖面监测设备',
      fit: 'contain',
      href: '/products/415',
      officialLabel: '查看完整产品页',
      consultLabel: '咨询该产品',
    },
  },
  {
    key: '367',
    category: 'food',
    idx: '06',
    cardCat: '食品安全 / 快速检测',
    title: '食用农产品快速检测仪',
    spec: '一体化便携设计，内嵌数字化管理，面向现场快速检测',
    tag: '干式农残 · 胶体金免疫层析',
    image: '/spaq/home/product-food.webp',
    imageAlt: '食用农产品快速检测仪',
    width: 1100,
    height: 777,
    fit: 'contain',
    detail: {
      kind: 'product',
      cat: '产品中心 / 食品安全快速检测',
      title: '食用农产品快速检测仪',
      intro:
        '面向食用农产品质量安全快检场景的一体化便携设备，内嵌数字化管理，集成分光光度、干式农残、胶体金免疫层析、智能定位与无线通讯等模块，适用于农贸市场、食堂等现场快速检测场景。',
      sub: 'KEY FACTS',
      facts: [
        '集成分光光度、干式农残与胶体金免疫层析模块',
        '支持智能定位与无线通讯，内嵌数字化管理',
        '一体化便携设计，面向现场快速检测',
      ],
      tags: ['干式农残', '胶体金免疫层析', '数字化管理'],
      source: PRODUCT_INFO_NOTE,
      image: '/spaq/home/product-food.webp',
      imageAlt: '食用农产品快速检测仪',
      fit: 'contain',
      href: '/products/367',
      officialLabel: '查看完整产品页',
      consultLabel: '咨询该产品',
    },
  },
]

const CASE_FEATURE: CaseSeed = {
  key: '200',
  image: '/spaq/home/case-macau.webp',
  imageAlt: '黄色生态监测预警浮标在近岸海域运行',
  width: 1260,
  height: 700,
  catLabel: '海洋生态与防灾减灾',
  date: '2021.01',
  title: '澳门生态监测预警浮标',
  desc: '在珠江口海域布放生态监测预警浮标，长期、连续、实时监测海洋动态变化，为海洋灾害的监测与预警提供一线数据。',
  detail: {
    kind: 'case',
    cat: '项目速览 / 海洋生态与防灾减灾',
    title: '澳门生态监测预警浮标',
    intro:
      '在珠江口海域布放生态监测预警浮标，长期、连续、实时监测海洋动态变化，加强对海洋灾害的监测与预警能力，为海洋生态保护与防灾减灾提供一线数据支撑。',
    sub: 'PROJECT INFO',
    facts: ['项目时间：2021 年 1 月', '项目区域：珠江口海域', '方案类别：海洋生态预警监测浮标'],
    tags: ['生态监测预警浮标', '原位在线监测'],
    source: CASE_INFO_NOTE,
    image: '/spaq/home/case-macau.webp',
    imageAlt: '黄色生态监测预警浮标在近岸海域运行',
    fit: 'cover',
    href: '/cases/200',
    officialLabel: '查看完整项目页',
    consultLabel: '咨询同类方案',
  },
}

const CASE_SIDE: CaseSeed[] = [
  {
    key: '395',
    image: '/spaq/home/case-aqua.webp',
    imageAlt: '工作人员在海水养殖渔排上维护监测设备',
    width: 1200,
    height: 900,
    catLabel: '海洋生态与防灾减灾',
    date: '2023.11',
    title: '三沙湾渔排基防灾减灾剖面立体监测',
    desc: '面向三沙湾渔排养殖场景，布设渔排基防灾减灾剖面立体监测系统，对养殖水体剖面开展长期、连续、在线监测。',
    detail: {
      kind: 'case',
      cat: '项目速览 / 海洋生态与防灾减灾',
      title: '三沙湾渔排基防灾减灾剖面立体监测',
      intro:
        '面向三沙湾渔排养殖场景，将剖面立体监测系统布设于渔排基，实现对养殖水体多项参数的长期、连续、在线监测，为海洋灾害监测预警与渔业生产管理提供一线数据。',
      sub: 'PROJECT INFO',
      facts: ['项目时间：2023 年 11 月', '项目区域：三沙湾渔排养殖区', '方案类别：渔排基防灾减灾剖面立体监测'],
      tags: ['渔排基', '剖面监测', '防灾减灾'],
      source: CASE_INFO_NOTE,
      image: '/spaq/home/case-aqua.webp',
      imageAlt: '工作人员在海水养殖渔排上维护监测设备',
      fit: 'cover',
      href: '/cases/395',
      officialLabel: '查看完整项目页',
      consultLabel: '咨询同类方案',
    },
  },
  {
    key: '350',
    image: '/spaq/home/case-school.webp',
    imageAlt: '校园食堂配套的食品安全快速检测室',
    width: 1300,
    height: 975,
    catLabel: '食品安全智慧管理',
    date: '2022.11',
    title: '福建省校园食堂智慧管理项目',
    desc: '面向校园食堂食品安全场景，应用食品安全智慧管理系统，提升校园餐饮安全管理的数字化水平。',
    detail: {
      kind: 'case',
      cat: '项目速览 / 食品安全智慧管理',
      title: '福建省校园食堂智慧管理项目',
      intro:
        '面向校园食堂食品安全场景，应用食品安全智慧管理系统，提升校园餐饮安全管理的数字化水平，为师生饮食安全提供及时、可视的数据依据。',
      sub: 'PROJECT INFO',
      facts: ['项目时间：2022 年 11 月', '项目区域：福建', '方案类别：食品安全智慧管理'],
      tags: ['校园食堂', '食品安全', '智慧管理'],
      source: CASE_INFO_NOTE,
      image: '/spaq/home/case-school.webp',
      imageAlt: '校园食堂配套的食品安全快速检测室',
      fit: 'cover',
      href: '/cases/350',
      officialLabel: '查看完整项目页',
      consultLabel: '咨询同类方案',
    },
  },
]

const NEWS_LIST_SEEDS = [
  { key: '436', title: '“厦门造”科研仪器逐梦深蓝', date: '2025-08-21', tag: '媒体报道' },
  { key: '419', title: '十年磨一剑：海洋传感器自主创新', date: '2024-01-16', tag: '技术创新' },
  {
    key: '432',
    title: '厦门大学环境与生态学院师生领导赴我司开展访企拓岗专项活动',
    date: '2024-06-21',
    tag: '校企合作',
  },
]

const CAPABILITIES = [
  ['01', '感知层', 'SENSE', '原位传感器与多参数水质分析，让现场变化被准确采集。'],
  ['02', '装备层', 'INSTRUMENT', '走航分析仪、营养盐分析仪、浮标与在线监测系统。'],
  ['03', '平台层', 'PLATFORM', '数据采集、无线传输与预警管理，让数据形成判断。'],
  ['04', '服务层', 'SERVICE', '方案设计、现场部署与运行维护，覆盖项目全周期。'],
] as const

function motionOK() {
  return typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function digitsOf(value: string) {
  return value.replace(/[^\d+]/g, '')
}

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 11) return `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`
  return value
}

function formatDate(value: string | null | undefined, fallback: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? '')
  return match ? `${match[1]}.${match[2]}.${match[3]}` : fallback
}

function iconArrowRight(className?: string) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function iconArrowUpRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M4 12 12 4M5.5 4H12v6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function iconClose() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
      <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function Eyebrow({ num, en, cn }: { num: string; en: string; cn: string }) {
  return (
    <p className="sd-eyebrow">
      <span className="sd-eyebrow__num">{num}</span>
      <span className="sd-eyebrow__line" />
      <span>{en}</span>
      <span className="sd-eyebrow__cn">{cn}</span>
    </p>
  )
}

function syncScrollLock() {
  document.body.classList.toggle('sd-locked', Boolean(document.querySelector('dialog[open]')))
}

export function HomeSd({ phone, salesPhone, email, available, catalog }: HomeSdProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)
  const suppressRestoreRef = useRef(false)
  const [activeSolution, setActiveSolution] = useState(0)
  const [filter, setFilter] = useState<'all' | 'marine' | 'food'>('all')
  const [detail, setDetail] = useState<DetailSpec | null>(null)
  const [consult, setConsult] = useState<{ subject: string; intent: 'product' | 'solution' } | null>(null)
  const [formVersion, setFormVersion] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const bySlug = useCallback(
    (items: HomeSdCatalogItem[], slug: string) => items.find(item => item.slug === slug),
    [],
  )

  const liveProductTitle = useCallback(
    (seed: ProductSeed) => bySlug(catalog.products, seed.key)?.title || seed.title,
    [bySlug, catalog.products],
  )
  const liveCaseTitle = useCallback(
    (seed: CaseSeed) => bySlug(catalog.cases, seed.key)?.title || seed.title,
    [bySlug, catalog.cases],
  )

  const products = useMemo(
    () =>
      PRODUCT_SEEDS.map(seed => ({
        ...seed,
        displayTitle: liveProductTitle(seed),
        detail: { ...seed.detail, title: liveProductTitle(seed) },
      })),
    [liveProductTitle],
  )

  const visibleProducts = useMemo(
    () => (filter === 'all' ? products : products.filter(product => product.category === filter)),
    [filter, products],
  )

  const marineCount = products.filter(product => product.category === 'marine').length
  const foodCount = products.filter(product => product.category === 'food').length

  /* Scroll reveal: only opt into the hidden state after hydration, and never hide content for reduced motion. */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (!motionOK() || !('IntersectionObserver' in window)) {
      items.forEach(item => item.classList.add('sd-is-visible'))
      return
    }
    root.classList.add('sd-js')
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('sd-is-visible')
          observer.unobserve(entry.target)
        })
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    )
    items.forEach(item => observer.observe(item))
    return () => {
      observer.disconnect()
      root.classList.remove('sd-js')
    }
  }, [])

  /* Keep page scroll contained while either native dialog is open. */
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleClose = () => {
      syncScrollLock()
      setDetail(null)
      if (!suppressRestoreRef.current) {
        const trigger = lastTriggerRef.current
        if (trigger?.isConnected) trigger.focus({ preventScroll: true })
      }
      suppressRestoreRef.current = false
      lastTriggerRef.current = null
    }
    const handleBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close()
    }
    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('click', handleBackdrop)
    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('click', handleBackdrop)
      document.body.classList.remove('sd-locked')
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!detail || !dialog || dialog.open) return
    dialog.showModal()
    syncScrollLock()
    dialog.querySelector<HTMLElement>('.sd-pd__scroll')?.scrollTo({ top: 0 })
    dialog.querySelector<HTMLElement>('.sd-pd__close')?.focus()
  }, [detail])

  const openDetail = (spec: DetailSpec, trigger: HTMLElement) => {
    lastTriggerRef.current = trigger
    setDetail(spec)
  }

  const selectSolution = (index: number, focus = false) => {
    const next = (index + SOLUTIONS.length) % SOLUTIONS.length
    setActiveSolution(next)
    if (focus) tabRefs.current[next]?.focus()
  }

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = index + 1
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = SOLUTIONS.length - 1
    else return
    event.preventDefault()
    selectSolution(next, true)
  }

  const clearConsult = () => {
    setConsult(null)
    setFormVersion(version => version + 1)
  }

  const consultFromDialog = () => {
    if (!detail) return
    const next = {
      subject: detail.title,
      intent: detail.kind === 'product' ? ('product' as const) : ('solution' as const),
    }
    suppressRestoreRef.current = true
    setConsult(next)
    setFormVersion(version => version + 1)
    const dialog = dialogRef.current
    if (dialog?.open) dialog.close()
    else setDetail(null)
    window.setTimeout(() => {
      document.getElementById('contact')?.scrollIntoView({
        behavior: motionOK() ? 'smooth' : 'auto',
        block: 'start',
      })
      window.setTimeout(
        () => document.getElementById('inquiry-name')?.focus({ preventScroll: true }),
        motionOK() ? 460 : 40,
      )
    }, 30)
  }

  const newsMap = catalog.articles
  const featureArticle = bySlug(newsMap, '434')
  const featureDate = formatDate(featureArticle?.date ?? featureArticle?.publishedDate, '2024.10.24')

  return (
    <div className="sd-home" ref={rootRef}>
      {/* ---------- Hero ---------- */}
      <section className="sd-hero" id="top" aria-labelledby="sd-hero-title">
        <div className="sd-hero__media" aria-hidden="true">
          <img src="/spaq/home/hero.webp" alt="" width={1776} height={992} fetchPriority="high" decoding="async" />
        </div>
        <div className="sd-hero__shade" aria-hidden="true" />
        <div className="sd-container sd-hero__inner">
          <div className="sd-hero__copy">
            <p className="sd-hero__eyebrow">海洋生态监测 · 食品安全快检</p>
            <h1 className="sd-hero__title" id="sd-hero-title">
              <span className="sd-line">
                <span>把监测站，</span>
              </span>
              <span className="sd-line">
                <span>建在海上。</span>
              </span>
            </h1>
            <p className="sd-hero__lead">
              从原位传感器、分析仪器到生态监测浮标，二十余年来，斯坦道专注把实验室里的准确，带到每一次潮汐与每一张餐桌之间。
            </p>
            <div className="sd-hero__actions">
              <a className="sd-btn sd-btn--primary" href="#solutions">
                查看解决方案
                {iconArrowRight()}
              </a>
              <a className="sd-btn sd-btn--ghost" href="#contact">
                联系技术顾问
              </a>
            </div>
            <ul className="sd-hero__proof" aria-label="企业资质">
              <li>
                <span className="sd-proof__k">国家级</span>
                <span className="sd-proof__v">专精特新“小巨人”企业</span>
              </li>
              <li>
                <span className="sd-proof__k">福建省</span>
                <span className="sd-proof__v">首台（套）重大技术装备</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="sd-hero__foot">
          <div className="sd-container sd-hero__foot-inner">
            <a className="sd-scroll-cue" href="#solutions">
              <span className="sd-scroll-cue__line" aria-hidden="true" />
              <span>向下探索</span>
            </a>
            <p className="sd-hero__credit">现场实拍 · 海水原位监测装备</p>
          </div>
        </div>
      </section>

      {/* ---------- 01 Solutions ---------- */}
      <section className="sd-section" id="solutions" aria-labelledby="sd-solutions-title">
        <div className="sd-container">
          <header className="sd-section-head" data-reveal>
            <Eyebrow num="01" en="SOLUTIONS" cn="解决方案" />
            <div className="sd-section-head__row">
              <h2 className="sd-h2" id="sd-solutions-title">
                从场景出发，
                <br />
                给出可落地的监测答案。
              </h2>
              <p className="sd-section-head__lead">
                不先谈仪器，而先理解现场：是近岸的一只浮标，是渔排上的一支探头，也是餐桌上的一份安心。四条业务线，一套陆海统筹的立体监测能力。
              </p>
            </div>
          </header>

          <div className="sd-solutions__grid" data-reveal>
            <div className="sd-sol-tabs" role="tablist" aria-label="解决方案方向" aria-orientation="vertical">
              {SOLUTIONS.map((solution, index) => {
                const selected = activeSolution === index
                return (
                  <button
                    key={solution.num}
                    ref={node => {
                      tabRefs.current[index] = node
                    }}
                    className="sd-sol-tab"
                    id={`sd-sol-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`sd-sol-panel-${index}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectSolution(index)}
                    onKeyDown={event => handleTabKeyDown(event, index)}
                  >
                    <span className="sd-sol-tab__head">
                      <span className="sd-sol-tab__num">{solution.num}</span>
                      <span>{solution.title}</span>
                      {iconArrowRight('sd-sol-tab__arrow')}
                    </span>
                    <span className="sd-sol-tab__desc">
                      <span>
                        <span className="sd-sol-tab__text">{solution.desc}</span>
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="sd-sol-stage">
              {SOLUTIONS.map((solution, index) => {
                const selected = activeSolution === index
                return (
                  <div
                    key={solution.num}
                    className={`sd-sol-panel${selected ? ' sd-is-active' : ''}`}
                    id={`sd-sol-panel-${index}`}
                    role="tabpanel"
                    aria-labelledby={`sd-sol-tab-${index}`}
                    aria-hidden={!selected}
                    inert={!selected}
                  >
                    <div className="sd-sol-panel__media">
                      <img
                        src={solution.image}
                        alt={solution.alt}
                        width={solution.width}
                        height={solution.height}
                        style={{ '--img-pos': solution.pos } as CSSProperties}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="sd-sol-panel__shade" aria-hidden="true" />
                    <div className="sd-sol-panel__content">
                      <p className="sd-sol-panel__kicker">{solution.kicker}</p>
                      <h3 className="sd-sol-panel__title">{solution.title}</h3>
                      <ul className="sd-sol-panel__caps">
                        {solution.caps.map(cap => (
                          <li key={cap}>{cap}</li>
                        ))}
                      </ul>
                      <Link className="sd-sol-panel__link" href={solution.href}>
                        探索方案
                        {iconArrowRight()}
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 02 Products ---------- */}
      <section
        className="sd-section sd-section--paper sd-section--line"
        id="products"
        aria-labelledby="sd-products-title"
      >
        <div className="sd-container">
          <header className="sd-section-head" data-reveal>
            <Eyebrow num="02" en="PRODUCTS" cn="产品中心" />
            <div className="sd-section-head__row">
              <h2 className="sd-h2" id="sd-products-title">
                让数据，从源头开始准确。
              </h2>
              <p className="sd-section-head__lead">
                从船载走航到原位在线，从一片海域到一张餐桌，斯坦道把传感器、分析仪器与系统平台组合成可持续运行的监测能力。
              </p>
            </div>
          </header>

          <div className="sd-products__bar" data-reveal>
            <div className="sd-filter-group" role="group" aria-label="按产品方向筛选">
              <button
                className="sd-filter"
                type="button"
                aria-pressed={filter === 'all'}
                onClick={() => setFilter('all')}
              >
                全部 <sup>{products.length}</sup>
              </button>
              <button
                className="sd-filter"
                type="button"
                aria-pressed={filter === 'marine'}
                onClick={() => setFilter('marine')}
              >
                海洋监测 <sup>{marineCount}</sup>
              </button>
              <button
                className="sd-filter"
                type="button"
                aria-pressed={filter === 'food'}
                onClick={() => setFilter('food')}
              >
                食品安全 <sup>{foodCount}</sup>
              </button>
            </div>
            <p className="sd-products__count" aria-live="polite">
              显示 <strong>{visibleProducts.length}</strong> / {products.length} 款代表产品
            </p>
          </div>

          <div className="sd-product-grid">
            {visibleProducts.map(product => (
              <article
                key={product.key}
                className="sd-product sd-is-shown"
                data-category={product.category}
              >
                <span className="sd-product__meta">
                  <span className="sd-product__cat">{product.cardCat}</span>
                  <span className="sd-product__idx">{product.idx}</span>
                </span>
                <div className="sd-product__media">
                  <img
                    className={product.fit === 'contain' ? 'sd-fit-contain' : 'sd-fit-cover'}
                    src={product.image}
                    alt={product.imageAlt}
                    width={product.width}
                    height={product.height}
                    style={product.imagePos ? { objectPosition: product.imagePos } : undefined}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <h3 className="sd-product__title">{product.displayTitle}</h3>
                <p className="sd-product__spec">{product.spec}</p>
                <div className="sd-product__foot">
                  <span className="sd-product__tag">{product.tag}</span>
                  <span className="sd-product__more">
                    查看详情 {iconArrowRight()}
                  </span>
                </div>
                <button
                  className="sd-product__hit"
                  type="button"
                  aria-label={`查看${product.displayTitle}详情`}
                  onClick={event => openDetail(product.detail, event.currentTarget)}
                />
              </article>
            ))}
          </div>

          <div className="sd-products__note" data-reveal>
            <p>以上为 6 款代表性产品，完整产品线包括走航分析、原位监测、浮标系统与食品安全快检仪器。</p>
            <Link className="sd-text-link" href="/products">
              查看全部产品
              {iconArrowUpRight()}
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- 03 Cases ---------- */}
      <section className="sd-section" id="cases" aria-labelledby="sd-cases-title">
        <div className="sd-container">
          <header className="sd-section-head" data-reveal>
            <Eyebrow num="03" en="FIELD PROVEN" cn="典型案例" />
            <div className="sd-section-head__row">
              <h2 className="sd-h2" id="sd-cases-title">
                在现场，验证可靠。
              </h2>
              <p className="sd-section-head__lead">
                从珠江口到校园食堂，每一个项目都从真实场景开始。长期、连续、稳定地运行，是斯坦道对“可靠”最朴素的定义。
              </p>
            </div>
          </header>

          <div className="sd-cases__grid" data-reveal>
            <article className="sd-case-feature">
              <div className="sd-case-feature__media">
                <img
                  src={CASE_FEATURE.image}
                  alt={CASE_FEATURE.imageAlt}
                  width={CASE_FEATURE.width}
                  height={CASE_FEATURE.height}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="sd-case-feature__no" aria-hidden="true">
                CASE 01
              </span>
              <div className="sd-case-feature__content">
                <p className="sd-case-feature__tag">{CASE_FEATURE.catLabel}</p>
                <h3 className="sd-case-feature__title">{liveCaseTitle(CASE_FEATURE)}</h3>
                <p className="sd-case-feature__desc">{CASE_FEATURE.desc}</p>
                <div className="sd-case-feature__bottom">
                  <div className="sd-case-feature__meta">
                    <span>2021.01</span>
                    <span>珠江口海域</span>
                    <span>生态监测预警浮标</span>
                  </div>
                  <span className="sd-case-feature__more">
                    查看项目速览 {iconArrowRight()}
                  </span>
                </div>
              </div>
              <button
                className="sd-case-hit"
                type="button"
                aria-label={`查看${liveCaseTitle(CASE_FEATURE)}项目速览`}
                onClick={event =>
                  openDetail({ ...CASE_FEATURE.detail, title: liveCaseTitle(CASE_FEATURE) }, event.currentTarget)
                }
              />
            </article>

            <div className="sd-case-side">
              {CASE_SIDE.map(item => {
                const title = liveCaseTitle(item)
                return (
                  <article className="sd-case-card" key={item.key}>
                    <div className="sd-case-card__media">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="sd-case-card__content">
                      <p className="sd-case-card__meta">
                        <span className="sd-case-card__cat">{item.catLabel}</span>
                        <span className="sd-case-card__dot" aria-hidden="true" />
                        <span>{item.date}</span>
                      </p>
                      <h3 className="sd-case-card__title">{title}</h3>
                      <p className="sd-case-card__desc">{item.desc}</p>
                      <span className="sd-case-card__more">
                        项目速览 {iconArrowRight()}
                      </span>
                    </div>
                    <button
                      className="sd-case-hit"
                      type="button"
                      aria-label={`查看${title}项目速览`}
                      onClick={event => openDetail({ ...item.detail, title }, event.currentTarget)}
                    />
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 04 About ---------- */}
      <section className="sd-about" id="about" aria-labelledby="sd-about-title">
        <div className="sd-container sd-about__grid">
          <div data-reveal>
            <Eyebrow num="04" en="ABOUT" cn="关于斯坦道" />
            <h2 className="sd-about__title" id="sd-about-title">
              二十余年，
              <br />
              把水质监测做深做透。
            </h2>
            <div className="sd-about__body">
              <p>
                厦门斯坦道科学仪器股份有限公司成立于 2002 年，长期聚焦水质监测领域，围绕
                <strong>海洋生态监测</strong>与<strong>食品安全快检</strong>两大方向，持续投入自主研发与产学研合作。
              </p>
              <p>
                从原位传感器、分析仪器到生态监测浮标与智慧管理系统，斯坦道面向自然资源、生态环境、海洋渔业等场景，提供从方案设计、装备部署到运行维护的长期支持。
              </p>
            </div>
            <div className="sd-about__stats">
              <div className="sd-stat">
                <div className="sd-stat__value">
                  <span className="sd-num">2002</span>
                  <small>年</small>
                </div>
                <p className="sd-stat__label">创立于厦门，深耕水质监测领域</p>
              </div>
              <div className="sd-stat">
                <div className="sd-stat__value">
                  <span className="sd-num">2</span>
                  <small>大领域</small>
                </div>
                <p className="sd-stat__label">海洋生态监测 · 食品安全快检</p>
              </div>
              <div className="sd-stat">
                <div className="sd-stat__value">国家级</div>
                <p className="sd-stat__label">专精特新“小巨人”企业</p>
              </div>
              <div className="sd-stat">
                <div className="sd-stat__value">省级</div>
                <p className="sd-stat__label">首台（套）重大技术装备 · 2023</p>
              </div>
            </div>
          </div>

          <aside className="sd-cap-panel" aria-labelledby="sd-cap-title" data-reveal>
            <svg className="sd-cap-panel__waves" viewBox="0 0 440 360" fill="none" aria-hidden="true">
              <path d="M-20 310 C 40 245, 100 350, 175 285 S 310 220, 470 275" stroke="#48baf8" strokeOpacity=".26" strokeWidth="1.2" />
              <path d="M-20 288 C 45 222, 105 326, 180 262 S 315 197, 475 252" stroke="#48baf8" strokeOpacity=".2" strokeWidth="1.2" />
              <path d="M-20 266 C 50 200, 110 303, 185 239 S 320 174, 480 229" stroke="#48baf8" strokeOpacity=".15" strokeWidth="1.2" />
              <path d="M-20 244 C 55 178, 115 280, 190 216 S 325 151, 485 206" stroke="#48baf8" strokeOpacity=".11" strokeWidth="1.2" />
              <path d="M-20 222 C 60 156, 120 257, 195 193 S 330 128, 490 183" stroke="#48baf8" strokeOpacity=".08" strokeWidth="1.2" />
            </svg>
            <div className="sd-cap-panel__head">
              <div>
                <p>CAPABILITY CHAIN</p>
                <h3 id="sd-cap-title">陆海统筹的立体监测能力</h3>
              </div>
              <span className="sd-cap-panel__badge">从感知到决策</span>
            </div>
            <ol className="sd-cap-list">
              {CAPABILITIES.map(([num, title, en, text]) => (
                <li key={num}>
                  <span className="sd-cap-num">{num}</span>
                  <div>
                    <h4>{title}</h4>
                    <p>{text}</p>
                  </div>
                  <span className="sd-cap-en">{en}</span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>

      {/* ---------- 05 News ---------- */}
      <section className="sd-section" id="news" aria-labelledby="sd-news-title">
        <div className="sd-container">
          <header className="sd-section-head" data-reveal>
            <Eyebrow num="05" en="INSIGHTS" cn="新闻洞察" />
            <div className="sd-section-head__row">
              <h2 className="sd-h2" id="sd-news-title">
                来自研发一线与
                <br />
                项目现场的消息。
              </h2>
              <div className="sd-section-head__lead">
                <p className="sd-news-lead">
                  关于技术突破、产学研合作与落地进展，记录斯坦道在海洋监测与食品安全领域的每一步。
                </p>
                <Link className="sd-text-link" href="/insights">
                  查看全部新闻
                  {iconArrowUpRight()}
                </Link>
              </div>
            </div>
          </header>

          <div className="sd-news__grid">
            <div data-reveal>
              <Link
                className="sd-news-feature"
                href="/insights/434"
                aria-label="阅读新闻：校企合作助力技术创新 海洋监测仪器iSEA实现国产化"
              >
                <div className="sd-news-feature__media">
                  <img
                    src="/spaq/home/news-434.webp"
                    alt="校企合作签约仪式现场"
                    width={1300}
                    height={752}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <p className="sd-news-feature__meta">
                  <span className="sd-news-feature__cat">校企合作</span>
                  <time className="sd-news-feature__date" dateTime="2024-10-24">
                    {featureDate}
                  </time>
                  <span>官方新闻</span>
                </p>
                <h3 className="sd-news-feature__title">
                  校企合作助力技术创新 海洋监测仪器 iSEA 实现国产化
                </h3>
                <p className="sd-news-feature__excerpt">
                  斯坦道与厦门大学环境与生态学院、近海海洋环境科学国家重点实验室马剑教授团队签约合作，持续优化海洋藻类监测传感器与营养盐监测仪器。
                </p>
                <span className="sd-news-feature__more">
                  阅读官方新闻
                  {iconArrowUpRight()}
                </span>
              </Link>
            </div>

            <div className="sd-news-list" data-reveal style={{ '--reveal-delay': '120ms' } as CSSProperties}>
              <p className="sd-news-list__label">
                最新动态 <span>LATEST</span>
              </p>
              {NEWS_LIST_SEEDS.map(seed => {
                const article = bySlug(newsMap, seed.key)
                const title = article?.title || seed.title
                const date = formatDate(article?.date ?? article?.publishedDate, seed.date)
                return (
                  <Link
                    className="sd-news-item"
                    href={`/insights/${seed.key}`}
                    key={seed.key}
                    aria-label={`阅读新闻：${title}`}
                  >
                    <time className="sd-news-item__date" dateTime={date.replace(/\./g, '-')}>
                      <span>{date.slice(0, 4)}</span>
                      {date.slice(5)}
                    </time>
                    <div>
                      <h3 className="sd-news-item__title">{title}</h3>
                      <div className="sd-news-item__tags">
                        <span className="sd-news-item__tag">{seed.tag}</span>
                      </div>
                    </div>
                    <span className="sd-news-item__arrow" aria-hidden="true">
                      {iconArrowUpRight()}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 06 Contact ---------- */}
      <section className="sd-section sd-contact" id="contact" aria-labelledby="sd-contact-title">
        <div className="sd-container sd-contact__grid">
          <div data-reveal>
            <Eyebrow num="06" en="CONTACT" cn="联系顾问" />
            <h2 className="sd-h2" id="sd-contact-title">
              从你的现场出发，
              <br />
              聊聊监测方案。
            </h2>
            <p className="sd-contact__lead">
              告诉我们你关注的海域、水体或食品安全场景，斯坦道顾问将结合具体需求，协助梳理监测参数、部署方式与产品选型。
            </p>
            <div className="sd-contact-list">
              <div className="sd-contact-row">
                <p className="sd-contact-row__label">全国热线</p>
                <p className="sd-contact-row__value">
                  <a className="sd-contact-phone" href={`tel:${digitsOf(phone)}`}>
                    {phone}
                  </a>
                  <small>官方公开服务热线</small>
                </p>
              </div>
              <div className="sd-contact-row">
                <p className="sd-contact-row__label">销售热线</p>
                <p className="sd-contact-row__value">
                  <a className="sd-contact-sales" href={`tel:${digitsOf(salesPhone || phone)}`}>
                    {formatPhone(salesPhone || phone)}
                  </a>
                  <small>海洋监测浮标与仪器</small>
                </p>
              </div>
              <div className="sd-contact-row">
                <p className="sd-contact-row__label">公司地址</p>
                <p className="sd-contact-row__value">
                  厦门市思明区软件园二期
                  <br />
                  望海路 23 号
                </p>
              </div>
            </div>
            <p className="sd-contact__note">
              如需尽快沟通，可直接致电全国热线{' '}
              <a href={`tel:${digitsOf(phone)}`}>{phone}</a>，由顾问协助梳理需求。
            </p>
          </div>

          <div className="sd-contact-form-wrap" data-reveal>
            <div className="sd-form-head">
              <div>
                <h3>获取选型建议</h3>
                <p>填写基本信息，顾问将协助梳理选型方向。</p>
              </div>
              <span className="sd-form-badge">在线咨询</span>
            </div>
            <div
              className={`sd-form-intent${consult ? ' sd-is-visible' : ''}`}
              role="status"
              aria-live="polite"
            >
              {consult ? (
                <>
                  <span>
                    意向产品 / 方案：<strong>{consult.subject}</strong>
                  </span>
                  <button type="button" onClick={clearConsult} aria-label="清除意向产品">
                    清除
                  </button>
                </>
              ) : null}
            </div>
            <InquiryForm
              key={`${formVersion}-${consult?.intent ?? 'general'}`}
              subject={consult?.subject ?? ''}
              intent={consult?.intent ?? 'solution'}
              mode="general"
              locale="zh"
              phone={phone}
              email={email}
              available={available}
              sourcePage="/"
            />
          </div>
        </div>
      </section>

      {/* ---------- Detail slide-over (products & cases) ---------- */}
      <dialog className="sd-detail-dialog" ref={dialogRef} aria-labelledby="sd-pd-title">
        {detail ? (
          <div className="sd-pd" role="document">
            <button
              className="sd-pd__close"
              type="button"
              aria-label="关闭详情"
              onClick={() => dialogRef.current?.close()}
            >
              {iconClose()}
            </button>
            <div className="sd-pd__scroll" tabIndex={-1}>
              <div className="sd-pd__media">
                <img
                  className={detail.fit === 'contain' ? 'sd-fit-contain' : 'sd-fit-cover'}
                  src={detail.image}
                  alt={detail.imageAlt}
                  width={1200}
                  height={800}
                />
              </div>
              <div className="sd-pd__body">
                <p className="sd-pd__cat">{detail.cat}</p>
                <h2 className="sd-pd__title" id="sd-pd-title">
                  {detail.title}
                </h2>
                <p className="sd-pd__intro">{detail.intro}</p>
                <p className="sd-pd__sub">{detail.sub}</p>
                <ul className="sd-pd__facts">
                  {detail.facts.map(fact => (
                    <li key={fact}>{fact}</li>
                  ))}
                </ul>
                <ul className="sd-pd__tags">
                  {detail.tags.map(tag => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <p className="sd-pd__source">{detail.source}</p>
              </div>
            </div>
            <div className="sd-pd__foot">
              <Link className="sd-pd__official" href={detail.href}>
                {detail.officialLabel}
                {iconArrowUpRight()}
              </Link>
              <button className="sd-btn sd-btn--primary sd-pd__consult" type="button" onClick={consultFromDialog}>
                {detail.consultLabel}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  )
}
