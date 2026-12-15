// Cloudflare can prepend groups. Match the exact product token across all groups
// before falling back to "*". This checker handles our site's ASCII paths.
export function parseRobots(text) {
  const groups = new Map()
  let agents = []
  let sawRule = false
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split('#', 1)[0].trim()
    const match = /^(user-agent|disallow|allow)\s*:\s*(.*)$/i.exec(line)
    if (!match) continue
    const [, key, value] = match
    if (key.toLowerCase() === 'user-agent') {
      if (sawRule) agents = []
      sawRule = false
      if (value) agents.push(value)
      continue
    }
    sawRule = true
    if (!value.startsWith('/')) continue
    const exact = value.endsWith('$')
    const pattern = exact ? value.slice(0, -1) : value
    const pieces = pattern.split('*').map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    const rule = {
      allow: key.toLowerCase() === 'allow',
      path: value,
      match: new RegExp('^' + pieces.join('.*') + (exact ? '$' : '')),
    }
    for (const name of agents) {
      const id = name.toLowerCase()
      if (!groups.has(id)) groups.set(id, { name, rules: [] })
      groups.get(id).rules.push(rule)
    }
  }
  function allowed(token, path) {
    const group = groups.get(token.toLowerCase()) ?? groups.get('*')
    let best
    for (const rule of group?.rules ?? []) {
      if (!rule.match.test(path)) continue
      if (!best || rule.path.length > best.path.length ||
          (rule.path.length === best.path.length && rule.allow)) best = rule
    }
    return best?.allow ?? true
  }
  return { groups, allowed }
}

export function robotsRootRules(text) {
  const { groups, allowed } = parseRobots(text)
  const namedBlocks = [...groups.values()].filter(g => g.name !== '*' && !allowed(g.name, '/')).map(g => g.name)
  return { hasDefault: groups.has('*'), defaultBlocked: !allowed('*', '/'), namedBlocks }
}
