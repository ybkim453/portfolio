import { CatTag, Links } from '../components.jsx'
import { authorshipLabel, byId, cat, fmtDate, fmtRange, goBack, href, items } from '../lib.js'

export function NotFound() {
  return (
    <section className="page-head">
      <h1>Not found</h1>
      <p className="statement">There is no entry with this address.</p>
      <a className="back" href={href('/', { to: 'activities' })}>See all activities →</a>
    </section>
  )
}

export default function Detail({ id }) {
  const item = byId(id)
  if (!item) return <NotFound />
  const main = item.category
  // Previous / next stay inside the entry's category.
  const siblings = items.filter((it) => it.category === main)
  const i = siblings.indexOf(item)
  const prev = siblings[i - 1]
  const next = siblings[i + 1]
  const facts = [
    ['When', fmtRange(item.start, item.end)],
    ['Role', item.role],
    ['Where', item.organization],
    ['Venue', item.venue],
    ['Authorship', authorshipLabel(item)],
  ].filter(([, v]) => v)

  return (
    <article className="detail">
      <p className="crumbs">
        <a href={href('/', { to: 'activities' })}>Activities</a> / <a href={href(`/c/${main}`)}>{cat(main).plural}</a>
      </p>
      <span className="tags-line">
        <a href={href(`/c/${main}`)}><CatTag id={main} /></a>
        {item.context.map((c) => <span key={c} className="type type-minor">{c}</span>)}
      </span>
      <h1>{item.title}</h1>
      {item.summary && <p className="statement">{item.summary}</p>}
      <a className="back detail-back" href={href(`/c/${main}`)} onClick={goBack}>← Back</a>
      <Links links={item.links} />

      {item.media &&
        (/\.(mp4|webm)$/.test(item.media) ? (
          <video className="detail-media" src={item.media} controls />
        ) : (
          <img className="detail-media" src={item.media} alt="" />
        ))}

      <div className="detail-grid">
        <dl className="facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
          {item.tags.length > 0 && (
            <div>
              <dt>Topics</dt>
              <dd className="tag-list">
                {item.tags.map((t) => <span key={t} className="tag">{t}</span>)}
              </dd>
            </div>
          )}
        </dl>

        <div className="detail-body">
          {item.note && <p className="note">{item.note}</p>}

          {item.details.length > 0 && (
            <>
              <h2>{main === 'paper' ? 'What the paper does' : 'What I did'}</h2>
              <ul className="bullets">
                {item.details.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </>
          )}

          {item.awards.length > 0 && (
            <>
              <h2>Awards</h2>
              <ul className="bullets">
                {item.awards.map((a) => (
                  <li key={a.title}>{a.title} ({a.by}), {fmtDate(a.date)}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <nav className="pager">
        {prev ? <a href={href(`/work/${prev.id}`)}>← {prev.title}</a> : <span />}
        {next ? <a href={href(`/work/${next.id}`)}>{next.title} →</a> : <span />}
      </nav>
    </article>
  )
}
