import { test, expect } from '@playwright/test'

test.describe('斯坦道新站前台', () => {
  test('首页展示主视觉、产品分类、案例与新闻轮播', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/斯坦道科学仪器/)
    await expect(page.locator('main h1')).toHaveText('厦门斯坦道科学仪器股份有限公司')

    const hero = page.locator('.spq-hero')
    await hero.hover()
    await expect(hero.locator('.spq-hero-slide')).toHaveCount(5)
    await expect(hero.locator('.spq-hero-slide.is-active')).toHaveCount(1)
    const dots = hero.getByRole('tab')
    await dots.nth(1).click()
    await expect(dots.nth(1)).toHaveAttribute('aria-selected', 'true')
    await hero.getByRole('button', { name: '下一张' }).click()
    await expect(dots.nth(2)).toHaveAttribute('aria-selected', 'true')

    const showcase = page.locator('.spq-home-products')
    await expect(showcase.getByRole('tab')).toHaveCount(5)
    await showcase.getByRole('tab', { name: '食品安全检测仪器', exact: true }).click()
    const panel = showcase.locator('#spq-home-category-food-safety')
    await expect(panel).toBeVisible()
    await expect(panel.locator('.spq-product-card')).toHaveCount(4)
    const allProducts = showcase.getByRole('link', { name: /查看全部食品安全检测仪器/ })
    await expect(allProducts).toHaveAttribute('href', '/products/category/food-safety')
    await expect(allProducts).toContainText('17')

    const cases = page.locator('.spq-home-cases')
    await expect(cases.getByRole('tab')).toHaveCount(5)
    await cases.getByRole('tab', { name: '水生态环境监测', exact: true }).click()
    await expect(cases.locator('.spq-case-card')).toHaveCount(3)
    const allCases = cases.locator('.spq-case-rail > .spq-text-link')
    await expect(allCases).toHaveAttribute(
      'href',
      '/cases?group=water',
    )
    if (await allCases.isVisible()) await expect(allCases).toContainText('查看全部案例')

    const news = page.locator('.spq-home-news')
    await expect(news.locator('.spq-news-rows li')).toHaveCount(8)
    await expect(news.locator('.spq-home-news-feature-link')).toHaveAttribute('href', '/news/436')
    const secondNews = news.getByRole('button', { name: '切换到第 2 条新闻' })
    await secondNews.click()
    await expect(secondNews).toHaveAttribute('aria-pressed', 'true')
    await expect(news.locator('.spq-home-news-feature-link')).toHaveAttribute('href', '/news/435')
    await expect(news.getByRole('link', { name: /查看更多/ })).toHaveAttribute('href', '/news')
  })

  test('产品分类页可在五大类与食品检测系列之间筛选', async ({ page }) => {
    await page.goto('/products')
    await expect(page.locator('main h1')).toHaveText('产品中心')
    await expect(page.locator('.spq-list-tabs a')).toHaveCount(5)
    await expect(page.locator('.spq-result-count')).toContainText('共 1 款产品')

    await page
      .locator('.spq-list-tabs')
      .getByRole('link', { name: '食品安全检测仪器', exact: true })
      .click()
    await expect(page).toHaveURL(/\/products\/category\/food-safety$/)
    await expect(
      page.getByRole('heading', { name: '食品安全检测仪器', level: 1 }),
    ).toBeVisible()
    await expect(page.locator('.spq-result-count:visible')).toContainText('共 17 款产品')
    await expect(page.locator('.spq-product-card:visible')).toHaveCount(17)

    const series = page.locator('.spq-subcategory-tabs')
    await expect(series.getByRole('button')).toHaveCount(5)
    const expected = [
      ['行业专业定制系列', 7],
      ['油类质量监测系列', 3],
      ['粮食质量检测系列', 2],
      ['农产品/水产品质量安全', 5],
    ] as const
    for (const [label, count] of expected) {
      await series.getByRole('button', { name: label, exact: true }).click()
      await expect(page.locator('.spq-result-count:visible')).toContainText(`共 ${count} 款产品`)
      await expect(page.locator('.spq-product-card:visible')).toHaveCount(count)
    }
    await series.getByRole('button', { name: '全部系列', exact: true }).click()
    await expect(page.locator('.spq-result-count:visible')).toContainText('共 17 款产品')
  })

  test('产品详情展示多图切换、相关产品与咨询入口', async ({ page }) => {
    await page.goto('/products/42')
    await expect(page.locator('.spq-product-info h1')).toHaveText('海水原位多参数分析仪')
    const mainImage = page.locator('.spq-gallery-main img')
    const firstSrc = await mainImage.getAttribute('src')
    expect(firstSrc).toBeTruthy()
    const secondThumb = page.getByRole('button', { name: '查看第 2 张产品图' })
    await secondThumb.click()
    await expect(secondThumb).toHaveAttribute('aria-pressed', 'true')
    await expect(mainImage).not.toHaveAttribute('src', firstSrc!)
    await expect(page.locator('.spq-related .spq-product-card').first()).toBeVisible()

    await page.getByRole('link', { name: '咨询产品', exact: true }).click()
    await expect(page).toHaveURL(/\/contact$/)
    await expect(page.getByRole('heading', { name: '联系我们', level: 1 })).toBeVisible()
  })

  test('解决方案、案例、新闻与搜索均可浏览并进入详情', async ({ page }) => {
    await page.goto('/solutions')
    await expect(page.locator('main h1')).toHaveText('解决方案')
    await expect(page.locator('.spq-solution-group')).toHaveCount(6)
    const solution = page.locator('.spq-solution-card').first()
    const solutionTitle = (await solution.locator('.spq-solution-card-title').innerText()).trim()
    await solution.click()
    await expect(page).toHaveURL(/\/solutions\/[^/]+$/)
    await expect(page.locator('.spq-article-head h1')).toHaveText(solutionTitle)
    await expect(page.getByRole('link', { name: '咨询解决方案', exact: true })).toBeVisible()

    await page.goto('/cases')
    await expect(page.locator('main h1')).toHaveText('典型案例')
    await expect(page.locator('.spq-result-count')).toContainText('共 32 个案例')
    await page
      .locator('.spq-group-tabs')
      .getByRole('link', { name: '水生态环境监测', exact: true })
      .click()
    await expect(page).toHaveURL(/\/cases\?group=water$/)
    await expect(page.locator('.spq-result-count')).toContainText('共 15 个案例')
    await expect(page.locator('.spq-case-grid .spq-case-card')).toHaveCount(15)
    await page.locator('.spq-case-grid .spq-case-card').first().click()
    await expect(page).toHaveURL(/\/cases\/\d+$/)
    await expect(page.locator('.spq-article-head h1')).toBeVisible()

    await page.goto('/news')
    await expect(page.locator('main h1')).toHaveText('公司新闻')
    await expect(page.locator('.spq-result-count')).toContainText('共 37 条新闻')
    await expect(page.locator('.spq-news-row')).toHaveCount(10)
    const firstTitle = (await page.locator('.spq-news-row h2').first().innerText()).trim()
    await page.getByRole('button', { name: '下一页' }).click()
    await expect(page.locator('.spq-news-row h2').first()).not.toHaveText(firstTitle)
    await page.locator('.spq-news-row h2 a').first().click()
    await expect(page).toHaveURL(/\/news\/\d+$/)
    await expect(page.locator('.spq-article-head h1')).toBeVisible()
    await expect(page.getByRole('link', { name: '返回新闻列表', exact: true })).toBeVisible()

    await page.goto('/search')
    await expect(page.locator('main h1')).toHaveText('站内搜索')
    await expect(page.locator('.spq-keyword-list a')).toHaveCount(5)
    await page
      .locator('.spq-keyword-list')
      .getByRole('link', { name: '营养盐分析仪', exact: true })
      .click()
    await expect(page).toHaveURL(/\/search\?q=/)
    const productResult = page.locator('.spq-search-results a[href="/products/45"]')
    await expect(productResult).toBeVisible()
    await expect(page.locator('.spq-result-count')).toContainText('相关的内容')
    await productResult.click()
    await expect(page).toHaveURL(/\/products\/45$/)
    await expect(page.locator('.spq-product-info h1')).toContainText('营养盐')
  })

  test('关于我们、资料下载、网站地图与公共页脚', async ({ page }) => {
    await page.goto('/about')
    await expect(page.locator('main h1')).toHaveText('公司简介')
    const aboutNav = page.locator('nav[aria-label="关于我们"]')
    await expect(aboutNav.getByRole('link')).toHaveCount(4)
    await aboutNav.getByRole('link', { name: '荣誉资质', exact: true }).click()
    await expect(page).toHaveURL(/\/about\/honors$/)
    await expect(page.getByRole('heading', { name: '荣誉资质', level: 1 })).toBeVisible()
    await expect(page.locator('.spq-honor-card').first()).toBeVisible()
    await aboutNav.getByRole('link', { name: '服务与技术', exact: true }).click()
    await expect(page).toHaveURL(/\/about\/services$/)
    await expect(page.locator('.spq-service-callout')).toContainText('400-855-8955')
    await aboutNav.getByRole('link', { name: '发展历程', exact: true }).click()
    await expect(page).toHaveURL(/\/about\/history$/)
    await expect(page.getByRole('heading', { name: '发展历程', level: 1 })).toBeVisible()

    await page.goto('/materials')
    await expect(page.locator('main h1')).toHaveText('资料下载')
    await expect(page.locator('.spq-doc-card').first()).toBeVisible()
    const download = page.locator('.spq-doc-card a[download]').first()
    await expect(download).toBeVisible()
    await expect(download).toHaveAttribute('href', /^\/spaq\/materials\//)
    await expect(
      page.locator('.spq-doc-card a[href="/products/422"]').first(),
    ).toBeVisible()

    await page.goto('/sitemap')
    await expect(page.locator('main h1')).toHaveText('网站地图')
    await expect(page.locator('.spq-sitemap-card')).toHaveCount(6)
    await expect(page.locator('.spq-sitemap-card a[href="/news/436"]')).toHaveCount(1)

    const footer = page.locator('.spq-footer')
    await expect(footer).toContainText('厦门斯坦道科学仪器股份有限公司')
    await expect(footer).toContainText('厦门转识成智海洋科技有限公司')
    await expect(footer).toContainText('400-855-8955')
    await expect(footer.getByRole('link', { name: '联系我们', exact: true })).toHaveAttribute(
      'href',
      '/contact',
    )
    await expect(page.locator('.spq-header .spq-logo')).toHaveAttribute('aria-label', '斯坦道官网首页')
    await expect(page.locator('nav[aria-label="主导航"] > ul > li')).toHaveCount(5)
  })

  test('联系我们表单校验字段并在成功后显示回执', async ({ page }) => {
    const submissions: Record<string, unknown>[] = []
    await page.route('**/api/inquiry', async route => {
      if (route.request().method() !== 'POST') return route.continue()
      submissions.push(route.request().postDataJSON() as Record<string, unknown>)
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    })

    await page.goto('/contact')
    await expect(page.locator('main h1')).toHaveText('联系我们')
    await expect(page.locator('.spq-contact-info')).toContainText('400-855-8955')
    await page.getByRole('button', { name: '提交咨询', exact: true }).click()
    await expect(page.locator('.spq-field-error')).toHaveCount(4)
    await expect(page.locator('#spq-contact-name-error')).toContainText('姓名')
    await expect(page.locator('#spq-contact-contact-error')).toContainText('手机')
    await expect(page.locator('#spq-contact-message-error')).toContainText('10 个字')
    await expect(page.locator('#spq-contact-consent-error')).toContainText('隐私声明')
    expect(submissions).toHaveLength(0)

    await page.locator('#spq-contact-name').fill('测试用户')
    await page.locator('#spq-contact-contact').fill('13800138000')
    await page.locator('#spq-contact-organization').fill('验收测试单位')
    await page.locator('#spq-contact-message').fill('希望了解海水营养盐在线监测方案及相关产品。')
    await page.locator('#spq-contact-consent').check()
    await page.getByRole('button', { name: '提交咨询', exact: true }).click()

    await expect(page.locator('.spq-form-success')).toBeVisible()
    await expect(page.locator('.spq-form-success h2')).toHaveText('提交成功')
    expect(submissions).toHaveLength(1)
    expect(submissions[0]).toMatchObject({
      name: '测试用户',
      contact: '13800138000',
      organization: '验收测试单位',
      intent: 'solution',
      mode: 'general',
      subject: '官网在线咨询',
      sourcePage: '/contact',
      consent: true,
    })
    expect(String(submissions[0].requestId)).not.toHaveLength(0)

    await page.getByRole('button', { name: '继续咨询', exact: true }).click()
    await expect(page.locator('form.spq-form')).toBeVisible()
  })

  test('旧站入口与下线栏目返回 301 并指向新站地址', async ({ request }) => {
    const redirects = [
      ['/en', '/'],
      ['/research', '/about/services'],
      ['/insights', '/news'],
      ['/support', '/about/services'],
      ['/terms', '/legal'],
      ['/about/qualifications', '/about/honors'],
      ['/compare', '/products'],
      ['/h-col-103.html', '/products'],
      ['/Water/info.aspx?itemid=422', '/products/422?itemid=422'],
      ['/caseshowcase/info.aspx?itemid=200&lcid=45', '/cases/200?itemid=200&lcid=45'],
      ['/companynews/info.aspx?itemid=436', '/news/436?itemid=436'],
      ['/caseshowcase/list.aspx?lcid=45', '/cases?lcid=45&group=ocean'],
    ] as const
    for (const [source, destination] of redirects) {
      const response = await request.get(source, { maxRedirects: 0 })
      expect(response.status(), source).toBe(301)
      expect(response.headers().location, source).toBe(destination)
    }
  })

  test('移动端菜单可打开、锁定背景滚动并在导航后关闭', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.includes('mobile'), '仅验证移动视口')
    await page.goto('/')
    const openButton = page.getByRole('button', { name: '打开导航' })
    await expect(openButton).toBeVisible()
    await openButton.click()
    const dialog = page.getByRole('dialog', { name: '移动端导航' })
    await expect(dialog).toBeVisible()
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden')
    await dialog.getByRole('link', { name: '公司新闻', exact: true }).click()
    await expect(page).toHaveURL(/\/news$/)
    await expect(dialog).toHaveCount(0)
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  })

  test('桌面端主导航与产品下拉菜单可用', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.includes('mobile'), '仅验证桌面视口')
    await page.goto('/')
    const nav = page.locator('nav.spq-nav')
    await expect(nav.getByRole('link', { name: '首页', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    )
    await nav.getByRole('link', { name: '产品中心', exact: true }).click()
    await expect(page).toHaveURL(/\/products$/)
    await expect(page.getByRole('heading', { name: '产品中心', level: 1 })).toBeVisible()

    await page.goto('/')
    const productItem = nav.locator('.spq-nav-item', { hasText: '产品中心' })
    await productItem.hover()
    const foodLink = productItem.locator('.spq-dropdown-link', { hasText: '食品安全检测仪器' })
    await expect(foodLink).toBeVisible()
    await foodLink.click()
    await expect(page).toHaveURL(/\/products\/category\/food-safety$/)
    await expect(
      page.getByRole('heading', { name: '食品安全检测仪器', level: 1 }),
    ).toBeVisible()
  })

  test('关键页面在桌面与移动视口均无横向溢出', async ({ page }) => {
    const routes = [
      '/',
      '/products',
      '/products/category/food-safety',
      '/products/42',
      '/solutions',
      '/cases?group=ocean',
      '/cases/200',
      '/news',
      '/news/436',
      '/about',
      '/about/honors',
      '/about/services',
      '/materials',
      '/sitemap',
      `/search?q=${encodeURIComponent('营养盐分析仪')}`,
      '/contact',
      '/legal',
      '/links',
    ]
    for (const route of routes) {
      await page.goto(route, { waitUntil: 'load' })
      await expect(page.locator('main')).toBeAttached()
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - window.innerWidth,
        body: document.body.scrollWidth - window.innerWidth,
      }))
      expect(overflow.document, `${route} document overflow`).toBeLessThanOrEqual(1)
      expect(overflow.body, `${route} body overflow`).toBeLessThanOrEqual(1)
    }
  })
})
