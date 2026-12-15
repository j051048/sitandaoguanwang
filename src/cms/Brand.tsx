import Link from 'next/link'

export function AdminLogo() {
  return (
    <div className="zhz-login-brand">
      <div className="zhz-login-brand__mark">
        <img src="/icon.png" alt="厦门斯坦道科学仪器股份有限公司徽标" width={54} height={54} />
      </div>
      <div className="zhz-login-brand__text">
        <strong className="zhz-login-brand__company">厦门斯坦道科学仪器股份有限公司</strong>
        <span className="zhz-login-brand__system">官网内容中心</span>
      </div>
    </div>
  )
}

export function AdminIcon() {
  return (
    <span className="zhz-admin-icon">
      <img src="/icon.png" alt="" width={22} height={22} aria-hidden="true" />
      <span className="zhz-admin-icon__text">斯坦道内容中心</span>
    </span>
  )
}

export function NavBrand() {
  return (
    <Link href="/admin" className="zhz-nav-brand">
      <img src="/icon.png" alt="" width={32} height={32} aria-hidden="true" />
      <span className="zhz-nav-brand__text">
        <strong className="zhz-nav-brand__company">厦门斯坦道科学仪器股份有限公司</strong>
        <span className="zhz-nav-brand__system">官网内容中心</span>
      </span>
    </Link>
  )
}

export function NavFooterLink() {
  return (
    <div className="zhz-nav-footer">
      <a href="/" target="_blank" rel="noopener noreferrer" className="zhz-nav-site-link">
        <span>访问官网首页</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  )
}

export function LoginFooter() {
  return (
    <div className="zhz-login-footer">
      <p>内部员工专用入口 · 请使用公司管理员账号登录维护官网。</p>
      <a href="/" className="zhz-login-footer__link">返回官网首页 ↗</a>
    </div>
  )
}
