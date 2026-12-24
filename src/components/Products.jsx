import { projects } from '../data/projects.js'

export default function Products() {
  return (
    <section className="products" aria-label="Hosted sites">
      {projects
        .filter((p) => p.hosted)
        .map((p) => (
          <article key={p.id} className="product">
            <a className="product-image" href={p.url} tabIndex={-1} aria-hidden="true">
              <img src={p.hosted.image} width="640" height="520" alt="" />
            </a>
            <h2 className="serif">
              <a href={p.url}>{p.hosted.heading}</a>
            </h2>
            <p className="product-tagline">{p.hosted.tagline}</p>
            <p className="product-text">{p.summary}</p>
            <ul>
              {p.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <p className="product-link">
              <a href={p.url}>{p.address}</a>
            </p>
          </article>
        ))}
    </section>
  )
}
