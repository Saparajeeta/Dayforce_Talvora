<div align="center">

![Talvora banner](docs/assets/talvora-banner.svg)

# Talvora

### Recruiting, with evidence. Not autopilot.

An evidence-backed recruiting workspace that combines grounded AI drafts, deterministic controls, and human-approved next steps.

[![CI](https://github.com/Saparajeeta/Dayforce_Talvora/actions/workflows/check.yml/badge.svg)](https://github.com/Saparajeeta/Dayforce_Talvora/actions/workflows/check.yml)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.13-009688?logo=fastapi&logoColor=white)
![Scope](https://img.shields.io/badge/Scope-synthetic_only-C6B77C)

[Quick start](#run-locally) · [Workflow](#end-to-end-journey) · [Architecture](#architecture-and-key-decisions) · [Quality](#tests-and-evaluation) · [Demo script](docs/challenge/DEMO-SCRIPT.md)

</div>

> **University AI Innovation Challenge · Use case 4: Recruiting**  
> A challenge prototype, not a production hiring platform. No automatic rejection, opaque candidate score, or autonomous calendar writes.

## At a glance

| Capability                     | What Talvora does                                                         | Trust boundary                                                           |
| ------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Minimum-criteria screening** | Checks explicit experience and skill evidence against a fixed job version | Deterministic PASS / FAIL / NEEDS REVIEW; no hiring verdict              |
| **Evidence summary**           | Requests a cited, structured draft from a configured hosted model         | Schema + source/quote validation, followed by human semantic review      |
| **Interview planning**         | Finds a 45-minute overlap in human-entered availability                   | Exact-slot approval and tentative ICS export; no provider booking        |
| **Interview pack**             | Requests evidence-linked questions and anchored competency rubrics        | Human eligibility gate, validation and separate artifact review          |
| **Business impact**            | Separates reclaimed capacity from estimated cash benefit                  | Assumptions are editable and clearly distinguished from measured savings |

### Explore the workspace

![Talvora workspace overview with synthetic candidates](docs/assets/workspace-overview.png)

<details>
<summary><strong>See the backend-backed Recruiting lab</strong></summary>

![Talvora Recruiting lab showing source intake and explicit model configuration status](docs/assets/recruiting-lab.png)

Screenshots use synthetic data. The unconfigured-model state is intentional; screenshots do not claim a successful live model run.

</details>

## Project status

- **Working locally:** UI, SQLite evidence snapshots, deterministic screening, human review, availability intersection, approval-bound ICS export and inspectable records.
- **Integrated but not independently verified here:** live hosted-model generation and semantic quality. Configuring a key is not proof of a successful model run.
- **Not implemented:** real calendar booking/invitations, production authentication/tenancy, PDF/OCR intake, or production deployment.
- **Local evidence:** 23 backend tests, 13 frontend unit tests, 7 browser workflows and 6/6 deterministic screening fixtures. The CI badge above reports the actual GitHub run when available; local results are not a claim that remote CI has passed.

## Challenge submission kit

| Deliverable                          | Location / status                                                                               |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Repository                           | [Saparajeeta/Dayforce_Talvora](https://github.com/Saparajeeta/Dayforce_Talvora)                 |
| Exactly five editable slides         | [Download presentation](submission/Talvora_Challenge_5_Slides.pptx)                             |
| Ten-minute demo                      | [Timed recording script](docs/challenge/DEMO-SCRIPT.md); recording link still needs to be added |
| Manual setup and submission work     | [Checklist](docs/challenge/MANUAL-CHECKLIST.md)                                                 |
| Requirements and judging alignment   | [Brief alignment](docs/challenge/BRIEF-ALIGNMENT.md)                                            |
| Current limitations and verification | [Build status](docs/challenge/BUILD-STATUS.md)                                                  |
| Human model-quality evaluation       | [Evaluation worksheet](docs/challenge/HUMAN-EVAL.csv)                                           |

**Attribution:** individual backup prototype maintained by [@Saparajeeta](https://github.com/Saparajeeta), developed with AI-assisted engineering. The wider challenge team has eight members; this repository does not imply that all eight contributed to this backup. Add actual contributors and roles when work is merged.

**Independence:** the repository name references the challenge context. No employment, endorsement, official Dayforce integration, or affiliation is claimed.

## The user problem

Recruiters repeatedly assemble candidate context, check minimum criteria, coordinate availability and prepare interview questions. Uncited model prose, opaque rankings or uncontrolled calendar tools create additional risk and rework. Talvora puts evidence, unknowns, deterministic checks, explicit approval and inspectable failures into one bounded journey.

The business hypothesis is less administrative work per successfully completed recruiting workflow, including corrections and recovery. Savings have not been measured. The Business impact calculator separates reclaimed capacity from actual cash savings; its illustrative default case is negative in year one.

## End-to-end journey

1. Open **Recruiting lab** from the overview or sidebar.
2. Select one of six synthetic resume scenarios, confirm fictitious data and capture the text.
3. Inspect the immutable source fingerprint, numbered lines and criterion-level PASS/FAIL/NEEDS_REVIEW results.
4. Generate a real hosted-model summary after approved credentials are configured. The API rejects malformed output or mismatched citations; it never substitutes canned “AI” success.
5. Check semantic support and record a separate artifact-review note.
6. Record a human interview-eligibility decision; screening history is not rewritten.
7. Enter synthetic candidate/interviewer availability with offsets, find the common 45-minute interval and approve the exact proposal.
8. Download a tentative ICS draft. No attendee, invitation or calendar write is sent.
9. Generate a three-competency interview pack with evidence-linked questions/rubrics, review it, export draft JSON and inspect operation/audit events.

The old overview/jobs/candidates/interviews screens remain browser-only design examples with separate records. **Recruiting lab is the backend-backed challenge workflow.** Do not present the two datasets as synchronized.

## Run locally

**Prerequisites:** Python **3.13**, Node.js **22** recommended, and npm. The pinned Python dependency set does not install on Python 3.10.

```sh
git clone https://github.com/Saparajeeta/Dayforce_Talvora.git
cd Dayforce_Talvora
```

<details open>
<summary><strong>Windows PowerShell — tested setup path</strong></summary>

Install dependencies once:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements-lock.txt
npm ci
```

**Terminal 1 — backend:**

```powershell
.\.venv\Scripts\python.exe -m uvicorn talvora.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

**Terminal 2 — frontend, from the same project folder:**

```powershell
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open **http://127.0.0.1:5173/**. Leave both terminals running. Using `127.0.0.1` explicitly avoids a possible localhost/IPv6 mismatch.

</details>

<details>
<summary><strong>macOS / Linux</strong></summary>

```sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements-lock.txt
npm ci
```

In terminal 1:

```sh
.venv/bin/python -m uvicorn talvora.main:app --app-dir backend --host 127.0.0.1 --port 8000
```

In terminal 2, from the same folder:

```sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

The Python lock was validated in an isolated Linux/Python 3.13 environment. macOS-specific compatibility has not been independently tested here.

</details>

| Local surface            | Address                           |
| ------------------------ | --------------------------------- |
| Application              | http://127.0.0.1:5173/            |
| Backend liveness         | http://127.0.0.1:8000/health/live |
| Interactive API contract | http://127.0.0.1:8000/docs        |

Browser calls use same-origin `/api/...` requests; Vite proxies them to the backend. The ignored SQLite database is created at `runtime/challenge.sqlite3`.

> **404 troubleshooting:** stop Vite, confirm `index.html` and `src/main.tsx` exist in the current folder, and restart from that project root. The frontend 404 is independent of model credentials. Do not repeatedly reinstall dependencies to fix a wrong-folder/address problem.

### Enable a hosted model

Copy `.env.example` to a private root `.env`. Set the approved provider's HTTPS API base, secret key, exact model ID, true revision/alias limitation and model card. Review licence/usage/provider terms before setting the explicit reviewed flag. Restart the backend.

See [MANUAL-CHECKLIST.md](docs/challenge/MANUAL-CHECKLIST.md) for a documented provider/model candidate and verification steps. No key belongs in frontend code, chat, Git, screenshots or the recording. A configured badge does not mean a live model call passed.

## Architecture and key decisions

```text
React / TypeScript Recruiting lab
             │ same-origin typed API
             ▼
FastAPI harness ───── SQLite
  │                  source snapshots + screening + artifacts
  │                  human reviews + operation/audit records
  ├─ deterministic criterion checks and availability intersection
  ├─ strict Pydantic contracts + exact source/quote matching
  ├─ human eligibility gate + payload-bound calendar draft approval
  │
  └─ hosted OpenAI-compatible model adapter
       versioned prompt + complete bounded resume source
       summary/questions only; no hiring or external write tools
```

- Full short-document context instead of a vector store: avoids unnecessary retrieval infrastructure for bounded single-resume tasks.
- Deterministic minimum criteria, not a model score or automatic rejection.
- Model output is schema checked and quoted sources must belong to the immutable application snapshot. **This does not prove semantic entailment**; human artifact review is separate.
- Summary/pack content fingerprints and review metadata preserve the original generated work product.
- Changed slots or eligibility reviews clear calendar approval. The exact payload digest must match; repeat approval is idempotent.
- Provider failure, invalid output and timeout remain failures. No silent schema downgrade or fake success.
- One provider attempt per generation, bounded timeout, at most two active API generations and 20 attempts/day across the local database. This is not a distributed rate limiter or production job system.
- No chain-of-thought is requested or exposed. Provider prompt/token metadata and correlation IDs support inspectability without logging secrets/resume bodies.

See [ADR 0002](docs/decisions/0002-challenge-harness.md). The original 25-phase playbook remains unchanged; the user approved this challenge-specific scope amendment, not a production rollout.

## Clear source structure

```text
backend/talvora/       # API, contracts, domain rules, provider adapter, SQLite
backend/tests/         # unit/API/model-contract tests; explicit test doubles
backend/evaluate.py   # bounded synthetic evaluation; --live is paid opt-in
contracts/openapi.json
fixtures/resumes/      # six fictitious plain-text scenarios
src/app/              # application shell and old browser prototype state
src/api/              # same-origin client + generated API contract types
src/components/       # layout/dialogs and focus handling
src/features/         # recruiting-lab, overview, jobs, candidates, interviews,
                      # settings and business-impact
src/domain/, data/    # original browser sandbox types and fixtures
src/lib/, styles/     # browser storage/date helpers and visual system
tests/                # cross-feature browser workflows
reports/              # offline screening report; live results when run
submission/           # exactly five editable slides and preparation notes
docs/challenge/       # brief, manual work, rubric map, demo, evaluation sheet
docs/decisions/       # explicit prototype/challenge boundary decisions
```

Earlier engineering/profitability reviews remain useful historical/strategic documents and are marked accordingly. Start with the current challenge status rather than interpreting an old “no backend” assessment as the latest build.

## Tests and evaluation

```sh
npm run check
npm run lint:backend
npm run test:backend
npm run eval:offline
npx playwright install --with-deps chromium
npm run test:e2e
npm audit --audit-level=high
```

Browser tests start both local services when not already running. Offline tests must never spend live model credits; explicit doubles/mock transports are used for model-contract tests. Final observed local evidence: **23 backend tests, 13 frontend unit tests, 7 browser tests and 6/6 deterministic screening fixtures**. See [BUILD-STATUS.md](docs/challenge/BUILD-STATUS.md).

### Live evaluation — manual, billable opt-in

```sh
python backend/evaluate.py --live --output reports/evaluation-live.json
```

Up to 12 real provider calls. The standalone evaluation is outside the API's daily-attempt limit; obtain budget approval and do not loop it. Inspect outputs and fill [HUMAN-EVAL.csv](docs/challenge/HUMAN-EVAL.csv). The offline report explicitly marks model and semantic checks NOT RUN. Do not report structural/citation pass rate as factual accuracy or injection immunity.

### Update contracts

```sh
python scripts/export_openapi.py
npm run api:types
npm run format
```

API docs: `http://localhost:8000/docs`. Correlation IDs and safe error codes are returned on failed operations. GitHub Actions is configured for checks/tests; a remote run has not been observed here.

## Safety and known limitations

- **No authentication, tenant isolation or role/object enforcement.** The demo actor and synthetic-only header are not security credentials. Fictitious data only.
- Plain-text intake only; no malware scanner, PDF/DOCX parser or OCR.
- Narrow exact skill mentions and explicit experience declaration, not generalized qualification assessment. Unknowns/conflicts need humans.
- Citation membership is not semantic proof, fairness certification or immunity to prompt injection. Real model quality must be evaluated.
- Local SQLite update triggers protect normal evidence updates, not a privileged attacker or tamper-proof production audit. No production migration/restore framework.
- Synchronous generation records may remain RUNNING after a crash; no autonomous recovery claim.
- Calendar is a tentative file with no invitations or provider confirmation. Availability is entered by a human, not fetched from calendars.
- Pack is a draft with JSON export; no real interviewer feedback submission or controlled DOCX/PDF export.
- The UI optionally loads Google Fonts. Bundle reviewed font assets or use system fonts for privacy-sensitive deployment.
- No billing, ATS/Dayforce connector, production deployment, verified live savings or challenge submission is implied.

Before real data, recipients or production deployment, return to the original architecture/security/approval gates.

## Security and credentials

Never commit `.env`, API keys, local databases, virtual environments, logs or real candidate records. Only the harmless `.env.example` belongs in source control. See [SECURITY.md](SECURITY.md).

This application has no production authentication or tenant boundary. Use fictitious records and keep credentialed inference on a trusted local machine; do not expose it publicly as a production service.

## Project licence

A project-wide distribution licence has not been selected. Public repository visibility is not itself an open-source licence. Third-party packages, model weights, usage policies and provider terms retain their own applicable conditions.

---

<div align="center">

**Evidence before assertion. Authority before action. Visible failure before fictional success.**

</div>
