import { useState } from 'react'
import { news } from '../data/news.js'
import { formatDate } from '../lib/format.js'

export default function NewsBar() {
  const [index, setIndex] = useState(0)
  const item = news[index]
  return (
    <section className="news" aria-label="News">
      <h2>News</h2>
      <p aria-live="polite">
        <time dateTime={item.date}>{formatDate(item.date)}</time>
        <span>{item.text}</span>
      </p>
      <div className="news-buttons">
        <button type="button" className="btn" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          Newer
        </button>
        <button type="button" className="btn" onClick={() => setIndex(index + 1)} disabled={index === news.length - 1}>
          Older
        </button>
      </div>
    </section>
  )
}
