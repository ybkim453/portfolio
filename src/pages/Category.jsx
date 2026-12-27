import { Row } from '../components.jsx'
import { CATEGORIES, categoriesOf, fmtRange, goBack, groupByYear, href, itemYear, items } from '../lib.js'
import { NotFound } from './Detail.jsx'

// A club is a card: what I studied there and the projects made in it.
function ClubCard({ club }) {
  const projects = items.filter((it) => it.club === club.id)
  return (
    <article className="club">
      <div className="club-top">
        <a className="club-name" href={href(`/work/${club.id}`)}>{club.title}</a>
        <span className="date">{fmtRange(club.start, club.end)}</span>
      </div>
      <span className="meta">{[club.organization, club.role].filter(Boolean).join(' · ')}</span>
      {club.details.length > 0 && (
        <>
          <span className="club-label">What I studied</span>
          <ul className="club-list">{club.details.map((d) => <li key={d}>{d}</li>)}</ul>
        </>
      )}
      {projects.length > 0 && (
        <>
          <span className="club-label">Projects made here</span>
          <span className="club-projects">
            {projects.map((p) => <a key={p.id} href={href(`/work/${p.id}`)}>{p.title} →</a>)}
          </span>
        </>
      )}
    </article>
  )
}

export default function Category({ id }) {
  const c = CATEGORIES[id]
  if (!c) return <NotFound />
  const list = items.filter((it) => categoriesOf(it).includes(id))

  return (
    <>
      <section className="page-head">
        <h1>{c.plural}</h1>
        <p className="statement">{c.description}</p>
        <a className="back" href={href('/', { to: 'activities' })} onClick={goBack}>← Back</a>
      </section>

      {list.length === 0 && <p className="empty">Nothing here yet.</p>}

      {id === 'club' ? (
        <div className="clubs">{list.map((it) => <ClubCard key={it.id} club={it} />)}</div>
      ) : (
        groupByYear(list, itemYear).map(([year, rows]) => (
          <section key={year} className="group">
            <h2 className="group-label">{year}</h2>
            <div className="rows">{rows.map((it) => <Row key={it.id} item={it} />)}</div>
          </section>
        ))
      )}
    </>
  )
}
