# Gap assessment: what is missing and what to improve

> Historical review of the browser-only prototype. The later user-approved challenge build adds a bounded FastAPI/SQLite harness. See [current challenge status](../challenge/BUILD-STATUS.md) and ADR 0002. This document does not describe the entire current build.

**Status:** reviewed against actual prototype source and the supplied playbook. No backend/provider capability is inferred from UI labels. P0 means a pilot blocker, not necessarily the first coding task; original phase dependencies govern order.

## Capability and risk inventory

| Priority | Area                        | Actual status                                                   | Required production capability                                                                                             | Baseline phases                   |
| -------- | --------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| P0       | Architecture decisions      | Prototype exception documented; production choices not ratified | Approved tenancy, auth, provider, retention, region and budget contracts                                                   | P00                               |
| P0       | Backend                     | None                                                            | FastAPI composition, validated configuration, safe errors, health/readiness and locked environment                         | P01                               |
| P0       | Tenant data protection      | Browser-local records only                                      | PostgreSQL constraints, transaction tenant context, RLS and object authorization; cross-tenant adversarial tests           | P02–P03                           |
| P0       | Authentication/permissions  | Static Jamie Davis demo identity                                | OIDC/PKCE, app sessions, CSRF, membership lifecycle, scoped authority and offboarding                                      | P03                               |
| P0       | Jobs and requirements       | Local draft/open/paused toggle; no closed control or snapshots  | Authorized transitions, immutable published requirement versions, assignments and criterion schemas                        | P04                               |
| P0       | Candidate/application model | One flattened candidate per role title                          | Separate stable candidate/job/application IDs, explicit identity/contact verification and historical application snapshots | P05                               |
| P0       | Stage transitions           | Any stage selectable by local user                              | Server-side allowed transitions, actor/object checks, reasons, optimistic concurrency, immutable activity                  | P05                               |
| P0       | Resume intake               | No upload or parsing                                            | Quarantine, S3 encryption, scan/format/size limits, durable per-file status and recovery                                   | P06                               |
| P0       | Evidence provenance         | Placeholder unknowns; no source documents                       | Immutable PDF/DOCX evidence locations and source versions; bounded OCR and manual replacement                              | P07–P08                           |
| P0       | Screening                   | Placeholder NEEDS REVIEW only                                   | Deterministic criterion PASS/FAIL/NEEDS_REVIEW, cited explanations and historical reviewer overrides                       | P09                               |
| P0       | AI summary                  | None                                                            | Strict structured output, factual citation validation, evals, cost/retention policies and prompt-injection defenses        | P10                               |
| P0       | Calendar authorization      | None                                                            | Scoped user-delegated OAuth, token protection, genuine free/busy queries and provider contract tests                       | P11                               |
| P0       | Availability and slots      | Date/time draft in fixed timezone                               | Scoped candidate link, arbitrary IANA timezones, deterministic slot generation, timezone/DST tests                         | P12                               |
| P0       | External action approvals   | No side effects; local drafts only                              | Durable approval records, payload/version binding, booking saga, idempotency, reconciliation and partial-failure recovery  | P13                               |
| P1       | Interview lifecycle         | Local draft deletion                                            | Reschedule/cancel approvals, RSVP, reminders and provider drift handling                                                   | P14                               |
| P1       | Interview preparation       | No packs                                                        | Competency/duration/stage-aware evidence-grounded questions and anchored rubrics                                           | P15                               |
| P1       | Feedback/exports            | JSON local record export only                                   | Assigned interviewer feedback, submission ownership, controlled DOCX/PDF packs and structured feedback export              | P16                               |
| P0       | Audit/privacy               | Mutable local notes and records                                 | Durable actor audit, retention, data-subject export/deletion, deletion ledger and support authorization                    | P17                               |
| P0       | Recovery/security           | A few UI tests and storage tests                                | Real-DB migration/RLS/concurrency tests, backups/restore, secrets controls, parser isolation and security review           | P18                               |
| P1       | Frontend integration        | React feature screens, state-based navigation                   | Router/auth shell, generated API client, server-state/form validation, safe error/retry semantics                          | P19–P21                           |
| P0       | Full-stack validation       | Prototype-only tests                                            | Real journey across backend/providers with accessible alternatives, performance and tenant isolation                       | P22                               |
| P0       | Infrastructure              | Local dev server; source-check CI only                          | Reviewed staging topology, least-privilege IAM, telemetry, deployment/rollback and restore rehearsal                       | P23                               |
| P0       | Launch                      | Not authorized                                                  | Named owners, jurisdiction/consent/legal review, verified providers, commercial support and production gate                | P24                               |
| P1       | Commercial measurement      | Hypothetical calculator only                                    | Measured event instrumentation, workflow cost ledger and customer Finance-validated benefit                                | Separate approved requirement/ADR |
| P2       | ATS/HCM integration         | None; no Dayforce connector                                     | Authorized API access, contracts, stable IDs, source-of-truth rules, replay/reconciliation and customer demand             | Explicit future scope             |
| P2       | Billing/enterprise SSO      | None                                                            | Billing after packaging validation; SAML/SCIM only when procurement requires them                                          | Deferred playbook scope           |

## Engineering issues fixed in this revision

1. Single-file feature implementation split into source layers.
2. Reset now removes review-note keys as well as record collections.
3. Export includes notes, not just the record summary.
4. Basic persisted-shape validation prevents malformed JSON/record shapes from blindly entering views.
5. Main record storage writes report failure and do not intentionally announce a successful write on quota failure.
6. Interview selection uses candidate ID; duplicate display names no longer select the first matching person by name.
7. Navigation clears stale filters.
8. Creation dates and date-input limits use the workspace date rather than a fixed November date.
9. Dialogs handle focus containment, Escape and focus return.
10. Sidebar scrolling makes Settings reachable on short screens.
11. Financial arithmetic is isolated and tested, including negative ROI and zero-benefit cases.

## Remaining prototype limitations worth fixing before more demos

- Jobs still have title-based associations; duplicate titles can mix candidate views. Add stable job/application IDs with a tested storage migration, not a breaking silent schema edit.
- Candidate IDs still use `Date.now`; production needs server-generated stable IDs and uniqueness constraints.
- Stage, review, job status and page types remain strings rather than exhaustive domain unions/state machines.
- Basic storage shape validation is not strict semantic validation, versioned migration, tamper protection or synchronization.
- Note and candidate-review writes are separate; no transaction exists. A rare partial save can leave a note without a completed review status. This cannot meet audit requirements.
- Notes are overwritten, not revisioned, and are not an audit trail. Export is not an authorized privacy export.
- Workspace timezone is fixed; interview draft defaults are local convenience only. No real availability, duration conflicts, DST or recipient validation.
- Navigation is state-based: refresh resets the current page and there are no shareable object URLs.
- Only the first 100 filtered candidates appear on the full list; build proper pagination when APIs exist. Overview intentionally shows four.
- Pipeline bar heights are decorative rather than a calibrated quantitative chart; numeric counts are the valid data display.
- “Across 3 departments” is fixture copy, not a live aggregation. Remove or derive it before customer demos with arbitrary records.
- Some form labels, keyboard paths and contrast need a full accessibility audit. Focus tests are not WCAG certification.
- Optional Google Fonts still contact an external font provider. Bundle reviewed font files or use system fonts for a privacy-sensitive pilot.
- There is no error boundary, unsaved-note warning, browser multi-tab conflict handling or general edit/archive UI.
- ROI scenarios reset on refresh, are not exportable as approved business cases, and do not include ramp-up, financing, tax or discounted cash flow.

## What not to build as a shortcut

Do not add automatic rejection, hidden employability scores, personality inference, protected-trait inference, fake provider success or bulk outbound messaging. Do not sell a demo identity as access control. Do not add expensive vector infrastructure or autonomous agents before supported workflow quality and unit economics justify them.

## Biggest enterprise risks

| Risk                           | Why this can destroy margin/value         | Mitigation                                                                               |
| ------------------------------ | ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| Duplicate ATS/HCM workflow     | Extra recruiter work; adoption collapse   | Discover current workflow and build a bounded complement, not another system of record   |
| Incorrect evidence             | Review rework and reputational damage     | Cited immutable sources, visible unknowns and evaluator-owned regression suite           |
| Unauthorized tenant access     | Customer loss, response/legal cost        | RLS plus server object checks and hostile cross-tenant tests                             |
| Duplicate or fictional booking | Coordination cost and broken trust        | Approval-bound durable saga, provider IDs and reconciliation                             |
| Unbounded AI/OCR costs         | Usage rises faster than recurring revenue | Per-document limits, token budgets, retention controls, retries bounded by job ledger    |
| Custom implementation sprawl   | Services workload consumes product margin | Supported integration contract, paid scoped onboarding and configuration over code forks |
| Savings are only theoretical   | Renewal/churn risk                        | Baseline, assisted comparison, loaded cost and cash-realization signoff                  |
