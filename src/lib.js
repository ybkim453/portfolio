import { useEffect, useState } from 'react'
import categoryList from './content/categories.json'
import rawItems from './content/items.json'
import profile from './content/profile.json'

export { profile, categoryList }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Categories come from content/categories.json, so new ones need no code change.
export const CATEGORIES = Object.fromEntries(categoryList.map((c) => [c.id, c]))
const UNKNOWN = { label: 'Other', plural: 'Other', color: '#6f675d' }
export const cat = (id) => CATEGORIES[id] || { ...UNKNOWN, id }

// Dates are "YYYY" or "YYYY-MM". An empty end date means the work is ongoing.
export function fmtDate(d) {
  if (!d) return 'Present'
  const [y, m] = d.split('-')
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y
}

export function fmtRange(start, end) {
  if (start === end) return fmtDate(start)
  const a = fmtDate(start)
  const b = fmtDate(end)
  // "Feb – Oct 2026" when both ends are in the same year
  if (end && start.includes('-') && end.includes('-') && start.slice(0, 4) === end.slice(0, 4)) {
    return `${a.slice(0, 3)} – ${b}`
  }
  return `${a} – ${b}`
}

const thisYear = String(new Date().getFullYear())

// Every field except id, title, category and start is optional.
const normalize = (it) => ({
  summary: '', end: '', featured: false, role: '', organization: '', authorship: '', venue: '', note: '', media: '', lab: '', club: '',
  ...it,
  context: it.context || [],
  tags: it.tags || [],
  awards: it.awards || [],
  details: it.details || [],
  links: it.links || {},
})

// Sort key: ongoing work first, then by end date, then by start date.
const sortKey = (it) => `${it.end ? it.end.padEnd(7, '-99') : '9999-99'}|${it.start.padEnd(7, '-00')}`

export const items = rawItems.map(normalize).sort((a, b) => (sortKey(a) < sortKey(b) ? 1 : -1))

export const itemYear = (it) => (it.end ? it.end.slice(0, 4) : thisYear)

// A paper written in a lab (it has a lab field) is also listed under Lab Research.
export const categoriesOf = (it) => (it.category === 'paper' && it.lab ? ['paper', 'research'] : [it.category])

export const byId = (id) => items.find((it) => it.id === id)

export const featured = items.filter((it) => it.featured)

export function countBy(list, key) {
  const out = {}
  for (const it of list) {
    for (const v of [].concat(key(it))) out[v] = (out[v] || 0) + 1
  }
  return out
}

export function groupByYear(list, yearOf) {
  const map = new Map()
  for (const x of list) {
    const y = yearOf(x)
    if (!map.has(y)) map.set(y, [])
    map.get(y).push(x)
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
}

export function authorshipLabel(it) {
  if (it.authorship === 'first') return 'First author'
  if (it.authorship === 'second') return 'Second author'
  if (it.authorship === 'equal') return 'Equal contribution'
  if (it.authorship === 'non-author') return 'Contributor, not an author'
  return ''
}

export const allAwards = [
  ...items.flatMap((it) => it.awards.map((a) => ({ ...a, item: it }))),
  ...profile.otherAwards,
].sort((a, b) => (a.date < b.date ? 1 : -1))

// Everything on the timeline: entries and awards, newest first.
export function timelineEvents() {
  const ev = []
  for (const it of items) ev.push({ kind: 'item', date: it.end || `${thisYear}-99`, item: it })
  for (const a of allAwards) ev.push({ kind: 'award', date: a.date, award: a, item: a.item })
  ev.sort((a, b) => (a.date.padEnd(7, '-00') < b.date.padEnd(7, '-00') ? 1 : -1))
  return ev
}

// Home sections the navigation scrolls to.
export const SECTIONS = [
  ['home', 'Home'],
  ['activities', 'Activities'],
  ['awards', 'Awards'],
  ['timeline', 'Timeline'],
]

export function scrollToSection(id, behavior = 'smooth') {
  if (id === 'home') window.scrollTo({ top: 0, behavior })
  else document.getElementById(id)?.scrollIntoView({ behavior })
}

// Remembers where the visitor was, so "Back" returns to the same page at the same scroll position
// (for example back to the Awards list, not to the top of a category page).
const currentHash = () => window.location.hash.replace(/^#/, '') || '/'
const visited = [currentHash()]
const savedScroll = new Map()
let restoreTo = null
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
window.addEventListener('hashchange', () => {
  const next = currentHash()
  const current = visited[visited.length - 1]
  if (next === current) return
  savedScroll.set(current, window.scrollY)
  if (visited.length > 1 && visited[visited.length - 2] === next) {
    visited.pop()
    restoreTo = savedScroll.get(next) ?? 0
  } else {
    visited.push(next)
    restoreTo = null
  }
})

// The scroll position to return to after going back, or null for a fresh page.
export const scrollToRestore = () => restoreTo

// For "Back" links: go to the previous page if there is one, otherwise follow the link's own address.
export function goBack(ev) {
  if (visited.length < 2) return
  ev.preventDefault()
  window.history.back()
}

// Tiny hash router: "#/?to=awards" -> { path: "/", query: { to: "awards" } }
function parseHash() {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const [path, qs = ''] = h.split('?')
  return { path, query: Object.fromEntries(new URLSearchParams(qs)) }
}

export function useRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    const on = () => setRoute(parseHash())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function href(path, query = {}) {
  const q = Object.entries(query).filter(([, v]) => v)
  return `#${path}${q.length ? `?${new URLSearchParams(q)}` : ''}`
}

// Two looks: "c" (warm paper, top navigation) and "d" (dark, fixed side panel).
// This site uses the look set by "theme" in profile.json (C by default).
export function useTheme() {
  const [theme] = useState(() => profile.theme || 'c')
  useEffect(() => {
    document.body.className = `theme-${theme}`
  }, [theme])
  return theme
}
