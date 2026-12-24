# Architecture
app/(public) · app/(auth) · app/(client) · app/(staff) · app/api
lib/{auth,roles,limit,audit,tax,i18n,drafts,documents,payments} · db/migrations · scripts · docs
Folders are created by the PR that first needs them.

# PR sequence
1. Verifiable foundation: migrations, UUIDs, roles, rate limits, audit chain, rule versions, CI.
2. Public and UX: landing, pricing, ITR eligibility explainer, privacy, terms, disclaimer; full English/Hindi on client, auth, admin and server errors.
3. Client portal: drafts with save and resume, guided ITR-1 (ITR-2 to 7 go to manual review), status timeline.
4. Security and documents: email/mobile OTP (hashed code, 5 min expiry, 5 tries, resend limit), MFA for staff, reset, encrypted private storage with metadata and malware scan, rule approval, external anchor for the audit hash.
5. Payments and release: quote, invoice and payment interfaces (no live gateway), monitoring, restore drill, launch QA.
