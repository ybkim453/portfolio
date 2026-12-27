import { allAwards, categoriesOf, categoryList, countBy, fmtDate, fmtRange, href, items, profile } from '../lib.js'
import Timeline from './Timeline.jsx'

function Entry({ e }) {
  return (
    <li className="entry">
      <span className="date">{fmtRange(e.start, e.end)}</span>
      <span>
        <strong>{e.title}</strong>
        {e.url ? (
          <a className="entry-place" href={e.url} target="_blank" rel="noreferrer">{e.place} ↗</a>
        ) : (
          <span className="entry-place">{e.place}</span>
        )}
        {e.note && <span className="meta">{e.note}</span>}
      </span>
    </li>
  )
}

// "Contest, Track, Silver Prize" -> ["Contest, Track", "Silver Prize"]. The prize goes to the right of the row.
function splitAward(a) {
  const i = a.title.lastIndexOf(', ')
  const last = i < 0 ? '' : a.title.slice(i + 2)
  return /(Award|Prize|Winner)$/.test(last) ? [a.title.slice(0, i), last] : [a.title, '']
}

export default function Home() {
  const l = profile.links
  const counts = countBy(items, categoriesOf)

  return (
    <>
      <section className="intro" id="home">
        {profile.photo && <img className="photo" src={profile.photo} alt={profile.name} />}
        <h1>{profile.name}</h1>
        <p className="eyebrow">{profile.role}</p>
        <p className="headline">{profile.headline}</p>
        <h2 className="about-title">About</h2>
        <p className="statement">{profile.statement}</p>
        <p className="intro-links">
          {l.github && <a className="button ghost" href={l.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
          {l.linkedin && <a className="button ghost" href={l.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}
          {l.cv && <a className="button ghost" href={l.cv} download>CV (PDF) ↓</a>}
        </p>
      </section>

      <section>
        <h2>Research interests</h2>
        <dl className="interests">
          {profile.interests.map((i) => (
            <div key={i.label}>
              <dt>{i.label}</dt>
              <dd>{i.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="activities">
        <h2>Activities by category</h2>
        <div className="doors">
          {categoryList.filter((c) => counts[c.id]).map((c) => (
            <a key={c.id} className="door" href={href(`/c/${c.id}`)} style={{ '--c': c.color, '--cd': c.colorDark || c.color }}>
              <span className="door-count">{counts[c.id]}</span>
              <strong>{c.plural} →</strong>
              <span className="meta">{c.description}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="two-col">
        <div>
          <h2>Lab Experience</h2>
          <ul className="entries">{profile.experience.map((e) => <Entry key={e.place} e={e} />)}</ul>
        </div>
        <div>
          <h2>Education</h2>
          <ul className="entries">{profile.education.map((e) => <Entry key={e.place} e={e} />)}</ul>
        </div>
      </section>

      <section id="awards">
        <h2>Awards</h2>
        <ul className="awards">
          {allAwards.map((a) => {
            // An award tied to an entry opens that entry; the others are plain rows.
            const [name, prize] = splitAward(a)
            const body = (
              <>
                <span className="date">{fmtDate(a.date)}</span>
                <span className="award-main">
                  <strong>{name}</strong>
                  {a.item && <span className="meta">{a.item.title}</span>}
                </span>
                {prize && <strong className="award-prize">{prize}</strong>}
              </>
            )
            return (
              <li key={a.title + a.date}>
                {a.item ? <a className="award-card" href={href(`/work/${a.item.id}`)}>{body}</a> : <div className="award-card">{body}</div>}
              </li>
            )
          })}
        </ul>
      </section>

      <Timeline />
    </>
  )
}
