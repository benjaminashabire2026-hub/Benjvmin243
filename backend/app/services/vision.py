"""Image analysis through a separately configured local Ollama vision model."""
import base64
import os
import httpx

from app.services.llm import SYSTEM_INSTRUCTIONS, ProviderNotConfigured, ProviderUnavailable


async def analyze_image(image_bytes: bytes, media_type: str, question: str) -> str:
    base_url = os.getenv("ECOCAUSAL_LOCAL_BASE_URL", "").strip()
    model = os.getenv("ECOCAUSAL_VISION_MODEL", "").strip()
    if not base_url or not model:
        raise ProviderNotConfigured(
            "Image analysis is not configured. Set ECOCAUSAL_VISION_MODEL to a local vision model such as moondream."
        )
    encoded = base64.b64encode(image_bytes).decode("ascii")
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": SYSTEM_INSTRUCTIONS + "\nAnalyze only visible evidence. Do not claim species, disease, chemical identity, or diagnosis with certainty from an image alone."},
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
            return content.strip()
    except httpx.HTTPError as exc:
        raise ProviderUnavailable("The local vision model could not process this image.") from exc
    except (KeyError, IndexError, TypeError, ValueError) as exc:
        raise ProviderUnavailable("The vision model returned an invalid response.") from exc
