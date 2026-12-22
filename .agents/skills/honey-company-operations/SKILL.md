---
name: honey-company-operations
description: Operate a Honey Company defensive simulation, compare aggregate D1 counts, distinguish setup from later observations, validate cleanup and safely pause a site. Use for monitoring, triage, verification or retirement of these simulations.
---

# Operate Honey Company

Read the [operations runbook](../../../runbooks/operate.md) from the kit root. Confirm the company, scope, clock, inspection window and whether the data comes from a preview, live D1 query or saved export.

- For a status request use existing counts first. QA traffic changes the dataset. A refresh uses a one-minute cache in remote mode. Distinguish incomplete results, stale data and a query failure from a genuine empty window.
- Compare companies over the same window. Keep tagged QA and early buckets separate. Counts grouped by company, minute and client hint can mix unrelated clients. Do not attribute intent, identity, sequence or model using those counts.
- Report ARTEX client hints and scan bursts separately. Check the filters, sample loss and coverage since the detection rules were installed. Verify hourly removal of new counts after a day. Record provider backup windows separately. A synthetic cloud inventory read does not establish cloud access.
- If ingestion needs verification, check only an authorized site with one tagged health request. Check its separate database after the write settles. Do not send supplied payloads to arbitrary targets, collect raw request logs or use credentials from traffic. Keep sensitive evidence out of source control and public tickets.
- For gaps or abnormal volume, check route state, limits, write failures, cleanup, recent changes and billing. If the site is unsafe, use the containment steps within the operator's approval. A monitoring request alone does not authorize a deployment, deletion or domain cancellation.
- For a shutdown, list every route first, preserve required evidence locally, disable only the selected surface and confirm it has stopped serving. Keep the retention job active while data remains. Treat irreversible cleanup as a separate decision.

Report the source, time range, counts per site, uncertainties, operational impact, evidence and next action. Stop a temporary log stream once the requested check is complete.
