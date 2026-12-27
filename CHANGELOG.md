# Changelog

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

[3.0.0]: https://github.com/mtblck/proofmark/pull/1
