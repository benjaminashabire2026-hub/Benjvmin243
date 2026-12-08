from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_chat_rejects_empty_message(monkeypatch):
    monkeypatch.setenv("ECOCAUSAL_API_TOKEN", "test-token")
    response = client.post("/v1/chat", json={"message": ""}, headers={"Authorization": "Bearer test-token"})
    assert response.status_code == 422
