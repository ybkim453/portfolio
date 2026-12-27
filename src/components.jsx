import { authorshipLabel, cat, fmtRange, href, profile, SECTIONS, scrollToSection } from './lib.js'

const LINK_LABELS = { paper: 'Paper', code: 'Code', video: 'Video', demo: 'Demo', slides: 'Slides', site: 'Website' }

export function ContactLinks() {
  const l = profile.links
  return (
    <>
      {l.github && <a href={l.github} target="_blank" rel="noreferrer">GitHub</a>}
      {l.linkedin && <a href={l.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
      {l.cv && <a href={l.cv} download>CV</a>}
    </>
  )
}

function SectionLinks({ path, active, bar = false }) {
  return SECTIONS.map(([id, label]) => (
    <a
      key={id}
      href={href('/', { to: id === 'home' ? '' : id })}
      className={active === id ? 'on' : ''}
      onClick={(ev) => {
        if (path !== '/') return
        ev.preventDefault()
        scrollToSection(id)
      }}
    >
      {bar && <span className="side-bar" />}
      {label}
    </a>
  ))
}

export function Header({ path, active }) {
  return (
    <header className="site-header">
      <a className="brand" href="#/">{profile.name}</a>
      <nav><SectionLinks path={path} active={active} /></nav>
    </header>
  )
}

export function Side({ path, active }) {
  return (
    <aside className="side">
      <div>
        {profile.photo && <img className="side-photo" src={profile.photo} alt={profile.name} />}
        <a className="side-name" href="#/">{profile.name}</a>
        <p className="side-role">{profile.role}</p>
        <p className="side-headline">{profile.headline}</p>
        <div className="side-links"><ContactLinks /></div>
        <nav className="side-nav"><SectionLinks path={path} active={active} bar /></nav>
      </div>
    </aside>
  )
}

export function Footer() {
  const l = profile.links
  return (
    <footer className="site-footer">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      {(l.email || l.phone) && (
        <span className="foot-contact">
          <span className="foot-label">Contact</span>
          {l.email && <span>{l.email}</span>}
          {l.phone && <span>{l.phone}</span>}
        </span>
      )}
    </footer>
  )
}

export function CatTag({ id }) {
  const c = cat(id)
  return <span className="type" style={{ '--c': c.color, '--cd': c.colorDark || c.color }}>{c.label}</span>
}

export function Links({ links }) {
  const entries = Object.entries(links || {}).filter(([, v]) => v)
  if (!entries.length) return null
  return (
    <span className="links">
      {entries.map(([k, v]) => (
        <a key={k} href={v} target="_blank" rel="noreferrer">{LINK_LABELS[k] || k} ↗</a>
      ))}
    </span>
  )
}

export const metaText = (item) => [item.venue || item.organization, item.role, authorshipLabel(item)].filter(Boolean).join(' · ')

export function Meta({ item }) {
  const text = metaText(item)
  return text ? <span className="meta">{text}</span> : null
}

export function Badges({ item }) {
  return item.awards.map((a) => <span key={a.title} className="badge">{a.short || a.title}</span>)
}

export function Card({ item }) {
  return (
    <a className="card" href={href(`/work/${item.id}`)}>
      {item.media && !/\.(mp4|webm)$/.test(item.media) ? <img className="card-media" src={item.media} alt="" /> : null}
      <div className="card-top">
        <CatTag id={item.category} />
        <span className="date">{fmtRange(item.start, item.end)}</span>
      </div>
      <h3>{item.title}</h3>
      {item.summary && <p className="summary">{item.summary}</p>}
      <Meta item={item} />
      {(item.awards.length > 0 || item.tags.length > 0) && (
        <div className="card-foot">
          <Badges item={item} />
          {item.tags.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      )}
    </a>
  )
}

export function Row({ item }) {
  return (
    <a className="row" href={href(`/work/${item.id}`)}>
      <span className="row-date">
        <span className="date">{fmtRange(item.start, item.end)}</span>
        {item.lab && <span className="lab">{item.lab}</span>}
      </span>
      <span className="row-body">
        <span className="row-title">
          <strong>{item.title}</strong>
          <Badges item={item} />
        </span>
        {item.summary && <span className="summary">{item.summary}</span>}
        <Meta item={item} />
      </span>
    </a>
  )
}
