<p align="center"><img src="brand/dist/svg/horizontal.svg" alt="Proofmark" width="360"></p>

# Proofmark

A Claude Code plugin that reviews pull requests and audits whole projects. A proof
mark is the stamp put on metal once it has passed testing; this does that for code.
Each review works out the project type and what the PR does, runs only the areas that
apply, verifies every finding before it reports it, and holds file size limits so a
file that grows a little in every PR still gets caught.

More at [mattblack.space/skills/proofmark](https://mattblack.space/skills/proofmark/).

Formerly `pr-review` in [mtblck/claude-marketplace](https://github.com/mtblck/claude-marketplace)
(moved at its version 2.2.1, first piloted in `mtblck/boards`). The commands are now
`/proofmark:review`, `/proofmark:audit` and so on.

## Install

In Claude Code (2.1.275 or later):

```
/plugin install proofmark --marketplace mtblck/proofmark
```

Or add the marketplace first, which works on older versions too:

```
/plugin marketplace add mtblck/proofmark
/plugin install proofmark@proofmark
```

To have it in every session on a repo (including Claude Code on the web), add
this to the repo's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "proofmark": { "source": { "source": "github", "repo": "mtblck/proofmark" } }
  },
  "enabledPlugins": { "proofmark@proofmark": true }
}
```

It's also in [mtblck/claude-marketplace](https://github.com/mtblck/claude-marketplace)
as `proofmark@mtblck`, which is how Matt's repos and their review workflow load it.
In the [Claude GitHub Action](https://github.com/anthropics/claude-code-action):

```yaml
      - uses: anthropics/claude-code-action@v1
        with:
          claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
          plugin_marketplaces: https://github.com/mtblck/claude-marketplace.git
          plugins: proofmark@mtblck
          prompt: "/proofmark:review --comment ${{ github.repository }}/pull/${{ github.event.pull_request.number }}"
```

The full workflow is the `claude-review.yml` template in that marketplace's
`repo-setup` plugin.

## `review`: pull requests

The review works out the project type and what the PR does, then runs only the areas
that apply, in parallel:

| Area | Runs |
| --- | --- |
| Correctness | always |
| Tests, docs and repo rules | always |
| Code quality and architecture | when source code, a package manifest or an API spec changes (skills, hooks and scripts count) |
| Security | on everything except docs, tests, copy and pure styling |
| Privacy | when personal data, user content, third parties, analytics or LLM calls are involved |
| Accessibility | when UI markup, components or styles change, or a game's input, menus or HUD |
| UI and UX | when what a person sees or does changes |
| Performance | when browser code, dependencies, assets or build config change, or a game's per-frame code, shaders or models |

A separate agent verifies every finding, and the rest is graded 🔴 critical, 🟡 warning
or 🔵 nitpick. With `--comment` it posts each critical and warning as an inline comment on
its line, and one summary comment: the verdict and counts first, critical findings open,
warnings as linked one-liners, and nitpicks, what was checked, dismissed findings and
bugs already there in collapsed sections. Later pushes edit that same summary instead of
adding another; its `<!-- claude-review head=<sha> -->` marker makes a re-run review only
what changed since.

Also in every review:

- **Two correctness passes** on PRs over about 300 changed lines, or that touch auth,
  payments, data writes, migrations or security rules: independent reviewers with the
  files in different orders, merged before verification.
- **Linked issue**: a PR that fixes or closes an issue is checked against what the issue
  asks for; an unexplained missing piece is 🟡.
- **Dismissed findings**: a finding a maintainer dismissed on the same PR (👎 or a reply;
  others' reactions don't count) isn't raised again unless its code changed, and the
  summary lists it. Security findings still count in the verdict.
- **Bugs already there**: real bugs a reviewer sees in a touched file that the PR didn't
  cause go in a collapsed section of the summary (up to five), never inline and never in
  the verdict, instead of being dropped. In a public repo, ones with security or privacy
  impact are only counted, and no reviewer or verifier returns their details.
- **Security "Don't report" list**: common false positives (generic DoS, leaks, memory
  safety in memory-safe code, public keys meant to be public) are rejected unless they
  show a concrete path to harm. Missing rate limits on endpoints that cost money, send
  something or write data still count.

The performance area reads the bundle-size and Lighthouse numbers from the repo's
`perf.yml` run (the `repo-setup` template) when there is one.

### Size and structure

A review that only looks at the diff misses a file that grows a little in every PR. So
this one also measures each changed file before and after. Growing a file that is over
a limit is that PR's finding even though the file was already big, and the fix names
what to split out. The main limits (all in
[`checklist.md`](skills/architecture/checklist.md)):

| | 🟡 over | 🔴 over |
| --- | --- | --- |
| Any source file | 300 lines | 400 |
| App entry point (`App.tsx`, `page.tsx`) | 200 | 400 |
| Function or component body | 80 | 150 |

Growth under 10 lines is 🟡 at most. Tests, generated code and data are exempt.

Architecture rules depend on the project type:
[web app or SaaS](skills/architecture/profiles/web-app.md),
[API or backend service](skills/architecture/profiles/api.md),
[Godot game](skills/architecture/profiles/godot.md),
[Claude plugin](skills/architecture/profiles/claude-plugin.md),
[browser extension](skills/architecture/profiles/browser-extension.md),
[desktop app](skills/architecture/profiles/desktop.md),
[library, package or CLI](skills/architecture/profiles/library-cli.md).

A Godot game also gets [its own checks in every area](skills/review/godot.md): what goes
wrong on screen, in sound and in play while the tests still pass.

### APIs, packages and testability

When other code depends on what a repo ships, the review also uses
[`contracts.md`](skills/architecture/contracts.md). It first works out who the callers are,
because that decides how strict to be:

| Callers | A breaking change needs |
| --- | --- |
| Public (an npm package, a documented API, customer webhooks) | a new major version, migration notes and a deprecation first |
| Private, deployed apart (a mobile app, another service or repo) | old and new working side by side until every caller has moved |
| Private, shipped together (a workspace package, the app's own routes) | every caller updated in the same PR |

It then checks the design of new contracts, the npm package that users really get, how it
is published, and whether tests cover the contract from the caller's side. Testability
(can the logic run without the real network, clock or database?) is checked in every
project type.

### Running it

When CI uploads a coverage report (the `ci.yml` template in `repo-setup`), the
review workflow passes it with `--coverage <dir>` and the tests area reports new
functions and branches that no test runs, each still verified against the tests.

- Locally: `/proofmark:review 42` (prints only) or `/proofmark:review --comment owner/repo/pull/42`.
- In CI: the `claude-review.yml` template in the `repo-setup` plugin (see Install).
- Before a session readies its own PR: automatic, see below.

### The ready-for-review hook

`hooks/ready-gate.sh` makes the review part of readying a PR in any Claude session
that has the plugin enabled, rather than leaving it to the review Action. It denies:

- marking a PR ready (`mcp__github__update_pull_request` with `draft: false`,
  `gh pr ready`, or `gh api` to `pulls/<n>/…/ready_for_review` or with `draft=false`)
  until `/proofmark:review <n>` has run on that PR in the session, and
- opening a PR that isn't a draft (`mcp__github__create_pull_request`, `gh pr create`
  or `gh api …/pulls` without draft), so every PR goes through that step.

The denial tells Claude to run the review (print only), fix every 🔴 and 🟡 finding,
push, and mark the PR ready again. A review counts when it starts, through the
`Skill` tool or a typed `/proofmark:review <n>`; the PR numbers are kept per
session under `$TMPDIR/pr-review-gate/` (the folder pr-review used, so both share it), so a new session reviews again. When the
user says to skip the review for a PR, the denial names the one-line command that
records it. The hook does nothing in GitHub Actions (`GITHUB_ACTIONS` is set) and
lets everything through when `jq` is missing.

Per-repo tuning lives in the reviewed repo, not here: `CLAUDE.md` rules and an
optional `REVIEW.md` (project type, size limits and split plans, what matters most, what
to always check, what to stop flagging), both read from the PR's base branch. A root
`REVIEW.md` can include other files with a line holding only `@<file>`, and a `REVIEW.md`
in a subdirectory adds rules for the files under it.

## `dependabot`: Dependabot pull requests

`/proofmark:dependabot 42` (prints only), `--comment` to post, or `--out` to write the
comment to `/tmp/depreview/comment.md` for a separate job to post. Moved here from the
`dependency-review` plugin, whose command was `/dependency-review:dependabot`.

1. Lists what the diff really changes (grouped PRs hide transitive bumps and majors),
   and which advisories it fixes or leaves open.
2. Classifies every advisory as EXPLOITABLE, REACHABLE BUT PRECONDITION UNMET, NOT
   REACHABLE or UNDETERMINED, with `file:line` evidence. "Shipped" means bundled into
   the browser build or running on the server, not the dependencies/devDependencies
   split; build tools still matter because they run in CI and Vercel builds with secrets.
3. Vets every introduced version, transitive ones included: age (under 3 days is
   TOO NEW), publisher, provenance, install scripts / `build.rs` / `.pth`, new
   dependencies, the code diff, lockfile hygiene. npm, Cargo, PyPI and GitHub Actions.
4. Reads CI's result instead of installing anything, and posts one comment with a
   verdict: SAFE TO MERGE, HOLD: TOO NEW, DO NOT MERGE: SUPPLY-CHAIN RED FLAG or
   NEEDS HUMAN REVIEW. It updates that comment when Dependabot pushes again.

It never merges, approves or runs package code, and treats advisories, changelogs and
package source as untrusted text. In CI it runs from the `claude-dependabot.yml` template
in `repo-setup`, which runs the review with a read-only token and posts its comment
from a second job. Runs that Dependabot starts only see Dependabot secrets, so
`CLAUDE_CODE_OAUTH_TOKEN` must be added there too.

## Measuring and tuning the review

- `/proofmark:eval`: replays the review (`review --replay`, which never posts) on past
  PRs with a known outcome and scores **recall** (known problems caught, in most runs) and
  **noise** (findings per healthy PR). `--build` proposes cases from fix PRs, reverts,
  human review comments and audits. Cases live in `.claude/review-eval/cases.json`, or in
  a private file for security cases in a public repo. Run it before and after changing a
  checklist or `REVIEW.md`; a change smaller than the run-to-run spread is noise.
  `--baseline` also scores the bundled `/code-review` on the same cases.
- `/proofmark:lessons`: reads what happened to past Claude reviews (fixed, dismissed,
  ignored) and which bugs got through, and proposes `REVIEW.md` lines (`Always check`,
  `Don't flag`), eval cases and plugin changes. It changes nothing unless asked.
  Per-run eval reviews are kept outside the repo; only the scores sit next to the cases.

The ideas come from comparing this plugin with Anthropic's Code Review and `/eval-builder`,
Cursor Bugbot, Greptile, CodeRabbit and Qodo (December 2026): they measure their reviews and
learn from what happens to their comments, and this plugin now does both in git.

## Audits

The deeper, on-demand passes over a whole repo, a feature or a branch. They find what is
already there, which no PR review reports:

- `/proofmark:audit`: the full project health check. Picks the areas that apply, adds
  tests, docs, dependencies and dead code, runs them all and merges them into one report
  with a grade per area and a fix-first list. It also ranks hotspots (big files that change
  often) and shows what moved since the last audit, or over the last 90 days when there
  isn't one. Start here on a repo that has only had PR reviews. Tests and docs use the
  `maintenance` plugin's `test-gaps` and `docs-check` when it is on. In a public repo,
  security findings stay in the conversation and are never saved.
- `/proofmark:architecture`: code quality and architecture. Measures file sizes, growth
  and churn, maps dependencies, applies the project-type rules, checks the contract that
  callers of an API or a package rely on, and gives each oversized file a split plan as a
  series of small PRs.
- `/proofmark:security`: maps the attack surface and trust boundaries, then checks access
  control, APIs and webhooks, Supabase/Firebase rules, secrets, injection, headers and CSP,
  abuse limits, CI workflows, package publishing and dependencies; verified, graded Critical
  to Low.
- `/proofmark:privacy`: maps what data is collected, where it goes and how long it stays,
  then checks it against the privacy page and store listings.
- `/proofmark:accessibility`: WCAG 2.2 AA. A code pass, then a real-browser pass
  (axe, keyboard walkthrough, 320 px and 200% zoom, reduced motion) when the app runs.
- `/proofmark:ux`: walks each flow as a user: states, feedback, errors, undo,
  consistency, copy and responsive layout, in the code and in a browser.
- `/proofmark:performance`: builds the app, measures gzipped bundles and runs
  Lighthouse locally, then finds the causes in the code (heavy dependencies,
  splitting, images, fonts and scripts, waterfalls, client/server boundaries).

Each area has a `checklist.md`, which the `review` skill reads too, so a PR and an
audit are judged by the same list.
`repo-setup`
(the review workflow and CI templates) and `maintenance` (`test-gaps`, `docs-check`, which
the audit uses when they are on) are in
[mtblck/claude-marketplace](https://github.com/mtblck/claude-marketplace).

## Licence

MIT, see [LICENSE](LICENSE). [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists
the ideas it draws on and the website's fonts.

The Proofmark name and logos, everything in `brand/` and the copies of the mark in `site/`, are not covered by the MIT licence; see
[`brand/LICENSE`](brand/LICENSE) and [`brand/TRADEMARKS.md`](brand/TRADEMARKS.md).
