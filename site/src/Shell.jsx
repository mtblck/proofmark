import { AlsoBy, CommandPanel, PageLinks, ThemeToggle, blurAfterPointer, useDismissableDetails, useTheme } from 'site-kit'
import PAGES from './pages.json'
import { KOFI, REPO, VERSION, pathOf } from './data.js'
import { Mark, MiniRow } from './Mark.jsx'
import { AREAS } from './data.js'

/** A command with a Copy button; `inline` sits it in a list of skills. */
export const Cmd = ({ inline = false, ...props }) => (
  <CommandPanel {...props} className={inline ? 'pm-cmd pm-cmd-inline' : 'pm-cmd'} buttonClass="pm-btn pm-btn-small" srClass="pm-sr" />
)

/** The phone and tablet menu. */
function MobileMenu({ current }) {
  const ref = useDismissableDetails()
  return (
    <details ref={ref} className="pm-menu">
      <summary onClick={blurAfterPointer}>
        <span className="pm-burger" aria-hidden="true">
          <i />
          <i />
        </span>
        Menu
      </summary>
      <nav aria-label="Proofmark" className="pm-menu-panel">
        <PageLinks pages={PAGES} current={current} />
        <a className="pm-menu-extra" href={`${pathOf('home')}#install`}>
          Install
        </a>
        <a className="pm-menu-extra" href={REPO}>
          GitHub <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </details>
  )
}

function Header({ current, theme, onToggleTheme }) {
  return (
    <header className="pm-header">
      <div className="pm-wrap pm-bar">
        <a className="pm-brand" href={pathOf('home')} aria-label="Proofmark, overview">
          <Mark size={22} />
          <span>Proofmark</span>
        </a>
        <nav aria-label="Proofmark" className="pm-nav">
          <PageLinks pages={PAGES} current={current} />
        </nav>
        <a className="pm-gh" href={REPO}>
          GitHub <span aria-hidden="true">↗</span>
        </a>
        <a className="pm-btn pm-install" href={`${pathOf('home')}#install`}>
          <span>Install</span>
        </a>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} className="pm-theme" />
        <MobileMenu current={current} />
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="pm-footer">
      <div className="pm-wrap pm-footer-grid">
        <div className="pm-footer-about">
          <p className="pm-footer-name">
            <Mark size={30} />
            Proofmark {VERSION}
          </p>
          <MiniRow areas={AREAS} on={AREAS.map((a) => a.key)} size={20} label="All eight areas struck" />
          <p>Pull request review and project audits for Claude Code. Free and MIT licensed; the name and mark are not.</p>
        </div>
        <nav aria-label="Pages" className="pm-footer-col">
          <h2>Pages</h2>
          <PageLinks pages={PAGES} />
        </nav>
        <nav aria-label="Project" className="pm-footer-col">
          <h2>Project</h2>
          <ul>
            <li>
              <a href={REPO}>Source on GitHub</a>
            </li>
            <li>
              <a href={`${REPO}/issues`}>Report an issue</a>
            </li>
            <li>
              <a href={`${REPO}/blob/main/LICENSE`}>License (MIT)</a>
            </li>
            <li>
              <a href={KOFI}>Buy me a coffee on Ko-fi</a>
            </li>
            <li>
              <a href="/privacy">Privacy</a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="pm-wrap pm-footer-base">
        <p>
          Made by Matt Black: <a href="/">see more of my work</a>.
        </p>
        <p>
          <AlsoBy slug="proofmark" />
        </p>
      </div>
    </footer>
  )
}

/** Every Proofmark page: skip link, sticky header, the page, footer. */
export function Shell({ current, children }) {
  const [theme, toggleTheme] = useTheme()
  return (
    <div className="pm">
      <a href="#main" className="pm-skip">
        Skip to the content
      </a>
      <Header current={current} theme={theme} onToggleTheme={toggleTheme} />
      <main id="main">{children}</main>
      <Footer />
    </div>
  )
}

/** The heading that opens a section, with an optional lead. No eyebrow labels: the punch beside it carries the section. */
export function Head({ title, id, lead, level = 2 }) {
  const H = `h${level}`
  return (
    <div className="pm-head">
      <H id={id} className="pm-h2">
        {title}
      </H>
      {lead && <p className="pm-lead">{lead}</p>}
    </div>
  )
}
