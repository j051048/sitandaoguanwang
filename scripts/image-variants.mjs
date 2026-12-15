// Validate the target (Standards) public data set: every referenced /spaq asset
// must exist under public/spaq, and no legacy /images references may remain.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const dataDir = 'src/data/spaq'
const publicDir = path.join('public')
const files = readdirSync(dataDir).filter(name => name.endsWith('.json'))
const references = new Set()

function visit(value) {
  if (typeof value === 'string') {
    for (const match of value.matchAll(/(?:^|[\s"'(=])(\/spaq\/[A-Za-z0-9._/-]+)/g)) references.add(match[1])
    for (const match of value.matchAll(/(?:^|[\s"'(=])(\/images\/[A-Za-z0-9._/-]+)/g)) {
      throw new Error(`Legacy image reference must be replaced with a /spaq asset: ${match[1]}`)
    }
    return
  }
  if (Array.isArray(value)) { for (const item of value) visit(item); return }
  if (value && typeof value === 'object') for (const item of Object.values(value)) visit(item)
}

for (const file of files) visit(JSON.parse(readFileSync(path.join(dataDir, file), 'utf8')))
assert.ok(references.size > 0, 'No /spaq assets referenced by target content')
for (const reference of references) {
  const relative = reference.slice(1).split('/').every(segment => segment && segment !== '.' && segment !== '..')
  assert.ok(relative, 'Invalid asset path: ' + reference)
  assert.ok(existsSync(path.join(publicDir, reference)), 'Missing public asset: ' + reference)
}
console.log('Validated target /spaq assets:', references.size)
