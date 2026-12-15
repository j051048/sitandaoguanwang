export type InquiryLike = {
  createdAt?: string | null
  firstContactedAt?: string | null
  followUpAt?: string | null
  mode?: string | null
  status?: string | null
  sourcePage?: string | null
}

export type AdminMetrics = {
  today: number
  thisMonth: number
  pending: number
  following: number
  done: number
  byMode: { mode: string; count: number }[]
  bySource: { source: string; count: number }[]
  averageFirstFollowHours: number | null
}

const CHINA_OFFSET_MS = 8 * 60 * 60 * 1000

/** Beijing is UTC+8 with no daylight saving, so a fixed offset is exact. */
function chinaParts(now: Date) {
  const shifted = new Date(now.getTime() + CHINA_OFFSET_MS)
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    date: shifted.getUTCDate(),
  }
}

function startOfChinaDay(now: Date) {
  const { year, month, date } = chinaParts(now)
  return new Date(Date.UTC(year, month, date) - CHINA_OFFSET_MS)
}

function startOfChinaMonth(now: Date) {
  const { year, month } = chinaParts(now)
  return new Date(Date.UTC(year, month, 1) - CHINA_OFFSET_MS)
}

function hoursBetween(from: string, to: string) {
  const start = new Date(from).getTime()
  const end = new Date(to).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null
  return (end - start) / 3_600_000
}

/**
 * Aggregates the numbers the dashboard can honestly derive from stored
 * inquiries. Visitor/search/AI-referral figures come from an analytics provider
 * and are deliberately not invented here.
 */
export function adminMetrics(inquiries: InquiryLike[], now = new Date()): AdminMetrics {
  const dayStart = startOfChinaDay(now).getTime()
  const monthStart = startOfChinaMonth(now).getTime()
  const modes = new Map<string, number>()
  const sources = new Map<string, number>()
  let today = 0
  let thisMonth = 0
  let pending = 0
  let following = 0
  let done = 0
  const gaps: number[] = []

  for (const item of inquiries) {
    const created = item.createdAt ? new Date(item.createdAt).getTime() : NaN
    if (Number.isFinite(created)) {
      if (created >= dayStart) today += 1
      if (created >= monthStart) thisMonth += 1
    }
    if (item.status === 'new') pending += 1
    else if (item.status === 'working') following += 1
    else if (item.status === 'done') done += 1
    const mode = item.mode || 'general'
    modes.set(mode, (modes.get(mode) || 0) + 1)
    const source = (item.sourcePage || '/contact').split(/[?#]/)[0] || '/contact'
    sources.set(source, (sources.get(source) || 0) + 1)
    if (item.createdAt) {
      const followed = item.firstContactedAt
      if (followed) {
        const gap = hoursBetween(item.createdAt, followed)
        if (gap !== null) gaps.push(gap)
      }
    }
  }

  return {
    today,
    thisMonth,
    pending,
    following,
    done,
    byMode: [...modes.entries()].map(([mode, count]) => ({ mode, count })).sort((a, b) => b.count - a.count),
    bySource: [...sources.entries()].map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count),
    averageFirstFollowHours: gaps.length ? Number((gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length).toFixed(1)) : null,
  }
}
