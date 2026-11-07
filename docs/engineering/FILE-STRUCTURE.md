# Clear file structure and ownership

> Historical review of the browser-only prototype. The later user-approved challenge build adds a bounded FastAPI/SQLite harness. See [current challenge status](../challenge/BUILD-STATUS.md) and ADR 0002. This document does not describe the entire current build.

## Actual implemented tree

```text
talvora/
├── README.md                         # setup, commands, limitations
├── TALVORA_ANTIGRAVITY_IMPLEMENTATION_PLAYBOOK.md
├── index.html                        # browser entry
├── package.json / package-lock.json # scripts and locked dependencies
├── tsconfig.json                     # strict application checks
├── vite.config.ts                    # local/preview host configuration
├── vitest.config.ts                  # unit test discovery
├── playwright.config.ts              # browser tests and dev-server startup
├── .prettierrc.json                  # consistent formatting
├── .github/workflows/check.yml       # checks and browser tests in CI
├── src/
│   ├── main.tsx                      # React mount only
│   ├── app/
│   │   ├── App.tsx                   # composition of shell and feature screens
│   │   └── useWorkspace.ts           # shared prototype state and actions
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── WorkspaceHeader.tsx
│   │   │   └── PageHeading.tsx
│   │   └── dialogs/
│   │       ├── WorkspaceModal.tsx    # local create/reset forms
│   │       └── useDialogFocus.ts     # keyboard behavior and focus restoration
│   ├── domain/
│   │   └── types.ts                  # current prototype record shapes
│   ├── data/
│   │   └── fixtures.ts               # fictitious candidates and jobs
│   ├── features/
│   │   ├── overview/OverviewPage.tsx
│   │   ├── jobs/JobsPage.tsx
│   │   ├── candidates/
│   │   │   ├── CandidateList.tsx
│   │   │   └── CandidateDrawer.tsx
│   │   ├── interviews/InterviewsPage.tsx
│   │   ├── settings/SettingsPage.tsx
│   │   └── business-impact/
│   │       ├── BusinessImpactPage.tsx # editable customer ROI scenario
│   │       ├── roi.ts                # pure financial formulas
│   │       └── roi.test.ts
│   ├── lib/
│   │   ├── storage.ts                # prototype storage adapter, not an API
│   │   ├── storage.test.ts
│   │   └── dates.ts                  # explicit workspace timezone
│   └── styles/index.css              # existing visual system + responsive rules
├── tests/workspace.spec.ts           # cross-feature browser workflows
└── docs/
    ├── START-HERE.md
    ├── engineering/
    │   ├── FILE-STRUCTURE.md
    │   ├── GAP-ASSESSMENT.md
    │   └── CHANGE-REPORT.md
    ├── business/PROFITABILITY-STRATEGY.md
    ├── product/DELIVERY-PLAN.md
    └── decisions/0001-prototype-boundary.md
```

Generated `node_modules`, `dist`, browser reports, and test results are not source deliverables.

## Where a developer should make a change

| Task                                   | Primary location                                   | Required checks                                      |
| -------------------------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| Change candidate table or review view  | `features/candidates`                              | Typecheck and candidate browser workflow             |
| Change job cards                       | `features/jobs`                                    | Vacancy/browser workflow                             |
| Change shared state or form submission | `app/useWorkspace.ts`                              | All cross-feature tests                              |
| Change data persistence or reset       | `lib/storage.ts`                                   | Storage unit tests and reset browser test            |
| Change ROI assumptions or formulas     | `features/business-impact/roi.ts`                  | ROI unit tests and business-case browser test        |
| Change navigation/shell                | `components/layout`                                | Desktop and mobile browser tests                     |
| Change modal keyboard behavior         | `components/dialogs`                               | Focus/Escape browser test plus manual keyboard check |
| Change domain shape                    | `domain/types.ts`, fixture and persistence readers | Migration compatibility plan; all checks             |
| Change production architecture         | ADR + original playbook review                     | Explicit approval before implementation              |

## Dependency rules

- `main` mounts `App`; it does not implement business workflows.
- `App` composes features and passes a narrow `Pick<Workspace, ...>` to each screen.
- Feature views do not import each other's UI internals.
- `domain` contains types, not React components or browser APIs.
- `data` holds sample fixtures, never customer records.
- `lib/storage` is the only application persistence adapter. Browser storage is deliberately a prototype detail.
- The ROI calculation is a pure function; it cannot mutate hiring data or call an external provider.
- Shared dialogs/layout are reusable UI, not permission enforcement.

## What is intentionally still simple

`useWorkspace` is a shared prototype coordinator, not a production application service. It remains a reasonable place for this small local demo, but should be replaced by feature hooks, generated API types, credentialed API clients, server-state management and URL routing when the approved frontend phases begin. Do not split it into many empty abstractions before there is a real API contract.

The CSS is centralized to preserve the existing visual system. Introduce design tokens and component-level styling when UI scale justifies it. Do not claim a full design-system migration has already happened.

## Planned production repository — NOT implemented

```text
talvora/
├── backend/
│   ├── pyproject.toml / uv.lock
│   ├── src/talvora/
│   │   ├── main.py / bootstrap.py / config.py
│   │   ├── shared/             # DB/session, problems, authorization, telemetry
│   │   ├── modules/            # exact domain names from playbook §13
│   │   ├── adapters/           # bounded provider/storage/mail adapters
│   │   └── workers/            # durable jobs; no autonomous hiring authority
│   ├── migrations/
│   └── tests/                  # unit, real-Postgres/RLS, contract, security
├── frontend/                  # existing prototype moved only after approval
│   ├── src/app/
│   ├── src/features/
│   ├── src/components/
│   └── src/api/generated/      # OpenAPI-generated types, not hand-written forks
├── contracts/                 # API conventions and reviewed schemas
├── infra/                     # approved OpenTofu and environment definitions
├── docs/                      # ADRs, phase reports, runbooks, measurement plan
└── .github/workflows/
```

This tree is conceptual and subordinate to the detailed playbook. No empty backend, fake login, fake API client, or production infrastructure has been created. The original P00–P18-before-frontend gate still applies when resuming the production implementation; the current prototype is a separate approved exception.
