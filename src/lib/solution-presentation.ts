import { industrySlugs } from './constants'

/** Keep the established industries first, then retain the CMS order for other solutions. */
export function listedSolutions<T extends { slug: string }>(solutions: T[]): T[] {
  const industries = new Set(industrySlugs)
  return [
    ...industrySlugs.flatMap(slug => solutions.filter(solution => solution.slug === slug)),
    ...solutions.filter(solution => !industries.has(solution.slug)),
  ]
}
