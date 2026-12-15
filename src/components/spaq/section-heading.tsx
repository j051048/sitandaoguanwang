export function SectionHeading({
  eyebrow,
  title,
  id,
  align = 'center',
}: {
  eyebrow?: string
  title: string
  id?: string
  align?: 'center' | 'left'
}) {
  return (
    <div className={`spq-section-heading spq-section-heading--${align}`}>
      {eyebrow ? <p className="spq-eyebrow">{eyebrow}</p> : null}
      <h2 id={id}>{title}</h2>
    </div>
  )
}
