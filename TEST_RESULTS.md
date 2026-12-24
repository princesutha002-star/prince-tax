# Test results (24 Dec 2026, no internet, no PostgreSQL)
| Check | Result |
|---|---|
| npm test | 5 tax tests passed |
| Syntax check of smoke script | passed |
| npm install | Failed earlier: no network. No package-lock.json |
| Type check | 105 errors before these edits, without packages |
| Lint, build, smoke, migrations, browser checks | NOT RUN |

## The 105 errors
- 83 TS7026: no JSX types (@types/react not installed)
- 8 TS2591: no Node types (@types/node)
- 7 TS2307: next, react, pg, zod not installed
- 5 TS7006 and 1 TS2503: likely knock-on effects of missing React types (inferred)
- 1 TS2882: CSS import; next-env.d.ts was missing and has been added
Errors may remain after installation.

## Deadline
31 December 2026 (belated return, s.139(4), or completion of assessment if earlier). Several secondary sources agree; no official Department page was retrieved. Confirm on incometax.gov.in.

## PR 1 run
npm test: 5 tax tests passed;5 role tests passed
node --check scripts: passed
Registry unreachable: install, typecheck, lint, build, migrations, smoke NOT RUN.

## Latest run (drafts and access changes)
npm test: 5 tax tests passed;role tests passed;crypto tests passed;billing tests passed
smoke syntax: passed
npm ci, migrate, typecheck, lint, build, smoke: NOT RUN.

## Latest run (billing, holds, language)
npm test: 5 tax tests passed;role tests passed;crypto tests passed;billing tests passed
script syntax: passed
TypeScript syntax errors: 0 (full type check needs packages)
npm ci, migrate, typecheck, lint, build, smoke, browser check: NOT RUN. OTP, password reset and payment webhook do not exist.
