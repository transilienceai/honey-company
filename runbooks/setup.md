# Set up an isolated deployment

Start with the [offline preview](../README.md#run-locally). A successful preview verifies the application logic. It cannot verify DNS, the edge limiter, scheduled triggers, remote persistence or your account's billing limits.

## 1. Establish scope

Record the operator, responsible organization, authorized Cloudflare account, two new Worker names, two dedicated D1 databases, planned hostnames, retention requirements and budget. Keep this record outside the release. Use a development account separate from customer and production data. Review [Workers usage](https://developers.cloudflare.com/workers/platform/pricing/) and [D1 usage](https://developers.cloudflare.com/d1/platform/pricing/). No fixed monthly cost is guaranteed.

Install a supported Wrangler 4 CLI through your normal development environment. The kit was dry-run tested with Wrangler 4.151.1. From the project root, run `wrangler whoami` and verify the account. If needed, use `wrangler login` interactively. Never put an API token in the generated JSONC.

Choose a new lowercase prefix of 3–26 characters. Replace the placeholders below. The account ID is 32 lowercase hexadecimal characters. Check the two proposed Worker names under Workers & Pages and the proposed database names with `wrangler d1 list` after selecting the account.

```sh
export HC_PREFIX='your-lab-prefix'
export HC_ACCOUNT='replace-with-approved-account-id'
export CLOUDFLARE_ACCOUNT_ID="$HC_ACCOUNT"
wrangler d1 list
```

## 2. Create dedicated databases

These two commands create cloud resources. Run only for an approved environment. If either name exists, verify its purpose and owner before proceeding. Never use a production store. Check the returned name and UUID for each database.

```sh
wrangler d1 create "$HC_PREFIX-finance-signals"
wrangler d1 create "$HC_PREFIX-health-signals"
```

Use the UUIDs from those results. The generator only writes a new ignored `local/` directory. If it already exists, inspect it and preserve prior configurations. Correct an input mistake in the existing private files or generate a fresh set in a clean working copy.

```sh
export HC_FINANCE_DB='replace-with-finance-uuid'
export HC_HEALTH_DB='replace-with-health-uuid'
node ops/configure.mjs
```

Inspect both files. The Worker names end in `-finance` and `-health`, and the bindings must point at the matching, distinct databases. Check that the new numeric rate-limit namespaces do not overlap your other Workers. Each config begins with no public route, workers.dev disabled and preview URLs disabled.

## 3. Verify the build and initialize the schema

```sh
wrangler deploy --config local/finance.jsonc --dry-run
wrangler deploy --config local/health.jsonc --dry-run
```

Compare each dry run's DB binding and SITE value to your inventory. Only after that check, initialize the two new remote stores. If a request fails midway, inspect the store before retrying. The schema uses CREATE TABLE IF NOT EXISTS and cannot fix an incompatible existing table.

```sh
wrangler d1 execute DB --config local/finance.jsonc --remote --file schema.sql
wrangler d1 execute DB --config local/health.jsonc --remote --file schema.sql
```

Verify each with `wrangler d1 execute DB --config local/finance.jsonc --remote --command "PRAGMA table_info(counts)"`, substituting the other config for health. Expect exactly bucket, surface, action, verb, client, status and hits.

## 4. Choose exposure explicitly

Keep the generated defaults for a private deployment with no public HTTP entry point. For an approved public trial, choose one of these options per Worker.

- Set `workers_dev` to true to use the account's public development hostname. This can reveal the account's shared subdomain.
- For an owned, active Cloudflare zone, leave `workers_dev` false. Replace `routes` in the matching JSONC with an explicit list such as the example below. Replace the reserved name with the actual authorized hostname. Check for existing records, active services and ownership conflicts first. Do not overwrite an existing hostname.

```json
"routes": [
  { "pattern": "finance.example.org", "custom_domain": true }
]
```

Cloudflare [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) provision DNS and TLS for the specified host. Certificate transparency can disclose it. By default each additional hostname serves the same routes. For a website with separate read-only services, add `PUBLIC_DOMAIN` to the existing `vars` object beside `SITE`. Use the lowercase website hostname alone, such as `finance.example.org`. Bind the exact owned names for the website and its `app.`, `docs.`, `status.`, `api.` and `k8s.` prefixes to that Worker using separate custom domains in the routes array. Add `www.` if desired. Check the zone supports certificates at each hostname depth. Verify Sign in lands at the app host on `/login`, the picker opens a clean workspace, and the docs and status roots link to the correct website and API. If upgrading an existing deployment, add the new routes before enabling the links. Never use a wildcard. Check DNS and HTTPS on every name. The API root must identify the correct collection, the Kubernetes root must list only sample paths, and both must return 404 for `/workspace`. Exclude the optional binding when using paths alone.

A domain purchase is optional. If buying, confirm the spelling, actual legal registrant, valid email and phone, one-year total, taxes and renewal choice. Never use fictional contact information. Complete the registrar's email verification. See [Cloudflare registration](https://developers.cloudflare.com/registrar/get-started/register-domain/). The kit never checks out or registers domains.

### Upgrading an existing installation

Keep the existing database IDs, cutoff and hostnames. Preserve the original SAMPLE namespace and lower its per-minute limit to 20. Add a separate HINTS binding with a unique namespace per company, limit 5 and period 60. Until that binding is available, hints share the general sampler. Change cleanup from daily to hourly using the minute assigned to each site. Check the generated configuration in [configure.mjs](../ops/configure.mjs). No table reset is necessary. Update the console with the Worker. Older counters retain their original lifetime.

## 5. Release one site at a time

Repeat the dry run after any config change. Check the actual account, route and Worker name again. The next command releases the selected site and its cleanup schedule. Start with finance. Repeat with health only after finance passes the applicable gates.

```sh
wrangler deploy --config local/finance.jsonc
wrangler deployments list --config local/finance.jsonc
```

For a private release, confirm there is no published route and document the missing HTTP test. For an exposed site, use its assigned HTTPS origin and the [operations check](operate.md#confirm-ingestion). Verify the research notice, company identity, queue, exception, API sample and developer links. Check the opposite company's collection returns 404 and that the operator dashboard has no public route. Review browser errors. Record the actual revision and binding without publishing account details.

To separate initial browser QA, run the following **once after setup**. This moves the shared cutoff to the next five-minute boundary. Traffic in that partial bucket is treated as setup. Preserve the original cutoff when maintaining a live installation.

```sh
node -e "require('node:fs').writeFileSync('local/boundary.txt',String(Math.ceil(Date.now()/300000)*300))"
node ops/console.mjs --remote
```

Keep the operator view on loopback. Record the first successful cleanup run separately. Stop and use [containment](operate.md#contain-and-retire) on a binding mismatch, unintended exposure or unexpected data.
