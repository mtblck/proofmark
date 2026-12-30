# Third-party notices

Proofmark is Matt's own work, covered by `LICENSE` (MIT). The fonts
below are the only files in the repo that come from someone else.

## Fonts

In `site/public/fonts/`, for the website, each with its full license beside it:

- Rethink Sans (SIL Open Font License 1.1, © 2022 The Rethink Sans Project Authors)
- IBM Plex Mono (SIL Open Font License 1.1, © 2017 IBM Corp.)

## Ideas adapted

- `skills/review`: the rule that a spec's silence on a behaviour is not
  permission, judged by a reasonable user's expectation, is adapted from
  obra/superpowers `skills/requesting-code-review/code-reviewer.md` (MIT,
  © 2025 Jesse Vincent).
- `skills/dependabot`: the shape of the review (work out what the diff really
  changes, classify each advisory's reachability with evidence, vet every introduced
  version's supply chain, fixed verdict rules) follows a Dependabot security-update
  review prompt that a colleague of Matt's wrote for their employer's services and
  Matt shared as an example. Rewritten and generalized; the employer-specific repos,
  registries and commands were dropped. It came here from the `dependency-review`
  plugin in mtblck/claude-marketplace.
- The eval, lessons and two-pass ideas came from comparing the review with
  Anthropic's Code Review and `/eval-builder`, Cursor Bugbot, Greptile, CodeRabbit
  and Qodo (December 2026). Nothing was copied from them.
