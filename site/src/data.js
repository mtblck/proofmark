/**
 * Words the Proofmark pages share. Everything here comes from the plugin's repo
 * (README, each skill’s SKILL.md, skills/architecture/checklist.md, hooks/). The example
 * findings are illustrations of the review's output, not quotes from a real review.
 */
import PAGES from './pages.json'
import plugin from '../../.claude-plugin/plugin.json'

/** The plugin's own version, so the site can't fall behind it. */
export const VERSION = plugin.version
export const REPO = 'https://github.com/mtblck/proofmark'
export const KOFI = 'https://ko-fi.com/mtblck'
export const pathOf = (key) => PAGES.find((p) => p.key === key).path

export const INSTALL = `/plugin marketplace add mtblck/proofmark
/plugin install proofmark@proofmark`

export const SETTINGS = `{
  "extraKnownMarketplaces": {
    "proofmark": { "source": { "source": "github", "repo": "mtblck/proofmark" } }
  },
  "enabledPlugins": { "proofmark@proofmark": true }
}`

export const ACTION = `- uses: anthropics/claude-code-action@v1
  with:
    claude_code_oauth_token: \${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
    plugin_marketplaces: https://github.com/mtblck/proofmark.git
    plugins: proofmark@proofmark
    prompt: "/proofmark:review --comment \${{ github.repository }}/pull/\${{ github.event.pull_request.number }}"`

/**
 * The eight review areas, in the order the summary lists them. `struck` is the
 * hero's example PR (a UI change with a new data fetch): the areas it needed.
 */
export const AREAS = [
  { key: 'correctness', cap: 'Does the change do what it says, and what breaks at the edges?', short: 'correct', name: 'Correctness', when: 'Every PR.', checks: 'Logic, edge cases, error paths and whether the change does what it says. Two independent passes on big or risky PRs.', struck: true },
  { key: 'tests', cap: 'Is the new code tested, are the docs still true, and are the repo’s rules kept?', short: 'tests', name: 'Tests, docs and repo rules', when: 'Every PR.', checks: 'New code with no test that runs it, docs the change made wrong, and the repo’s own CLAUDE.md rules.', struck: true },
  { key: 'architecture', cap: 'Did a file or function pass its size limit, and does the structure fit the project type?', short: 'structure', name: 'Code quality and architecture', when: 'When source code, a package manifest or an API spec changes.', checks: 'File and function size limits, measured before and after, the rules for the project’s type, testability, and breaking changes to APIs and packages.', struck: true },
  { key: 'security', cap: 'Who can reach this, with what, and what could they make it do?', short: 'security', name: 'Security', when: 'Everything but docs, tests, copy and pure styling.', checks: 'Access control, APIs and webhooks, secrets, injection, headers, abuse limits, CI workflows and package publishing.', struck: true },
  { key: 'privacy', cap: 'Not needed here: the change touches no personal data, analytics or LLM calls.', short: 'privacy', name: 'Privacy', when: 'When personal data, third parties, analytics or LLM calls are involved.', checks: 'What is collected, where it goes, how long it stays, and whether the privacy page says so.', struck: false },
  { key: 'accessibility', cap: 'Can it be used by keyboard and screen reader, with enough contrast?', short: 'a11y', name: 'Accessibility', when: 'When UI markup, components, styles or a game’s input and menus change.', checks: 'Names, roles, keyboard, focus, contrast, motion and live regions, against WCAG 2.2 AA.', struck: true },
  { key: 'ux', cap: 'Does every state of the new screen tell the person what is going on?', short: 'ui', name: 'UI and UX', when: 'When what a person sees or does changes.', checks: 'Every state (empty, loading, error, success), feedback, copy and consistency with the app’s own components.', struck: true },
  { key: 'performance', cap: 'Not needed here: no new dependencies, assets or build config.', short: 'perf', name: 'Performance', when: 'When browser code, dependencies, assets, build config or a game’s per-frame code change.', checks: 'Bundle size, Lighthouse numbers from the repo’s perf run, and the causes in the code. Frame time for a game.', struck: false },
]

/** Illustrative findings for the verifier set piece: two are struck by the second agent. */
export const FINDINGS = [
  { sev: 'critical', text: 'Editor.tsx grows past the 400-line limit in this PR', verdict: 'held', why: 'Measured: 384 lines before, 431 after.' },
  { sev: 'warning', text: 'loadBoards() swallows the 401 and shows an empty list', verdict: 'held', why: 'Traced: the catch returns [] for every status.' },
  { sev: 'warning', text: 'The filter needs useMemo', verdict: 'struck', why: 'Struck: it runs over 12 items, nothing to save.' },
  { sev: 'nitpick', text: 'The delete button is labelled “Submit”', verdict: 'held', why: 'Read in the rendered markup.' },
  { sev: 'critical', text: 'search() builds SQL from user input', verdict: 'struck', why: 'Struck: the query is parameterized two calls down.' },
]

export const SEVERITY = { critical: { mark: '🔴', name: 'Critical' }, warning: { mark: '🟡', name: 'Warning' }, nitpick: { mark: '🔵', name: 'Nitpick' } }

export const LIMITS = [
  { what: 'Any source file', warn: '300 lines', block: '400', hit: true },
  { what: 'App entry point (App.tsx, page.tsx)', warn: '200', block: '400', hit: false },
  { what: 'Function or component body', warn: '80', block: '150', hit: false },
]

export const PROFILES = ['Web app or SaaS', 'API or backend service', 'Godot game', 'Claude plugin', 'Browser extension', 'Desktop app', 'Library, package or CLI']

/** The eleven skills. `group` sorts them on the skills page. */
export const SKILLS = [
  { key: 'review', areas: ['correctness','tests','architecture','security','privacy','accessibility','ux','performance'], group: 'Pull requests', cmd: '/proofmark:review 42', reads: 'A pull request, its linked issue, the repo’s CLAUDE.md and REVIEW.md', writes: 'Findings graded 🔴 Critical, 🟡 Warning or 🔵 Nitpick; with --comment, inline comments and one summary', text: 'Works out the project type and what the PR does, runs only the areas it needs in parallel, measures every touched file against the size limits, and has a second agent verify each finding before it is reported. The summary names the areas it skipped and why.' },
  { key: 'dependabot', areas: ['security'], group: 'Pull requests', cmd: '/proofmark:dependabot 42', reads: 'A Dependabot PR, its advisories, and the registries of every version it brings in', writes: 'One verdict comment: Safe to merge, Hold: too new, Do not merge: supply-chain red flag, or Needs human review', text: 'Lists what the diff really changes, classifies each advisory’s reachability in this repo with file:line evidence, and vets every new version’s age, publisher, provenance, install scripts and code diff. It reads CI’s result and never installs or runs what it vets.' },
  { key: 'eval', areas: ['correctness','tests','architecture','security','privacy','accessibility','ux','performance'], group: 'Measuring the review', cmd: '/proofmark:eval --build', reads: 'Past PRs with a known outcome: fix PRs, reverts, audits', writes: 'Recall (known problems caught) and noise (findings per healthy PR)', text: 'Replays the review on the repo’s own history, without posting, and scores what it catches. Run it before and after changing a checklist or REVIEW.md; a change smaller than the run-to-run spread is noise.' },
  { key: 'lessons', areas: ['correctness','tests','architecture','security','privacy','accessibility','ux','performance'], group: 'Measuring the review', cmd: '/proofmark:lessons', reads: 'What happened to past Claude reviews: fixed, dismissed, ignored, and bugs that got through', writes: 'Proposed REVIEW.md lines (“Always check”, “Don’t flag”) and new eval cases', text: 'Learns from the review’s own track record in the repo. It changes nothing unless you ask it to.' },
  { key: 'audit', areas: ['correctness','tests','architecture','security','privacy','accessibility','ux','performance'], group: 'Whole-project audits', cmd: '/proofmark:audit', reads: 'The whole repo or one app in it', writes: 'A grade per area, a fix-first list, hotspots, and the change since the last audit', text: 'The full health check: every area that applies plus tests, docs, dependencies and dead code, merged into one report. It also ranks the files that are big and change often. Start here on a repo that has only had PR reviews.' },
  { key: 'architecture', areas: ['architecture'], group: 'Whole-project audits', cmd: '/proofmark:architecture', reads: 'The repo, an app or one area', writes: 'Structural problems ranked by cost, each with a split plan as a series of small PRs', text: 'Measures file sizes, growth and churn, maps the modules and their dependencies, and applies the rules for the project’s type. For an API or a package, it also checks the contract its callers rely on.' },
  { key: 'security', areas: ['security'], group: 'Whole-project audits', cmd: '/proofmark:security', reads: 'A repo, a feature or a branch', writes: 'Verified findings graded Critical to Low', text: 'Maps the attack surface and trust boundaries, then checks access control, APIs and webhooks, Supabase and Firebase rules, secrets, injection, headers and CSP, abuse limits, CI workflows, package publishing and dependencies. In a public repo, findings stay in the conversation.' },
  { key: 'privacy', areas: ['privacy'], group: 'Whole-project audits', cmd: '/proofmark:privacy', reads: 'An app, a feature or a branch', writes: 'A data map and the gaps against the privacy page and store listings', text: 'Maps what personal data and user content is collected, where it goes (browser, server, logs, third parties, LLM APIs) and how long it stays.' },
  { key: 'accessibility', areas: ['accessibility'], group: 'Whole-project audits', cmd: '/proofmark:accessibility', reads: 'The UI, a page or a flow', writes: 'WCAG 2.2 AA findings from the code and a real browser', text: 'A code pass, then a browser pass with axe, a keyboard walkthrough, 320 px and 200% zoom, and reduced motion when the app can run.' },
  { key: 'ux', areas: ['ux'], group: 'Whole-project audits', cmd: '/proofmark:ux', reads: 'The main flows, one flow or a branch', writes: 'Findings per flow and state', text: 'Walks each task as a user: empty, loading, error and success states, feedback, undo, consistency, copy and responsive layout.' },
  { key: 'performance', areas: ['performance'], group: 'Whole-project audits', cmd: '/proofmark:performance', reads: 'A Vite or Next.js app, a route or a branch', writes: 'Measured bundles and Lighthouse scores, and the causes in the code', text: 'Builds the app, measures gzipped bundles and runs Lighthouse locally, then finds the heavy dependencies, unsplit routes, images, fonts and waterfalls behind the numbers.' },
]
