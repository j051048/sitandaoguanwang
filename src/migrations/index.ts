import * as coverAlt from './20261213_180000_cover_alt'
import * as englishDrafts from './20261212_233000_english_drafts'
import * as schoolIntro from './20261212_103000_school_intro'
import * as inquiryModes from './20261212_161500_inquiry_modes'
import * as migration_20260928_010046_initial from './20260928_010046_initial';
import * as migration_20261204_213500_review_workflow from './20261204_213500_review_workflow';
import * as migration_20261204_220000_third_batch from './20261204_220000_third_batch';
import * as migration_20261206_220000_review_version from './20261206_220000_review_version';
import * as migration_20261208_084857_security_schema from './20261208_084857_security_schema';
import * as migration_20261211_132009_home_highlights from './20261211_132009_home_highlights';
import * as schoolSelector from './20261212_183000_school_selector'
import * as notificationLeases from './20261213_091500_notification_leases'
import * as mediaOriginals from './20261213_100000_media_originals'
import * as rumSamples from './20261213_120000_rum_samples'
import * as productKind from './20261213_150000_product_kind'
import * as seoAndParameterEn from './20261213_160000_seo_and_parameter_en'
import * as inquiryIndexes from './20261213_130000_inquiry_indexes'
import * as analyticsIndexes from './20261213_170000_analytics_indexes'
import * as standardsCmsContent from './20261215_110942_standards_cms_content'
export const migrations = [
  {
    up: migration_20260928_010046_initial.up,
    down: migration_20260928_010046_initial.down,
    name: '20260928_010046_initial',
  },
  {
    up: migration_20261204_213500_review_workflow.up,
    down: migration_20261204_213500_review_workflow.down,
    name: '20261204_213500_review_workflow',
  },
  {
    up: migration_20261204_220000_third_batch.up,
    down: migration_20261204_220000_third_batch.down,
    name: '20261204_220000_third_batch',
  },
  {
    up: migration_20261206_220000_review_version.up,
    down: migration_20261206_220000_review_version.down,
    name: '20261206_220000_review_version',
  },
  {
    up: migration_20261208_084857_security_schema.up,
    down: migration_20261208_084857_security_schema.down,
    name: '20261208_084857_security_schema',
  },
  {
    up: migration_20261211_132009_home_highlights.up,
    down: migration_20261211_132009_home_highlights.down,
    name: '20261211_132009_home_highlights'
  },
  { up: schoolIntro.up, down: schoolIntro.down, name: '20261212_103000_school_intro' },
  { up: inquiryModes.up, down: inquiryModes.down, name: '20261212_161500_inquiry_modes' },
  { up: schoolSelector.up, down: schoolSelector.down, name: '20261212_183000_school_selector' },
  { up: englishDrafts.up, down: englishDrafts.down, name: '20261212_233000_english_drafts' },
  { up: notificationLeases.up, down: notificationLeases.down, name: '20261213_091500_notification_leases' },
  { up: mediaOriginals.up, down: mediaOriginals.down, name: '20261213_100000_media_originals' },
  { up: rumSamples.up, down: rumSamples.down, name: '20261213_120000_rum_samples' },
  { up: productKind.up, down: productKind.down, name: '20261213_150000_product_kind' },
  { up: seoAndParameterEn.up, down: seoAndParameterEn.down, name: '20261213_160000_seo_and_parameter_en' },
  { up: inquiryIndexes.up, down: inquiryIndexes.down, name: '20261213_130000_inquiry_indexes' },
  { up: analyticsIndexes.up, down: analyticsIndexes.down, name: '20261213_170000_analytics_indexes' },
  { up: coverAlt.up, down: coverAlt.down, name: '20261213_180000_cover_alt' },
  { up: standardsCmsContent.up, down: standardsCmsContent.down, name: '20261215_110942_standards_cms_content' },
]
