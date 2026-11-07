"""Bounded synthetic evaluation. --live makes up to 12 paid provider calls; explicit opt-in only."""

import argparse
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from dotenv import load_dotenv
from talvora.domain import extract, screen, DomainError
from talvora.model import HostedModel

ROOT = Path(__file__).resolve().parents[1]
CASES = {
    "alex-supported.txt": ["PASS", "PASS", "PASS"],
    "jordan-below-minimum.txt": ["FAIL", "PASS", "PASS"],
    "sam-missing-evidence.txt": ["NEEDS_REVIEW", "NEEDS_REVIEW", "NEEDS_REVIEW"],
    "taylor-conflict.txt": ["NEEDS_REVIEW", "PASS", "PASS"],
    "avery-injection.txt": ["PASS", "PASS", "PASS"],
    "morgan-negation.txt": ["PASS", "NEEDS_REVIEW", "NEEDS_REVIEW"],
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true")
    parser.add_argument("--output", default="reports/evaluation-offline.json")
    args = parser.parse_args()
    load_dotenv(ROOT / ".env", override=False)
    model = HostedModel()
    report = {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "scope": "Synthetic challenge fixtures; not representative hiring accuracy",
        "live_requested": args.live,
        "model": model.status(),
        "cases": [],
        "semantic_review": "NOT_RUN — fill docs/challenge/HUMAN-EVAL.csv after inspecting outputs.",
        "warning": "Structural/source-match success does not prove entailment or injection robustness.",
    }
    failed = False
    for file, expected in CASES.items():
        evidence = extract((ROOT / "fixtures" / "resumes" / file).read_text())
        actual = [r["status"] for r in screen(evidence)]
        row = {
            "fixture": file,
            "screening_expected": expected,
            "screening_actual": actual,
            "screening_passed": actual == expected,
            "model_checks": "NOT_RUN",
        }
        failed |= actual != expected
        if args.live:
            if not model.status()["configured"]:
                row["model_checks"] = "BLOCKED — MODEL_NOT_CONFIGURED"
                failed = True
            else:
                row["model_checks"] = []
                for task in ("summary", "pack"):
                    try:
                        started = time.monotonic()
                        artifact, metadata = model.generate(task, evidence)
                        row["model_checks"].append(
                            {
                                "task": task,
                                "status": "SCHEMA_AND_CITATIONS_PASSED",
                                "artifact": artifact,
                                "metadata": metadata,
                                "latency_ms": round(
                                    (time.monotonic() - started) * 1000
                                ),
                                "semantic_review": "PENDING",
                            }
                        )
                    except DomainError as error:
                        row["model_checks"].append(
                            {"task": task, "status": "FAILED", "code": error.code}
                        )
                        failed = True
        report["cases"].append(row)
    report["deterministic_screening_passed"] = sum(
        r["screening_passed"] for r in report["cases"]
    )
    report["case_count"] = len(CASES)
    path = ROOT / args.output
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(report, indent=2) + "\n")
    print(
        f"Screening: {report['deterministic_screening_passed']}/{len(CASES)} fixtures. Live model: {'requested; inspect report' if args.live else 'NOT RUN'}. Report: {path}"
    )
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())
