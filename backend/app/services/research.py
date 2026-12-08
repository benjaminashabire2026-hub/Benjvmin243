"""Evidence retrieval from Europe PMC; source metadata is preserved for traceability."""
from typing import Any
import httpx

EUROPE_PMC_URL = "https://www.ebi.ac.uk/europepmc/webservices/rest/search"


async def search_literature(query: str, limit: int = 8) -> dict[str, Any]:
    if not query.strip():
        raise ValueError("A non-empty research query is required.")
    params = {
        "query": query.strip(),
        "format": "json",
        "pageSize": min(max(limit, 1), 20),
        "resultType": "core",
        "sort": "RELEVANCE",
    }
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(20.0, connect=6.0)) as client:
            response = await client.get(EUROPE_PMC_URL, params=params)
            response.raise_for_status()
            payload = response.json()
    except (httpx.HTTPError, ValueError) as exc:
        raise RuntimeError("Europe PMC literature search is temporarily unavailable.") from exc

    records = []
    for item in payload.get("resultList", {}).get("result", []):
        pmid = item.get("pmid")
        pmcid = item.get("pmcid")
        doi = item.get("doi")
        records.append({
            "title": item.get("title"),
            "authors": item.get("authorString"),
            "year": item.get("pubYear"),
            "journal": item.get("journalTitle"),
            "doi": doi,
            "pmid": pmid,
            "pmcid": pmcid,
            "source_url": (
                f"https://europepmc.org/article/MED/{pmid}" if pmid else
                f"https://europepmc.org/article/PMC/{pmcid}" if pmcid else
                f"https://doi.org/{doi}" if doi else None
            ),
            "abstract": item.get("abstractText"),
            "is_open_access": item.get("isOpenAccess") == "Y",
        })
    return {"query": query, "count": len(records), "source": "Europe PMC", "results": records}
