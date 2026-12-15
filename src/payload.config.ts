import { trackPool } from './lib/runtime-metrics'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { zh } from '@payloadcms/translations/languages/zh'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import sharp from 'sharp'
import { revalidatePath, revalidateTag } from 'next/cache'
import { Articles, Cases, HomeHighlights, Inquiries, Media, Products, Resources, Solutions, Users } from './cms/collections'
import { AuditLogs, Knowledge, Leads, SeoAudits } from './cms/operations'
import { isAdmin } from './cms/access'
import { installAdminListResilience } from './cms/list-resilience'
import { pageContentGlobals } from './cms/page-content'

const dirname = path.dirname(fileURLToPath(import.meta.url))
export default buildConfig({
  onInit: async payload => { trackPool('cms', payload.db.pool); await installAdminListResilience(payload) },
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3399',
  admin: {
    user: Users.slug,
    theme: 'light',
    components: {
      graphics: {
        Logo: '/cms/Brand#AdminLogo',
        Icon: '/cms/Brand#AdminIcon',
      },
      afterLogin: ['/cms/Brand#LoginFooter'],
      Nav: '/cms/AdminNav#AdminNav',
      providers: ['/cms/FetchRetry#FetchRetry'],
      views: {
        dashboard: { Component: '/cms/EditorHome#EditorHome' },
        seo: { Component: '/cms/SeoAuditPage#SeoAuditPage', path: '/seo' },
        ai: { Component: '/cms/AiDraftPage#AiDraftPage', path: '/ai' },
        review: { Component: '/cms/ReviewQueuePage#ReviewQueuePage', path: '/review' },
        inquiries: { Component: '/cms/InquiryInboxPage#InquiryInboxPage', path: '/inquiries' },
        analytics: { Component: '/cms/AnalyticsPage#AnalyticsPage', path: '/analytics' },
      },
    },
    dateFormat: 'yyyy-MM-dd HH:mm',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' | 斯坦道内容中心',
      icons: [{ rel: 'icon', type: 'image/png', url: '/icon.png' }],
    },
  },
  i18n: { supportedLanguages: { zh }, fallbackLanguage: 'zh' },
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 5000 }, push: process.env.PAYLOAD_DISABLE_PUSH !== '1' && process.env.NODE_ENV !== 'production', migrationDir: path.resolve(dirname, 'migrations') }),
  editor: lexicalEditor(), sharp,
  collections: [Articles, Products, Solutions, Cases, HomeHighlights, Resources, Media, Inquiries, Leads, Knowledge, SeoAudits, AuditLogs, Users],
  globals: [
    {
      slug: 'site-settings',
      label: '公司联系方式与备案',
      admin: {
        group: '系统与工具',
        hideAPIURL: true,
        hidden: ({ user }) => user?.role !== 'admin',
        description: '在这里修改公司全称、合作公司、咨询电话、销售热线、联系邮箱、办公/实验中心地址和页面底部备案号，点右上角「保存」后全站会自动更新。',
      },
      access: { read: () => true, update: isAdmin },
      hooks: { afterChange: [({ doc }) => { try { revalidateTag('catalog', { expire: 0 }); revalidateTag('site-settings', { expire: 0 }); revalidatePath('/', 'layout') } catch { /* CLI seed runs outside a Next request. */ } return doc }] },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'companyName', label: '公司全称', type: 'text', required: true, defaultValue: '厦门斯坦道科学仪器股份有限公司', admin: { width: '50%' } },
            { name: 'partnerName', label: '合作公司（选填）', type: 'text', defaultValue: '厦门转识成智海洋科技有限公司', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'phone', label: '全国统一服务热线', type: 'text', required: true, defaultValue: '400-855-8955', admin: { width: '50%' } },
            { name: 'salesPhone', label: '销售热线', type: 'text', defaultValue: '18655409318', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'email', label: '业务联系邮箱（选填）', type: 'email', defaultValue: '', admin: { width: '50%' } },
            { name: 'fax', label: '传真（选填）', type: 'text', defaultValue: '0592-3921198', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'address', label: '运营中心地址', type: 'text', defaultValue: '厦门市思明区软件园二期望海路23号', admin: { width: '50%' } },
            { name: 'labAddress', label: '实验中心地址', type: 'text', defaultValue: '', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'icp', label: '网站 ICP 备案号', type: 'text', defaultValue: '闽ICP备05026503号-1', admin: { width: '50%' } },
            { name: 'securityRegistration', label: '公安网安备案号', type: 'text', defaultValue: '', admin: { width: '50%' } },
          ],
        },
      ],
    },
    ...pageContentGlobals,
  ],
  plugins: [vercelBlobStorage({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN), token: process.env.BLOB_READ_WRITE_TOKEN, collections: { media: true }, clientUploads: true })],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
