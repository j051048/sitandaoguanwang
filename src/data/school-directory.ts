import type { Locale } from '@/lib/i18n'

export type SchoolDirectoryGroup = {
  key: string
  label: string
  name: string
  items: string
  list: string
}

/** 校园食堂配套设备目录；搜索入口与方案页共用同一份五组文案。 */
export const schoolDirectoryGroups: SchoolDirectoryGroup[] = [
  {
    key: 'access',
    label: '人员准入',
    name: 'Staff access',
    items: '智能晨检仪、智能门禁',
    list: 'Pre-shift screening terminal and access control',
  },
  {
    key: 'receiving',
    label: '收货与仓储',
    name: 'Receiving and storage',
    items: 'AI 可视溯源收货秤、物联中继网关、挡鼠板传感器',
    list: 'Receiving scale with visual identification, IoT relay and rodent barrier sensor',
  },
  {
    key: 'testing',
    label: '食品快检与留样',
    name: 'Testing and retention',
    items: '食堂食品安全快速检测仪、ATP 检测仪、智能留样柜、AI 智能留样仪。快检前处理可配高速离心机、数显恒温水浴或金属浴、涡旋混匀仪、精密电子天平、微量移液器套装、超声波清洗机、样品粉碎均质机和试剂样品冷藏柜。',
    list: 'Food testing instrument, ATP meter, sample cabinet and AI sample station. Preparation options include a centrifuge, water or dry bath, vortex mixer, balance, pipette set, ultrasonic cleaner, homogeniser and reagent refrigerator.',
  },
  {
    key: 'kitchen',
    label: '后厨监管与公示',
    name: 'Kitchen oversight',
    items: 'AI 行为分析盒、违规抓拍预警播放器、食安数字大屏电视盒子',
    list: 'Video analytics unit, voice alert player and display controller',
  },
  {
    key: 'environment',
    label: '环境与安全',
    name: 'Environmental monitoring',
    items: '动火离人报警装置、智能燃气监测器、智能烟感监测器、传感器数据采集仪、多功能室内环境检测仪',
    list: 'Unattended cooking alarm, gas and smoke monitors, sensor data logger and indoor environment monitor',
  },
]

export function schoolDirectoryGroupText(group: SchoolDirectoryGroup, locale: Locale) {
  return locale === 'en' ? { name: group.name, text: group.list } : { name: group.label, text: group.items }
}
