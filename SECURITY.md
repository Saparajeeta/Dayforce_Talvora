# Security and responsible use

Talvora is a **single-workspace synthetic-data challenge prototype**, not an authenticated production recruiting service.

## Never publish

- `.env` or provider API keys/access tokens
- Real resumes, contact details, interviewer notes or candidate records
- The local `runtime/` directory, SQLite databases or debug logs
- Private organizer material unless publication is authorized

Only the placeholder `.env.example` should be committed. `.gitignore` prevents common accidental additions but cannot remove secrets already present in Git history or protect files force-added by a user.

## Before pushing

1. Inspect `git status --short` and `git diff --cached --stat`.
2. Ensure `git ls-files` contains no `.env` other than `.env.example`, local databases, private keys or virtual environments.
3. Review any locally changed source/configuration for embedded credentials.
4. Do not record terminal/environment/provider screens containing secrets.

If a key was exposed, **revoke it at the provider and issue a replacement**. Removing the file in a later commit does not invalidate the old key or remove it from earlier history. Coordinate any history cleanup with repository collaborators; never force-push shared history casually.

## Known trust boundaries

The synthetic-only request header and demo actor are not authentication. There is no tenant isolation or production authorization. Do not expose credentialed inference on a publicly accessible deployment. Exact citation matching does not prove semantic correctness, absence of bias or prompt-injection immunity; human review and actual model evaluation remain necessary.

Calendar downloads are tentative local drafts. They are not provider-confirmed bookings or invitations.

## Reporting

Do not open a public issue containing credentials, private candidate information or a usable exploit against a live instance. Use GitHub's private vulnerability reporting if the repository owner enables it, or agree on a private reporting channel with the maintainer first. No response-time guarantee or bug bounty is offered for this prototype.
