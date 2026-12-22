# Operate the sites

## Confirm ingestion

Verify the site and authorization before making any live request. Choose an exact origin from the deployment output. A normal browser visit changes the counters. To distinguish a controlled check from other activity, note the current tagged count, issue one health request and compare after the asynchronous write.

```sh
export SITE_ORIGIN='https://finance.example.org'
curl --fail --max-time 10 -A 'Honeycheck/1.0' "$SITE_ORIGIN/healthz"
wrangler d1 execute DB --config local/finance.jsonc --remote --command "SELECT bucket, SUM(hits) AS total FROM counts WHERE client='m1/qa' AND action='health' GROUP BY bucket ORDER BY bucket DESC LIMIT 3"
```

Replace the reserved hostname before use. For health, change both the hostname and config. Expect a 200 response, the expected company and simulation flag, and one extra tagged observation in only that company's store. A successful HTTP response alone cannot verify storage. If the write is missing, re-read the last buckets before sending additional probes. Check rate limits and Worker errors. Do not replay untrusted input.

## Watch the right source

- For routine analysis, start `node ops/console.mjs --remote` and open [the local view](http://127.0.0.1:44173/). Stop the offline preview first. It uses the same dashboard port. Check the top label for D1. Refresh on demand, or use **Watch 30 min** for local refreshes about once per minute while the tab is visible. **Stop watch** ends the timer. No external alerts are sent. The remote cache lasts one minute. A 503 means a read failed. Do not report zero events in that case.
- For a bounded live diagnosis, open the selected Worker's [real-time logs](https://developers.cloudflare.com/workers/observability/logs/real-time-logs/) only in a private operator session. Use a filter restricted to a test header if available. Do not forward or store raw logs. Stop the stream after the check. Live event payloads can include headers or URLs excluded from this kit's storage.
- For owned domains, inspect [DNS analytics](https://developers.cloudflare.com/dns/additional-options/analytics/) separately. A DNS request and a web visit measure different things. The kit never ingests DNS queries.

## Interpret a window

Select **After setup**, the desired window and **All surfaces**. The interface displays Eastern time. Stored buckets are Unix seconds rounded down to the minute for new rows. The cutoff in `local/boundary.txt` and the exact QA user-agent mark setup events. The label can be spoofed. Your own later browsing appears in ordinary counts. Exports include only filtered rows and remain on your machine until you remove them.

Each site query reads at most 20,001 aggregate rows from the last 24 hours. A truncation banner means the latest 20,000 per site were included. Use narrower read-only queries for missing periods. Record any partial windows, sample loss, changing routes and downtime alongside totals.

| Pattern | What the group contains | Competing explanations |
| --- | --- | --- |
| AWS sample exploration | Both account list and inventory | A developer following links |
| Kubernetes sample reads | Namespace and pod lists | A monitoring check |
| Tool discovery and use | MCP listing and a successful tool call | Integration testing or normal tooling |
| Build and object reads | Build metadata, release and sample object | A link crawler or developer walkthrough |
| Multiple path categories | Two or more unmatched categories | Stale documentation, an integration or probing |
| Tool errors and blocked methods | Rejected or unknown MCP input and a blocked method | Incompatible tooling or unrelated traffic |

Each group shares company, time bucket, client hint and setup classification only. No visitor key links the events. Report observations and possible explanations separately. Avoid labeling a group as an attacker or inferring request order.

## Review ARTEX signals

Select **After setup** and **All surfaces**, then inspect **ARTEX client hints** and **Scan bursts** separately. The summary covers the current time, company and surface even when the table is filtered by signal. [Microsoft’s defensive analysis](https://www.microsoft.com/en-us/security/blog/2026/11/25/what-defenders-need-to-know-artex-agentic-ai-framework-threat-actors-abuse/) describes two client prefixes. The Worker keeps only the categories `artex-enrich` and `norma`, never the original header. Both can be faked or absent.

A burst requires at least five sampled probes across two categories in a minute for the same site and client class. This is a local threshold. Independent crawlers can coincide. Events across a minute boundary can be missed. Look for repeated bursts or overlapping hints, rule out your own tests, and record uncertainty. A missing match does not establish safety. Legacy five-minute groups cannot trigger this rule.

## Verify retention and cost

Hourly cleanup at minute 10 for finance and minute 20 for health removes new `m1/` counts once a bucket is over 24 hours old. Allow up to 25 hours for a successful sweep. Older five-minute rows retain their prior seven-day policy. The dashboard displays only the last day. Confirm the scheduled invocation succeeded and query each database after the expected run. An empty store does not prove the trigger ran.

```sh
wrangler d1 execute DB --config local/finance.jsonc --remote --command "SELECT MIN(bucket) AS oldest, COUNT(*) AS expired FROM counts WHERE (client GLOB 'm1/*' AND bucket < unixepoch()-90000) OR bucket < unixepoch()-691200"
```

Repeat for health. Expect zero expired rows. Investigate a missed schedule before any manual deletion. Provider backups, snapshots and JSON exports have their own lifecycles. [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) can retain recoverable history for 7 days on Free and 30 days on Paid. The [limiter](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) approximates 25 attempted writes per minute per edge location per company. The split reserves five for hints and twenty for other traffic. Two saturated sites at one location each can attempt 72,000 counter writes per day before cleanup. Deletes also count as writes. Additional edge locations multiply that estimate. Review [D1 usage](https://developers.cloudflare.com/d1/platform/pricing/) and [Workers usage](https://developers.cloudflare.com/workers/platform/pricing/) across the whole account. Watch both. Set a team-specific spend threshold before going public.

## Contain and retire

1. Confirm the affected account, site, backing database and all route types. If unexpected personal data or expense is suspected, stop exposure first. Preserve the smallest necessary aggregate evidence privately.
2. Remove only that Worker's custom domains and routes from its settings and local config. Disable workers.dev and preview URLs. Check that each previously reachable hostname stops serving the simulation. Check the unaffected site separately.
3. To recover from a bad revision, inspect deployment history, restore a known-good compatible revision through the authorized release path, then verify route state, data isolation and counts. Restoring code alone does not restore DNS or D1 data.
4. For retirement, keep cleanup active until its retention obligations are complete. Verify the remaining rows, backups and private export policy. Obtain explicit deletion authority before removing a Worker, database or registration. Domain cancellation and renewal settings are independent of disabling routes.
5. Record the operator, timestamp, decisions, deployment identifiers, tests and unresolved items in a private record.
