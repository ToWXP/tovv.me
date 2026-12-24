import { useEffect, useState } from 'react'
import { GITHUB, projects } from '../data/projects.js'

function Today() {
  // Set after mounting: the prerendered page can't know the visitor's date.
  const [now, setNow] = useState(null)
  useEffect(() => setNow(new Date()), [])
  if (!now) return null
  return (
    <time dateTime={now.toISOString().slice(0, 10)}>
      {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
    </time>
  )
}

export default function Masthead() {
  return (
    <header>
      <div className="masthead">
        <div className="masthead-text">
          <h1 className="serif">tovv.me</h1>
          <p>Exam training, study notes and small software by ToWXP.</p>
        </div>
        <img className="masthead-machine" src="/img/hero.webp" width="800" height="600" alt="" fetchPriority="high" />
      </div>
      <nav className="navbar" aria-label="Main">
        <ul>
          {projects
            .filter((p) => p.hosted)
            .map((p) => (
              <li key={p.id}>
                <a href={p.url}>{p.name}</a>
              </li>
            ))}
          <li>
            <a href="#projects">All projects</a>
          </li>
          <li>
            <a href={GITHUB}>GitHub</a>
          </li>
        </ul>
        <span className="navbar-date">
          <Today />
        </span>
      </nav>
    </header>
  )
}
