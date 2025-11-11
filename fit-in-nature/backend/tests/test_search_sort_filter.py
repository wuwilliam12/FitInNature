import pytest

# --- SEARCH TESTS ---

def test_global_search_requires_query(client):
    r = client.get("/api/search")
    assert r.status_code == 400
    assert "error" in r.get_json()

def test_global_search_returns_results(client):
    r = client.get("/api/search?q=zion")
    assert r.status_code == 200
    j = r.get_json()
    assert "green-spaces" in j
    # make sure at least one model has matches
    any_found = any(
        section["total_items"] > 0
        for section in j.values()
        if isinstance(section, dict)
    )
    assert any_found, "Expected search results for 'zion'"

# --- FILTER TESTS ---

def test_green_spaces_filter_by_state(client):
    r = client.get("/api/green-spaces?states=ut")
    assert r.status_code == 200
    items = r.get_json()["items"]
    assert all("UT" in (i["state"] or "") for i in items)

def test_activity_events_filter_by_type(client):
    r = client.get("/api/activities-events?types=education")
    assert r.status_code == 200
    j = r.get_json()
    for item in j["items"]:
        assert "education" in item["type"].lower()

def test_visitor_centers_filter_by_amenities(client):
    r = client.get("/api/visitor-centers?amenities=parking")
    assert r.status_code == 200
    j = r.get_json()
    for item in j["items"]:
        assert "parking" in (item["amenities"] or "").lower()