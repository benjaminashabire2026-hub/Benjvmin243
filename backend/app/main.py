from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from app.services.llm import (
    ProviderNotConfigured,
    ProviderUnavailable,
    generate_answer,
    provider_status,
)

app = FastAPI(
    title="ECOCAUSAL AI API",
    version="0.2.0",
    description="Privacy-aware hybrid scientific intelligence API.",
)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    domain: str = Field(default="general", max_length=100)
    allow_cloud_fallback: bool = False


class ChatResponse(BaseModel):
    answer: str
    mode: str
    evidence_status: str


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ecocausal-api", "version": "0.2.0"}


@app.get("/v1/providers")
async def providers():
    # Reports only whether providers are configured; never returns secrets or URLs.
    return provider_status()


@app.post("/v1/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        result = await generate_answer(
            request.message,
            request.domain,
            allow_cloud_fallback=request.allow_cloud_fallback,
        )
    except ProviderNotConfigured as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except ProviderUnavailable as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="The intelligence provider could not complete this request.",
        ) from exc

    return ChatResponse(
        answer=result.answer,
        mode=result.mode,
        evidence_status=(
            "Model-generated; scientific claims require traceable primary sources or supplied data."
        ),
    )
