"""Narrow, extra-forbidden contracts. No model output carries hiring authority."""

from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class Intake(StrictModel):
    name: str = Field(min_length=2, max_length=80)
    resume_text: str = Field(min_length=30, max_length=16000)
    synthetic_confirmed: Literal[True]


class Citation(StrictModel):
    source_id: str = Field(min_length=1, max_length=100)
    quote: str = Field(min_length=3, max_length=500)


class Claim(StrictModel):
    text: str = Field(min_length=5, max_length=600)
    citations: list[Citation] = Field(min_length=1, max_length=3)


class Summary(StrictModel):
    claims: list[Claim] = Field(min_length=1, max_length=6)
    unknowns: list[str] = Field(min_length=1, max_length=8)

    @field_validator("unknowns")
    @classmethod
    def bound_unknowns(cls, values: list[str]) -> list[str]:
        if any(not v.strip() or len(v) > 500 for v in values):
            raise ValueError("Unknown entries must be non-empty and bounded.")
        return values


class Question(StrictModel):
    competency: Literal["Python delivery", "SQL reasoning", "Collaboration"]
    question: str = Field(min_length=10, max_length=700)
    citations: list[Citation] = Field(min_length=1, max_length=3)
    rubric: str = Field(min_length=20, max_length=800)


class InterviewPack(StrictModel):
    questions: list[Question] = Field(min_length=3, max_length=6)


class Review(StrictModel):
    note: str = Field(min_length=10, max_length=1500)
    approve_interview: bool


class Interval(StrictModel):
    start: str = Field(max_length=50)
    end: str = Field(max_length=50)


class SlotRequest(StrictModel):
    timezone: str = Field(min_length=1, max_length=80)
    candidate_windows: list[Interval] = Field(min_length=1, max_length=5)
    interviewer_windows: list[Interval] = Field(min_length=1, max_length=5)


class ApproveSlot(StrictModel):
    payload_digest: str = Field(min_length=64, max_length=64)
    approval_note: str = Field(min_length=10, max_length=1000)


class JobCriterion(StrictModel):
    id: str
    label: str
    kind: Literal["declared_years", "skill_evidence"]
    threshold: int | None = None
    keyword: str | None = None
