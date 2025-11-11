import pytest

# --- SEARCH TESTS ---

def test_global_search_requires_query(client):
    r = client.get("/api/search")
    assert r.status_code == 400
    assert "error" in r.get_json()