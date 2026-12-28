import { PageLinks } from 'site-kit'
import { Shell } from './Shell.jsx'
import PAGES from './pages.json'

/** What an address the site doesn't have shows. */
export function Missing() {
  return (
    <Shell>
      <section className="pm-page-head pm-wrap" aria-labelledby="pm-title">
        <h1 id="pm-title" className="pm-display pm-display-page">
          Nothing at this address
        </h1>
        <p className="pm-lead">The page may have moved, or the link may be mistyped. These are the pages Proofmark has:</p>
        <nav className="pm-toc" aria-label="Pages that are here">
          <PageLinks pages={PAGES} />
        </nav>
      </section>
    </Shell>
  )
}
