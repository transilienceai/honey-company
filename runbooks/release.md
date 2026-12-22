# Review and package a clean release

Use the source kit as your release boundary. Keep deployments in ignored `local/` files and test evidence outside the kit. Release only your intended adaptations and preserve the [MIT notice](../LICENSE).

## Review before distribution

1. Review the diff against the last approved release. Verify owner authorization, third-party licenses, changes to dependencies, and employee and company names. Review the [security boundaries](../SECURITY.md). Confirm no external calls, API tokens, customer data or hidden inputs have been added to the public handler.
2. Run `node --test tests/*.test.mjs` from the source root. Start `node ops/console.mjs` and run `node ops/check.mjs` from another terminal. Confirm 16 new QA requests per example. Retest links, the staff picker, review and undo, sign-out, record pages, rejects, dashboard filters and export. Generate a personalized copy with the [creation guide](create.md). Run the checks in that copy too. Stop the preview.
3. Review all three skill folders, including their UI metadata. Validate them with the skill-creator validator if installed. Ensure the skills can be invoked from the extracted project and still refer to the shipped runbooks.
4. Run `node ops/release.mjs`. It builds a new, allowlisted directory at `release/honey-company/` and fails on likely private material, a symlink or a pre-existing destination. This heuristic does not prove the absence of sensitive data. Inspect every file, including hidden directories. A new clean checkout is the simplest place to repeat it.
5. Run the unit and preview checks again from that new directory. Build your archive from the reviewed directory, including the hidden skills. For example, from the kit root on a system with tar, run `tar -czf release/honey-company.tar.gz -C release honey-company`. Use a SHA-256 digest to verify the final archive. Extract into an empty directory and check the contents.
6. For publication, use the approved owner, license, scope, visibility and repository review process. A clean archive does not make the history of an existing private repository safe to publish. Inspect the published revision from a fresh checkout and record its digest privately.

## Stop conditions

If a private value is detected, stop release and remove it from the source and candidate artifact. Review prior exposure and rotate compromised credentials as appropriate. A mistaken public release can outlive a deletion. If the destination or publication authority is uncertain, keep only a local release candidate.
