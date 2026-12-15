import type { Locale } from '@/lib/i18n'

type TermsSection = { title: string; paragraphs: string[] }

type TermsContent = {
  title: string
  intro: string
  effective: string
  sections: TermsSection[]
}

export const termsContent: Record<Locale, TermsContent> = {
  zh: {
    title: '服务条款',
    intro: '本条款适用于您访问和使用厦门中合众科技有限公司官方网站及相关在线服务。',
    effective: '生效日期：2026 年 12 月 1 日｜更新日期：2026 年 12 月 1 日',
    sections: [
      {
        title: '一、服务说明',
        paragraphs: [
          '本站用于介绍公司、产品、解决方案与公开资料，不构成对任何产品性能、交付范围或检测结果的承诺。',
          '具体产品配置、技术参数、交付周期与价格，以双方签署的合同和技术协议为准。',
        ],
      },
      {
        title: '二、账号与后台使用',
        paragraphs: [
          '后台账号仅限授权员工使用。您应妥善保管账号和密码，不得转借、共享或用于未经授权的操作。',
          '如发现账号异常，请立即联系网站管理员处理。',
        ],
      },
      {
        title: '三、内容与知识产权',
        paragraphs: [
          '本站文字、图片、商标、产品资料及页面设计的权利归公司或相应权利人所有。',
          '未经书面许可，不得复制、改编、转载或将上述内容用于商业用途。',
        ],
      },
      {
        title: '四、禁止行为',
        paragraphs: [
          '不得利用本站提交虚假信息、上传恶意内容、干扰服务运行，或以技术手段绕过访问控制。',
          '不得以自动化程序高频抓取本站内容，影响正常访问。',
        ],
      },
      {
        title: '五、第三方链接',
        paragraphs: [
          '本站可能包含第三方网站或服务的链接，其内容与服务由第三方负责，本站不承担控制或保证责任。',
        ],
      },
      {
        title: '六、免责与责任限制',
        paragraphs: [
          '因网络、设备、不可抗力或第三方服务导致的中断，本站将尽力恢复，但不承担由此产生的间接损失。',
          '本站公开资料可能随产品迭代更新，请以最新页面或书面确认信息为准。',
        ],
      },
      {
        title: '七、条款变更与终止',
        paragraphs: [
          '我们可能更新本条款，更新后在页面公布即生效。若您继续使用本站，视为接受更新后的条款。',
        ],
      },
      {
        title: '八、联系方式',
        paragraphs: [
          '如对本条款有疑问，请通过联系页面公布电话或邮箱与我们联系。',
        ],
      },
    ],
  },
  en: {
    title: 'Terms & Conditions',
    intro: 'These terms govern your access to and use of the ZHZ Tech website and related online services.',
    effective: 'Effective: December 1, 2026 | Updated: December 1, 2026',
    sections: [
      {
        title: '1. Services',
        paragraphs: [
          'This website provides information about the company, products, solutions and public materials. It does not constitute a warranty of performance, delivery scope or test results.',
          'Product configuration, specifications, lead time and pricing are governed by the signed contract and technical agreement.',
        ],
      },
      {
        title: '2. Accounts and admin access',
        paragraphs: [
          'Admin accounts are for authorized staff only. You must keep credentials secure and must not share or misuse them.',
          'Contact the site administrator immediately if you notice unusual account activity.',
        ],
      },
      {
        title: '3. Content and intellectual property',
        paragraphs: [
          'Text, images, trademarks, product materials and page designs are owned by the company or their respective owners.',
          'They may not be copied, adapted, republished or used commercially without written permission.',
        ],
      },
      {
        title: '4. Prohibited conduct',
        paragraphs: [
          'You may not submit false information, upload malicious content, interfere with the service, or bypass access controls.',
          'Automated high-frequency scraping that affects normal access is prohibited.',
        ],
      },
      {
        title: '5. Third-party links',
        paragraphs: [
          'Third-party sites are responsible for their own content and services; we do not control or warrant them.',
        ],
      },
      {
        title: '6. Disclaimer and liability',
        paragraphs: [
          'We aim to restore service promptly after network, device, force majeure or third-party interruptions, but are not liable for indirect losses.',
          'Public materials may be updated as products evolve; the latest page or written confirmation prevails.',
        ],
      },
      {
        title: '7. Changes and termination',
        paragraphs: [
          'We may update these terms by publishing the revised version on this page. Continued use constitutes acceptance.',
        ],
      },
      {
        title: '8. Contact',
        paragraphs: [
          'Questions about these terms: use the phone number or email published on the contact page.',
        ],
      },
    ],
  },
}
