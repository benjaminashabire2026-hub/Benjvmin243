from fastapi.testclient import TestClient
from app.main import app


def test_protected_api_requires_bearer_token_when_configured(monkeypatch):
    monkeypatch.setenv("ECOCAUSAL_API_TOKEN", "test-token")
    client = TestClient(app)
    assert client.get("/v1/providers").status_code == 401
    assert client.get("/v1/providers", headers={"Authorization": "Bearer wrong"}).status_code == 401
    assert client.get("/v1/providers", headers={"Authorization": "Bearer test-token"}).status_code == 200
    monkeypatch.delenv("ECOCAUSAL_API_TOKEN")
    assert client.get("/v1/providers").status_code == 503
