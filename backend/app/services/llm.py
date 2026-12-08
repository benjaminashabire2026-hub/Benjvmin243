import os

import httpx


class ProviderNotConfigured(RuntimeError):
    pass


SYSTEM_INSTRUCTIONS = """You are ECOCAUSAL AI, a careful scientific reasoning assistant.
Be precise, analytical, and explicit about uncertainty.
Separate direct observations, interpretations, hypotheses, established evidence, and recommendations.
Never present a hypothesis as a fact. Never infer causation from correlation alone.
Do not invent scientific papers, authors, DOIs, measurements, or citations.
If sources or data were not supplied or retrieved, say so clearly.
For causal questions, identify variables, plausible confounders, assumptions, and what evidence
would distinguish competing explanations. For image-based questions, distinguish visible features
from inferred diagnoses and state limitations.
Give a concise answer first, then explain the reasoning and propose the most useful next test.
"""


async def generate_answer(message: str, domain: str) -> str:
    """Call an OpenAI-compatible chat-completions endpoint using server-side secrets."""
    base_url = os.getenv("ECOCAUSAL_LLM_BASE_URL", "").rstrip("/")
    api_key = os.getenv("ECOCAUSAL_LLM_API_KEY", "")
    model = os.getenv("ECOCAUSAL_LLM_MODEL", "")

    if not base_url or not api_key or not model:
        raise ProviderNotConfigured(
            "AI provider is not configured. Set ECOCAUSAL_LLM_BASE_URL, "
            "ECOCAUSAL_LLM_API_KEY, and ECOCAUSAL_LLM_MODEL on the backend."
        )

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM_INSTRUCTIONS},
            {"role": "user", "content": f"Domain: {domain}\n\nQuestion: {message}"},
        ],
        "temperature": 0.2,
    }

    async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0)) as client:
        response = await client.post(
            f"{base_url}/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json=payload,
        )
        response.raise_for_status()
        data = response.json()

    try:
        return data["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as exc:
        raise RuntimeError("The configured AI provider returned an unexpected response.") from exc
