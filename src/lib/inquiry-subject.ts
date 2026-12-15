export function inquirySubject(product: { title: string; model?: string | null }) {
  const title = product.title.trim()
  const model = (product.model ?? '').trim()
  return model && !title.includes(model) ? `${model} ${title}` : title
}
