# Contracts: APIs and packages other code depends on

Read with `checklist.md` when the change or the repo has a contract, then the matching
profile: `profiles/api.md` for an API, `profiles/library-cli.md` for a package or CLI. A
contract is anything that code outside the module or app relies on: a package's exports
and types, an HTTP, GraphQL, gRPC or RPC endpoint, a webhook or queue message, a CLI's
flags and `--json` output, an MCP tool's schema, a database table that clients read
directly (Supabase, Firestore).

## Who is on the other side

Work out the audience of each contract first. It decides how strict to be, so say which one
you assumed. A repo can state it in `REVIEW.md` or `CLAUDE.md`; that wins.

| Audience | Examples | A breaking change needs |
| --- | --- | --- |
| **Public** | an npm, PyPI or crates package (and an internal one that other repos install, since they choose when to upgrade), a documented API, webhooks to customers | a new major or API version, a changelog entry with the migration, and a deprecation period first |
| **Private, deployed apart** | a mobile app, browser extension or other service calling your API; a table one of those reads | old and new working side by side until every caller has moved |
| **Private, shipped together** | a workspace package, a route, server action or table only this app's own web frontend uses | every caller updated in the same PR |

- A tab opened before a deploy still calls the old shape, whether that is a route, a server
  action or a table. When the browser is the only caller, updating it in the same PR is
  enough, unless the old call would lose or corrupt data, or repeat a payment: that is 🟡.
  Skew protection or an existing reload prompt settles it.
- "Private" is about who may call it, not how safe it is. Private endpoints get the same
  auth and validation as public ones (security checklist, "APIs and webhooks").

## Breaking changes

Compare with what callers have now. For a package that is the last release before the PR: its
tag, else the version in `CHANGELOG.md` (`gh api repos/<owner>/<repo>/tags`; in a replay, only
one reachable from the base). For a deployed API, or when no release can be found, it is the
merge base; say which you used. Changing something that was never released breaks nobody.

Breaking:
- Removing or renaming an export, subpath, route, field, flag, enum value, event or tool.
- A new required input, a stricter check on an old one, a changed default, type, unit,
  format, sort order, error code or status.
- An output that can now be missing or null, or a new value in a closed set the caller
  switches on. For TypeScript, a narrower parameter type, a wider return type or a new
  required member of an interface callers implement.
- Dropping a supported runtime (a Node major in `engines`), raising a peer dependency's
  minimum, turning a dependency into a peer, or dropping a module format.
- Adding `exports` to a package that had none: every deep path not listed stops working.

Not breaking: a new optional input, a new output field (when the contract says to ignore
unknown ones), a new export or endpoint, a fix that restores documented behaviour.

- 🔴 **Public, installed by the caller** (a package or CLI): a breaking change with neither a new major version nor a marker for one that
  the release process reads (a major changeset, `feat!:`, `BREAKING CHANGE:`, a line under
  Unreleased). The number itself may be bumped later, by the release PR. Before 1.0 a minor
  version or changeset is enough, with a changelog line. No deprecation first is 🟡.
- 🔴 **Public, run by you** (an API or webhooks): the version callers use now changes under
  them. It needs a new API version, or old and new both working; a commit marker is not one.
- 🔴 **Private, deployed apart:** old and new don't both work until the callers have moved. A
  marker or version number doesn't help an app that is already installed.
- 🔴 **Any audience:** code in the same repo still uses the old shape. Grep for callers and
  tests. Docs and examples that still show it are 🟡.
- Name the caller and what it gets in the finding ("`GET /v1/orders` returned `total` as a
  number; a client doing arithmetic now concatenates strings").

## Deprecate, then remove

- Expand, migrate, contract: add the new shape, move the callers, then remove the old one
  in a later release. A PR that does all three at once is only safe when everything ships
  together. The same goes for database columns.
- A deprecation says what to use instead and when the old one goes: `@deprecated` in the
  types, `deprecated: true` in the API spec, a changelog line. At runtime, warn once, not
  on every call.
- Removal follows an announced deprecation in an earlier release, and usage data when there
  is any. Deprecated code with no removal plan is 🔵.

## A new contract

What gets published is hard to take back, so a new package, API or major version gets
a closer look at its shape:
- It starts small. Anything exported or returned "in case it's useful" is 🟡: name it.
- Names, casing, error shape, pagination and option order match the repo's other contracts.
- The common case is short, invalid combinations can't be expressed (a union rather than
  three booleans that conflict), and functions with several options take an object, so
  adding one later isn't breaking.
- It returns what the caller needs, not the internal row, class or third-party type behind
  it. Exposing a dependency's type makes that dependency's major version yours, in a new
  export of an old package too.
- The README or reference shows a working example, its errors, and what is supported
  (runtimes, versions, stability). An example that doesn't run is 🟡.
- There is one source of truth: types, validators, docs, clients and the spec are generated
  from it, or CI fails when they differ. Hand-kept copies that already differ are 🟡.

## Contract tests

For the tests reviewer, and the Tests area of an audit. Code can be fully covered while its
contract breaks, so look for tests that see what a caller sees:
- **Through the front door.** Tests import the package by its public entry point, or send
  a real request through the router with its middleware, validation and auth. Tests that
  reach only internals don't show that the contract holds.
- **The shape is pinned.** Something in CI fails when the contract changes by accident: a
  diff of the API spec or the public types against the released one, a schema check on real
  responses, or a test on the exact fields. A snapshot updated in the same PR is a change to
  review, not a pass. A missing check is 🟡 for a public contract, 🔵 for a private one.
- **What ships is what's tested.** For a published package, CI installs the packed
  tarball and imports every entry point, in each module format and on the lowest and
  highest supported runtime. Types have tests when they carry logic (generics, inference).
- **Failure cases.** Each documented error, plus for an API: no credentials, someone else's
  object, invalid input, too large, not found, and a repeated request.
- **The other side.** Code that calls an API has its fake checked against the provider's
  spec, a recorded response or a contract test. A hand-written mock that agrees only with
  the code is a test that can't fail: 🟡 where money, access or stored data depends on it.
- **For callers.** A package whose users must test against it (a client, a clock, a store)
  lets them pass a fake: an injectable `fetch`, transport or adapter, or a test helper.
  An API third parties build on has a sandbox or test mode, and a way to trigger webhooks.

## Don't report

- API versioning, a published spec, deprecation headers or a changelog for a private
  contract that ships together with all its callers.
- Provenance or public docs for a private package.
- The choice between REST, GraphQL, RPC and server actions, or between path and header
  versioning, when the repo is consistent.
- A missing feature (pagination, bulk calls, an SDK) with no caller that needs it, unless
  the list it would page can grow without limit.
