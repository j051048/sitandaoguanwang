import assert from 'node:assert/strict'
import test from 'node:test'
import { settingsForLocale, securityRegistrationCode } from '../src/lib/settings-presentation'
import { company, companyEn } from '../src/lib/constants'
import type { SiteSettings } from '../src/lib/catalog'

const settings: SiteSettings = {
  companyName: company.name,
  partnerName: '厦门转识成智海洋科技有限公司',
  phone: company.phone,
  salesPhone: '18655409318',
  hotline: '400-855-8955',
  fax: '0592-3921198',
  email: company.email,
  address: company.address,
  labAddress: company.laboratory,
  icp: company.icp,
  securityRegistration: company.security,
  status: 'live',
}
test('English contact details reflect CMS edits and never restore unavailable contacts', () => {
  assert.equal(settingsForLocale(settings, 'en').address, companyEn.address)
  const changed = { ...settings, phone: '+86-592-1234567', email: 'updated@example.test', address: 'Updated office', labAddress: 'Updated lab' }
  assert.deepEqual(settingsForLocale(changed, 'en'), { ...changed, companyName: companyEn.name })
  const unavailable = { ...changed, phone: '', email: '', address: '', labAddress: '', status: 'unavailable' as const }
  assert.equal(settingsForLocale(unavailable, 'en').phone, '')
  assert.equal(settingsForLocale(unavailable, 'en').address, '')
  assert.equal(securityRegistrationCode('闽公网安备 35021102001469号'), '35021102001469')
})
