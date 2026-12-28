# Changelog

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

[3.2.0]: https://github.com/mtblck/proofmark/pull/5
[3.1.0]: https://github.com/mtblck/proofmark/pull/3
[3.0.0]: https://github.com/mtblck/proofmark/pull/1
