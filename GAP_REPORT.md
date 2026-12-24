# Gap report against the Master Development Plan
## Found in the uploaded ZIP
No green branding, language toggle or logout, although the README screenshots list them.
## Added now
Brand and green theme; English/Hindi labels on the client page; logout that deletes the server session; same-origin check on writes; submissions blocked after 31 Dec 2026.
## Partial
- Auth: lockout only. No verification, OTP, MFA, reset or rate limit.
- Tax engine: one rule row, no source URL, reviewer or version history (plan section 6).
- Audit log: not tamper-evident, incomplete.
- IDs are sequential; plan asks for non-guessable IDs.
- Server errors, status names and admin page are English only.
## Missing
Save/resume, documents, ITR-2 to ITR-7, TDS and late fee, price catalogue, quotes, payments, notifications, staff roles, reports, migrations, lint, integration tests, landing and legal pages, backups, deployment.

## 24 Dec update
Added: CI checks, smoke test, lint setup, migration for the belated date. Still unverified: install, type check, lint, build, database, login flows, appearance.

## PR 1
Addressed (untested against a database): UUIDs, migrations, auth rate limit, staff/CA roles, audit hash chain, rule versions. Version 1 rules have no source URL or reviewer. No rate limit on submissions.

## Current state (supersedes earlier sections where they differ)
Added, not run against a database: staff see only assigned cases; submission rate limit; login limit by email and IP (account lockout removed); drafts; status timeline; draft legal pages.
Helpers only, not wired in: AES-256-GCM (lib/crypto.ts), payment states (lib/billing.ts).
Caveat: without TRUST_PROXY=1 behind a trusted proxy, all IPs share one bucket, so someone can still block a known email for 15 minutes.
Not done: landing page, packages, full English/Hindi dictionary, ITR-2 to 7 hold queue, email/OTP, password reset, MFA, document upload, quote/invoice tables, payment webhook.

## Latest state (supersedes earlier sections)
Added, unverified: landing page at / (portal moved to /portal), ITR-2 to 7 hold queue, language switch across pages, drafts encrypted with DATA_KEY, manual payment states (PAYMENTS_MODE=manual).
Not built or not verified: OTP/email verification, password reset, MFA, payment gateway and webhook, document upload, quote/invoice documents, key rotation. Submitted amounts are not field-encrypted. Hold requests have no status workflow. Landing fees are fixed in app/page.tsx; the ITR-1 fee charged comes from tax_rules. Hindi text needs a native review; fee labels, names and remarks are not translated.
