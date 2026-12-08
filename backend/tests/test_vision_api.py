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
