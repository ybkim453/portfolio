// Checks src/content/items.json against the schema described in README.md.
// Run with: npm run check
import { readFileSync } from 'node:fs'

const items = JSON.parse(readFileSync(new URL('../src/content/items.json', import.meta.url)))
const CATEGORIES = JSON.parse(readFileSync(new URL('../src/content/categories.json', import.meta.url))).map((c) => c.id)
const AUTHORSHIP = ['', 'first', 'second', 'equal', 'non-author']
const DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/
const errors = []
const ids = new Set()

for (const [i, it] of items.entries()) {
  const at = `items[${i}]${it.id ? ` (${it.id})` : ''}`
  const err = (m) => errors.push(`${at}: ${m}`)
  if (!it.id || !/^[a-z0-9-]+$/.test(it.id)) err('id must be lowercase letters, digits and hyphens')
  if (ids.has(it.id)) err('id is used twice')
  ids.add(it.id)
  if (!it.title) err('title is required')
  if (!CATEGORIES.includes(it.category)) err(`unknown category "${it.category}"; known: ${CATEGORIES.join(', ')} (add new ones in categories.json)`)
  if (it.club && !items.some((x) => x.id === it.club && x.category === 'club')) err(`club "${it.club}" is not the id of a club entry`)
  if (!DATE.test(it.start || '')) err('start must be "YYYY" or "YYYY-MM"')
  if (it.end && !DATE.test(it.end)) err('end must be "YYYY", "YYYY-MM" or empty')
  if ('featured' in it && typeof it.featured !== 'boolean') err('featured must be true or false')
  if (!AUTHORSHIP.includes(it.authorship ?? '')) err(`authorship must be one of ${AUTHORSHIP.map((a) => `"${a}"`).join(', ')}`)
  if (it.category === 'paper' && !['first', 'second', 'equal'].includes(it.authorship)) err('a paper needs authorship "first", "second" or "equal"; use category "research" for work you did not author')
  for (const k of ['tags', 'awards', 'details', 'context']) if (k in it && !Array.isArray(it[k])) err(`${k} must be a list`)
  for (const a of it.awards || []) if (!a.title || !DATE.test(a.date || '')) err('each award needs a title and a date')
  if ('links' in it && (typeof it.links !== 'object' || Array.isArray(it.links))) err('links must be an object')
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`${items.length} entries OK`)
