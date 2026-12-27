import { useState } from 'react'
import { metaText } from '../components.jsx'
import { categoryList, fmtDate, fmtRange, groupByYear, href, timelineEvents } from '../lib.js'

const EVENTS = timelineEvents()

// The year spine at the bottom of the home page.
// Every chip starts selected; a chip switches its category (or the awards) off and on.
export default function Timeline() {
  const [off, setOff] = useState(() => new Set())
  const toggle = (id) =>
    setOff((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const shown = EVENTS.filter((e) => (e.kind === 'award' ? !off.has('awards') : !off.has(e.item.category)))
  const years = groupByYear(shown, (e) => e.date.slice(0, 4))
  const lastYear = years.length - 1

  return (
    <section id="timeline" className="timeline">
      <h2>Timeline</h2>
      <p className="timeline-sub">Everything by year</p>

      <div className="filters">
        <div className="filter-row filter-show">
          <span className="filter-label">Show</span>
          {[...categoryList, { id: 'awards', plural: 'Awards' }].map((c) => (
            <button key={c.id} type="button" className={`chip${off.has(c.id) ? '' : ' on'}`} aria-pressed={!off.has(c.id)} onClick={() => toggle(c.id)}>
              {c.plural}
            </button>
          ))}
        </div>
        <div className="filter-row">
          <span className="filter-label">Jump to</span>
          {years.map(([y]) => (
            <button key={y} type="button" className="chip" onClick={() => document.getElementById(`y${y}`)?.scrollIntoView({ behavior: 'smooth' })}>
              {y}
            </button>
          ))}
        </div>
      </div>

      <div className="spine">
        {years.map(([y, list], yi) => (
          <div key={y} id={`y${y}`} className="year">
            <h3 className="year-label">{y}</h3>
            <ol className="events">
              {list.map((e, i) => {
                const last = i === list.length - 1
                const cls = `event${last ? (yi === lastYear ? ' last-all' : ' last-year') : ''}`
                return e.kind === 'item' ? (
                  <li key={`i-${e.item.id}`} className={cls}>
                    <span className="date">{fmtRange(e.item.start, e.item.end)}</span>
                    <span className="event-body">
                      <a className="event-title" href={href(`/work/${e.item.id}`)}>{e.item.title}</a>
                      <span className="meta">{metaText(e.item)}</span>
                    </span>
                  </li>
                ) : (
                  <li key={`a-${e.award.title}-${e.award.date}`} className={cls}>
                    <span className="date">{fmtDate(e.date)}</span>
                    <span className="event-body">
                      {e.item ? (
                        <a className="event-title" href={href(`/work/${e.item.id}`)}>{e.award.title}</a>
                      ) : (
                        <span className="event-title">{e.award.title}</span>
                      )}
                      {e.item && <span className="meta">for {e.item.title}</span>}
                    </span>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  )
}
