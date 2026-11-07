# University challenge alignment — use case 4

## Source and interpretation

Reviewed all three pages of the attached `AI_Innovation_Challenge_University_Brief 1.pdf`.

- Page 1: 48-hour team challenge; responsible AI in a governed engineering harness; working prototype, source, documentation and presentation recording; 10-minute recording.
- Page 2, use case 4: recruiting operations agent that screens minimum criteria, summarizes evidence, schedules interviews and prepares structured interview packs.
- Page 2: stack recommendations are options or equivalent; includes React/TypeScript, FastAPI, structured/mock context, SQLite, OpenAPI, typed validation and tests. Open-source/open-weight model licence and use terms must be checked.
- Page 3: GitHub with setup/problem/journey/architecture/decisions; linked 10-minute demo; five slides covering problem/value, workflow/demo, architecture/harness, safety/testing/evaluation and future/business impact.
- Rubric: product value 25%, harness engineering 25%, LLM implementation 20%, engineering quality 15%, demo 15%.

The brief does **not** provide a specific submission deadline/timezone, repository account, model budget or submission portal. Do not invent these. The user reports less than 24 hours remaining and approved a challenge-focused scope amendment.

## Four-capability traceability

| Required capability        | Current challenge implementation                                                                                                                  | Evidence                                                                 | Important limitation                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Minimum criteria screening | Published fixed job v1; deterministic declared-years and explicit skill evidence; PASS/FAIL/NEEDS_REVIEW; visible explanations/citations          | `backend/talvora/domain.py`, fixtures, tests, lab step 02                | Narrow synthetic-text criteria, not general resume understanding or skill verification                   |
| Candidate evidence summary | Server-side hosted-model adapter; Pydantic JSON schema; exact source-ID/quote checks; provenance envelope and separate human review               | `model.py`, `contracts.py`, generation/review endpoints, lab step 03     | No approved live credentials available in this workspace; live quality evaluation remains blocked        |
| Scheduling                 | Human-entered availability, validated offsets/IANA timezone, deterministic overlap, explicit payload-bound approval, tentative ICS export         | Slot/approval/download endpoints, integration/browser tests, lab step 05 | **Partial:** no live calendar queries, provider event creation, recipients, RSVP or invitation delivery  |
| Structured interview pack  | Three-competency model schema; evidence-linked questions/rubrics; fixed 45-minute agenda; explicit eligibility gate; human review and JSON export | Pack contracts/coverage validation, lab step 06, API tests               | Adapter validated with test doubles; real output relevance/grounding must be evaluated after credentials |

**Do not claim all four production capabilities are complete.** The build implements a challenge harness and a bounded manual-calendar workflow. Live LLM success and semantic quality are pending. Scheduling is not a provider booking implementation.

## Rubric strategy

| Category            | Weight | What to demonstrate                                                                                                               | What not to claim                                                                 |
| ------------------- | -----: | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Product value       |    25% | One recruiter's source-to-interview task; less context switching; measured pilot plan                                             | Proven savings or better hires from hypothetical ROI                              |
| Harness engineering |    25% | Strict inputs/outputs, immutable source snapshot, deterministic checks, approval digest, failure visibility and human review      | Citation matching guarantees factual truth; local demo identity is authentication |
| LLM implementation  |    20% | Real configured hosted open-weight model; versioned prompt; complete small-document context; cited summary and relevant questions | Canned deterministic output is AI; test doubles prove live model behavior         |
| Engineering quality |    15% | Clear structure, OpenAPI/generated types, unit/API/browser tests, operation metadata, reproducible setup                          | Production security/tenancy or passed remote CI without evidence                  |
| Demo recording      |    15% | Crisp 10-minute story, actual workflow, one failure case, architecture and real results                                           | Finished recording/submission before you create and upload it                     |

## Why no vector database or autonomous orchestration?

Each synthetic resume is short, bounded and has numbered source lines. Passing the complete approved source snapshot avoids retrieving the wrong candidate or missing necessary lines. This is trusted structured context selection, not semantic-search performance evidence. A vector database adds no demonstrated value for this supported scope.

Explicit application transitions are easier to inspect and test than letting a language model own hiring stages or tool calls. The “agent” coordinates bounded artifacts and operations through the harness; it has no autonomous write tools. This is consistent with the brief's emphasis on deterministic controls, workflow and human accountability.

## Scope amendment versus original enterprise playbook

The original baseline remains unchanged. This challenge amendment deliberately uses single-workspace SQLite, synthetic plain-text intake and manual ICS export, rather than production PostgreSQL/RLS, scanned PDF/DOCX processing, OIDC, SQS, Google OAuth, audited multi-tenant operations and production rollout. These are not equivalent production guarantees.

The earlier browser-only dashboard remains a design sandbox; **Recruiting lab** is the backend-backed challenge journey. Their records are intentionally separate and the UI labels that boundary. Do not present their counts as one synchronized system.

## Submission status

| Deliverable                      | Prepared here | Manual completion                                                                   |
| -------------------------------- | ------------- | ----------------------------------------------------------------------------------- |
| Source project and setup         | Yes           | Clean-checkout verification, team attribution, GitHub push and actual CI inspection |
| Backend contracts/fixtures/tests | Yes           | Real hosted model access and live evaluation; semantic review                       |
| 10-minute demo script            | Yes           | Rehearse, record, upload, set permissions and add final link to README              |
| Exactly five-slide deck          | Yes           | Team/repo/video details and live results update after verification                  |
| Submission                       | No            | Organizer deadline/portal confirmation and authorized team submission               |
