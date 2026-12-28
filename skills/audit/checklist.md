# Checks only the audit runs

The areas with a skill of their own (`architecture`, `security`, `privacy`,
`accessibility`, `ux`, `performance`) use that skill and its checklist. These three don't
have one here.

## Tests

If the `maintenance:test-gaps` skill is available, follow its steps 1 to 3 (measure, rank,
report) and stop there: the audit writes no tests. Otherwise:

- Run the test suite. A suite that is red on the default branch is 🔴 by itself.
- Get coverage from the repo's `coverage` script or its latest CI artifact. With no test
  runner, say so and rank by reading.
- Compare the files in the coverage data with the source tree. Files no test loads are
  usually missing rather than 0%, so report coverage with them counted, and name the
  largest.
- Rank untested code by what breaks for a user if it's wrong: access checks, writes and
  deletes, payments, parsing untrusted input, then core logic. Presentation comes last.
- Look for tests that prove little: no assertion, asserting a mock, skipped with no
  reason, or passing when the behaviour is broken.
- Note what only an end-to-end script covers, and whether CI runs it.
- Untested code that can't be tested as it is: name the seam it needs ("Testability" in
  `../architecture/checklist.md`), since "add tests" isn't a plan.
- For a package or an API, "Contract tests" in `../architecture/contracts.md`.

Grade: 🔴 untested code that guards access, money or stored data; 🟡 untested core logic
or a test that can't fail; 🔵 the rest.

## Docs

If the `maintenance:docs-check` skill is available, follow its steps 1 to 3 without
`--issue`. Otherwise check each claim in the README, CLAUDE.md, `docs/`, ADRs,
`.env.example` and CHANGELOG against the code: commands, paths, settings, behaviour,
numbers and decisions.

Grade: 🔴 a false claim that puts someone's data or security at risk, or setup steps that
fail; 🟡 any other false privacy or security claim, or a feature, command or decision
described wrongly; 🔵 the rest. Dated records (launch plans, research,
changelogs) are history, not claims.

## Dependencies and dead code

This area owns the dependency audit. The security area doesn't repeat it.

- **Known vulnerabilities.** npm: `npm audit --package-lock-only --json`, with and without
  `--omit=dev`; Rust: `cargo audit`; Python: `pip-audit`. For each advisory say whether
  the package ships to users, runs on a server or only builds, and whether the
  vulnerable code can be reached. `--omit=dev` doesn't answer that (a build tool can sit
  in `dependencies`): look in the built bundle. Report by reach, not by raw count.
- **Outdated.** `npm outdated --json`. A patch or minor behind is not a finding. A major
  behind is 🔵, or 🟡 when the installed one no longer gets security fixes. Check the
  registry before calling a package abandoned.
- **Unused and missing packages, files and exports.** For JavaScript and TypeScript,
  `npx knip@6 --reporter json --no-exit-code`, after `npm ci --ignore-scripts`. Its output
  is a list of candidates: scripts, config files, workers, dynamic imports, framework
  routes and a package's public exports often look unused. Search for the name in the
  whole repo, workflows and docs included, before reporting one. Run it again with
  `--production` for exports that only tests use. For Godot, look for
  scenes, scripts and assets that no `res://` path or `uid://` refers to.
- **Duplicates.** Two packages for one job, two major versions of one package in the
  browser bundle, or one package bundled twice (page and worker).
- **Licenses.** Each package's license allows this use, and the notices that MIT, BSD and
  Apache ask for ship with the built app: minifying strips them.
- **Published packages.** Check the package users get, once it's built. Pack it with the
  repo's own package manager into a temp folder (`pnpm pack` and `yarn pack` apply
  `publishConfig` overrides and `workspace:` ranges, which npm leaves as they are; for npm,
  `npm pack --ignore-scripts --pack-destination <temp folder>`), then on that tarball run
  `npx publint@0.3 <tgz>` and `npx @arethetypeswrong/cli@0.18 <tgz>`, with
  `--profile esm-only` for an ESM-only package and `--profile node16` for one that ships
  both. Read the file list for things that shouldn't ship. Never run `npm publish`.
- **Leftovers.** Features switched off for good, commented-out blocks, and TODOs with no
  issue. A feature that an ADR or CLAUDE.md says is shelved on purpose is not a finding.

Never install or run a package the repo doesn't already use, apart from the tools named
here, and only on a repo its owner asked you to audit.

Grade: 🔴 a vulnerability users or the server are exposed to; 🟡 one in the build with a
real path, a missing or unlicensed dependency, license notices left out, a large dead module; 🔵 the rest.
