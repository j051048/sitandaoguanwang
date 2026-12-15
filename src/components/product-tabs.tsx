'use client'
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export function ProductTabs({ equipment, platforms }: { equipment: ReactNode; platforms: ReactNode }) {
  const [selected, setSelected] = useState(0)
  const id = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const labels = ['检测装备', '数字平台']
  function keyDown(event: KeyboardEvent, index: number) {
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') next = 1 - index
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = 1
    else return
    event.preventDefault()
    setSelected(next)
    buttons.current[next]?.focus()
  }
  return <div className="product-tabs">
    <div className="product-tab-list" role="tablist" aria-label="代表产品类型">
      {labels.map((label, index) => <button key={label} ref={el => { buttons.current[index] = el }} id={`${id}-tab-${index}`} type="button" role="tab" aria-selected={selected === index} aria-controls={`${id}-panel-${index}`} tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={e => keyDown(e, index)}>{label}</button>)}
    </div>
    {[equipment, platforms].map((content, index) => <div key={index} id={`${id}-panel-${index}`} role="tabpanel" aria-labelledby={`${id}-tab-${index}`} hidden={selected !== index} tabIndex={0}>{content}</div>)}
  </div>
}
