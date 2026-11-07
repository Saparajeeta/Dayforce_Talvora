"""Single-workspace SQLite challenge harness; NOT production tenant isolation."""

from contextlib import contextmanager
import json
import sqlite3
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS applications (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, source_hash TEXT NOT NULL,
 evidence TEXT NOT NULL, screening TEXT NOT NULL, created_at TEXT NOT NULL,
 version INTEGER NOT NULL DEFAULT 1, review_note TEXT, interview_approved INTEGER NOT NULL DEFAULT 0,
 summary TEXT, pack TEXT, slot TEXT, calendar_approved INTEGER NOT NULL DEFAULT 0
);
CREATE TRIGGER IF NOT EXISTS immutable_evidence BEFORE UPDATE OF evidence, source_hash, screening ON applications
BEGIN SELECT RAISE(ABORT, 'Evidence and initial screening are immutable'); END;
CREATE TABLE IF NOT EXISTS operations (
 id TEXT PRIMARY KEY, application_id TEXT NOT NULL, task TEXT NOT NULL, status TEXT NOT NULL,
 created_at TEXT NOT NULL, details TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit (
 id TEXT PRIMARY KEY, application_id TEXT NOT NULL, action TEXT NOT NULL,
 actor TEXT NOT NULL, created_at TEXT NOT NULL, details TEXT NOT NULL
);
"""


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def decode(row: sqlite3.Row) -> dict:
    item = dict(row)
    for key in ("evidence", "screening", "summary", "pack", "slot", "details"):
        if key in item and item[key] is not None:
            item[key] = json.loads(item[key])
    return item


class Store:
    def __init__(self, path: str):
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        # Keeps check/write transactions serial inside this single-process challenge service.
        self.lock = threading.RLock()
        with self.connect() as db:
            db.executescript(SCHEMA)

    @contextmanager
    def connect(self):
        db = sqlite3.connect(self.path, timeout=5)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
        try:
            with db:
                yield db
        finally:
            db.close()

    def get(self, application_id: str) -> dict | None:
        with self.connect() as db:
            row = db.execute(
                "SELECT * FROM applications WHERE id=?", (application_id,)
            ).fetchone()
            return decode(row) if row else None

    def list(self) -> list[dict]:
        with self.connect() as db:
            return [
                decode(row)
                for row in db.execute(
                    "SELECT * FROM applications ORDER BY created_at DESC"
                ).fetchall()
            ]

    def audit(
        self, db: sqlite3.Connection, application_id: str, action: str, details: dict
    ) -> None:
        db.execute(
            "INSERT INTO audit VALUES (?,?,?,?,?,?)",
            (
                str(uuid.uuid4()),
                application_id,
                action,
                "local-demo-recruiter",
                now(),
                json.dumps(details),
            ),
        )

    def events(self, application_id: str) -> dict:
        with self.connect() as db:
            return {
                "audit": [
                    decode(r)
                    for r in db.execute(
                        "SELECT * FROM audit WHERE application_id=? ORDER BY created_at",
                        (application_id,),
                    )
                ],
                "operations": [
                    decode(r)
                    for r in db.execute(
                        "SELECT * FROM operations WHERE application_id=? ORDER BY created_at",
                        (application_id,),
                    )
                ],
            }
