import { company, companyEn } from './constants'
import type { SiteSettings } from './catalog'
import type { Locale } from './i18n'

/** Translate only known defaults. Edited CMS values must never be replaced by stale constants. */
export function settingsForLocale(settings: SiteSettings, locale: Locale) {
  if (locale === 'zh') return settings
  return {
    ...settings,
    companyName: settings.companyName === company.name ? companyEn.name : settings.companyName,
    phone: settings.phone === company.phone ? companyEn.phone : settings.phone,
    address: [company.address, '厦门市集美大道1300号创新大厦22层'].includes(settings.address) ? companyEn.address : settings.address,
    labAddress: [company.laboratory, '中国科学院厦门稀土材料研究所4号5楼'].includes(settings.labAddress) ? companyEn.laboratory : settings.labAddress,
  }
}

export function securityRegistrationCode(value: string) {
  return value.match(/\d{14}/)?.[0] || ''
}
