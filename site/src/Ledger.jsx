import { FINDINGS, SEVERITY } from './data.js'

/** The verifier's ledger: every finding the reviewers raised, and the ones a second agent struck before posting. */
export function Ledger() {
  const held = FINDINGS.filter((f) => f.verdict === 'held').length
  const struck = FINDINGS.length - held
  return (
    <figure className="pm-ledger">
      <p className="pm-ledger-head" aria-hidden="true">
        claude-review · 6 of 8 areas · verifier pass
      </p>
      <ol>
        {FINDINGS.map((f) => (
          <li key={f.text} className={`pm-finding is-${f.verdict}`}>
            <span className="pm-sev" role="img" aria-label={SEVERITY[f.sev].name}>
              {SEVERITY[f.sev].mark}
            </span>
            <span className="pm-finding-text">
              {f.verdict === 'struck' ? <s>{f.text}</s> : f.text}
              <small>{f.why}</small>
            </span>
            <span className="pm-verdict">{f.verdict === 'held' ? 'Held' : 'Struck'}</span>
          </li>
        ))}
      </ol>
      <figcaption className="pm-ledger-sum">
        {held} findings reported, <b>{struck} struck</b> by the verifier and never posted. Skipped: privacy and
        performance, with the reason for each.
      </figcaption>
    </figure>
  )
}
