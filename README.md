# Prince Tax & Accounting: ITR platform (unverified prototype)
## Local (Node 22+, PostgreSQL 14+, empty database)
```
cp .env.example .env.local     # edit DATABASE_URL
sed -i.bak "s/^DATA_KEY=.*/DATA_KEY=$(openssl rand -hex 32)/" .env.local && rm .env.local.bak   # smoke needs this
export DATABASE_URL=postgres://user:password@localhost:5432/itr
npm install                    # npm ci once package-lock.json is committed
npm run migrate
npm run typecheck && npm run lint && npm test && npm run build
npm start                      # second terminal: npm run smoke (throwaway database only)
```
## Make an admin (register first)
`update users set role='admin' where email='you@example.com';`
Roles: client, staff, ca, admin.
## CI
Push to a private GitHub repo and open Actions. Download the `lockfile` artifact and commit it.
## Upgrading from the earlier ZIP
The schema changed. Use a new empty database; only dummy data should exist.
## Audit check
`select * from audit_broken;` returns no rows when consistent. A database owner can bypass triggers, and removal of the newest rows is not detected.

See GAP_REPORT.md, docs/ROADMAP.md and docs/OPERATIONS.md. Do not collect real data.

Staff see only cases a CA or admin assigns to them on /admin.

Needs Node 22.6+. The portal is at /portal. `npm run migrate` and `npm run smoke` read DATABASE_URL from the shell, not .env.local.
