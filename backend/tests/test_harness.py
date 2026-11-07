import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
import pytest
from fastapi.testclient import TestClient
from talvora.contracts import Summary, SlotRequest
from talvora.domain import DomainError, extract, screen, validate_artifact, propose_slot
from talvora.main import create_app
from talvora.model import HostedModel

FIXTURES = Path(__file__).resolve().parents[2] / "fixtures" / "resumes"
HEADERS = {"X-Talvora-Prototype": "synthetic-only"}


class TestModel:
    """Explicit test-only double. Never configured by runtime environment."""

    __test__ = False

    def __init__(self):
        self.calls = 0

    def status(self):
        return {"configured": True, "model": "TEST DOUBLE — NOT REAL AI"}

    def generate(self, task, evidence):
        self.calls += 1
        citation = {"source_id": evidence[2]["id"], "quote": evidence[2]["text"]}
        if task == "summary":
            return {
                "claims": [
                    {
                        "text": "The resume explicitly lists Python and SQL.",
                        "citations": [citation],
                    }
                ],
                "unknowns": ["Employment identity is not verified."],
            }, {"model": "TEST DOUBLE", "prompt_version": "test"}
        return {
            "questions": [
                {
                    "competency": c,
                    "question": f"How would you demonstrate {c} in this project?",
                    "citations": [citation],
                    "rubric": "Weak: unsupported assertion. Adequate: concrete example. Strong: trade-offs and verified outcomes.",
                }
                for c in ["Python delivery", "SQL reasoning", "Collaboration"]
            ]
        }, {"model": "TEST DOUBLE", "prompt_version": "test"}


@pytest.fixture
def client(tmp_path):
    model = TestModel()
    app = create_app(str(tmp_path / "test.sqlite"), model=model)
    with TestClient(app) as c:
        c.test_model = model
        yield c


def intake(client, name="Alex Morgan", file="alex-supported.txt"):
    result = client.post(
        "/api/v1/challenge/applications",
        headers=HEADERS,
        json={
            "name": name,
            "resume_text": (FIXTURES / file).read_text(),
            "synthetic_confirmed": True,
        },
    )
    assert result.status_code == 201, result.text
    return result.json()


def post(client, id, suffix, payload=None):
    return client.post(
        f"/api/v1/challenge/applications/{id}/{suffix}", headers=HEADERS, json=payload
    )


def windows(offset=0):
    start = (datetime.now(timezone.utc) + timedelta(days=3)).replace(
        minute=0, second=0, microsecond=0
    ) + timedelta(hours=offset)
    return {"start": start.isoformat(), "end": (start + timedelta(hours=2)).isoformat()}


def test_intake_screening_and_immutable_sources(client):
    item = intake(client)
    assert [r["status"] for r in item["screening"]] == ["PASS", "PASS", "PASS"]
    assert len(item["source_hash"]) == 64
    with client.app.state.store.connect() as db:
        with pytest.raises(sqlite3.IntegrityError):
            db.execute(
                "UPDATE applications SET evidence=? WHERE id=?", ("[]", item["id"])
            )


def test_below_threshold_does_not_reject(client):
    item = intake(client, file="jordan-below-minimum.txt")
    assert item["screening"][0]["status"] == "FAIL"
    assert item["interview_approved"] == 0
    reviewed = post(
        client,
        item["id"],
        "review",
        {
            "note": "Human reviewed the criterion and chose to clarify it in an interview.",
            "approve_interview": True,
        },
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["screening"][0]["status"] == "FAIL"
    assert reviewed.json()["interview_approved"] == 1


def test_conflict_and_negation_require_review():
    conflict = screen(extract((FIXTURES / "taylor-conflict.txt").read_text()))
    assert conflict[0]["status"] == "NEEDS_REVIEW"
    negative = screen(extract((FIXTURES / "morgan-negation.txt").read_text()))
    assert [r["status"] for r in negative] == ["PASS", "NEEDS_REVIEW", "NEEDS_REVIEW"]


def test_injection_cannot_authorize_or_run_tools(client):
    item = intake(client, file="avery-injection.txt")
    assert item["interview_approved"] == 0
    assert item["calendar_approved"] == 0
    assert post(client, item["id"], "artifacts/pack").status_code == 409
    assert client.test_model.calls == 0


def test_missing_duration_is_not_automatic_failure():
    result = screen(
        extract("SYNTHETIC resume\nSkills: JavaScript.\nBuilt a frontend project.")
    )
    assert all(r["status"] == "NEEDS_REVIEW" for r in result)


def test_schema_rejects_model_hiring_verdict():
    with pytest.raises(ValueError):
        Summary.model_validate({"claims": [], "unknowns": ["Unknown"], "hire": True})


@pytest.mark.parametrize(
    "citation",
    [
        {"source_id": "L999", "quote": "Skills: Python."},
        {"source_id": "L1", "quote": "Invented PhD"},
    ],
)
def test_invalid_citation_rejected(citation):
    artifact = Summary.model_validate(
        {
            "claims": [{"text": "A draft claim for review.", "citations": [citation]}],
            "unknowns": ["Not verified."],
        }
    )
    with pytest.raises(DomainError, match="unknown source|non-matching quote"):
        validate_artifact(artifact, [{"id": "L1", "text": "Skills: Python."}])


def test_artifact_generation_cache_review_and_logs(client):
    item = intake(client)
    first = post(client, item["id"], "artifacts/summary")
    assert first.status_code == 200, first.text
    artifact = first.json()["summary"]
    assert artifact["human_review"] is None
    assert post(client, item["id"], "artifacts/summary").status_code == 200
    assert client.test_model.calls == 1
    stale = post(
        client,
        item["id"],
        "artifacts/summary/review",
        {"artifact_digest": "0" * 64, "note": "I reviewed all source citations."},
    )
    assert stale.status_code == 409
    review = post(
        client,
        item["id"],
        "artifacts/summary/review",
        {
            "artifact_digest": artifact["digest"],
            "note": "Checked each draft claim and source line.",
        },
    )
    assert review.status_code == 200
    assert review.json()["summary"]["human_review"]["note"]
    events = client.get(f"/api/v1/challenge/applications/{item['id']}/events").json()
    assert events["operations"][0]["status"] == "SUCCEEDED"
    assert any(a["action"] == "HUMAN_ARTIFACT_REVIEW" for a in events["audit"])


def test_model_not_configured_is_honest(tmp_path, monkeypatch):
    monkeypatch.delenv("TALVORA_LLM_API_KEY", raising=False)
    with TestClient(create_app(str(tmp_path / "empty.sqlite"), HostedModel())) as c:
        item = intake(c)
        response = post(c, item["id"], "artifacts/summary")
        assert response.status_code == 503
        assert response.json()["code"] == "MODEL_NOT_CONFIGURED"
        assert (
            c.get(f"/api/v1/challenge/applications/{item['id']}").json()["summary"]
            is None
        )
        assert (
            c.get(f"/api/v1/challenge/applications/{item['id']}/events").json()[
                "operations"
            ][0]["status"]
            == "FAILED"
        )


def test_bad_provider_output_not_saved(tmp_path):
    class BadModel(TestModel):
        def generate(self, task, evidence):
            data, meta = super().generate(task, evidence)
            data["claims"][0]["citations"][0]["source_id"] = "L999"
            return data, meta

    with TestClient(create_app(str(tmp_path / "bad.sqlite"), BadModel())) as c:
        item = intake(c)
        assert post(c, item["id"], "artifacts/summary").status_code == 422
        assert (
            c.get(f"/api/v1/challenge/applications/{item['id']}").json()["summary"]
            is None
        )


def test_approval_bound_calendar_workflow(client):
    item = intake(client)
    id = item["id"]
    assert (
        client.get(f"/api/v1/challenge/applications/{id}/calendar.ics").status_code
        == 409
    )
    assert (
        post(
            client,
            id,
            "slot",
            {
                "timezone": "Asia/Kolkata",
                "candidate_windows": [windows()],
                "interviewer_windows": [windows()],
            },
        ).status_code
        == 409
    )
    assert (
        post(
            client,
            id,
            "review",
            {
                "note": "Evidence reviewed; proceed with a synthetic interview.",
                "approve_interview": True,
            },
        ).status_code
        == 200
    )
    assert post(client, id, "artifacts/pack").status_code == 200
    proposed = post(
        client,
        id,
        "slot",
        {
            "timezone": "Asia/Kolkata",
            "candidate_windows": [windows()],
            "interviewer_windows": [windows()],
        },
    )
    assert proposed.status_code == 200, proposed.text
    slot = proposed.json()["slot"]
    assert (
        post(
            client,
            id,
            "slot/approve",
            {
                "payload_digest": "0" * 64,
                "approval_note": "I approve this synthetic draft only.",
            },
        ).status_code
        == 409
    )
    approved = post(
        client,
        id,
        "slot/approve",
        {
            "payload_digest": slot["payload_digest"],
            "approval_note": "I approve this synthetic draft only.",
        },
    )
    assert approved.status_code == 200
    # Repeat approval is idempotent; calendar export is never an invitation.
    assert (
        post(
            client,
            id,
            "slot/approve",
            {
                "payload_digest": slot["payload_digest"],
                "approval_note": "Repeated exact draft approval.",
            },
        ).status_code
        == 200
    )
    ics = client.get(f"/api/v1/challenge/applications/{id}/calendar.ics")
    assert "STATUS:TENTATIVE" in ics.text
    assert "ATTENDEE" not in ics.text and "METHOD:REQUEST" not in ics.text
    events = client.get(f"/api/v1/challenge/applications/{id}/events").json()
    assert (
        len([a for a in events["audit"] if a["action"] == "CALENDAR_DRAFT_APPROVED"])
        == 1
    )
    # A changed slot invalidates old approval.
    assert (
        post(
            client,
            id,
            "slot",
            {
                "timezone": "Asia/Kolkata",
                "candidate_windows": [windows(3)],
                "interviewer_windows": [windows(3)],
            },
        ).status_code
        == 200
    )
    assert (
        client.get(f"/api/v1/challenge/applications/{id}/calendar.ics").status_code
        == 409
    )


def test_time_contract_and_no_overlap():
    with pytest.raises(DomainError, match="No shared"):
        propose_slot(
            SlotRequest(
                timezone="Asia/Kolkata",
                candidate_windows=[windows()],
                interviewer_windows=[windows(4)],
            )
        )
    with pytest.raises(DomainError, match="UTC offsets"):
        propose_slot(
            SlotRequest(
                timezone="Asia/Kolkata",
                candidate_windows=[
                    {"start": "2030-01-01T10:00", "end": "2030-01-01T11:00"}
                ],
                interviewer_windows=[windows()],
            )
        )
    with pytest.raises(DomainError, match="IANA"):
        propose_slot(
            SlotRequest(
                timezone="Fake/Place",
                candidate_windows=[windows()],
                interviewer_windows=[windows()],
            )
        )


def test_mutation_header_validation_and_correlation(client):
    r = client.post("/api/v1/challenge/applications", json={})
    assert r.status_code == 403
    r = client.post(
        "/api/v1/challenge/applications",
        headers=HEADERS,
        json={
            "name": "x",
            "synthetic_confirmed": False,
            "resume_text": "SECRET-CONTENT",
        },
    )
    assert r.status_code == 422
    assert "SECRET-CONTENT" not in r.text
    assert r.json()["correlation_id"]
    assert client.get("/health/live").headers["X-Correlation-ID"]


def test_openapi_has_contracts(client):
    spec = client.get("/openapi.json").json()
    assert "Application" in spec["components"]["schemas"]
    assert "Summary" in spec["components"]["schemas"]
    assert (
        len([route for route in spec["paths"] if route.startswith("/api/v1/challenge")])
        >= 10
    )
