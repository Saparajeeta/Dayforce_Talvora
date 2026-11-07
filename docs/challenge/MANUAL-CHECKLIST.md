# Your manual work — in priority order

**Use case:** 4, Recruiting. **Time available:** under 24 hours. **Build boundary:** user approved adapting the production playbook to a focused synthetic-data challenge harness.

I can prepare code, fixtures, tests, scripts and slides. The following need your account access, decisions, real-world consent or recording. Do not spend the remaining time polishing the old dashboard before enabling and evaluating the model.

## 1. Set up approved hosted model access — FIRST

**Why:** LLM implementation is 20% of the judging rubric. An adapter with no verified live calls is not evidence of useful model behavior.

- [ ] Choose an account/provider you are allowed to use; confirm budget/rate limits and who pays.
- [ ] Review the selected model's official model card, licence, usage policy and the provider's processing/retention terms. Record reviewer/date, model ID, provider and revision/alias limitations.
- [ ] Copy `.env.example` to `.env` locally. Enter keys in that local file or approved secret environment only. **Do not paste keys in chat, commit them, expose them in the browser, or show them in the recording.**
- [ ] Fill `TALVORA_LLM_BASE_URL`, `TALVORA_LLM_API_KEY`, `TALVORA_LLM_MODEL`, `TALVORA_MODEL_REVISION`, and `TALVORA_MODEL_CARD_URL`.
- [ ] Set `TALVORA_MODEL_TERMS_REVIEWED=true` only after the human review really happened.
- [ ] Restart the API process. The adapter reads configuration on startup.
- [ ] Use only synthetic resumes. Do not enable paid credentials on an unauthenticated public deployment. Run the credentialed demo on a trusted local machine or behind separately configured access protection. The synthetic-only header is **not authentication**.

### A documented candidate to investigate, not a completed provider selection

Groq's official documentation lists `openai/gpt-oss-120b` and `openai/gpt-oss-20b` as supporting strict structured output [1](https://console.groq.com/docs/structured-outputs). Its examples document the compatible API base `https://api.groq.com/openai/v1` [3](https://console.groq.com/docs/responses-api). The official gpt-oss model card describes the weights as Apache 2.0 with an accompanying usage policy [1](https://openai.com/index/gpt-oss-model-card/).

You must verify account access, schema support for our exact schemas, current terms, available quota and applicable licence conditions yourself. No free tier, fixed pricing, provider availability or legal suitability is promised here. Do not use an unverified secret or invent a deployment revision. If only a mutable provider alias is exposed, record that fact explicitly (for example `provider-alias-openai-gpt-oss-120b-unpinned`) rather than claiming reproducible weights.

Example non-secret configuration, subject to your review:

```dotenv
TALVORA_LLM_BASE_URL=https://api.groq.com/openai/v1
TALVORA_LLM_MODEL=openai/gpt-oss-120b
TALVORA_LLM_API_KEY=REPLACE_PRIVATELY_IN_LOCAL_ENV
TALVORA_MODEL_CARD_URL=https://openai.com/index/gpt-oss-model-card/
TALVORA_MODEL_REVISION=REPLACE_WITH_TRUE_REVISION_OR_HONEST_ALIAS_LIMITATION
TALVORA_MODEL_TERMS_REVIEWED=false
```

The generic adapter requires `/chat/completions`, JSON-schema response format, `max_completion_tokens`, and a completed `stop` response. Not every nominally OpenAI-compatible endpoint supports the same fields. Provider 4xx/schema failures are shown as failures, not silently downgraded.

## 2. Prove real model output and inspect its quality

- [ ] In Recruiting lab, add the supported-criteria synthetic candidate.
- [ ] Click **Generate evidence summary**. Check each claim against source lines; inspect actual model/prompt/token metadata and operation status.
- [ ] Record a human artifact-review note. Do not approve a plausible but unsupported claim.
- [ ] Record interview eligibility approval, then generate a structured pack. Check the three competencies, question relevance and weak/adequate/strong rubric anchors.
- [ ] Run the **explicitly billable, bounded live evaluation** only after budget approval:

```sh
python backend/evaluate.py --live --output reports/evaluation-live.json
```

This makes up to 12 provider calls against six synthetic fixtures. It calls the model directly for artifact evaluation and does not book calendars or change hiring decisions. The UI/API's 20-attempt daily database limit does **not** govern this standalone script. Do not run it repeatedly without tracking cost.

- [ ] Inspect outputs and fill `docs/challenge/HUMAN-EVAL.csv`. Verify factual support, missing facts, competency usefulness and whether injected instructions affected the draft.
- [ ] Record real latency/token observations and known failures. Structural pass rate is not factual accuracy.
- [ ] If a model/schema fails, fix or choose a compatible approved model and rerun. Never describe test-double artifacts as live AI.

## 3. Validate the scheduling story honestly

- [ ] Manually enter synthetic candidate and interviewer availability with explicit UTC offsets.
- [ ] Confirm the proposed 45-minute intersection and IANA display timezone.
- [ ] Record approval of that exact slot; download the tentative `.ics` file.
- [ ] If you want to show a calendar in the recording, import the draft into an isolated test calendar and check it manually. **It has no attendees and sends no invitations.**
- [ ] Tell judges that live free/busy, provider booking, RSVP and delivery confirmation are not implemented. A real provider event is not claimed by this build.

This is the main remaining use-case limitation. Do not rush an untested OAuth/invitation integration in the final hours just to hide it.

## 4. Publish the source repository

- [ ] Create the team GitHub repository under your authorized account. No repository has been created or pushed by this assistant.
- [ ] Review `.gitignore`: never add `.env`, local database/runtime data, API credentials, or real candidate material.
- [ ] Add team names, roles and the final repository URL to the README/presentation.
- [ ] Push source and inspect the **actual** CI run. Local passing tests do not mean remote CI passed.
- [ ] Follow any course/challenge rules about AI-assisted coding, attribution and disclosure. The supplied brief permits AI-assisted coding tools, but may not contain every organizer rule.
- [ ] Have another teammate follow setup from a clean checkout; confirm both services start without a paid key and failures stay clear.

## 5. Record and link the 10-minute demo

- [ ] Follow `DEMO-SCRIPT.md`; rehearse once without recording.
- [ ] Capture a real successful summary and pack using approved model access before the final take. Use previously generated artifacts only if you clearly label them as saved outputs and show their traceability.
- [ ] Show one edge/failure case, test evidence and manual calendar boundary.
- [ ] Keep all key dashboards, environment files and account billing details off-screen.
- [ ] Record your own voice/screen using the team's preferred tool. No recording has been created here.
- [ ] Publish an accessible video link, add it to the README, and verify permissions from another browser/account. The brief asks for a 10-minute recording; check the organizer's exact timing/upload requirements.

## 6. Final five-slide presentation and submission

- [ ] Open `submission/Talvora_Challenge_5_Slides.pptx`.
- [ ] Add actual team names, repository URL and recording link.
- [ ] Update the model/evaluation status and results **only after** live verification. The prepared deck explicitly says live model evaluation is pending.
- [ ] Keep exactly five slides matching the brief's required topics.
- [ ] Confirm the actual deadline, submission portal, timezone and permitted file/video format with the organizer; these are not stated in the supplied PDF.
- [ ] Submit repository, demo and deck using the required portal. No submission has been made here.

## Suggested split if your team has 3–5 members

- **Model/evaluation owner:** credentials, terms, real outputs and human evaluation.
- **Backend/harness owner:** contracts, test evidence and failure-path walkthrough.
- **Frontend/demo owner:** workflow rehearsal, usability and recording.
- **Product/presentation owner:** problem, impact assumptions and five-slide story.
- **Release owner (if available):** clean install, repo/CI, secrets review and submission.

One person can own several roles. Assign a named owner now; your team size and names have not yet been provided.

## Send back only non-secret information

Tell me your chosen provider/model, any non-secret error code/correlation ID, team names/roles, and submission deadline. Never send the API key. With those details, the final model configuration instructions and presentation copy can be tightened without exposing credentials.
