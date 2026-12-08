from fastapi.testclient import TestClient
from app.main import app


def test_causal_endpoint_requires_structured_inputs():
    client = TestClient(app)
    response = client.post("/v1/causal-analysis", json={"research_question": "Does land use affect water quality?"})
    assert response.status_code == 422
