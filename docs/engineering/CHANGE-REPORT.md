# Review change and verification report

> Historical review of the browser-only prototype. The later user-approved challenge build adds a bounded FastAPI/SQLite harness. See [current challenge status](../challenge/BUILD-STATUS.md) and ADR 0002. This document does not describe the entire current build.

**Date:** 6 November 2026  
**Scope:** approved prototype refactor, gap/business review and local business-case calculator. Not a production phase-completion report.

## Implemented changes

- `main.tsx` now only mounts the application; `app/App.tsx` composes feature and shell components.
- Shared state/actions live in `app/useWorkspace.ts`; narrow typed props expose the needed surfaces to views.
- Separate feature directories for overview, vacancies, candidates, interview drafts, settings and business impact.
- Domain record types, synthetic fixtures, storage adapter and timezone helpers separated.
- Basic storage-shape checking and main collection-write failure handling added.
- Reset removes all `talvora-` records/notes without clearing unrelated application keys.
- JSON export includes review notes.
- Interview candidate lookup uses ID, avoiding ambiguity from repeated display names.
- New record dates and draft date limits derive from the workspace timezone.
- Stale stage filters clear on navigation; current job status update uses object identity rather than the filtered list index.
- Dialogs implement Escape, focus containment/return and background scroll locking.
- Sidebar can scroll on short screens, keeping Settings reachable.
- Added editable customer ROI scenario and pure tested calculations, explicitly distinguishing capacity value from cash savings and company profit.
- Added formatting, stricter unused-code checks, unit-test discovery, browser-test configuration and source-check CI definition.
- Added documentation for architecture/source ownership, missing features, profitability, delivery/measurement and the prototype exception.

## Verification

Commands run locally:

| Command                               | Result                                             |
| ------------------------------------- | -------------------------------------------------- |
| `npm run typecheck`                   | Passed                                             |
| `npm test`                            | Passed: 13 tests across ROI arithmetic and storage |
| `npm run test:e2e -- --reporter=line` | Passed: 5 browser workflow tests                   |
| `npm run format:check`                | Passed after applying Prettier                     |
| `npm run build`                       | Passed                                             |
| `npm audit --audit-level=high`        | Passed; no reported vulnerabilities at review time |

Browser cases: candidate creation/review/stage change/persistence/interview draft; vacancy creation and mobile navigation; negative/zero-adoption business case; modal keyboard focus/Escape; reset including notes while preserving unrelated storage.

The new sidebar entry exposed a short-screen overflow during browser testing; that was fixed and the suite rerun. An initially installed test-tool version produced advisory findings; it was replaced with the supported version selected by the package audit, and the final audit was rerun.

These checks are local prototype evidence only. Remote CI, provider contracts, full accessibility compliance, performance load tests, tenant isolation, production recovery and security penetration testing have not been run. No real candidate data, live calendar event, external message or cloud infrastructure was used.

## No-change areas

- Original playbook preserved unchanged.
- No backend/API contracts, database schema or migrations added.
- No cloud infrastructure, billing, authentication or third-party HR integration provisioned.
- Existing visual direction and sample records retained.

## Remaining limitations

See [GAP-ASSESSMENT.md](GAP-ASSESSMENT.md). In particular, browser storage is mutable, record/notes writes are not transactional, jobs/applications lack proper relational IDs, screen navigation is state-based, and UI labels are not authority checks. This is not a production-ready system.

## Rollback and approval

This update changes source organization and local behavior, without a deliberate breaking persistent-record schema change. Existing sample/local record shapes remain readable; reset intentionally now deletes saved notes too. Export synthetic local data before resetting. The packaged project can be restored from the prior prototype archive if required.

No commit SHA is reported because no Git commit was created. No deployment or next production phase is implicitly authorized. Review the architecture and business assumptions before approving P00 implementation.
