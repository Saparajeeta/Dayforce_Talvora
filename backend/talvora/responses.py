"""Response contracts used by OpenAPI-generated browser types."""

from typing import Literal
from pydantic import BaseModel, ConfigDict
from .contracts import Citation, Summary, InterviewPack


class ResponseModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class EvidenceLine(ResponseModel):
    id: str
    text: str


class ScreeningResult(ResponseModel):
    criterion_id: str
    label: str
    status: Literal["PASS", "FAIL", "NEEDS_REVIEW"]
    explanation: str
    citations: list[Citation]


class HumanReview(ResponseModel):
    actor: str
    note: str
    reviewed_at: str


class Artifact(ResponseModel):
    content: Summary | InterviewPack
    digest: str
    source_hash: str
    generated_at: str
    metadata: dict
    human_review: HumanReview | None
    status: str


class Slot(ResponseModel):
    start: str
    end: str
    timezone: str
    duration_minutes: int
    availability_source: str
    status: str
    payload_digest: str


class Application(ResponseModel):
    id: str
    name: str
    source_hash: str
    evidence: list[EvidenceLine]
    screening: list[ScreeningResult]
    created_at: str
    version: int
    review_note: str | None
    interview_approved: int
    summary: Artifact | None
    pack: Artifact | None
    slot: Slot | None
    calendar_approved: int


class Problem(ResponseModel):
    code: str
    detail: str
    correlation_id: str
