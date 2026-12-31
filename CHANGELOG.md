# Changelog

## [3.5.1] - 2026-12-31

### Changed

- `review` and `dependabot`: their commands now match the tool guard the repo-setup
  workflows run Claude under (`ci-bash-guard.py`), which takes only plain commands and
  listed option spellings. `dependabot` compares unpacked packages with
  `diff -r --no-dereference`, and both skills write the comment with the Write tool
  (`/tmp/proofmark/summary.md`, `/tmp/depreview/comment.md`) and post it with
  `-F body=@<that file>` instead of a heredoc. Both say what the guard refuses, so a
  run doesn't spend turns on pipes, redirections or other option forms.

## [3.5.0] - 2026-12-30

### Added

- `dependabot --out`: writes the verdict comment to `/tmp/depreview/comment.md` instead
  of posting it, so a workflow can run the review with a read-only token and post the
  comment from a separate job. `--comment` still posts directly.

### Changed

- `dependabot`: narrower `allowed-tools`. `npm diff` and `npm pack` are allowed only with
  `--ignore-scripts` first (and `npm pack` only into `/tmp/depreview/`), and `tar` and
  `unzip` only on files under `/tmp/depreview/`. The skill's commands are written in
  those forms, and the registry and `/tmp/depreview/` rules now match a path that goes on
  after the slash (the earlier `:*` form needed a space there).
- `dependabot`: a PR whose comment says HOLD: TOO NEW is reviewed again on a later run
  even when Dependabot hasn't pushed, so the hold can be lifted.

## [3.4.0] - 2026-12-30

### Added

- `dependabot`: the Dependabot PR review, moved here from the `dependency-review` plugin in
  mtblck/claude-marketplace (its version 1.0.0) with no change to what it checks. It lists
  what the diff really changes, classifies each advisory as exploitable, reachable with an
  unmet precondition, not reachable or undetermined with `file:line` evidence, vets every
  introduced version (npm, Cargo, PyPI, GitHub Actions) and posts one verdict comment. It
  never installs or runs the packages it vets. The command is now `/proofmark:dependabot`;
  the comment marker is unchanged, so open Dependabot PRs keep their earlier comment.

## [3.3.0] - 2026-12-28

### Added

- Rules for anything other code depends on (`skills/architecture/contracts.md`): who the
  callers are (public, private but deployed apart, or shipped together), what counts as a
  breaking change for each, deprecation, new contracts, and tests that see what a caller
  sees.
- An API and backend profile: HTTP, errors, retries and idempotency, versions, GraphQL,
  RPC, events, webhooks and MCP tools.
- Testability rules for every project type, in the architecture checklist.
- Security checks for APIs and webhooks, and for publishing packages (trusted publishing,
  release approval, private packages kept private).

### Changed

- The library profile covers creating and maintaining npm packages: `exports`, module
  formats, what the tarball holds, install scripts, private and monorepo packages, releases
  and support. It has short rules for Python and Rust packages.
- A PR that changes only a package manifest or an API spec now gets the architecture area.
- An audit checks the packed tarball of a package that is published.
- In a public repo, the architecture skill and saved audits leave out findings with security
  or privacy impact from every area, not only the security one.

## [3.2.0] - 2026-12-28

### Added

- Godot games get their own checks in every review area (`skills/review/godot.md`): node
  lifetime, fixed heights and facing, physics interpolation, control handed over and back,
  traps and skipped gates, renderer limits, shaders and 3D sound, scene and `.import` files,
  exports, saves, gamepad and focus, and frame time in place of bundle size. A headless
  pass no longer counts as proof of a visible change.

### Changed

- The accessibility area runs for a game's input, menus and HUD, and the performance area
  for its shaders, models, textures and level building.
- The Godot profile accepts levels built in code, and counts test players as tests.

## [3.1.0] - 2026-12-27

### Changed

- Severities are now named 🔴 Critical, 🟡 Warning and 🔵 Nitpick (were Blocking, Should
  fix and Nit). The emoji are unchanged.
- The summary comment leads with the verdict and counts, keeps critical findings open,
  lists warnings as one-liners that link to their inline comments, and folds nitpicks,
  what was checked, fixes since the last review, dismissed findings and bugs already in
  touched files into collapsed sections. Empty sections are left out.
- Later reviews of the same PR edit the existing summary comment instead of posting a new
  one (falling back to a new one if the edit is refused), and the edited summary covers
  the whole PR: findings from earlier runs carry over until fixed. The `claude-review`
  marker is unchanged.
- Nitpicks are no longer posted inline; up to ten are in the summary. Inline comments have
  a set shape: severity and area, problem and scenario, fix, and a collapsed note on how
  the finding was checked.

## [3.0.0] - 2026-12-27

### Changed

- `pr-review` is now Proofmark, in its own repo. Install it as `proofmark@proofmark`
  or `proofmark@mtblck`, and run `/proofmark:review`, `/proofmark:audit` and the other
  skills under their new names. The skills themselves are unchanged from pr-review 2.2.1.
- The ready-for-review hook still counts a `/pr-review:review` run while repos move over,
  and shares pr-review's records in `$TMPDIR/pr-review-gate/`, so a session that has both
  plugins on reviews a PR once. A repo should still switch from `pr-review@mtblck` to
  `proofmark@mtblck`, not turn on both.

### Fixed

- The hook's "skip the review" command creates its folder first, so it works before any
  review has run in the session.
- Review summaries keep their `<!-- claude-review head=<sha> -->` marker, so a PR
  reviewed before the rename is still reviewed only from where it left off.

Earlier history (pr-review 1.0.0 to 2.2.1) is in
[mtblck/claude-marketplace](https://github.com/mtblck/claude-marketplace/commits/main/plugins/pr-review).

[3.3.0]: https://github.com/mtblck/proofmark/pull/6
[3.2.0]: https://github.com/mtblck/proofmark/pull/5
[3.1.0]: https://github.com/mtblck/proofmark/pull/3
[3.0.0]: https://github.com/mtblck/proofmark/pull/1
