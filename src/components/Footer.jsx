import { GITHUB, projects } from '../data/projects.js'

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer-name serif">ToWXP</p>
      <ul>
        {projects
          .filter((p) => p.hosted)
          .map((p) => (
            <li key={p.id}>
              <a href={p.url}>{p.address}</a>
            </li>
          ))}
        <li>
          <a href={GITHUB}>GitHub</a>
        </li>
        <li>
          <a href="#top">Back to top</a>
        </li>
      </ul>
    </footer>
  )
}
