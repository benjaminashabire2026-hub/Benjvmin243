"""Local-first image analysis with consent-gated Gemini cloud fallback."""
import base64
import os
import httpx

from app.services.llm import SYSTEM_INSTRUCTIONS, ProviderNotConfigured, ProviderUnavailable


async def analyze_image(
    image_bytes: bytes,
    media_type: str,
    question: str,
    *,
    allow_cloud_fallback: bool = False,
) -> tuple[str, str]:
    """Try local Ollama vision first; cloud receives the image only after explicit consent."""
    base_url = os.getenv("ECOCAUSAL_LOCAL_BASE_URL", "").strip()
    model = os.getenv("ECOCAUSAL_VISION_MODEL", "").strip()
    local_error = None
    encoded = base64.b64encode(image_bytes).decode("ascii")

    if base_url and model:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": SYSTEM_INSTRUCTIONS + "\\nAnalyze only visible evidence. Do not claim species, disease, chemical identity, or diagnosis with certainty from an image alone."},
                {"role": "user", "content": [
                    {"type": "text", "text": question},
                    {"type": "image_url", "image_url": {"url": f"data:{media_type};base64,{encoded}"}},
                ]},
            ],
            "temperature": 0.2,
        }
        try:
            async with httpx.AsyncClient(timeout=httpx.Timeout(120.0, connect=8.0)) as client:
                response = await client.post(
                    f"{base_url.rstrip('/')}/chat/completions",
                    headers={"Content-Type": "application/json"},
                    json=payload,
                )
                response.raise_for_status()
                content = response.json()["choices"][0]["message"]["content"]
                if isinstance(content, list):
                    content = " ".join(part.get("text", "") for part in content if isinstance(part, dict))
                if not isinstance(content, str) or not content.strip():
                    raise ValueError("Empty vision response")
                return content.strip(), "local-vision"
        except httpx.HTTPStatusError as exc:
            if exc.response.status_code < 500:
                raise ProviderUnavailable("The local vision model rejected the image. Check the model and image format.") from exc
            local_error = exc
        except (httpx.TransportError, KeyError, IndexError, TypeError, ValueError) as exc:
            local_error = exc
    else:
        local_error = ProviderNotConfigured("Local vision model is not configured.")

    if not allow_cloud_fallback:
        raise ProviderUnavailable(
            "Local image analysis is unavailable. The image was not sent to a cloud provider. "
            "Explicitly enable cloud analysis if you want to send this image to Gemini."
        ) from local_error

    cloud_url = os.getenv("ECOCAUSAL_CLOUD_BASE_URL", "").strip()
    cloud_model = os.getenv("ECOCAUSAL_CLOUD_VISION_MODEL", os.getenv("ECOCAUSAL_CLOUD_MODEL", "")).strip()
    cloud_key = os.getenv("ECOCAUSAL_CLOUD_API_KEY", "").strip()
    if not (cloud_url and cloud_model and cloud_key):
        raise ProviderNotConfigured("Cloud image analysis is not configured. Add the Gemini API key to backend secrets.")

    payload = {
        "model": cloud_model,
        "messages": [
            {"role": "system", "content": SYSTEM_INSTRUCTIONS + "\\nAnalyze only visible evidence. Distinguish observation from inference. Never claim a species, disease, chemical identity, or diagnosis with certainty from an image alone."},
            {"role": "user", "content": [
                {"type": "text", "text": question},
                {"type": "image_url", "image_url": {"url": f"data:{media_type};base64,{encoded}"}},
            ]},
        ],
        "temperature": 0.2,
    }
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(120.0, connect=10.0)) as client:
            response = await client.post(
                f"{cloud_url.rstrip('/')}/chat/completions",
                headers={"Content-Type": "application/json", "Authorization": f"Bearer {cloud_key}"},
                json=payload,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            if isinstance(content, list):
                content = " ".join(part.get("text", "") for part in content if isinstance(part, dict))
            if not isinstance(content, str) or not content.strip():
                raise ValueError("Empty cloud vision response")
            return content.strip(), "cloud-vision"
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as exc:
        raise ProviderUnavailable("The configured cloud vision model could not process this image.") from exc
