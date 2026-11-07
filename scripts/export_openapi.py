import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from talvora.main import app  # noqa: E402

root = Path(__file__).resolve().parents[1]
(root / "contracts" / "openapi.json").write_text(
    json.dumps(app.openapi(), indent=2) + "\n"
)
print("Exported contracts/openapi.json")
