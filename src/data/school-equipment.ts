import type { Locale } from '@/lib/i18n'

type Copy = Record<Locale, string>

export type SchoolEquipmentItem = {
  id: string
  image: string | null
  zh: string
  en: string
  use: string
  useEn: string
}

/**
 * 校园食堂六类设备的唯一文案来源：首页、方案页、产品中心侧栏都从这里取，
 * 避免同一设备在不同页面写法不一致。图片只写文件名，路径在组件里拼。
 */
export const schoolEquipment: SchoolEquipmentItem[] = [
  {
    id: 'morning',
    image: 'school-staff-check',
    zh: '智能晨检仪',
    en: 'Staff check-in terminal',
    use: '开工前采集晨检记录，关联人员档案，提醒工作人员复核异常。',
    useEn: 'Record pre-shift checks against staff profiles and flag exceptions for review.',
  },
  {
    id: 'test',
    image: null,
    zh: '校园快检设备',
    en: 'Rapid testing instrument',
    use: '按学校需要配置食品安全快检设备；检测任务从平台下发，结果回传批次记录。',
    useEn: 'Configure a food testing instrument as needed; tasks are issued from the platform and results return to the batch record.',
  },
  {
    id: 'kitchen',
    image: 'school-edge-unit',
    zh: '后厨 AI 边缘计算盒',
    en: 'Kitchen video processor',
    use: '连接后厨摄像头，辅助发现着装、区域闯入等情况，由负责人复核处理。',
    useEn: 'Connect kitchen cameras and review alerts about workwear or restricted areas.',
  },
  {
    id: 'sample',
    image: 'school-sample-station',
    zh: 'AI 智能留样仪',
    en: 'AI sample station',
    use: '按餐次称重、拍照、打印标签，配合留样柜记录入柜和到期消样。',
    useEn: 'Weigh and label meal samples, then trace cabinet storage and disposal.',
  },
  {
    id: 'cabinet',
    image: 'school-sample-cabinet',
    zh: '智能留样柜',
    en: 'Sample storage cabinet',
    use: '双门分区存储，记录开关门和柜内温度，异常时提醒负责人复核。',
    useEn: 'Monitor cabinet temperature and door events, and flag exceptions for review.',
  },
  {
    id: 'sensor',
    image: null,
    zh: '温湿度与巡更',
    en: 'Sensors and patrol',
    use: '温湿度传感器、巡更点与巡更棒按食堂点位配置；先确定点位、路线和异常处置人。',
    useEn: 'Configure sensors, checkpoints and patrol devices by site; agree points, routes and exception owners first.',
  },
]

export function schoolEquipmentCopy(item: SchoolEquipmentItem, locale: Locale) {
  return { name: locale === 'en' ? item.en : item.zh, use: locale === 'en' ? item.useEn : item.use }
}

export type SchoolSampleOption = {
  image: string
  title: Copy
  fit: Copy
  body: Copy
}

/** 留样三种配置的唯一来源（方案页选型区），咨询链接由组件生成。 */
export const schoolSampleOptions: SchoolSampleOption[] = [
  {
    image: 'cabinet.png',
    title: { zh: '智能留样柜', en: 'Smart sample cabinet' },
    fit: { zh: '已有称重和打签设备', en: 'Weighing and labels already in place' },
    body: {
      zh: '双门柜分区冷藏，按权限开门，记录开关门事件和柜内温度。选型时核对每天餐次、样品盒尺寸和分格数量。',
      en: 'Store samples in separate compartments with controlled access, door logs and temperature monitoring. Check meal volumes and container dimensions.',
    },
  },
  {
    image: 'station.jpg',
    title: { zh: 'AI 智能留样仪', en: 'AI sample station' },
    fit: { zh: '已有适用的冷藏柜', en: 'Refrigerated storage already available' },
    body: {
      zh: '辅助识别菜品，称重后按设定条件打印标签，记录重量、人员和时间。先确认现有柜体的扫码与台账对接方式。',
      en: 'Assist dish identification, weigh samples and print labels with weight, operator and time. Check how labels and logs connect to your cabinet.',
    },
  },
  {
    image: 'combined.png',
    title: { zh: '留样柜与留样仪二合一', en: 'Combined cabinet and station' },
    fit: { zh: '新建或整体改造留样区', en: 'New or refurbished kitchens' },
    body: {
      zh: '副柜完成识别、称重和打签，主柜负责分区冷藏。按场地核对摆放尺寸、开门空间、电源与联网条件。',
      en: 'Weigh and label at the side station, then store in the main cabinet. Check floor space, door clearance, power and connectivity.',
    },
  },
]
