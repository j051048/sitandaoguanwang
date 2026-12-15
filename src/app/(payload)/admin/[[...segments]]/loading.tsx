export default function AdminLoading() {
  return (
    <div className="zhz-admin-loading" aria-busy="true" aria-live="polite">
      <p className="zhz-admin-loading__label">后台页面加载中，请稍候…</p>
      <div className="zhz-admin-loading__bar zhz-admin-loading__bar--title" />
      <div className="zhz-admin-loading__bar" />
      <div className="zhz-admin-loading__table">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="zhz-admin-loading__row" key={index}>
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    </div>
  )
}
