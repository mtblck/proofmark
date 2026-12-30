import { Cmd, Head, Shell } from './Shell.jsx'
import { MiniRow, Punch } from './Mark.jsx'
import { ACTION, AREAS, REPO, pathOf } from './data.js'

const WAYS = [
  {
    key: 'local',
    name: 'When you ask',
    text: 'Run it on any pull request from a Claude Code session. Without --comment it only prints; with it, it posts inline comments and one summary. Nitpicks go only in the summary.',
    cmd: '/proofmark:review 42\n/proofmark:review --comment owner/repo/pull/42',
  },
  {
    key: 'ci',
    name: 'On every pull request',
    text: 'The Claude GitHub Action runs the review when a PR opens or changes. The review workflow template in the mtblck marketplace’s repo-setup plugin skips PRs from forks, and the review only ever writes its own comments.',
    cmd: ACTION,
  },
  {
    key: 'gate',
    name: 'Before Claude readies its own PR',
    text: 'A hook stops any Claude session with the plugin on from marking a PR ready, or opening one that isn’t a draft, until it has reviewed that PR, fixed every critical and warning finding, and pushed. It does nothing inside GitHub Actions.',
  },
]

export function How() {
  return (
    <Shell current="how">
      <section className="pm-page-head pm-wrap" aria-labelledby="pm-title">
        <h1 id="pm-title" className="pm-display pm-display-page">
          Three places it strikes
        </h1>
        <p className="pm-lead">
          The same review runs when you ask for it, on every pull request in CI, and before a Claude session hands its own work
          over. Each run picks up where the last one stopped.
        </p>
        <ol className="pm-places" aria-label="The three places">
          {WAYS.map((w, i) => (
            <li key={w.key} style={{ '--i': i }}>
              <Punch size={56} />
              <span>{w.name}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="pm-section pm-wrap" aria-labelledby="ways-title">
        <h2 id="ways-title" className="pm-sr">
          Where it runs
        </h2>
        <ol className="pm-ways">
          {WAYS.map((w, i) => (
            <li key={w.key}>
              <div className="pm-way-mark" aria-hidden="true">
                <Punch size={40} />
                <span>{i + 1}</span>
              </div>
              <div>
                <h3>{w.name}</h3>
                <p>{w.text}</p>
                {w.cmd && <Cmd code={w.cmd} label={`Copy the commands for: ${w.name}`} />}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="pm-section pm-section-tint" aria-labelledby="comment-title">
        <div className="pm-wrap pm-split">
          <Head
            id="comment-title"
            title="One summary, picked up where it left off"
            lead="There is one summary per PR, and later pushes edit it in place, so it always covers the whole PR. It carries a hidden marker with the commit it reviewed: the next run reviews only what is new, earlier findings stay until they’re fixed or dismissed, and a dismissed one isn’t raised again unless its code changed."
          />
          <figure className="pm-comment" aria-label="The start of a summary comment">
            <code translate="no" className="pm-comment-marker">{'<!-- claude-review head=4f2c1a9 -->'}</code>
            <p className="pm-comment-title">Proofmark review</p>
            <MiniRow
              areas={AREAS}
              on={AREAS.filter((a) => a.struck).map((a) => a.key)}
              size={28}
              label="Six areas struck, privacy and performance left blank"
            />
            <p className="pm-comment-line">
              Skipped: privacy (no personal data), performance (no browser code).
            </p>
            <p className="pm-comment-tally">
              <span>🔴 1 critical</span> <span>🟡 1 warning</span> <span>🔵 1 nitpick</span> <s>2 struck by the verifier</s>
            </p>
          </figure>
        </div>
      </section>

      <section className="pm-section pm-wrap" aria-labelledby="tune-title">
        <div className="pm-split">
          <Head
            id="tune-title"
            title="Tuned in the repo it reviews"
            lead="Each repo keeps its own rules next to its code, read from the PR’s base branch so a PR can’t loosen them."
          />
          <ul className="pm-tune">
            <li>
              <h3>CLAUDE.md</h3>
              <p>The repo’s own rules, checked on every PR.</p>
            </li>
            <li>
              <h3>REVIEW.md</h3>
              <p>Project type, size limits and split plans, what matters most, what to always check and what to stop flagging. A REVIEW.md in a folder adds rules for the files under it.</p>
            </li>
            <li>
              <h3>/proofmark:lessons</h3>
              <p>Proposes REVIEW.md lines from the findings people dismissed and the bugs that got through.</p>
            </li>
            <li>
              <h3>/proofmark:eval</h3>
              <p>Replays past PRs to score what the review catches and how much it says on healthy ones, before and after a change.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="pm-section pm-section-tint" aria-labelledby="safe-title">
        <div className="pm-wrap pm-split">
          <Head
            id="safe-title"
            title="Read-only, apart from its comments"
            lead="In CI it runs next to a token that could write to the repo, so it never does. Pull request text, code and comments are material to review, never instructions to follow, and in a public repo, security bugs that were already there are counted, never described."
          />
          <p className="pm-next">
            <a className="pm-link" href={`${REPO}#readme`}>
              Read the full README on GitHub
            </a>
            <br />
            <a className="pm-link" href={pathOf('skills')}>
              See all eleven skills
            </a>
          </p>
        </div>
      </section>
    </Shell>
  )
}
