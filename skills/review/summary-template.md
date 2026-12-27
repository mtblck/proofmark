# Summary comment

The shape of the summary comment from step 7 of the `review` skill. It reads top down:
the verdict and counts first, then the findings by severity, then the details anyone
can open if they want them.

Rules for filling it in:
- Leave out every section and line marked "leave out when none" that has nothing in it.
  Never print an empty heading or a `(0)` section.
- Each 🔴 and 🟡 line links to its inline comment (`[file:line](<html_url>)`). A finding
  that has no changed line to sit on (it isn't posted inline) is written out in full
  here instead: problem, scenario and fix.
- 🔴 Critical is always open. 🟡 Warnings are open as one line each. Everything else is in
  a collapsed `<details>` block.
- Keep a blank line after each `<summary>` line and before `</details>`, or GitHub
  won't render the Markdown inside.

```markdown
## <❌ Changes needed | ⚠️ Worth fixing before merge | ✅ Looks good> · Proofmark review

**<n> critical · <n> warnings · <n> nitpicks** · <project type> · `<head.sha, 7 chars>`<, re-review since `<last sha, 7 chars>`>

<One or two sentences: what the PR does and the most important thing to do next.>

<**Not read:** any changed file or range no reviewer read, and why. Leave out when none.>

### 🔴 Critical (<n>)

1. [`<file:line>`](<inline comment url>) **<problem in a few words>.** <failure scenario in one sentence>

<Leave the section out when none.>

### 🟡 Warnings (<n>)

1. [`<file:line>`](<inline comment url>) **<problem in a few words>.** <failure scenario in one sentence>

<Leave the section out when none.>

<details><summary>🔵 Nitpicks (<n>)</summary>

1. `<file:line>` <the nit and its fix, in one or two lines.>

<Up to ten; then "and <n> more".>

</details>

<details><summary>✔️ Fixed since the last review (<n>)</summary>

<Re-reviews only, kept from run to run: each earlier 🔴 or 🟡 now fixed, one line with `file:line`. Any earlier
one that still stands is listed again above, marked "(still open)". Leave out when none.>

</details>

<details><summary>📋 What was checked</summary>

**Checked:** <the areas that ran>, against <which CLAUDE.md / REVIEW.md files>.
**Skipped:** <each area that didn't run, with the reason in a few words>.
<**Structure:** each touched file over a size limit, base → head lines, e.g.
"`App.tsx` 3,291 → 3,335 (limit 400)", and any file the PR brought down. Leave out when none.>
<**Coverage** (with a report): changed lines <pct>% (<hit>/<found>), whole repo <pct>%.
Or why the report was skipped. Leave out when there was no report.>
<**Performance:** when measured, one line of base → head numbers: initial JS gzipped
(and %), and Lighthouse score and LCP per page; plus deltas measured with no cause
found, and improvements. When not measured, say why (no perf.yml, run not finished,
build failed).>
<**Issue:** for a PR that fixes or closes an issue, each thing it asks for as done,
partial or missing, in one line, e.g. "#12: export button ✓, Safari fix ✓, docs ✗".
Leave out when no issue is linked that way.>

</details>

<details><summary>🙈 Dismissed (<n>)</summary>

<Findings from an earlier review that a maintainer dismissed, one line each with who and
why. Security findings and data-loss 🔴s whose dismissal didn't hold up are listed as
still open under Critical or Warnings and counted there, not here. Leave out when none.>

</details>

<details><summary>🗂️ Already in touched files, not caused by this PR (<n>)</summary>

<Up to five verified pre-existing bugs, each with `file:line`, the bug and its scenario.
Not part of the verdict or the counts. In a public run, those with security or privacy
impact are only counted, with no file named ("1 more with security impact: run
/proofmark:security privately"). Leave out when none.>

</details>

<details><summary>🗑️ Considered and dropped (<n>)</summary>

<Candidates that failed verification, one line each with why. In a public run, never one
that was dropped as an existing security or privacy bug: those are only counted above.
Leave out when none.>

</details>

<sub>Reply to an inline comment or 👎 it to dismiss a finding; the next review won't raise it again.</sub>

<!-- claude-review head=<head.sha> -->
```

## Inline comment

The shape of each inline comment, on the changed line the finding is about.

```markdown
🔴 **Critical** · <area>

**<The problem, in one sentence.>** <The failure scenario: the input or state, then the
wrong result.>

**Fix:** <what to change.>

<A committable ```suggestion block, only when applying it fully fixes the issue alone.>

<details><summary>How this was checked</summary>

<One to three lines from the verifier: the caller or input that reaches this line, and
for a size finding the base → head counts.>

</details>
```

Use `🟡 **Warning**` the same way. Keep the emoji as the very first character: the
`lessons` skill finds Proofmark's inline comments by it.
