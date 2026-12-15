import type { Locale } from '@/lib/i18n'
import { sitandaoLegal } from '@/lib/sitandao'

type TermsSection = { title: string; paragraphs: string[] }

type TermsContent = {
  title: string
  intro: string
  effective: string
  sections: TermsSection[]
}

export const termsContent: Record<Locale, TermsContent> = {
  zh: {
    title: '法律声明',
    intro: '本声明适用于您访问和使用厦门斯坦道科学仪器股份有限公司官方网站。',
    effective: '生效日期：2026 年 12 月 1 日',
    sections: [
      { title: '一、网站说明', paragraphs: [sitandaoLegal[0]] },
      { title: '二、知识产权', paragraphs: [sitandaoLegal[1]] },
      { title: '三、信息参考', paragraphs: [sitandaoLegal[2]] },
      { title: '四、联系与异议', paragraphs: [sitandaoLegal[3]] },
    ],
  },
  en: {
    title: 'Legal Notice',
    intro: 'This notice applies to your access to and use of the official website of Xiamen Standards Scientific Instruments Co., Ltd.',
    effective: 'Effective: December 1, 2026',
    sections: [
      {
        title: '1. About this website',
        paragraphs: ['This website is built and maintained by Xiamen Standards Scientific Instruments Co., Ltd. ("Standards") to present the company, its products, solutions, case studies and company news.'],
      },
      {
        title: '2. Intellectual property',
        paragraphs: ['Unless otherwise stated, the intellectual property rights in the text, images, charts, videos and other content on this website belong to Standards or the relevant rights holders. No unit or individual may copy, republish, modify, distribute or use such content commercially in any way without written permission.'],
      },
      {
        title: '3. Product information',
        paragraphs: ['Product parameters, application cases and service descriptions on this website are for reference only. Specific configurations, technical specifications and service scope are subject to the signed contract and technical agreement.'],
      },
      {
        title: '4. Contact',
        paragraphs: ['If you have any objection to the content of this website or believe that information on it infringes your rights, please contact us on the national hotline 400-855-8955.'],
      },
    ],
  },
}
