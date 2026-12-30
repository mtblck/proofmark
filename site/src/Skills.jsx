import { Cmd, Shell } from './Shell.jsx'
import { MiniRow, Punch } from './Mark.jsx'
import { AREAS, SKILLS, PROFILES, pathOf } from './data.js'

const GROUPS = [...new Set(SKILLS.map((s) => s.group))]

export function Skills() {
  return (
    <Shell current="skills">
      <section className="pm-page-head pm-wrap" aria-labelledby="pm-title">
        <h1 id="pm-title" className="pm-display pm-display-page">
          Eleven skills, one checklist
        </h1>
        <p className="pm-lead">
          A PR review and an audit read the same checklist for each area, so a pull request and the whole project are judged by
          the same rules. Dependabot PRs get their own review, which vets every new version’s supply chain. Ask in words, or call a skill by name.
        </p>
        <nav aria-label="Skills on this page" className="pm-toc">
          <ul>
            {SKILLS.map((s) => (
              <li key={s.key}>
                <a href={`#${s.key}`}>{s.key}</a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {GROUPS.map((g) => (
        <section key={g} className="pm-section pm-wrap pm-group" aria-labelledby={`g-${g}`}>
          <h2 id={`g-${g}`} className="pm-h2">
            {g}
          </h2>
          <div className="pm-skills">
            {SKILLS.filter((s) => s.group === g).map((s) => (
              <article key={s.key} id={s.key} className="pm-skill" aria-labelledby={`${s.key}-name`}>
                <header>
                  <Punch size={30} />
                  <h3 id={`${s.key}-name`} translate="no">
                    {s.key}
                  </h3>
                </header>
                <MiniRow
                  areas={AREAS}
                  on={s.areas}
                  label={s.areas.length === AREAS.length ? 'Every area' : `Area: ${AREAS.find((a) => a.key === s.areas[0]).name}`}
                />
                <p>{s.text}</p>
                <dl>
                  <div>
                    <dt>Reads</dt>
                    <dd>{s.reads}</dd>
                  </div>
                  <div>
                    <dt>Writes</dt>
                    <dd>{s.writes}</dd>
                  </div>
                </dl>
                <Cmd code={s.cmd} label={`Copy the ${s.key} command`} inline />
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="pm-section pm-section-tint pm-section-tight" aria-labelledby="types-title">
        <div className="pm-wrap pm-split">
          <div className="pm-head">
            <h2 id="types-title" className="pm-h2">
              Rules for the kind of project it is
            </h2>
            <p className="pm-lead">
              Architecture is judged against the project’s type, which each review works out first. A Godot game and a SaaS app
              don’t fail for the same reasons.
            </p>
          </div>
          <ul className="pm-chips">
            {PROFILES.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="pm-wrap">
          <p className="pm-next">
            <a className="pm-link" href={pathOf('how')}>
              Next: how it runs in CI and in a session
            </a>
          </p>
        </div>
      </section>
    </Shell>
  )
}
