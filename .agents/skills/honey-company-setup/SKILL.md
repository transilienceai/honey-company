---
name: honey-company-setup
description: Set up or customize the Honey Company defensive simulation kit, test its two offline examples, and prepare isolated Cloudflare Workers and D1 deployments. Use for deployment review or setup of an existing kit. Use honey-company-create for a new business brief.
---

# Set up Honey Company

Locate the kit root by checking for `ops/configure.mjs`, `src/companies.mjs` and `schema.sql`. If the skill was installed separately, work from the user's kit checkout. Read the [setup runbook](../../../runbooks/setup.md) and local project instructions.

1. Establish the intended outcome. A local preview needs only Node. No Cloudflare login, real domain, production records or payment is needed. Check for existing listeners on ports 44171–44173 before starting a second copy.
2. For a customized company, use fictional names and synthetic rows in the fixtures. Keep the research notice and read-only scope. Check the workflow in [customization](../../../runbooks/customize.md), including that the generated HTML never interpolates untrusted text.
3. Run the unit suite. Start the preview, verify the two brands at loopback, run `node ops/check.mjs` once, and confirm exactly 16 extra QA requests per company. Verify the fictional account inventory and sample pod list without provisioning cloud resources. An occupied port or an unrelated process is a reason to inspect the listener before testing. Report any unverified browser path.
4. For a cloud plan, identify the authorized account, separate database names, Worker names, opt-in hostnames, approved budget and responsible operator. Check resource collisions. A request for a plan or a preview gives no permission to create resources, spend money or expose a route. Keep real identifiers in ignored local files. Never request API keys or payment data in a prompt.
5. For an authorized rollout, follow the runbook, including isolation, dry runs and a hostname-by-hostname check. Keep deployment, registration and DNS changes distinct. If a write times out, inspect its resulting state before retrying. If the owner or approved terms are unclear, leave registration unsubmitted and finish independent setup.

Return the tested scope, boundaries, failures, remaining approvals and reversible shutdown steps. Distinguish dry-run results from remote evidence and exclude credentials, registration contacts and visitor data from reports.
