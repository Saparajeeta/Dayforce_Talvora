# ADR 0002: bounded recruiting challenge harness

- Date: 6 November 2026
- Status: scope approved by user in this conversation; not production approval
- Supersedes ADR 0001 only where the challenge backend changes the browser-only boundary

## Context

The attached university brief selects a 48-hour AI feature challenge, and the user chose use case 4 (Recruiting), hosted model access, and less than 24 hours remaining. The user explicitly approved a focused challenge implementation rather than executing every production playbook phase now.

## Decision

Add a synthetic-only FastAPI/SQLite harness and a dedicated Recruiting lab UI. Keep the original baseline unchanged. Use short plain-text fixtures, one fixed versioned job, deterministic minimum-criteria checks, hosted-model draft generation, strict schemas, exact citation membership, separate human review, recorded operations, and digest-bound approval of a tentative ICS calendar export.

The language model has no state-transition or external write tools. It drafts summaries and interview questions/rubrics only. No hiring recommendation, global ranking or automated rejection is authorized.

Use the complete bounded source snapshot instead of a vector store. Store immutable evidence and original screening under SQLite update triggers; keep generated content separate from human review metadata. This is inspectable local evidence, not cryptographic nonrepudiation or production tamper-proof auditing.

## Explicit trade-offs and limitations

- Single workspace, no login or tenant isolation: **synthetic data only**.
- Local actor attribution is a demo label, not verified authentication.
- Current SQLite schema is initialized on startup without a production migration/upgrade framework.
- Synchronous provider calls have bounded timeout, two active operations and a 20-attempt daily API limit. A process crash may leave RUNNING operations requiring local diagnosis; this is not a durable distributed job system.
- Exact citation/quote matching cannot prove semantic entailment, absence of bias or prompt-injection immunity. Human artifact review and real-model evaluation remain necessary.
- No malware scanner/PDF parser/OCR. Only bounded user-entered synthetic text is supported.
- Scheduling uses manually entered availability and a tentative calendar file. No genuine calendar free/busy, provider event or invitation delivery is claimed.
- Provider/model licence review, credentials, live successful generation, human evaluation, GitHub publishing, recording and submission require human action.
- The old dashboard remains separate browser-only design data. Recruiting lab is the challenge record source.
- Hosted mutable model aliases are not reproducible model-weight revisions; record the limitation honestly.

## Alternatives rejected for the deadline

A production AWS/PostgreSQL/OIDC rollout would require more validation than this deadline permits. Fake login, canned “AI” output, fabricated citations, invented provider confirmations and hidden hiring automation are unacceptable shortcuts. A rushed real-calendar integration is deferred rather than falsely represented by a local draft.

## Return to production

Before real resumes, paid publicly reachable inference, real recipients or production operation, resume the baseline's P00 decisions and approval gates. Do not promote this local actor/header/SQLite store into an enterprise trust boundary.
