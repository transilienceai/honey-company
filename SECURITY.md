# Security boundaries

This project is a defensive simulation for accounts and systems controlled by its operator. The UI identifies fictional data. The software neither provides financial or medical services nor evaluates people.

## Data flow

A Worker selects its profile from a fixed binding. The public handler reads only bundled examples. A bounded MCP parser accepts at most 4 KiB of JSON input, checks a supplied Origin, supports fixed read-only calls and never executes commands or fetches external destinations. Public pages run no client-side scripts. Only workspace pages allow same-origin forms. Selecting a profile, marking a record and signing out use empty POSTs with an exact Origin check. These actions only set or clear a host-only HttpOnly, SameSite=Lax cookie with a profile index and six review flags. HTTPS adds Secure and the __Host- prefix. The preference expires 30 minutes after the last change. Anyone can change the value and view every profile. Never rely on this UI for authentication, private data or authorization.

The optional offline generator takes an allowlisted JSON brief and writes a new directory. Treat source files and generated text as code to review. Use only invented identities. Never turn request text, visitor traffic or uploaded files into a brief.

The asynchronous counter classifies a request in memory and writes a one-minute bucket, fixed surface and action, method class, fixed client category, HTTP status and count. The application does not persist query strings, raw paths, request bodies, IP addresses, credentials or visitor IDs. The platform can process or retain separate operational metadata. Review edge logging, backups and jurisdiction requirements before a public deployment.

The Worker binding can access its dedicated database. Anyone with deployment access can change its code. Restrict cloud access and keep D1 isolated. The operator dashboard uses local Wrangler authority, runs on loopback, and contains browser-side code for filtering and export. Others with local access may be able to read it. Never expose the dashboard through a public route or tunnel.

New counts expire after a day at the next hourly cleanup. Provider recovery windows and downloaded files follow separate policies. The AWS and Kubernetes documents have no network client or credentials. Do not attach a cloud account, expose a local emulator or populate examples with real account IDs.

## Limitations

A client can spoof categorization, combine with unrelated clients in the same bucket or evade sampling. Missing counts can indicate sampling or an error. No automated intervention depends on these observations. The offline preview uses temporary SQLite and does not enforce the cloud sampling limit. Mock services cannot validate security of a real cluster or business process.

## Reporting

Report security issues through the hosting repository's private vulnerability reporting feature if enabled, or through the maintainer's established private channel. Include a minimal synthetic reproduction, affected version and expected result. Omit secrets, personal information, cloud account details and live visitor traffic. If exposure is active, follow [containment](runbooks/operate.md#contain-and-retire).
