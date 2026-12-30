export type NutrientPerformanceRow = {
  name: string
  range: string
  lod: number
  lodLabel: string
  precision: string
}

function plainText(value: string) {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&micro;/gi, 'μ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 从产品正文的“检测指标与性能参数”表中读取检出限数据，供 ECharts 可视化使用。
 * 数据完全来自当前产品内容；找不到符合结构的表格时返回空数组，不渲染图表。
 */
export function extractNutrientPerformance(html: string | null | undefined): NutrientPerformanceRow[] {
  if (!html) return []
  const tables = html.match(/<table[\s\S]*?<\/table>/gi) ?? []
  for (const table of tables) {
    const headers = Array.from(table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)).map(match => plainText(match[1]))
    const lodIndex = headers.findIndex(header => /检出限|LOD/i.test(header))
    if (lodIndex < 0) continue
    const rangeIndex = headers.findIndex(header => /量程/i.test(header))
    const precisionIndex = headers.findIndex(header => /重复性|RSD/i.test(header))

    const rows: NutrientPerformanceRow[] = []
    const rowMatches = Array.from(table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi))
    for (const row of rowMatches) {
      const cells = Array.from(row[1].matchAll(/<(?:td|th)[^>]*>([\s\S]*?)<\/(?:td|th)>/gi))
        .map(match => plainText(match[1]))
      if (cells.length <= lodIndex) continue
      const lodMatch = cells[lodIndex].match(/\d+(?:\.\d+)?/)
      if (!lodMatch || !cells[0]) continue
      rows.push({
        name: cells[0],
        range: rangeIndex >= 0 ? cells[rangeIndex] || '—' : '—',
        lod: Number(lodMatch[0]),
        lodLabel: cells[lodIndex],
        precision: precisionIndex >= 0 ? cells[precisionIndex] || '—' : '—',
      })
    }
    if (rows.length >= 3) return rows.slice(0, 8)
  }
  return []
}
