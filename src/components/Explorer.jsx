import { useMemo, useRef, useState } from 'react'
import { projects } from '../data/projects.js'
import { formatDate } from '../lib/format.js'

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'type', label: 'Type' },
  { key: 'address', label: 'Address' },
  { key: 'updated', label: 'Modified' },
]

const linkOf = (project) => project.url ?? project.source
const icon = (project, size) => `/icons/${project.id}-${size}.png`

export default function Explorer() {
  const [selectedId, setSelectedId] = useState('game-backlog')
  const [sort, setSort] = useState({ key: 'updated', desc: true })
  const [view, setView] = useState('details')
  const listRef = useRef(null)

  const sorted = useMemo(() => {
    const sign = sort.desc ? -1 : 1
    return [...projects].sort(
      (a, b) => sign * a[sort.key].localeCompare(b[sort.key]) || a.name.localeCompare(b.name),
    )
  }, [sort])
  const selected = projects.find((p) => p.id === selectedId)

  const sortBy = (key) =>
    setSort((s) => (s.key === key ? { key, desc: !s.desc } : { key, desc: key === 'updated' }))

  // Arrow keys move the selection, as in a real file list.
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step || !e.target.dataset.id) return
    e.preventDefault()
    const next = sorted[sorted.findIndex((p) => p.id === e.target.dataset.id) + step]
    if (!next) return
    setSelectedId(next.id)
    listRef.current.querySelector(`[data-id="${next.id}"]`).focus()
  }

  const itemButton = (project, size) => (
    <button
      type="button"
      className="item"
      data-id={project.id}
      aria-pressed={project.id === selectedId}
      onClick={() => setSelectedId(project.id)}
    >
      <img src={icon(project, size)} width={size} height={size} alt="" />
      <span>{project.name}</span>
    </button>
  )

  return (
    <section className="window" id="projects" aria-labelledby="projects-title">
      <div className="titlebar">
        <img src="/icons/folder-16.png" width="16" height="16" alt="" />
        <h2 id="projects-title">All projects</h2>
      </div>

      <div className="toolbar">
        <div className="toolbar-views" role="group" aria-label="View">
          {['details', 'icons'].map((v) => (
            <button key={v} type="button" className="btn" aria-pressed={view === v} onClick={() => setView(v)}>
              <img src={`/icons/view-${v}-16.png`} width="16" height="16" alt="" />
              {v === 'details' ? 'Details' : 'Icons'}
            </button>
          ))}
        </div>
        <div className="addressbar">
          <span className="addressbar-label">Address</span>
          <span className="addressbar-field">{linkOf(selected)}</span>
          <a className="btn" href={linkOf(selected)} aria-label={`Go to ${selected.name}`}>
            Go
          </a>
        </div>
      </div>

      <div className="window-body">
        <aside className="preview" aria-label="Selected project">
          <div className="preview-title">
            <img src={icon(selected, 32)} width="32" height="32" alt="" />
            <h3>{selected.name}</h3>
          </div>
          {selected.screenshot && (
            <img
              key={selected.id}
              className="preview-shot"
              src={selected.screenshot}
              width="480"
              height="360"
              alt={`Screenshot of ${selected.name}`}
            />
          )}
          <p>{selected.summary}</p>
          <dl>
            <dt>Built with</dt>
            <dd>{selected.builtWith}</dd>
            <dt>Language</dt>
            <dd>{selected.language}</dd>
          </dl>
          <ul className="preview-links">
            {selected.url && (
              <li>
                <img src="/icons/site-16.png" width="16" height="16" alt="" />
                <a href={selected.url}>Open the site</a>
              </li>
            )}
            <li>
              <img src="/icons/source-16.png" width="16" height="16" alt="" />
              <a href={selected.source}>Source code</a>
            </li>
          </ul>
        </aside>

        <div className="files" ref={listRef} onKeyDown={onKeyDown}>
          {view === 'details' ? (
            <table>
              <thead>
                <tr>
                  {COLUMNS.map((c) => (
                    <th
                      key={c.key}
                      scope="col"
                      className={`col-${c.key}`}
                      aria-sort={sort.key === c.key ? (sort.desc ? 'descending' : 'ascending') : undefined}
                    >
                      <button type="button" onClick={() => sortBy(c.key)}>
                        {c.label}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => (
                  <tr
                    key={p.id}
                    className={p.id === selectedId ? 'selected' : undefined}
                    onClick={() => setSelectedId(p.id)}
                    onDoubleClick={() => window.location.assign(linkOf(p))}
                  >
                    <td className="col-name">{itemButton(p, 16)}</td>
                    <td className="col-type">{p.type}</td>
                    <td className="col-address">{p.address}</td>
                    <td className="col-updated">{formatDate(p.updated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ul className="icons">
              {sorted.map((p) => (
                <li key={p.id} onDoubleClick={() => window.location.assign(linkOf(p))}>
                  {itemButton(p, 32)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="statusbar">
        <span>{projects.length} projects</span>
        <span>{projects.filter((p) => p.url).length} run in the browser</span>
      </div>
    </section>
  )
}
