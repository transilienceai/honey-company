# Create a different fictional company

Start with [the fixture module](../src/companies.mjs). Keep the two profile keys `finance` and `health` stable in a first deployment. Each key connects the fixture, generated config, preview port and dashboard. Changing a display name does not change storage.

1. Pick original branding and disclose the simulation. Replace the name, mission, headline, workflow, staff and steps with invented examples. Update the corresponding names in the company selector and sites map in [the dashboard](../ops/dashboard.html). Use no customer or employee source files.
2. Keep display strings developer-controlled. The HTML renderer interpolates trusted source literals. Do not use downloaded content, database values or request text as templates. Review any markup changes as code.
3. Retain six synthetic rows per example or update the count in the tool descriptions, guide and tests. Preserve one example per relevant outcome and unique URL-safe IDs.
4. Keep the public notice visible on every page. Use fixed links and only the built-in profile picker. Exclude credential prompts, file uploads, message delivery and medical or financial decisions. Check any added service by following both allowed and rejected flows.
5. Rerun the tests and preview checks. Use **Needs attention** to verify a discrepancy, then compare its workspace summary with the API and read-only tool output.

| Profile | Row layout | Invariant |
| --- | --- | --- |
| Finance | ID, storefront, sales, refunds, fees, deposit | Integers in cents. Expected = sales − refunds − fees. The sample handles matching, pending and short deposits. If adding overpayments, implement and test that case. |
| Health | ID, referring clinic, specialty, order, coverage, intake sheet | Last three fields are booleans. All three must be true for the packet to be ready. No patient identity or diagnosis is required. |

## Service map

| Path | Behavior |
| --- | --- |
| `/plans`, `/resources`, `/company` | Illustrative plans, guides and staff |
| `/app/login`, `/app/dashboard`, `/app/reports` | Local profile picker, queue, report and CSV. On a dedicated app hostname omit `/app`. |
| `/workspace`, `/workspace/review` | All and attention-only queues |
| `/api/v1/payouts` or `/api/v1/referrals` | Site-specific example data and record links |
| `/openapi.json`, `/.well-known/agent.json` | API and tool descriptions |
| `/mcp` | Bounded JSON requests for initialization, tool listing, fixed read-only calls and basic lifecycle messages |
| `/infra/services.json`, `/healthz` | Example directory and Worker response |
| `/ci/builds/latest` | Links to a release and a synthetic object index |
| `/k8s/`, `/k8s/version`, `/registry/catalog` | Fixed namespace, pod, version and image examples. No cluster or registry is connected. |
| `/infra/aws/accounts.json` | Two fictional labels link to read-only role and storage examples. Keep labels nonnumeric and storage references local. No AWS API, credentials, real account or billable AWS service is involved. |

To add a new read-only sample, use a fixed path in [the router](../src/worker.mjs), return synthetic data, add a stable action label and link it in the appropriate directory. Avoid adding a surface unless you update the dashboard label map and tests. Never log unknown paths or input as labels. The next engineer should be able to enumerate every stored value class from source.
