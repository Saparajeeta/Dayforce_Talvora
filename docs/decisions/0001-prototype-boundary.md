# ADR 0001: explicit prototype boundary

> Historical review of the browser-only prototype. The later user-approved challenge build adds a bounded FastAPI/SQLite harness. See [current challenge status](../challenge/BUILD-STATUS.md) and ADR 0002. This document does not describe the entire current build.

- Date: 6 November 2026
- Status: records the user's approved prototype choice; does not ratify production architecture

## Context

The original playbook requires sequential approval of P00–P24, backend work before frontend, and explicit approval before external side effects or production launch. The user selected a working synthetic-data prototype first. A second request asked for clearer source organization, missing-feature analysis and enterprise profitability improvements.

## Decision

Maintain this application as a browser-local demonstration. Refactor it into feature-oriented source folders, add regression checks and a transparent business-case calculator. Preserve the baseline playbook unchanged. Describe missing capabilities and future directories honestly; do not implement fake providers or create production-looking empty scaffolds.

No genuine candidate processing, authentication, authorization, backend persistence, AI screening, calendar booking, email, cloud provisioning, partner integration or billing is implied. The default signed-in user is demonstration copy, not a verified identity.

## Consequences

- UI demonstrations can proceed using synthetic records only.
- Local storage may be edited or cleared by the user and is not an audit trail or privacy-controlled data repository.
- Calculator outputs are illustrative assumptions, not measured outcomes or pricing commitments.
- Browser tests validate local behavior only; they cannot prove tenant isolation, production recovery, provider correctness or compliance.
- Production work must return to P00 and obtain phase approvals. Reusing prototype visuals later is acceptable only after real contracts and authority checks exist.
- A Dayforce/ATS/HCM connector remains future customer-driven scope and needs official capability/authorization discovery. No affiliation or connector availability is asserted.

## Rejected shortcuts

Fake login APIs, fabricated evidence citations, imaginary calendar confirmations, hidden candidate scores and automatic hiring decisions would undermine the original product invariants and are not acceptable ways to make the demo look complete.
