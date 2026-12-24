import { GITHUB } from '../data/projects.js'

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer-name serif">ToWXP</p>
      <a href={GITHUB}>
        <img src="/icons/github-24.png" width="48" height="48" alt="" />
        GitHub
      </a>
    </footer>
  )
}
