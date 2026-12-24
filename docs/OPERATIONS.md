# Migrations
Add a new numbered file in db/migrations. Never edit an applied one. Back up first. Roll forward to fix.
# Backup and restore
Backup: `pg_dump -Fc "$DATABASE_URL" > itr.dump` (encrypt, store off the server).
Restore drill: `createdb itr_restore && pg_restore -d itr_restore itr.dump`, then `select * from audit_broken;` must be empty.
# Pre-launch QA
- [ ] CI green from a committed package-lock.json
- [ ] Tax rules checked against official sources and approved
- [ ] Cross-client access tests pass
- [ ] Hindi and English checked on phone and desktop
- [ ] Restore drill done
- [ ] Privacy, terms, consent and security review done
