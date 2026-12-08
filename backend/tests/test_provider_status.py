from app.services.llm import provider_status


def test_provider_status_does_not_expose_secrets(monkeypatch):
    monkeypatch.setenv("ECOCAUSAL_MODEL_STRATEGY", "local_first")
    monkeypatch.setenv("ECOCAUSAL_LOCAL_BASE_URL", "http://127.0.0.1:11434/v1")
    monkeypatch.setenv("ECOCAUSAL_LOCAL_MODEL", "qwen3:8b")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_BASE_URL", "https://example.invalid/v1")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_MODEL", "cloud-model")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_API_KEY", "never-return-this-secret")

    status = provider_status()
    serialized = str(status)

    assert status["local_configured"] is True
    assert status["cloud_configured"] is True
    assert status["cloud_fallback_requires_request_consent"] is True
    assert "never-return-this-secret" not in serialized
    assert "example.invalid" not in serialized
