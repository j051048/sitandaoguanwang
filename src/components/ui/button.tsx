import { cloneElement, isValidElement, type ButtonHTMLAttributes, type ReactElement } from 'react'

type Variant = 'default' | 'outline' | 'ghost'
type Size = 'default' | 'small' | 'icon'

/** 不使用 cva / tailwind-merge / radix-slot：三者的运行时合计超过 30 KB 原始体积，而这里只需要拼类名。 */
function buttonClass(variant: Variant = 'default', size: Size = 'default', extra?: string) {
  return [
    'button',
    variant === 'outline' ? 'button-outline' : variant === 'ghost' ? 'button-ghost' : 'button-primary',
    size === 'small' ? 'button-small' : size === 'icon' ? 'button-icon' : '',
    extra || '',
  ].filter(Boolean).join(' ')
}

export function Button({ asChild, variant, size, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean; variant?: Variant; size?: Size }) {
  const composed = buttonClass(variant, size, className)
  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string }>
    return cloneElement(child, {
      ...props,
      className: [child.props.className, composed].filter(Boolean).join(' '),
    } as Partial<unknown>)
  }
  return <button className={composed} {...props}>{children}</button>
}
