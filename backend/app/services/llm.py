import os
from dataclasses import dataclass

import httpx


class ProviderNotConfigured(RuntimeError):
    pass


class ProviderUnavailable(RuntimeError):
    pass


@dataclass
class ModelReply:
    answer: str
    mode: str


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


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


def provider_status() -> dict:
    """Expose configuration status only; never return secrets or full endpoint URLs."""
    local_ready = bool(_env("ECOCAUSAL_LOCAL_BASE_URL") and _env("ECOCAUSAL_LOCAL_MODEL"))
    cloud_ready = bool(
        _env("ECOCAUSAL_CLOUD_BASE_URL")
        and _env("ECOCAUSAL_CLOUD_MODEL")
        and _env("ECOCAUSAL_CLOUD_API_KEY")
    )
    return {
        "strategy": _env("ECOCAUSAL_MODEL_STRATEGY", "local_first"),
        "local_configured": local_ready,
        "cloud_configured": cloud_ready,
        "cloud_fallback_requires_request_consent": True,
        "vision_model_configured": bool(_env("ECOCAUSAL_LOCAL_BASE_URL") and _env("ECOCAUSAL_VISION_MODEL")),
        "api_token_required": bool(_env("ECOCAUSAL_API_TOKEN")),
    }


async def _call_openai_compatible(
    *,
    base_url: str,
    model: str,
    message: str,
    domain: str,
    api_key: str = "",
) -> str:
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM_INSTRUCTIONS},
            {"role": "user", "content": f"Domain: {domain}\n\nQuestion: {message}"},
        ],
        "temperature": 0.2,
    }
    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    async with httpx.AsyncClient(timeout=httpx.Timeout(90.0, connect=8.0)) as client:
        response = await client.post(
            f"{base_url.rstrip('/')}/chat/completions",
            headers=headers,
            json=payload,
        )
        response.raise_for_status()
        data = response.json()

    try:
        content = data["choices"][0]["message"]["content"]
        if not isinstance(content, str) or not content.strip():
            raise ValueError("Empty model response")
        return content.strip()
    except (KeyError, IndexError, TypeError, ValueError) as exc:
        raise ProviderUnavailable("The configured model returned an invalid response.") from exc


async def generate_answer(
    message: str,
    domain: str,
    *,
    allow_cloud_fallback: bool = False,
) -> ModelReply:
    """Use local Ollama first. Send content to cloud only when request consent is explicit."""
    strategy = _env("ECOCAUSAL_MODEL_STRATEGY", "local_first").lower()
    local_url = _env("ECOCAUSAL_LOCAL_BASE_URL")
    local_model = _env("ECOCAUSAL_LOCAL_MODEL")
    cloud_url = _env("ECOCAUSAL_CLOUD_BASE_URL")
    cloud_model = _env("ECOCAUSAL_CLOUD_MODEL")
    cloud_key = _env("ECOCAUSAL_CLOUD_API_KEY")

    if strategy != "local_first":
        raise ProviderNotConfigured(
            "Unsupported model strategy. ECOCAUSAL currently supports local_first hybrid routing."
        )

    local_error = None
    if local_url and local_model:
        try:
            answer = await _call_openai_compatible(
                base_url=local_url,
                model=local_model,
                message=message,
                domain=domain,
            )
            return ModelReply(answer=answer, mode="local")
        except httpx.HTTPStatusError as exc:
            # A local model/configuration 4xx is not a transient outage; do not mask it.
            if exc.response.status_code < 500:
                raise ProviderUnavailable(
                    "The local model rejected the request. Check the local model name and runtime."
                ) from exc
            local_error = exc
        except httpx.TransportError as exc:
            local_error = exc
        except ProviderUnavailable:
            raise
    else:
        local_error = ProviderNotConfigured("Local Ollama endpoint/model is not configured.")

    if not allow_cloud_fallback:
        raise ProviderUnavailable(
            "Local AI is unavailable. Cloud fallback is disabled for this request to protect privacy. "
            "Enable cloud fallback explicitly if you want this message sent to the configured cloud provider."
        ) from local_error

    if not (cloud_url and cloud_model and cloud_key):
        raise ProviderNotConfigured(
            "Cloud fallback was allowed, but no cloud provider is configured. "
            "Configure cloud credentials on the backend secret manager."
        )

    try:
        answer = await _call_openai_compatible(
            base_url=cloud_url,
            model=cloud_model,
            message=message,
            domain=domain,
            api_key=cloud_key,
        )
        return ModelReply(answer=answer, mode="cloud-fallback")
    except (httpx.HTTPError, ProviderUnavailable) as exc:
        raise ProviderUnavailable("The configured cloud model could not complete the request.") from exc
