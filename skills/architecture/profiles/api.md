# Profile: API or backend service

Read with the general rules in `../checklist.md` and `../contracts.md`. It covers HTTP APIs
first, then GraphQL, RPC, events and tools. It applies next to another profile when an app
has routes that others call: a web app with a public API uses both. Who may call what,
webhook signatures and abuse limits are in the security checklist.

## Structure

- Handlers are thin: parse, authorize, call a domain function, map the result to a
  response. The domain function takes plain values, not a request object, so it can be
  tested without a server. 🟡 for business logic or SQL in a handler.
- Input (body, query, path, headers) is validated by a schema at the edge, and the types
  come from the schema. A cast (`as CreateOrder`) is not validation.
- Output is built field by field or through a response schema. Returning a database row
  as it is makes every new column public: 🔴 when it holds anything private.
- The spec (OpenAPI 3.1 or later, GraphQL SDL, `.proto`) is committed or generated in CI,
  and matches the handlers. Required for a public API; for a private one a shared type or
  schema does the job.

## HTTP

- Methods mean what they say: GET and HEAD change nothing, PUT and DELETE can be repeated
  safely. State changed by a GET is 🔴: crawlers, prefetching and retries will call it.
- Status codes are honest. An error in a `200` body is 🟡: caches, clients and monitoring
  all read it as success. 400 or 422 for bad input, 401 for not signed in, 403 or 404 for
  not allowed, 409 for a conflict, 429 for too many, 5xx only for our own fault.
- Errors have one shape across the API with a stable machine-readable code and a
  human-readable message, ideally `application/problem+json` (RFC 9457). Validation errors
  name each field. Internal messages, SQL and stack traces stay out.
- Lists that can grow have a limit with a maximum and a stable order. Use a cursor where
  rows are added while people page, since offsets then skip and repeat rows.
- Timestamps are ISO 8601 in UTC, money is integer minor units or a decimal string with its
  currency, and IDs are strings (JSON numbers lose digits past 2^53).
- An update that can overwrite someone else's change uses a version or `ETag` with
  `If-Match`, or says that the last write wins.

## Retries, time and load

- **Repeats are safe.** Clients, proxies and queues retry. A POST that charges, sends or
  creates takes an idempotency key or has a unique constraint behind it, and a check
  followed by an insert is a race. 🔴 for payments, 🟡 for the rest. With an
  `Idempotency-Key`: the same key and body return the first result, the same key with
  another body is refused (422), and one still running gets 409.
- Every outbound call has a timeout, and its failure is handled: `fetch` resolves on a 4xx or
  5xx, so unchecked code reports a refused payment as done (🔴 there). Retries are few, with backoff and jitter, honour
  `Retry-After`, and repeat only what is safe to repeat.
- Work longer than a request runs in a job: return `202` with a status URL.
- 429 and 503 responses send `Retry-After`. Limits are documented for a public API.
- Queries per request don't grow with the number of rows returned (N+1).

## Versions and maintenance

- A public API has a version from the first release, and one way of choosing it.
- A retired endpoint sends `Deprecation` (RFC 9745, a structured date such as
  `@1767225600`) and, once the end is set, `Sunset` (RFC 8594, an HTTP date, never earlier),
  with a link to the migration notes. After that it returns 410, not a confusing 404.
- Each request has an ID that is logged and returned. Logs and metrics show use per
  endpoint, version and caller, or nobody can tell when an old version is safe to remove.
- A schema migration works with both the code running before the deploy and after it.
- A health check tells "running" from "can serve", without exposing internals.

## GraphQL, RPC, events and tools

- **GraphQL:** fields are deprecated, not removed; a new field is nullable unless it can
  never fail; lists page; depth or cost is limited on a public endpoint; resolvers batch.
- **gRPC and protobuf:** a field number is never reused or retyped; removed ones are
  `reserved`. 🔴 otherwise, since old clients read the wrong data without an error.
- **tRPC, server actions and generated clients:** private by design. When someone outside
  the repo needs one, that is a new public API, with its own contract.
- **Tables as the API** (Supabase, Firestore): renaming or dropping a column that a client
  selects breaks clients already deployed. Expand and contract, or put a view in front.
- **Webhooks and events you send:** each has an ID, a type, a time and a signature;
  delivery is at least once and in any order, and the docs say so; failures are retried
  with backoff for long enough to survive an outage. Standard Webhooks is a good default.
- **Webhooks and events you receive:** verify, store or queue, answer 2xx fast, then work.
  A repeated ID does nothing the second time.
- **MCP tools:** the name, description and input schema are the contract. Inputs are
  validated, errors tell the model what to change, results are bounded, and a tool that
  changes or deletes something says so in its annotations.
