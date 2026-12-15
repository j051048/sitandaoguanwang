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
    address: settings.address === company.address ? companyEn.address : settings.address,
    labAddress: settings.labAddress === company.laboratory ? companyEn.laboratory : settings.labAddress,
  }
}

export function securityRegistrationCode(value: string) {
  return value.match(/\d{14}/)?.[0] || ''
}
