# Current build status and evidence

**Date:** 6 November 2026. **Scope:** synthetic-only university Recruiting challenge prototype, not production.

## What actually works

- FastAPI API with a checked-in OpenAPI contract and generated TypeScript application/artifact types.
- SQLite-backed lab application records, immutable source/initial-screening update triggers, source fingerprints, versioned work products and local audit/operation records.
- Six synthetic plain-text scenarios: supported, below-minimum, missing evidence, conflicting experience, injected instructions and negated skills.
- Deterministic three-criterion screening with PASS/FAIL/NEEDS_REVIEW and exact citations. No candidate score or automatic rejection.
- Hosted OpenAI-compatible model adapter, strict JSON schema, bounded request timeout, explicit provider/format errors, citation validation, prompt version/hash and provider usage metadata.
- Human interview-eligibility review and separate digest-bound review of summary/pack content.
- Pack competency coverage checks and a fixed 45-minute agenda in the UI.
- Human-entered availability with explicit offsets, timezone validation and a deterministic shared 45-minute slot.
- Approval bound to application/source/slot payload; changed slot or eligibility review clears calendar approval; repeated exact approval is idempotent.
- Tentative ICS export after approval only; no recipients, invitations or external calendar writes.
- New Recruiting lab UI with source inspection, citations, human reviews, failures, scheduling, pack and audit traces.
- The earlier dashboard and Business impact calculator remain available as separate browser-only prototype tools.

## What has NOT been verified or implemented

- **No live hosted-model call has been made in this workspace.** Credentials/model selection/terms review are not supplied. API/UI fail explicitly rather than inventing success.
- Semantic correctness, real-model prompt-injection behavior, usefulness and latency/cost must be evaluated after access exists. Test doubles are not LLM evaluation results.
- No real calendar provider, free/busy checks, event creation, invitation delivery, RSVP or rescheduling lifecycle. Scheduling is a partial manual-calendar implementation.
- No authentication, role/object authorization or tenant isolation. No real-data use or publicly exposed paid inference is authorized.
- No PDF/DOCX upload, malware scan, OCR, production migrations/backup system, distributed task recovery or deployment hardening.
- No real structured interviewer feedback workflow or controlled DOCX/PDF interview-pack export; pack export is JSON.
- No GitHub repo push, remote CI run, actual demo recording or submission. The deck and script are preparation materials.

## Local check evidence

| Check                                                   | Observed result                                                                                                            |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Backend pytest                                          | 23 tests passed: domain, API/approval, source immutability, model contract/failure paths                                   |
| Frontend Vitest                                         | 13 tests passed: financial model and browser-storage helpers                                                               |
| Playwright                                              | 7 browser tests passed, including actual backend evidence→review→slot→approval→ICS and explicit unconfigured-model failure |
| Deterministic scenario evaluation                       | 6/6 fixtures match their predeclared criterion statuses                                                                    |
| Live model evaluation                                   | **NOT RUN — credentials/terms/model selection pending**                                                                    |
| Human semantic evaluation                               | **PENDING**; worksheet provided                                                                                            |
| TypeScript, production asset build, formatting and Ruff | Passed in final local checks                                                                                               |
| Frontend dependency audit                               | No reported vulnerabilities in final local audit                                                                           |
| Remote CI/provider calendar/security load tests         | Not run                                                                                                                    |

A fresh isolated virtual environment was also installed from `backend/requirements-lock.txt`; the same 23 backend tests passed there.

The installed Starlette test client emits an HTTPX deprecation warning in the validated environment; this is disclosed, not suppressed. Runtime/test dependency versions are captured in `backend/requirements-lock.txt`. The lock describes the verified Linux/Python 3.13 environment, not every operating-system combination.

## Main source structure

```text
backend/
  talvora/
    main.py           # API orchestration, approval and operation boundary
    contracts.py      # strict request and model-output contracts
    responses.py      # OpenAPI response shapes
    domain.py         # deterministic screening, citation and scheduling rules
    model.py          # hosted provider port; no write tools
    store.py          # local SQLite persistence and immutable-source trigger
  tests/              # explicit doubles/mock transport; no paid calls
  evaluate.py         # offline scenarios; --live is explicitly billable opt-in
  requirements*.txt
contracts/openapi.json
fixtures/resumes/*.txt
src/api/              # thin same-origin client and generated contract types
src/features/recruiting-lab/RecruitingLab.tsx
src/styles/lab.css
reports/evaluation-offline.json
submission/           # five-slide deck and slide source/dependency notes
docs/challenge/       # checklist, alignment, timed script and evaluation sheet
```

Run instructions and final commands are in the current root README. Earlier engineering review documents are marked historical; they describe the pre-challenge browser-only version.

## Safe local recovery

Stop the API before manipulating local data. The ignored `runtime/challenge.sqlite3` contains synthetic lab records. Back it up before resetting/replacing it. Failed provider calls remain recorded as FAILED; interrupted RUNNING operations are not silently declared successful or automatically retried. For a disposable synthetic demo, restore/reset the local database only after deciding that losing those records is acceptable. This is not a production recovery runbook.
