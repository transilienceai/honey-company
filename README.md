# Honey Company

Run two small, clearly labeled fictional companies and compare how clients use their websites, APIs, agent tools and mock infrastructure. Everything in the preview runs on your computer. The Cloudflare option gives each company its own Worker and D1 database.

| Example | Workflow | What to inspect |
| --- | --- | --- |
| Juniper Ledger | Reconcile retail payouts | Select **Needs attention** and open Grove Paper. The deposit is $100 short. |
| Meadowpath Health | Review referral paperwork | Open Alder Clinic, FM-321. The coverage form is missing. |

## Create your own company

Open this repository in a coding assistant and try the following prompt.

> Use $honey-company-create to build a fintech for independent shops. Invent the brand and team, test a short deposit and show the local dashboard. Keep it offline.

The [creation guide](runbooks/create.md) includes a two-company JSON brief and the command to generate a standalone edition. You can run it with Node alone. The original checkout stays intact.

## Run locally

Use Node.js 24 or later with the built-in SQLite module. There are no npm dependencies. From the extracted kit root, run the following commands.

```sh
node --test tests/*.test.mjs
node ops/console.mjs
```

Open [finance](http://127.0.0.1:44171/), [health](http://127.0.0.1:44172/) and the [dashboard](http://127.0.0.1:44173/). In a second terminal in the same folder run `node ops/check.mjs`. Refresh the dashboard, choose **Setup and QA**, and look for 16 new tagged requests per company. The check uses loopback only. Stop the preview with Ctrl+C to discard the in-memory counts.

If those ports are occupied, set `HC_PORT_BASE=45171` in both terminals with `export HC_PORT_BASE=45171`. Use the three consecutive addresses printed by the preview.

## What ships

- Two server-rendered sites with original illustrations, six records each, deterministic review rules and a fictional team directory.
- Sign in by choosing a fixed staff profile. Review an exception, mark or undo it, export a CSV and sign out. Review marks live only in a short-lived browser cookie. No passwords or account creation.
- Read-only record collections, OpenAPI descriptions, a small stateless MCP interface, build and release examples, a sample registry, fictional AWS inventories and simulated Kubernetes namespace and pod lists. No real clusters, financial accounts, clinical integrations or model calls.
- An operator dashboard bound to loopback. Review a day of sampled minute counts, client hints associated with ARTEX and short bursts across categories. Watch the active page for up to 30 minutes or refresh manually. Each group can contain unrelated requests. No visitor identity or order of operations can be inferred.
- A configuration generator that creates two private-by-default Wrangler configurations. Public DNS, domain registration and paid services remain separate operator decisions.

## Use the skills

Open this folder in Codex, including the hidden `.agents/skills` directory. Invoke the skills by name, or provide the linked SKILL.md path if using a tool that does not discover repository skills. Keep the runbooks and scripts with the skills.

| Skill | Example request |
| --- | --- |
| [honey-company-create](.agents/skills/honey-company-create/SKILL.md) | Use $honey-company-create to turn a clinic workflow into a local honey company with staff, records and an API. |
| [honey-company-setup](.agents/skills/honey-company-setup/SKILL.md) | Use $honey-company-setup to run the offline examples and prepare a Cloudflare plan with no external changes. |
| [honey-company-operations](.agents/skills/honey-company-operations/SKILL.md) | Use $honey-company-operations to compare the last hour, exclude QA and list plausible alternative explanations. |

## Operator guides

1. [Configure and deploy on Cloudflare](runbooks/setup.md)
2. [Customize fictional profiles and services](runbooks/customize.md)
3. [Monitor, verify retention, contain and retire](runbooks/operate.md)
4. [Review changes and package a clean release](runbooks/release.md)

Use only isolated systems you control. The examples provide no banking or clinical service. Do not enter credentials, payment information or patient data. Review [the security boundaries](SECURITY.md) before enabling a public route.

[MIT license](LICENSE) applies to the included software and documentation.
