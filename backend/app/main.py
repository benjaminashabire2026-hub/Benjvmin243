import hmac, os
from typing import Annotated
from fastapi import FastAPI, HTTPException, Depends, Header, UploadFile, File, Form, Query
from pydantic import BaseModel, Field
from app.services.llm import ProviderNotConfigured, ProviderUnavailable, generate_answer, provider_status
from app.services.research import search_literature
from app.services.vision import analyze_image

app = FastAPI(title="ECOCAUSAL AI API", version="0.3.0", description="Privacy-aware hybrid scientific intelligence API.")

async def require_api_token(authorization: Annotated[str | None, Header()] = None):
    expected = os.getenv("ECOCAUSAL_API_TOKEN", "").strip()
    if not expected:
        raise HTTPException(status_code=503, detail="Protected API is not configured. Run the Windows setup script to create a private API token.")
    supplied = authorization or ""
    if not supplied.startswith("Bearer ") or not hmac.compare_digest(supplied[7:], expected):
        raise HTTPException(status_code=401, detail="A valid ECOCAUSAL bearer token is required.")

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    domain: str = Field(default="general", max_length=100)
    allow_cloud_fallback: bool = False

class ResearchSynthesisRequest(BaseModel):
    query: str = Field(min_length=2, max_length=500)
    limit: int = Field(default=6, ge=1, le=10)
    domain: str = Field(default="general", max_length=100)

class CausalRequest(BaseModel):
    research_question: str = Field(min_length=5, max_length=6000)
    exposure: str = Field(min_length=1, max_length=300)
    outcome: str = Field(min_length=1, max_length=300)
    candidate_confounders: list[str] = Field(default_factory=list, max_length=30)
    domain: str = Field(default="general", max_length=100)

@app.get("/health")
async def health():
    return {"status":"ok","service":"ecocausal-api","version":"0.3.0"}

@app.get("/v1/providers", dependencies=[Depends(require_api_token)])
async def providers():
    return provider_status()

@app.post("/v1/chat", dependencies=[Depends(require_api_token)])
async def chat(request: ChatRequest):
    try:
        result = await generate_answer(request.message, request.domain, allow_cloud_fallback=request.allow_cloud_fallback)
    except (ProviderNotConfigured, ProviderUnavailable) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"answer":result.answer,"mode":result.mode,"evidence_status":"Model-generated; claims require traceable sources or supplied data."}

@app.post("/v1/causal-analysis", dependencies=[Depends(require_api_token)])
async def causal_analysis(request: CausalRequest):
    confounders = ", ".join(request.candidate_confounders) or "Not specified"
    prompt = ("Conduct a structured causal-inference assessment. Do not claim causality from association. "
    "Return: estimand/target population; exposure/outcome operationalisation; textual causal diagram; "
    "confounders/mediators; selection/measurement biases; identification assumptions; feasible design/analysis; "
    "sensitivity checks; evidence gaps and cautious conclusion. Mark unknowns explicitly.\n\n"
    f"Question: {request.research_question}\nExposure: {request.exposure}\nOutcome: {request.outcome}\n"
    f"Candidate confounders: {confounders}\nDomain: {request.domain}")
    try:
        result = await generate_answer(prompt, request.domain, allow_cloud_fallback=False)
    except (ProviderNotConfigured, ProviderUnavailable) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"analysis":result.answer,"mode":result.mode,"causal_claim":"Not established by this analysis alone"}

@app.get("/v1/research", dependencies=[Depends(require_api_token)])
async def research(q: str = Query(min_length=2, max_length=500), limit: int = Query(default=8, ge=1, le=20)):
    try:
        return await search_literature(q, limit)
    except (ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

@app.post("/v1/research/synthesize", dependencies=[Depends(require_api_token)])
async def research_synthesize(request: ResearchSynthesisRequest):
    try:
        literature = await search_literature(request.query, request.limit)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    records = literature["results"]
    if not records:
        return {"analysis": "No matching records were returned by Europe PMC.", "sources": [], "evidence_status": "No retrieved evidence"}
    source_pack = []
    for index, item in enumerate(records, start=1):
        source_pack.append(
            f"[{index}] {item.get('title')} | {item.get('authors')} | {item.get('year')} | "
            f"DOI: {item.get('doi')} | URL: {item.get('source_url')}\n"
            f"Abstract: {item.get('abstract') or 'No abstract available'}"
        )
    prompt = (
        "Synthesize only the evidence in the retrieved records below. Cite every material claim with "
        "the supplied bracket identifiers, e.g. [1]. Distinguish findings, limitations, disagreement, "
        "and unanswered questions. Do not invent study details or citations. If abstracts are insufficient, say so.\n\n"
        f"Research question: {request.query}\nDomain: {request.domain}\n\n"
        + "\n\n".join(source_pack)
    )
    try:
        answer = await generate_answer(prompt, request.domain, allow_cloud_fallback=False)
    except (ProviderNotConfigured, ProviderUnavailable) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {
        "analysis": answer.answer,
        "mode": answer.mode,
        "sources": records,
        "evidence_status": "Synthesis is constrained to retrieved Europe PMC records; inspect the original papers before relying on conclusions.",
    }


@app.post("/v1/vision/analyze", dependencies=[Depends(require_api_token)])
async def vision_analyze(question: str = Form(default="Describe visible features and uncertainties."), image: UploadFile = File(...), allow_cloud_fallback: bool = Form(default=False)):
    if image.content_type not in {"image/jpeg","image/png","image/webp"}:
        raise HTTPException(status_code=415, detail="Upload a JPEG, PNG, or WEBP image.")
    data = await image.read(8 * 1024 * 1024 + 1)
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds the 8 MB upload limit.")
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    try:
        answer, mode = await analyze_image(data, image.content_type, question[:3000], allow_cloud_fallback=allow_cloud_fallback)
    except (ProviderNotConfigured, ProviderUnavailable) as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {"answer":answer,"mode":mode,"evidence_status":"Visual interpretation only; verify identification independently."}
