# Talvora: engineering and business review

## Latest: university challenge build

The user selected use case 4, hosted model access and less than 24 hours remaining. Start with [your manual checklist](challenge/MANUAL-CHECKLIST.md), [brief alignment](challenge/BRIEF-ALIGNMENT.md), [current build status](challenge/BUILD-STATUS.md), and [demo script](challenge/DEMO-SCRIPT.md). The enterprise review below is the earlier strategic baseline.

**Review date:** 6 November 2026  
**Perspective:** enterprise HCM product/engineering leadership. This is not a Dayforce internal assessment, employment claim, integration certification, or a statement about Dayforce's current products or finances.

## Executive recommendation

Position Talvora as an **evidence-backed recruiting operations assistant**, not a replacement HCM suite and not an autonomous candidate-selection engine.

Its commercial promise is reducing the coordination and preparation cost of an existing hiring process while preserving meaningful human authority. The current product is an interactive synthetic-data demonstration, not an implementation of that promise.

**Do not sell the current build for real candidate processing.** First validate whether users repeatedly need it, then build the secure pilot using the original playbook's gates.

## Read in this order

1. [File structure and ownership](./engineering/FILE-STRUCTURE.md): what exists and where changes belong.
2. [Gap assessment](./engineering/GAP-ASSESSMENT.md): missing features, risks, and pilot blockers.
3. [Profitability strategy](./business/PROFITABILITY-STRATEGY.md): customer savings, vendor economics, and pricing hypotheses.
4. [Delivery and measurement plan](./product/DELIVERY-PLAN.md): dependencies, owners, release gates, and stop criteria.
5. [Change and verification report](./engineering/CHANGE-REPORT.md): what changed in this review and what was actually tested.
6. [Prototype exception ADR](./decisions/0001-prototype-boundary.md): why the UI exists before backend phases, and what that does not authorize.

The original `TALVORA_ANTIGRAVITY_IMPLEMENTATION_PLAYBOOK.md` remains the detailed implementation baseline. This review does not silently replace it.

## What improved now

- Replaced the single-file UI with feature folders and shared layout/dialog components.
- Isolated domain types, synthetic fixtures, local storage, and date formatting.
- Added basic stored-record shape checks and explicit write-failure messages for main record writes.
- Fixed reset to include review notes and leave unrelated local storage intact.
- Included review notes in JSON exports.
- Added Escape-to-close, focus containment and focus return for dialogs.
- Reset stage filters on navigation to avoid misleading hidden results.
- Used candidate IDs rather than names when selecting an interview candidate.
- Removed hard-coded dates from new candidate creation and interview date inputs.
- Added a transparent customer ROI calculator with tested arithmetic and negative-case handling.
- Added unit tests, additional browser tests, formatting and stricter unused-code checks.

## Business priorities

| Order | Investment                                  | Why it may improve profit                                 | Evidence required                                                               |
| ----- | ------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| 1     | Customer discovery and baseline measurement | Avoid spending on an unwanted or duplicative product      | Workflow observations, repeated pain, willingness to sponsor a pilot            |
| 2     | Secure foundations and tenant authority     | Makes a real-data enterprise pilot possible               | Tenant/RLS tests, session/role/object checks, privacy approval                  |
| 3     | Evidence processing and reviewer workflow   | Reduce preparation time without inventing candidate facts | Correct citations, low correction burden, time saved including rework           |
| 4     | Human-approved scheduling and recovery      | Reduce repetitive coordination and failed bookings        | Actual provider event IDs, no unauthorized or duplicate side effects            |
| 5     | Structured interview preparation/feedback   | Make preparation reusable and feedback easier to collect  | Pack usefulness, completion rate, no increase in interviewer burden             |
| 6     | Measured operating efficiency               | Protect gross margin as usage grows                       | Cost per successfully completed workflow, support and rework costs              |
| 7     | ATS/HCM integrations and packaging          | Reduce adoption friction and support expansion            | Explicit customer need, authorized API access, mapping and reconciliation tests |

Do not count capacity value, revenue, and customer cash savings as three versions of the same profit. They are separate measures with different owners.

## Approval requested for the next implementation

Approve architecture review P00 next, not production deployment. Confirm customer segment, jurisdiction, cloud budget, provider/model choice, data-processing terms, design-partner sponsor, and the existing system of record. Missing answers remain open decisions, not invented defaults.
