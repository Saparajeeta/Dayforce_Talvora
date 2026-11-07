# Ten-minute demo script — use case 4

**Rehearse to 10:00.** The user-reported deadline is under 24 hours away. Do not spend the final hours adding untested features. Replace pending live-model status only after successful real calls and human evaluation. This script is preparation, not a completed recording.

## Before recording

1. Follow MANUAL-CHECKLIST: approved model, terms, private credentials, restart API, real summary and pack generation.
2. Use synthetic fixtures only. Clear distracting old lab data by stopping the API and backing up/removing its local synthetic SQLite file if needed; do not delete a shared/production database.
3. Run tests and retain console/report evidence. Read the live evaluation and fill HUMAN-EVAL.csv.
4. Keep terminals with secrets closed. Record from a trusted local machine, not an unauthenticated paid public deployment.
5. Put the five-slide deck, app, source snippet, test output and local test calendar in a prepared window order.
6. Use saved real outputs if a live provider would exceed demo time; clearly say “saved output from the recorded source/model run,” show provenance, and do not pretend a fresh generation occurred.

## 00:00–00:45 — problem and user value (slide 1)

“Recruiters repeat evidence review, coordination and interview preparation across systems. Talvora turns a short resume and published job criteria into inspectable work products, while the recruiter owns every consequential next step. We chose use case 4: Recruiting.”

Name the supported scope: a synthetic Python Backend Engineer job, short plain-text resumes, single local workspace. Explain that this is not a candidate-ranking or auto-rejection system.

## 00:45–01:20 — architecture preview (slides 2–3)

“React calls our FastAPI harness. SQLite stores source snapshots, criteria results, work products and operation/audit records. A hosted open-weight model only drafts summaries and interview questions. Typed validation, citation membership and human review sit between the model and the user. The model has no tools that can change stages or send invitations.”

Name the **actual** chosen model/provider/licence and recorded alias/revision limitation. If not verified, say it remains pending; this will weaken LLM evidence, so prioritize fixing access before recording.

## 01:20–02:30 — intake and deterministic screening

Open **Recruiting lab**, supported-criteria fixture, confirm synthetic data and capture.

Show:

- Job requirement version, candidate source fingerprint and immutable numbered lines.
- Declared-years and skill-evidence criteria independently.
- Click a citation and inspect the exact line.
- “PASS is a narrow criterion result, not verified expertise. Missing evidence is unknown, not rejection.”

Avoid implying the exact-match parser handles arbitrary CV formats.

## 02:30–03:45 — genuine grounded summary

Generate or open a saved **real-model** summary. Show model/prompt metadata and one precise citation. Inspect unknowns and the separate artifact-review note.

“Schema and quote membership are machine checked. We still review whether the claim actually follows from the cited text. A real citation can accompany a false claim, so validation alone is not factual proof.”

If generation fails, show the safe error and operation status; do not replace it with test data and claim success.

## 03:45–04:30 — human authority

Record a meaningful recruiter note and explicitly approve interview planning.

“An LLM never grants this approval. The API rejects planning or pack generation before human interview eligibility. Our displayed local actor is a demo identity, not production authentication.”

Show a below-minimum fixture briefly or use the test evidence later: FAIL does not automatically reject or rewrite the historical result.

## 04:30–05:40 — scheduling with an honest boundary

Enter/inspect future candidate and interviewer windows with offsets. Propose the 45-minute overlap. Verify the displayed IANA timezone. Approve the exact proposal and download the tentative ICS file.

“Approval is bound to this proposal digest. Changing the proposal invalidates approval. We do not have live calendar free/busy or provider write integration. This is a human-approved tentative calendar draft, with no attendees or invitations.”

If prepared, manually import into an isolated test calendar and show the resulting local draft; do not claim the system booked/sent an invitation.

## 05:40–06:45 — structured pack

Generate/open a saved real-model pack. Show:

- 45-minute agenda;
- Python delivery, SQL reasoning and Collaboration;
- an evidence-linked question;
- weak/adequate/strong behavioral anchors;
- human review and draft JSON export.

“The model proposes questions and rubrics, not a candidate rating or hiring verdict. An interviewer would still collect and submit feedback; full feedback workflow is future scope.”

## 06:45–07:55 — harness/failure case

Use one prepared edge case, not a long tour of every feature:

- conflicting experience declarations → NEEDS_REVIEW; or
- no shared slot → explicit NO_COMMON_SLOT; or
- prompt-injection resume → untrusted source data, no write tools, no auto approval; show **actual** model evaluation observations if available; or
- invalid citation/provider timeout → API/model-adapter test evidence that rejects the output.

Do not equate a test-double injection case with proof that the live model resisted every attack. Explain residual risks.

## 07:55–08:45 — engineering/test evidence (slide 4)

Show the actual final check summary and offline/live reports. Differentiate:

- pure financial/storage unit tests;
- backend domain/API/provider-contract tests using explicit doubles;
- browser workflow tests;
- six deterministic screening fixtures;
- live model results and human quality review, if genuinely completed.

Open a saved operation's status, prompt hash/token usage where present, and separate human approval event. State that the ledger is inspectable but not a tamper-proof production audit or distributed recovery system.

## 08:45–09:35 — business impact and future (slide 5)

Show Business impact briefly: capacity reclaimed versus actual cash savings. Say the inputs are hypothetical, not observed savings.

“Our pilot would measure task time including correction and recovery, then Finance would validate avoided expense. The default financial scenario is negative in year one; this tool makes that visible rather than hiding it.”

Next priorities: real provider scheduling, strict identity/tenant authority, secure documents and representative model evaluations—not more autonomous hiring.

## 09:35–10:00 — close

“Talvora combines grounded model assistance with a governed workflow: evidence before assertion, authority before action, and visible failure rather than fictional success.”

Show actual repo/video/team details. State the two main limitations: single-workspace synthetic scope and no live calendar booking. End near 10:00.

## If something breaks during recording

- Stop and fix before the final take when possible.
- A provider outage can be demonstrated as a fallback, but an entirely missing model demonstration leaves a core judging gap.
- Never claim an offline preset is AI or an ICS draft is a confirmed provider event.
- Do not change test assertions or hide failing evidence to make the submission appear complete.
