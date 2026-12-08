from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.services.llm import generate_answer, ProviderNotConfigured

app = FastAPI(
    title="ECOCAUSAL AI API",
    version="0.1.0",
    description="Evidence-grounded scientific intelligence API.",
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    domain: str = Field(default="general", max_length=100)


class ChatResponse(BaseModel):
    answer: str
    mode: str
    evidence_status: str


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ecocausal-api", "version": "0.1.0"}


@app.post("/v1/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        answer = await generate_answer(request.message, request.domain)
    except ProviderNotConfigured as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail="The intelligence provider could not complete this request.") from exc

    return ChatResponse(
        answer=answer,
        mode="cloud-model",
        evidence_status="Model-generated; verify scientific claims against cited primary sources.",
    )
