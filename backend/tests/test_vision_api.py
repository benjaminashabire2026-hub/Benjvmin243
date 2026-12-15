from fastapi.testclient import TestClient
from app.main import app


def test_vision_endpoint_rejects_non_image_upload(monkeypatch):
    monkeypatch.setenv("ECOCAUSAL_API_TOKEN", "test-token")
    client = TestClient(app)
    response = client.post(
        "/v1/vision/analyze",
        data={"question": "What is visible?"},
        files={"image": ("notes.txt", b"not an image", "text/plain")},
        headers={"Authorization": "Bearer test-token"},
    )
    assert response.status_code == 415


def test_vision_never_uses_cloud_without_explicit_consent(monkeypatch):
    import asyncio
    import pytest
    from app.services.llm import ProviderUnavailable
    from app.services.vision import analyze_image

    for key in (
        "ECOCAUSAL_LOCAL_BASE_URL", "ECOCAUSAL_VISION_MODEL",
        "ECOCAUSAL_CLOUD_BASE_URL", "ECOCAUSAL_CLOUD_MODEL",
        "ECOCAUSAL_CLOUD_API_KEY",
    ):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECOCAUSAL_CLOUD_BASE_URL", "https://example.invalid/v1beta/openai")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_MODEL", "gemini-test")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_API_KEY", "test-key")
    with pytest.raises(ProviderUnavailable, match="image was not sent"):
        asyncio.run(analyze_image(b"test-image", "image/jpeg", "Inspect this leaf", allow_cloud_fallback=False))


def test_vision_cloud_fallback_requires_configured_key(monkeypatch):
    import asyncio
    import pytest
    from app.services.llm import ProviderNotConfigured
    from app.services.vision import analyze_image

    for key in (
        "ECOCAUSAL_LOCAL_BASE_URL", "ECOCAUSAL_VISION_MODEL",
        "ECOCAUSAL_CLOUD_BASE_URL", "ECOCAUSAL_CLOUD_MODEL",
        "ECOCAUSAL_CLOUD_API_KEY",
    ):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("ECOCAUSAL_CLOUD_BASE_URL", "https://example.invalid/v1beta/openai")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_MODEL", "gemini-test")
    with pytest.raises(ProviderNotConfigured, match="Cloud image analysis is not configured"):
        asyncio.run(analyze_image(b"test-image", "image/jpeg", "Inspect this leaf", allow_cloud_fallback=True))
