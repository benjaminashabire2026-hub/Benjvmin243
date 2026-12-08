import asyncio
import httpx
import pytest

from app.services import llm


@pytest.mark.asyncio
def test_cloud_fallback_requires_explicit_consent(monkeypatch):
    monkeypatch.setenv("ECOCAUSAL_MODEL_STRATEGY", "local_first")
    monkeypatch.setenv("ECOCAUSAL_LOCAL_BASE_URL", "http://127.0.0.1:11434/v1")
    monkeypatch.setenv("ECOCAUSAL_LOCAL_MODEL", "test-local")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_BASE_URL", "https://cloud.example/v1")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_MODEL", "test-cloud")
    monkeypatch.setenv("ECOCAUSAL_CLOUD_API_KEY", "test-secret")

    calls = []

    async def fake_call(*, base_url, model, message, domain, api_key=""):
        calls.append((base_url, model))
        if "127.0.0.1" in base_url:
            raise httpx.ConnectError("local runtime unavailable")
        return "cloud answer"

    monkeypatch.setattr(llm, "_call_openai_compatible", fake_call)

    async def exercise():
        with pytest.raises(llm.ProviderUnavailable):
            await llm.generate_answer("test", "general", allow_cloud_fallback=False)

        assert len(calls) == 1
        assert "127.0.0.1" in calls[0][0]

        result = await llm.generate_answer("test", "general", allow_cloud_fallback=True)
        assert result.answer == "cloud answer"
        assert result.mode == "cloud-fallback"
        assert calls[-1][0] == "https://cloud.example/v1"

    asyncio.run(exercise())
