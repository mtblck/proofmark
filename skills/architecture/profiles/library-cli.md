# Profile: library, package or CLI

Read with the general rules in `../checklist.md` and `../contracts.md`, which covers
breaking changes, deprecation and contract tests.

## Libraries

- **A small, deliberate public API.** Everything reachable from an entry point is
  public and covered by semver. New exports are intentional and documented; internals stay
  unexported. `export *` from an entry point is 🟡: it publishes whatever is added next.
- **No side effects on import.** No network, filesystem or global state when the
  module loads; `sideEffects: false` in `package.json` when true. Set wrongly, it makes
  bundlers drop CSS and polyfills: 🔴.
- **Inputs validated at the boundary, errors typed.** Throw errors callers can tell
  apart (a class or a `code`), not bare strings, and keep the original as `cause`. A
  library never calls `process.exit`, logs by default or swallows an error.
- **The caller stays in charge.** Clients, clocks, storage and loggers can be passed in;
  long work takes an `AbortSignal`; nothing reads environment variables behind the
  caller's back; what is opened can be closed. No state shared through module globals.
- **Dependencies are few.** Each is one your users install, audit and patch too.
  Frameworks the caller already has (React, a bundler) are peer dependencies with the
  widest range that is tested, and also dev dependencies. A runtime import that is only in
  `devDependencies` is 🔴 when the built output still imports it: it works here and fails
  when installed. A build that bundles it is fine, with its licence (check the build config).
- **Types ship** and match the runtime. No `any` in the public types, no reference to a
  package the user won't have installed.

## npm packages

- **`exports` lists every public entry point**, with `types` first and `default` last in
  each. Every path in it, and in `main`, `types`, `bin` and install scripts, exists in the
  packed tarball: 🔴 when one doesn't. pnpm and Yarn apply overrides from `publishConfig`
  when packing, so read those first. `bin` files start with a `#!/usr/bin/env node` line.
- **One module format.** ESM alone is a good default for a new package: every maintained
  Node version can `require()` it, as long as nothing in it uses top-level `await`. Shipping
  both is fine when users need it, but each format then needs its own types
  (`.d.ts` and `.d.cts`), and state or `instanceof` breaks when both copies load.
- **`files` is an allowlist.** The tarball holds the build, types, README, LICENSE and
  what source maps point to. It holds no tests, `.env`, credentials or private source:
  🔴 for a secret, which must be rotated, since unpublishing doesn't recall it.
- **`engines` is true.** It names the Node versions CI tests, and none that is end of life
  in a new major version. Libraries give ranges for dependencies, not exact pins, and don't
  bundle a dependency's code without its licence.
- **Metadata is right:** `name`, `description`, `license` and a `repository.url` that
  matches the real repo (trusted publishing fails without it); `directory` in a monorepo.
- **No install scripts.** npm 12 doesn't run a dependency's `postinstall` by default, so a
  package that needs one is broken for many users. A new one is 🟡 when the PR or a comment
  gives the reason, 🔴 when nothing does. Building in `prepack` or in CI is fine: it doesn't
  run for users.
- **Private packages:** one that is never published has `"private": true`. One on a private
  registry has a scope you own and `publishConfig` with its registry and
  `access: restricted`: 🔴 when a private package could be published publicly by a plain
  `npm publish`.
- **Monorepos:** packages depend on each other by name with `workspace:` or a range, never
  by a relative path into another package's `src`. What one package needs is in its
  own `package.json`, not only in the root's.

Python: `pyproject.toml` with `requires-python`, `py.typed` when typed, a wheel and an
sdist, no upper bound on dependencies without a known break. Rust: features only add, public
enums and structs that will grow are `#[non_exhaustive]`, `rust-version` is set.

## Releases and maintenance

- Versions follow semver, and the changelog says what a user must do, not which files
  changed. Tooling (Changesets, release-please or similar) or a written process makes the
  version, tag, changelog and published artifact agree.
- CI publishes from a clean checkout after the tests, not a laptop. The security checklist's
  "Publishing" section covers tokens and approval.
- A bad release is fixed with a new version, and the bad one marked (`npm deprecate`, yank).
  Versions are never replaced. Prereleases go to their own dist-tag, never `latest`.
- CI runs the oldest and newest supported runtime, and the oldest supported peer. A
  scheduled run on the next one catches breakage before users do.
- The README says which versions get fixes, and `SECURITY.md` how to report a hole. A
  package that is finished or abandoned says so. 🔵 for a small package.

## CLIs

- Parsing, then a pure core, then output: the command logic can be called and
  tested without spawning the CLI. One or two tests still run the real binary.
- Results go to stdout, messages and errors to stderr; exit codes are 0 for
  success and non-zero for failure, documented when they mean different things.
- Flags, exit codes and `--json` output are a contract: scripts depend on them. Text for
  people is not, and says so when a script might read it.
- `--help` matches the flags the code reads; a machine-readable mode (`--json`)
  when output is likely to be scripted. `--version` works.
- No prompts, colour or spinners when the output isn't a terminal; `NO_COLOR` is respected.
- Destructive commands confirm or need `--yes`, and support `--dry-run` where it
  makes sense.
- No secrets in arguments (they land in shell history); read them from the
  environment or a file.
