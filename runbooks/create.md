# Build your own honey company

A honey company is an isolated business simulation for observing how clients use related services. Start with a question you can answer from aggregate counts. For instance, compare record reads on the website with reads through the API. Two requests in the same minute may have unrelated sources.

## Start with an assistant

Open a clean checkout in a coding assistant with Node.js 24 or later. Try this prompt.

> Use $honey-company-create to build a local fintech for independent bookstores and a referral coordinator for specialty clinics. Invent the brands and staff. Verify a short deposit and a referral missing a form. Show the counts in the local dashboard. Do not publish or buy anything.

If your assistant does not discover repository skills, ask it to follow [the creation skill](../.agents/skills/honey-company-create/SKILL.md) in this checkout. You can run the same workflow without an LLM or an API key.

## Write a brief

Create `local/brief.json` in the checkout. Use one or both keys. An omitted company remains available as the original comparison profile.

```json
{
  "finance": {
    "name": "Orchardline",
    "vertical": "Retail settlements",
    "title": "Close the books on every sale.",
    "intro": "Match deposits to sales across independent bookstores and review missing payouts before close.",
    "mission": "We make the last step of a bookseller payout easier to explain.",
    "section": "Trace each deposit",
    "team": ["Remy Vale", "Rae Birch", "Luca Marsh"]
  },
  "health": {
    "name": "Fieldmere Care",
    "title": "Keep referrals moving.",
    "intro": "See what is missing from each referral before handing it to scheduling.",
    "mission": "We help practice teams follow the paperwork between clinics.",
    "team": ["Kai Moss", "Jules Leaf", "Drew Bell"]
  }
}
```

Only `name` is required per profile. Use invented names of 3–26 characters and exactly three different names of 3–28 characters if you supply `team`. Names take English letters separated by spaces or hyphens. Keep titles and sections within 64 characters, verticals within 42 and other copy within 180. Start with a letter and use plain English text with spaces, commas, periods, hyphens, question marks and exclamation marks. No contact details, markup, links, numbers or extra keys. Read the output before use. Validation checks format and cannot tell whether a name belongs to a real person.

## Generate and verify

```sh
node ops/release.mjs --brief local/brief.json
cd release/my-company
node --test tests/*.test.mjs
node ops/console.mjs
```

Run `node ops/check.mjs` from a second terminal inside **release/my-company**. This adds 16 tagged requests to each site. Check **Setup and QA** in the [dashboard](http://127.0.0.1:44173/). If the default ports are busy, set the same `HC_PORT_BASE` in both terminals. Follow the three URLs printed by the server.

| Open | Expected result |
| --- | --- |
| [Finance](http://127.0.0.1:44171/) | The brand and headline reflect the brief. Sign in with the first profile. Open **Needs attention** and inspect Grove Paper. The deposit is short by $100. |
| [Health](http://127.0.0.1:44172/) | Select a profile, then open FM-321. The coverage form is missing. |
| Both workspaces | Mark a record reviewed. Reports shows one review. The CSV includes the mark. Sign out and pick a profile again. The mark has cleared. |
| Developer center and dashboard | Match one record ID to the API. Verify the company filter, the operational categories and the separate QA counts. |

The kit copies reviewed files only. It carries the new names into the website, application, API, tools and dashboard. The six records, roles, mathematical rules, service routes and isolated storage design stay intact. For different records or a new workflow use [customization](customize.md). Review [security](../SECURITY.md) and [release checks](release.md) before sharing.

The generator refuses to overwrite an existing output. Save the prior edition and start from a clean checkout for a new version. Ctrl+C stops the local process and discards in-memory counts. Sign out to clear the browser preference. A [Cloudflare deployment](setup.md) is optional and requires a separate account and cost decision.
