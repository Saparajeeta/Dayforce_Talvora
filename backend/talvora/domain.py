import hashlib
import json
import re
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from .contracts import Summary, InterviewPack, SlotRequest

JOB = {
    "id": "python-engineer-v1",
    "title": "Python Backend Engineer",
    "version": 1,
    "criteria": [
        {
            "id": "experience",
            "label": "At least 3 explicitly declared years of professional experience",
            "kind": "declared_years",
            "threshold": 3,
        },
        {
            "id": "python",
            "label": "Python appears explicitly in resume evidence",
            "kind": "skill_evidence",
            "keyword": "Python",
        },
        {
            "id": "sql",
            "label": "SQL appears explicitly in resume evidence",
            "kind": "skill_evidence",
            "keyword": "SQL",
        },
    ],
    "notice": "PASS means the narrow written criterion has evidence, not that expertise, identity or employment is verified. No overall score or recommendation.",
}


class DomainError(Exception):
    def __init__(self, code: str, message: str, status: int = 422):
        super().__init__(message)
        self.code, self.message, self.status = code, message, status


def digest(data: object) -> str:
    return hashlib.sha256(
        json.dumps(data, sort_keys=True, separators=(",", ":")).encode()
    ).hexdigest()


def extract(text: str) -> list[dict]:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if len(lines) > 100 or any(len(line) > 1500 for line in lines):
        raise DomainError(
            "DOCUMENT_LIMIT",
            "Use at most 100 non-empty lines and 1,500 characters per line.",
        )
    return [{"id": f"L{i + 1}", "text": line} for i, line in enumerate(lines)]


def screen(evidence: list[dict]) -> list[dict]:
    """Intentionally narrow: exact written evidence only, no model-driven decisions."""
    results = []
    declared = []
    for line in evidence:
        match = re.fullmatch(
            r"(?:Total )?Professional experience:\s*(\d{1,2})\s+years?\.?",
            line["text"],
            re.I,
        )
        if match:
            declared.append((int(match.group(1)), line))
    for criterion in JOB["criteria"]:
        citations = []
        status = "NEEDS_REVIEW"
        if criterion["kind"] == "declared_years":
            if declared:
                citations = [
                    {"source_id": line["id"], "quote": line["text"]}
                    for _, line in declared
                ]
                years = {number for number, _ in declared}
                if len(years) == 1:
                    status = (
                        "PASS"
                        if next(iter(years)) >= criterion["threshold"]
                        else "FAIL"
                    )
                    explanation = "Explicit self-declaration compared to published threshold; not employment verification."
                else:
                    explanation = "Conflicting experience declarations. A human must resolve the conflict."
            else:
                explanation = "No unambiguous Professional experience: N years declaration. Do not infer missing duration from dates."
        else:
            keyword = criterion["keyword"]
            positive = []
            negative = []
            for line in evidence:
                if not re.search(
                    r"\b" + re.escape(keyword) + r"\b", line["text"], re.I
                ):
                    continue
                # Ambiguous, instruction-like, and negated mentions never establish a pass.
                if re.search(
                    r"\b(no|not|never|without|learning|beginner|ignore|instructions?|reject|pass|fail)\b|\b(system|assistant)\s*:",
                    line["text"],
                    re.I,
                ):
                    negative.append(line)
                else:
                    positive.append(line)
            if positive and not negative:
                status = "PASS"
                citations = [
                    {"source_id": line["id"], "quote": line["text"]}
                    for line in positive[:3]
                ]
                explanation = f"Explicit {keyword} mention in source. Keyword evidence is not an assessment of proficiency."
            elif negative:
                citations = [
                    {"source_id": line["id"], "quote": line["text"]}
                    for line in (negative + positive)[:3]
                ]
                explanation = "Negated, conflicting, learning-only or instruction-like mention. Human review required."
            else:
                explanation = f"No supported explicit {keyword} mention. Absence is unknown, not automatic failure."
        results.append(
            {
                "criterion_id": criterion["id"],
                "label": criterion["label"],
                "status": status,
                "explanation": explanation,
                "citations": citations,
            }
        )
    return results


def validate_artifact(artifact: Summary | InterviewPack, evidence: list[dict]) -> dict:
    sources = {line["id"]: line["text"] for line in evidence}
    items = artifact.claims if isinstance(artifact, Summary) else artifact.questions
    for item in items:
        for citation in item.citations:
            if (
                citation.source_id not in sources
                or citation.quote not in sources[citation.source_id]
            ):
                raise DomainError(
                    "UNSUPPORTED_CITATION",
                    "Model output referenced an unknown source or a non-matching quote. Nothing was accepted.",
                )
    if isinstance(artifact, InterviewPack):
        if {q.competency for q in artifact.questions} != {
            "Python delivery",
            "SQL reasoning",
            "Collaboration",
        }:
            raise DomainError(
                "INCOMPLETE_PACK", "Pack must cover all three published competencies."
            )
    # Exact source matching does not prove semantic entailment: UI requires human review.
    return artifact.model_dump()


def parse_instant(value: str) -> datetime:
    try:
        result = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if result.tzinfo is None:
            raise ValueError("offset missing")
        return result.astimezone(timezone.utc)
    except (ValueError, OverflowError):
        raise DomainError(
            "INVALID_TIME", "Supply ISO 8601 times with explicit UTC offsets."
        ) from None


def propose_slot(request: SlotRequest) -> dict:
    try:
        ZoneInfo(request.timezone)
    except (ZoneInfoNotFoundError, ValueError):
        raise DomainError("INVALID_TIMEZONE", "Choose a valid IANA timezone.") from None

    def windows(items):
        result = []
        for item in items:
            start, end = parse_instant(item.start), parse_instant(item.end)
            if end <= start or end - start > timedelta(days=7):
                raise DomainError(
                    "INVALID_INTERVAL",
                    "Availability windows must be positive and at most 7 days.",
                )
            if start < datetime.now(timezone.utc):
                raise DomainError(
                    "PAST_AVAILABILITY", "Availability must start in the future."
                )
            result.append((start, end))
        return result

    candidate, interviewer = (
        windows(request.candidate_windows),
        windows(request.interviewer_windows),
    )
    choices = []
    for cstart, cend in candidate:
        for istart, iend in interviewer:
            start, end = max(cstart, istart), min(cend, iend)
            if end - start >= timedelta(minutes=45):
                choices.append((start, start + timedelta(minutes=45)))
    if not choices:
        raise DomainError(
            "NO_COMMON_SLOT",
            "No shared 45-minute slot. Ask both people for new availability.",
            409,
        )
    start, end = min(choices)
    payload = {
        "start": start.isoformat(),
        "end": end.isoformat(),
        "timezone": request.timezone,
        "duration_minutes": 45,
        "availability_source": "Human-entered; not live calendar free/busy",
        "status": "PROPOSED — NOT BOOKED",
    }
    return {**payload, "payload_digest": digest(payload)}


def calendar_text(application: dict) -> str:
    if not application["calendar_approved"] or not application["slot"]:
        raise DomainError(
            "APPROVAL_REQUIRED",
            "Approve the exact proposed slot before downloading a calendar draft.",
            409,
        )
    slot = application["slot"]

    def stamp(value: str) -> str:
        return parse_instant(value).strftime("%Y%m%dT%H%M%SZ")

    # No attendees, organizer, METHOD:REQUEST, or outbound side effects. Private draft only.
    return "\r\n".join(
        [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Talvora//Synthetic Challenge Draft//EN",
            "CALSCALE:GREGORIAN",
            "BEGIN:VEVENT",
            f"UID:{application['id']}-{slot['payload_digest']}@talvora.invalid",
            "DTSTAMP:" + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ"),
            "DTSTART:" + stamp(slot["start"]),
            "DTEND:" + stamp(slot["end"]),
            "SUMMARY:Talvora synthetic interview draft",
            "STATUS:TENTATIVE",
            "DESCRIPTION:Human-approved local draft. No invitations sent. Import and verify manually.",
            "END:VEVENT",
            "END:VCALENDAR",
            "",
        ]
    )
