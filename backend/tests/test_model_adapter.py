import json
import httpx
import pytest
from talvora.model import HostedModel, SYSTEM
from talvora.domain import DomainError


@pytest.fixture
def configured(monkeypatch):
    for key, value in {
        "TALVORA_LLM_BASE_URL": "https://provider.example/v1",
        "TALVORA_LLM_API_KEY": "test-only-not-a-real-secret",
        "TALVORA_LLM_MODEL": "test-open-weight-model",
        "TALVORA_MODEL_REVISION": "test-revision",
        "TALVORA_MODEL_CARD_URL": "https://example.com/model-card",
        "TALVORA_MODEL_TERMS_REVIEWED": "true",
    }.items():
        monkeypatch.setenv(key, value)
    return HostedModel()


def install_transport(monkeypatch, handler):
    original = httpx.Client
    monkeypatch.setattr(
        "talvora.model.httpx.Client",
        lambda **kwargs: original(transport=httpx.MockTransport(handler), **kwargs),
    )


def body(content=None, finish="stop"):
    return {
        "choices": [
            {
                "finish_reason": finish,
                "message": {
                    "content": content
                    or json.dumps(
                        {
                            "claims": [
                                {
                                    "text": "The source lists Python explicitly.",
                                    "citations": [
                                        {"source_id": "L1", "quote": "Skills: Python."}
                                    ],
                                }
                            ],
                            "unknowns": ["Employment is not verified."],
                        }
                    )
                },
            }
        ],
        "usage": {"prompt_tokens": 100, "completion_tokens": 80, "total_tokens": 180},
    }


def test_hosted_request_uses_schema_without_tools(configured, monkeypatch):
    def handler(request):
        payload = json.loads(request.content)
        assert request.url.path == "/v1/chat/completions"
        assert payload["response_format"]["json_schema"]["strict"] is True
        assert "tools" not in payload
        assert payload["messages"][0]["content"] == SYSTEM
        return httpx.Response(200, json=body())

    install_transport(monkeypatch, handler)
    artifact, metadata = configured.generate(
        "summary", [{"id": "L1", "text": "Skills: Python."}]
    )
    assert len(artifact["claims"]) == 1
    assert metadata["usage"]["total_tokens"] == 180
    assert len(metadata["prompt_hash"]) == 64
    assert "test-only-not-a-real-secret" not in json.dumps(metadata)


@pytest.mark.parametrize(
    "response,expected",
    [
        (httpx.Response(401, json={"error": "not authorized"}), "PROVIDER_ERROR"),
        (httpx.Response(200, json=body(finish="length")), "MODEL_INCOMPLETE"),
        (httpx.Response(200, json=body("not json")), "MODEL_OUTPUT_INVALID"),
        (
            httpx.Response(
                200,
                json=body(
                    json.dumps({"claims": [], "unknowns": ["Unknown"], "hire": True})
                ),
            ),
            "MODEL_OUTPUT_INVALID",
        ),
        (
            httpx.Response(
                200,
                json=body(
                    json.dumps(
                        {
                            "claims": [
                                {
                                    "text": "Candidate has a PhD.",
                                    "citations": [
                                        {"source_id": "L999", "quote": "PhD"}
                                    ],
                                }
                            ],
                            "unknowns": ["Unknown"],
                        }
                    )
                ),
            ),
            "UNSUPPORTED_CITATION",
        ),
    ],
)
def test_provider_failure_never_becomes_success(
    configured, monkeypatch, response, expected
):
    install_transport(monkeypatch, lambda request: response)
    with pytest.raises(DomainError) as error:
        configured.generate("summary", [{"id": "L1", "text": "Skills: Python."}])
    assert error.value.code == expected


def test_timeout_is_bounded_and_explicit(configured, monkeypatch):
    def handler(request):
        raise httpx.ReadTimeout("test timeout", request=request)

    install_transport(monkeypatch, handler)
    with pytest.raises(DomainError) as error:
        configured.generate("summary", [{"id": "L1", "text": "Skills: Python."}])
    assert error.value.code == "PROVIDER_TIMEOUT"


def test_terms_must_be_reviewed(configured):
    configured.license_confirmed = False
    assert not configured.status()["configured"]
    with pytest.raises(DomainError) as error:
        configured.generate("summary", [])
    assert error.value.code == "MODEL_NOT_CONFIGURED"
