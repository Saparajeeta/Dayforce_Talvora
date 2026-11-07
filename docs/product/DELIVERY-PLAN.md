# Delivery and measurement plan

> Historical review of the browser-only prototype. The later user-approved challenge build adds a bounded FastAPI/SQLite harness. See [current challenge status](../challenge/BUILD-STATUS.md) and ADR 0002. This document does not describe the entire current build.

## Principle

Business discovery can run alongside architecture review. Production coding must follow the supplied P00–P24 dependencies and separate approval gates. The existing UI and this review are prototype work, not approved completion of backend phases. No calendar action, email, billable resource or real candidate upload is authorized by this plan.

## Discovery agenda — proposed 2 weeks, not a delivery commitment

**Owners:** product lead + recruiting sponsor + Finance + security/privacy representative.

1. Interview 5–8 recruiters/operations users and observe actual application-review, scheduling and preparation tasks.
2. Identify the current ATS/HCM system of record and whether Talvora removes work or duplicates an existing feature.
3. Baseline review/scheduling/preparation time and correction effort on comparable vacancies. Agree on volumes, loaded costs, agency/overtime assumptions and sample-selection limitations.
4. Confirm supported document languages/layouts, workflow owners, calendar ecosystem, jurisdiction and retention obligations.
5. Select one proposed design-partner workflow and obtain a written problem statement, sponsor and provisional budget.
6. Review customer willingness to pay against measured costs. A demo compliment is not purchasing evidence.

**Go/no-go:** proceed if the sponsor owns a recurring measurable problem and will fund/participate in a bounded pilot. Otherwise narrow the scope or stop before committing to full infrastructure.

## Dependency-aware implementation tracks

| Milestone                               | Playbook work | Accountable owner                      | Exit evidence                                                                                                              |
| --------------------------------------- | ------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Approved build contract                 | P00           | Engineering lead + product/security    | ADRs, exact dependency/support inventory, scoped assumptions and explicit approval                                         |
| Secure operating foundation             | P01–P03       | Backend/security lead                  | Health/readiness, reproducible environment, real Postgres tenant/RLS tests, OIDC/membership authority                      |
| Source-of-truth recruiting core         | P04–P05       | Backend/domain lead                    | Published job versions, stable identities, verified contact and authorized transition tests                                |
| Reliable document/evidence workflow     | P06–P10       | Document/AI lead + recruiter evaluator | Quarantine, parser bounds, immutable citations, deterministic criteria, summary evals and rework measurement               |
| Real approved coordination              | P11–P14       | Integration/backend lead               | Consent scopes, real availability, candidate timezone handling, approval binding, actual provider event and recovery tests |
| Interview quality workflow              | P15–P16       | Product/domain lead                    | Grounded packs, feedback ownership, controlled exports and reviewer acceptance                                             |
| Governance and backend release gate     | P17–P18       | Security/operations lead               | Audit/privacy lifecycle, disaster recovery, adversarial tenancy/concurrency and backend contracts                          |
| Real frontend                           | P19–P21       | Frontend lead                          | Router/auth shell, generated API client, accessible evidence and coordination screens; reuse visual assets only where safe |
| Full-stack release rehearsal            | P22–P23       | QA/SRE + security                      | E2E/accessibility/performance evidence; isolated staging and restore/rollback rehearsal                                    |
| Separately authorized production launch | P24           | Named launch owner                     | Every mandatory acceptance gate, provider/recipient allowlists, support runbooks and explicit signoff                      |

No honest completion date can be inferred from the current prototype. Estimate staffing and durations after P00 and discovery. A full secure recruiting platform is not a credible one-week follow-up to a UI demo.

## Value measurement design

- Predefine units: one application review, one completed scheduling request, one pack/feedback cycle. Dedupe repeated attempts.
- Compare baseline and assisted tasks for comparable role complexity, resume quality, volume and recruiter experience.
- Prefer a controlled or staggered rollout where feasible; track seasonality and document mix. Do not claim causality from a before/after snapshot alone.
- Include training, waiting on manual fixes, failed processing, support, retries and error correction.
- Separate elapsed time from active working minutes and separate capacity redeployment from reduced expense.
- Start with a feasible measurement sample (for example 100 reviews and 30 scheduling requests); these are planning examples, not statistical power calculations. Set final sample size from observed variability and the decision's risk.
- Aggregate by team/workflow, minimize personal data and protect access/retention. No individual productivity leaderboard.
- Ask Finance to validate cash realization and Procurement/Security to validate real-data eligibility before a commercial claim.

## Suggested ownership of weekly scorecard

| Metric                               | Definition                                                                                  | Owner                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------- | --------------------- |
| Review minutes/application           | Active minutes incl. correction, not wall-clock elapsed time                                | Recruiting Ops        |
| Scheduling minutes/confirmed booking | Active coordination and recovery minutes / actual confirmed unique events                   | Recruiting Ops        |
| Validated evidence rate              | Supported factual claims with valid source version/location / factual claims assessed       | Evaluation lead       |
| Booking failure/rework rate          | Failed/reconciled requests / attempted unique requests                                      | Integration owner     |
| Cost/completed workflow              | Allocated provider/cloud/direct-support cost including retries / completed unique workflows | Engineering + Finance |
| Activated users                      | Eligible assigned users completing a core task / eligible assigned users                    | Product               |
| Cash benefit                         | Finance-approved avoided cash expense minus full adopted-workflow cost                      | Finance               |
| Gross margin                         | Recognized revenue less recurring COGS / recognized revenue                                 | Finance               |
| Security/privacy exceptions          | Unresolved critical/high findings and unauthorized action count                             | Security              |

## Review decisions

- **Proceed:** measurable value, acceptable quality, mandatory security/privacy gates passed and sustainable economics.
- **Iterate:** users want the workflow but correction burden/onboarding cost prevents acceptable returns.
- **Narrow:** one workflow delivers value but the broader suite does not; document any approved scope amendment before changing first-release requirements.
- **Stop:** repeated pain is absent, existing tools solve it better, or authority/evidence/security requirements cannot be met within the agreed budget.

## Immediate next backlog

1. Review and approve P00 architecture and open commercial assumptions.
2. Schedule design-partner observations and agree on task/time measurements.
3. If more demo iteration is authorized, add stable job/application IDs with migration tests, URL routing, derived department counts, pagination and local validation; do not mistake these for backend progress.
4. Approve provider/model/region/budget and real-data handling separately.
5. Implement P01 only after the P00 completion evidence is reviewed and approved.
