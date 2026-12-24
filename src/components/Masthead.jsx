import { useEffect, useState } from 'react'
import { workingOn } from '../data/news.js'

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
      <div className="infobar">
        <p>
          <strong>Working on</strong> {workingOn.name} <span>{workingOn.address}</span>
        </p>
        <Today />
      </div>
    </header>
  )
}
