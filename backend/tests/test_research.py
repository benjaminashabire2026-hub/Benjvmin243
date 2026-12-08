from app.services.research import EUROPE_PMC_URL


def test_research_endpoint_is_europe_pmc_backed():
    assert EUROPE_PMC_URL.startswith("https://www.ebi.ac.uk/")
