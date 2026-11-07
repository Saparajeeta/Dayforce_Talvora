import json
import logging
import os
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse, Response
from dotenv import load_dotenv
from pydantic import Field
from .contracts import Intake, Review, SlotRequest, ApproveSlot, StrictModel
from .domain import (
    JOB,
    DomainError,
    extract,
    screen,
    digest,
    propose_slot,
    calendar_text,
)
from .model import HostedModel
from .store import Store, now
from .responses import Application, Problem

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env", override=False)
log = logging.getLogger("talvora.challenge")


class ArtifactReview(StrictModel):
    artifact_digest: str = Field(min_length=64, max_length=64)
    note: str = Field(min_length=10, max_length=1500)


def create_app(db_path: str | None = None, model=None) -> FastAPI:
    store = Store(
        db_path
        or os.getenv("TALVORA_DB_PATH", str(ROOT / "runtime" / "challenge.sqlite3"))
    )
    provider = model or HostedModel()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        log.warning(
            "SYNTHETIC-ONLY SINGLE-WORKSPACE CHALLENGE SERVICE. NO AUTHENTICATION. DO NOT DEPLOY FOR REAL DATA."
        )
        yield

    app = FastAPI(
        title="Talvora Recruiting Challenge Harness",
        responses={
            status: {"model": Problem}
            for status in (403, 404, 409, 413, 422, 429, 500, 502, 503, 504)
        },
        version="0.2.0",
        lifespan=lifespan,
        description="Single-workspace synthetic-only prototype. No production auth/tenancy or external calendar writes.",
    )
    app.state.store = store

    @app.middleware("http")
    async def boundary(request: Request, call_next):
        correlation = str(uuid.uuid4())
        request.state.correlation_id = correlation
        try:
            length = int(request.headers.get("content-length", "0"))
        except ValueError:
            length = 100001
        # Streaming body bound also catches omitted or chunked content length.
        if length > 100000:
            return JSONResponse(
                {
                    "code": "REQUEST_TOO_LARGE",
                    "detail": "Maximum request size is 100 KB.",
                    "correlation_id": correlation,
                },
                status_code=413,
            )
        if request.method in ("POST", "PUT", "PATCH", "DELETE"):
            if request.headers.get("x-talvora-prototype") != "synthetic-only":
                return JSONResponse(
                    {
                        "code": "PROTOTYPE_HEADER_REQUIRED",
                        "detail": "Use the synthetic-only frontend or documented client. This header is not authentication.",
                        "correlation_id": correlation,
                    },
                    status_code=403,
                )
            chunks = []
            received = 0
            async for chunk in request.stream():
                received += len(chunk)
                if received > 100000:
                    break
                chunks.append(chunk)
            if received > 100000:
                return JSONResponse(
                    {
                        "code": "REQUEST_TOO_LARGE",
                        "detail": "Maximum request size is 100 KB.",
                        "correlation_id": correlation,
                    },
                    status_code=413,
                )
            # Preserve the bounded body for Starlette downstream parsing.
            request._body = b"".join(chunks)
        started = time.monotonic()
        response = await call_next(request)
        response.headers["X-Correlation-ID"] = correlation
        response.headers["Cache-Control"] = "no-store"
        log.info(
            json.dumps(
                {
                    "correlation_id": correlation,
                    "method": request.method,
                    "status": response.status_code,
                    "duration_ms": round((time.monotonic() - started) * 1000),
                }
            )
        )
        return response

    @app.exception_handler(DomainError)
    async def domain_error(request: Request, error: DomainError):
        return JSONResponse(
            {
                "code": error.code,
                "detail": error.message,
                "correlation_id": request.state.correlation_id,
            },
            status_code=error.status,
        )

    @app.exception_handler(RequestValidationError)
    async def invalid_request(request: Request, error: RequestValidationError):
        # Do not echo resumes or secrets in validation errors.
        return JSONResponse(
            {
                "code": "CONTRACT_INVALID",
                "detail": "Request does not match the documented schema. Check required fields, types and limits.",
                "correlation_id": request.state.correlation_id,
            },
            status_code=422,
        )

    @app.exception_handler(Exception)
    async def unexpected(request: Request, error: Exception):
        log.error(
            "Unexpected failure correlation_id=%s type=%s",
            request.state.correlation_id,
            type(error).__name__,
        )
        return JSONResponse(
            {
                "code": "INTERNAL_ERROR",
                "detail": "Operation failed. Inspect server diagnostics using the correlation ID.",
                "correlation_id": request.state.correlation_id,
            },
            status_code=500,
        )

    def get(application_id: str) -> dict:
        item = store.get(application_id)
        if not item:
            raise DomainError("NOT_FOUND", "Application not found.", 404)
        return item

    @app.get("/health/live", operation_id="health_live")
    def live():
        return {"status": "alive", "scope": "synthetic-only"}

    @app.get("/health/ready", operation_id="health_ready")
    def ready():
        with store.connect() as db:
            db.execute("SELECT 1")
        return {
            "status": "ready",
            "model": provider.status(),
            "calendar": "Manual ICS export only; no provider booking",
        }

    @app.get("/api/v1/challenge/config", operation_id="challenge_config")
    def config():
        return {
            "job": JOB,
            "model": provider.status(),
            "limits": {
                "synthetic_only": True,
                "resume_characters": 16000,
                "model_calls_per_day": 20,
                "calendar": "Human-entered availability + approved ICS draft, not live booking",
            },
            "warnings": [
                "No authentication or tenant isolation. Use synthetic data only.",
                "Exact citations do not establish semantic entailment. Human review is mandatory.",
            ],
        }

    @app.get(
        "/api/v1/challenge/applications",
        operation_id="list_challenge_applications",
        response_model=list[Application],
    )
    def applications():
        return store.list()

    @app.post(
        "/api/v1/challenge/applications",
        status_code=201,
        operation_id="create_challenge_application",
        response_model=Application,
    )
    def intake(payload: Intake):
        evidence = extract(payload.resume_text)
        if not evidence:
            raise DomainError(
                "EMPTY_EVIDENCE", "Provide non-empty synthetic resume lines."
            )
        item = {
            "id": str(uuid.uuid4()),
            "name": payload.name,
            "source_hash": digest(evidence),
            "evidence": evidence,
            "screening": screen(evidence),
            "created_at": now(),
        }
        with store.lock, store.connect() as db:
            db.execute(
                "INSERT INTO applications(id,name,source_hash,evidence,screening,created_at) VALUES(?,?,?,?,?,?)",
                (
                    item["id"],
                    item["name"],
                    item["source_hash"],
                    json.dumps(evidence),
                    json.dumps(item["screening"]),
                    item["created_at"],
                ),
            )
            store.audit(
                db,
                item["id"],
                "INTAKE_AND_SCREENING_RECORDED",
                {
                    "source_hash": item["source_hash"],
                    "job_version": JOB["version"],
                    "screening_engine": "deterministic-v1",
                },
            )
        return get(item["id"])

    @app.get(
        "/api/v1/challenge/applications/{application_id}",
        operation_id="get_challenge_application",
        response_model=Application,
    )
    def application(application_id: str):
        return get(application_id)

    @app.post(
        "/api/v1/challenge/applications/{application_id}/review",
        operation_id="review_challenge_application",
        response_model=Application,
    )
    def review(application_id: str, payload: Review):
        with store.lock, store.connect() as db:
            get(application_id)
            db.execute(
                "UPDATE applications SET review_note=?,interview_approved=?,slot=NULL,calendar_approved=0,version=version+1 WHERE id=?",
                (payload.note, int(payload.approve_interview), application_id),
            )
            store.audit(
                db, application_id, "HUMAN_APPLICATION_REVIEW", payload.model_dump()
            )
        return get(application_id)

    @app.post(
        "/api/v1/challenge/applications/{application_id}/artifacts/{task}",
        operation_id="generate_challenge_artifact",
        response_model=Application,
    )
    def generate(application_id: str, task: str):
        if task not in ("summary", "pack"):
            raise DomainError(
                "UNKNOWN_TASK", "Only summary and pack generation are allowed.", 404
            )
        item = get(application_id)
        if task == "pack" and not item["interview_approved"]:
            raise DomainError(
                "REVIEW_REQUIRED",
                "A human must approve interview eligibility before generating a pack.",
                409,
            )
        operation_id = str(uuid.uuid4())
        with store.lock, store.connect() as db:
            # Return an already validated work product rather than charging for another generation.
            latest = get(application_id)
            if latest[task]:
                return latest
            running = db.execute(
                "SELECT count(*) FROM operations WHERE status='RUNNING'"
            ).fetchone()[0]
            if (
                running >= 2
                or db.execute(
                    "SELECT 1 FROM operations WHERE application_id=? AND task=? AND status='RUNNING'",
                    (application_id, task),
                ).fetchone()
            ):
                raise DomainError(
                    "GENERATION_BUSY",
                    "A generation is already running. Wait before retrying.",
                    409,
                )
            count = db.execute(
                "SELECT count(*) FROM operations WHERE created_at>=?", (now()[:10],)
            ).fetchone()[0]
            if count >= 20:
                raise DomainError(
                    "MODEL_BUDGET_EXHAUSTED",
                    "Daily limit of 20 model attempts reached. No provider call made.",
                    429,
                )
            db.execute(
                "INSERT INTO operations VALUES(?,?,?,?,?,?)",
                (
                    operation_id,
                    application_id,
                    task,
                    "RUNNING",
                    now(),
                    json.dumps({"source_hash": item["source_hash"]}),
                ),
            )
        started = time.monotonic()
        try:
            artifact, metadata = provider.generate(task, item["evidence"])
            # Validate again at the trust boundary, including test/provider adapters.
            from .contracts import Summary, InterviewPack
            from .domain import validate_artifact

            parsed = (Summary if task == "summary" else InterviewPack).model_validate(
                artifact
            )
            validated = validate_artifact(parsed, item["evidence"])
            envelope = {
                "content": validated,
                "digest": digest(validated),
                "source_hash": item["source_hash"],
                "generated_at": now(),
                "metadata": metadata,
                "human_review": None,
                "status": "DRAFT — HUMAN REVIEW REQUIRED",
            }
            with store.lock, store.connect() as db:
                current = get(application_id)
                if task == "pack" and not current["interview_approved"]:
                    raise DomainError(
                        "APPROVAL_REVOKED",
                        "Interview approval changed during generation. Pack not accepted.",
                        409,
                    )
                db.execute(
                    f"UPDATE applications SET {task}=?,version=version+1 WHERE id=?",
                    (json.dumps(envelope), application_id),
                )
                db.execute(
                    "UPDATE operations SET status='SUCCEEDED',details=? WHERE id=?",
                    (
                        json.dumps(
                            {
                                "duration_ms": round(
                                    (time.monotonic() - started) * 1000
                                ),
                                "metadata": metadata,
                                "artifact_digest": envelope["digest"],
                            }
                        ),
                        operation_id,
                    ),
                )
                store.audit(
                    db,
                    application_id,
                    "MODEL_ARTIFACT_VALIDATED",
                    {
                        "task": task,
                        "artifact_digest": envelope["digest"],
                        "operation_id": operation_id,
                    },
                )
            return get(application_id)
        except Exception as error:
            code = (
                error.code if isinstance(error, DomainError) else "MODEL_OUTPUT_INVALID"
            )
            with store.connect() as db:
                db.execute(
                    "UPDATE operations SET status='FAILED',details=? WHERE id=?",
                    (
                        json.dumps(
                            {
                                "code": code,
                                "duration_ms": round(
                                    (time.monotonic() - started) * 1000
                                ),
                            }
                        ),
                        operation_id,
                    ),
                )
            if isinstance(error, DomainError):
                raise
            raise DomainError(
                "MODEL_OUTPUT_INVALID",
                "Generated artifact failed validation. Nothing accepted.",
                422,
            ) from None

    @app.post(
        "/api/v1/challenge/applications/{application_id}/artifacts/{task}/review",
        operation_id="review_challenge_artifact",
        response_model=Application,
    )
    def review_artifact(application_id: str, task: str, payload: ArtifactReview):
        if task not in ("summary", "pack"):
            raise DomainError("UNKNOWN_TASK", "Unsupported artifact.", 404)
        with store.lock, store.connect() as db:
            item = get(application_id)
            artifact = item[task]
            if not artifact or artifact["digest"] != payload.artifact_digest:
                raise DomainError(
                    "STALE_ARTIFACT",
                    "Artifact is missing or changed. Review the latest version.",
                    409,
                )
            artifact["human_review"] = {
                "actor": "local-demo-recruiter",
                "note": payload.note,
                "reviewed_at": now(),
            }
            artifact["status"] = "HUMAN REVIEW RECORDED — NOT A HIRING DECISION"
            db.execute(
                f"UPDATE applications SET {task}=?,version=version+1 WHERE id=?",
                (json.dumps(artifact), application_id),
            )
            store.audit(
                db,
                application_id,
                "HUMAN_ARTIFACT_REVIEW",
                {"task": task, **payload.model_dump()},
            )
        return get(application_id)

    @app.post(
        "/api/v1/challenge/applications/{application_id}/slot",
        operation_id="propose_challenge_slot",
        response_model=Application,
    )
    def propose(application_id: str, payload: SlotRequest):
        with store.lock, store.connect() as db:
            item = get(application_id)
            if not item["interview_approved"]:
                raise DomainError(
                    "REVIEW_REQUIRED",
                    "Human interview approval is required before planning.",
                    409,
                )
            slot = propose_slot(payload)
            # Bind approval to application and immutable source, not just date/time.
            slot["payload_digest"] = digest(
                {
                    "slot": slot,
                    "application_id": application_id,
                    "source_hash": item["source_hash"],
                }
            )
            db.execute(
                "UPDATE applications SET slot=?,calendar_approved=0,version=version+1 WHERE id=?",
                (json.dumps(slot), application_id),
            )
            store.audit(
                db,
                application_id,
                "SLOT_PROPOSED",
                {
                    "payload_digest": slot["payload_digest"],
                    "availability_source": "human-entered",
                },
            )
        return get(application_id)

    @app.post(
        "/api/v1/challenge/applications/{application_id}/slot/approve",
        operation_id="approve_challenge_slot",
        response_model=Application,
    )
    def approve(application_id: str, payload: ApproveSlot):
        with store.lock, store.connect() as db:
            item = get(application_id)
            if not item["interview_approved"] or not item["slot"]:
                raise DomainError(
                    "APPROVAL_REQUIRED",
                    "Review eligibility and propose a slot first.",
                    409,
                )
            if payload.payload_digest != item["slot"]["payload_digest"]:
                raise DomainError(
                    "STALE_APPROVAL",
                    "The slot changed. Review the current date, time, timezone and draft-only scope.",
                    409,
                )
            if not item["calendar_approved"]:
                db.execute(
                    "UPDATE applications SET calendar_approved=1,version=version+1 WHERE id=?",
                    (application_id,),
                )
                store.audit(
                    db, application_id, "CALENDAR_DRAFT_APPROVED", payload.model_dump()
                )
        return get(application_id)

    @app.get(
        "/api/v1/challenge/applications/{application_id}/calendar.ics",
        operation_id="download_challenge_calendar_draft",
    )
    def calendar(application_id: str):
        return Response(
            calendar_text(get(application_id)),
            media_type="text/calendar",
            headers={
                "Content-Disposition": 'attachment; filename="talvora-interview-draft.ics"'
            },
        )

    @app.get(
        "/api/v1/challenge/applications/{application_id}/events",
        operation_id="challenge_evidence_events",
    )
    def events(application_id: str):
        get(application_id)
        return store.events(application_id)

    return app


app = create_app()
