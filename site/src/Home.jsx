import { Cmd, Head, Shell } from './Shell.jsx'
import { Plate } from './Plate.jsx'
import { Ledger } from './Ledger.jsx'
import { Punch } from './Mark.jsx'
import { ACTION, AREAS, INSTALL, LIMITS, SETTINGS, pathOf } from './data.js'

export function Home() {
  return (
    <Shell current="home">
      <section className="pm-stage" aria-labelledby="pm-title">
        <div className="pm-wrap pm-hero">
          <div className="pm-hero-text">
            <h1 id="pm-title" className="pm-display">
              Struck once it has passed.
            </h1>
            <p className="pm-lead">
              Proofmark reviews pull requests in Claude Code. It runs only the areas a change needs, measures every file it
              touches, and reports nothing a second agent couldn’t verify.
            </p>
            <p className="pm-hero-links">
              <a className="pm-btn pm-btn-paper" href="#install">
                <span>Install</span>
              </a>
              <a className="pm-link" href="#areas">
                What each mark checks
              </a>
            </p>
          </div>
          <div className="pm-plate-block">
            <p className="pm-plate-note">
              A UI change that adds a data fetch: six areas struck, two left blank. Point at a mark, or tap one, to see what it
              checks.
            </p>
            <Plate />
          </div>
        </div>
      </section>

      <section id="areas" className="pm-section pm-wrap" aria-labelledby="areas-title">
        <Head
          id="areas-title"
          title="Only the areas a change needs"
          lead="Each review works out the project type and what the PR does, then runs the areas that apply, side by side. The summary names the ones it skipped and why."
        />
        <ul className="pm-areas">
          {AREAS.map((a) => (
            <li key={a.key} className={a.struck ? '' : 'is-blank'}>
              <Punch size={34} struck={a.struck} />
              <h3>{a.name}</h3>
              <p className="pm-when">{a.when}</p>
              <p>{a.checks}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="pm-section pm-section-tint" aria-labelledby="verify-title">
        <div className="pm-wrap pm-split">
          <Head
            id="verify-title"
            title="Nothing posted until it holds up"
            lead="Reviewers raise findings. A separate agent then tries to break each one against the code, and strikes what doesn’t survive. What’s left is graded critical, warning or nitpick."
          />
          <div>
            <Ledger />
            <p className="pm-fine">Example findings, written to show the format. They don’t come from a real review.</p>
          </div>
        </div>
      </section>

      <section className="pm-section pm-wrap" aria-labelledby="size-title">
        <div className="pm-split">
          <Head
            id="size-title"
            title="It catches the file that grows a little every week"
            lead="A review that reads only the diff never flags a file that grows 50 lines per PR. Proofmark measures each touched file before and after, so the PR that pushes it over a limit owns the finding, with a plan for what to split out."
          />
          <div>
            <div className="pm-ruler" role="img" aria-label="A file at 431 lines, past the 300-line warning and the 400-line limit">
              <span className="pm-ruler-bar" />
              <span className="pm-ruler-tick" style={{ '--at': 300 / 500 }}>300</span>
              <span className="pm-ruler-tick is-limit" style={{ '--at': 400 / 500 }}>
                400
              </span>
              <span className="pm-ruler-end">431 lines</span>
            </div>
            <table className="pm-table">
              <caption className="pm-sr">Size limits</caption>
              <thead>
                <tr>
                  <th scope="col">Limit</th>
                  <th scope="col">🟡 over</th>
                  <th scope="col">🔴 over</th>
                </tr>
              </thead>
              <tbody>
                {LIMITS.map((l) => (
                  <tr key={l.what}>
                    <th scope="row">
                      <Punch size={18} struck={l.hit} />
                      {l.what}
                    </th>
                    <td>{l.warn}</td>
                    <td>{l.block}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="pm-fine">Struck: the limit the 431-line file breaks. Tests, generated code and data are exempt, and a repo can set its own limits in REVIEW.md.</p>
          </div>
        </div>
      </section>

      <section id="install" className="pm-section pm-section-tint" aria-labelledby="install-title">
        <div className="pm-wrap pm-install-grid">
          <Head id="install-title" title="Install" lead="In Claude Code 2.1.275 or later:" />
          <div className="pm-install-steps">
            <Cmd code={INSTALL} label="Copy the install commands" />
            <p>To have it in every session on a repo, including Claude Code on the web, add this to the repo’s .claude/settings.json:</p>
            <Cmd code={SETTINGS} label="Copy the settings" />
            <p>To review every pull request, add a step like this to a workflow that runs the Claude GitHub Action:</p>
            <Cmd code={ACTION} label="Copy the workflow step" />
            <p>
              <a className="pm-link" href={pathOf('how')}>
                How it runs in CI and in a session
              </a>
            </p>
          </div>
        </div>
      </section>
    </Shell>
  )
}
