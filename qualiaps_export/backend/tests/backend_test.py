"""QualiAPS backend API tests."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://aps-qse-manager.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- Root & roles ----------
def test_root(client):
    r = client.get(f"{API}/")
    assert r.status_code == 200
    d = r.json()
    assert d["app"] == "QualiAPS"


def test_roles(client):
    r = client.get(f"{API}/roles")
    assert r.status_code == 200
    roles = r.json()
    assert isinstance(roles, list) and len(roles) == 25
    assert "Gérant" in roles and "RMQ" in roles


# ---------- Documents ----------
def test_documents_seed(client):
    r = client.post(f"{API}/documents/seed")
    assert r.status_code == 200
    assert "count" in r.json()


def test_documents_list(client):
    r = client.get(f"{API}/documents")
    assert r.status_code == 200
    docs = r.json()
    assert len(docs) >= 20
    assert isinstance(docs[0]["droits_acces"], dict)
    assert "_id" not in docs[0]


def test_documents_stats(client):
    r = client.get(f"{API}/documents/stats")
    assert r.status_code == 200
    d = r.json()
    assert "total" in d and "by_nature" in d and "maturite_rate" in d
    assert d["total"] >= 20


def test_document_crud(client):
    payload = {"code": "TEST_DOC", "designation": "Test Doc", "version": "V1", "date_edition": "2026", "nature": "Document"}
    r = client.post(f"{API}/documents", json=payload)
    assert r.status_code == 200
    did = r.json()["id"]
    # update (cycle access codes)
    upd = r.json()
    upd["droits_acces"] = {"Gérant": "X"}
    r2 = client.put(f"{API}/documents/{did}", json=upd)
    assert r2.status_code == 200
    assert r2.json()["droits_acces"]["Gérant"] == "X"
    r3 = client.delete(f"{API}/documents/{did}")
    assert r3.status_code == 200
    assert r3.json()["deleted"] == 1


# ---------- Actions ----------
@pytest.fixture(scope="module")
def action_id(client):
    # minimal payload - backend should fill defaults
    r = client.post(f"{API}/actions", json={"partie1": {"fiche_numero": "TEST_FA-001", "processus": "Production", "date": "2026-01-15"}})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["statut_global"] == "En cours"
    assert d["archived"] is False
    assert "id" in d
    return d["id"]


def test_action_created(action_id):
    assert action_id


def test_actions_list(client, action_id):
    r = client.get(f"{API}/actions")
    assert r.status_code == 200
    items = r.json()
    assert any(a["id"] == action_id for a in items)
    assert "_id" not in items[0]


def test_actions_get(client, action_id):
    r = client.get(f"{API}/actions/{action_id}")
    assert r.status_code == 200
    assert r.json()["partie1"]["fiche_numero"] == "TEST_FA-001"


def test_actions_update_with_partie5(client, action_id):
    cur = client.get(f"{API}/actions/{action_id}").json()
    cur["partie5"]["actions"] = [{"numero": "1", "action": "Check machine", "responsable": "Jean", "delai": "2026-02-01", "revue": "OUI", "ressources": "", "criteres_effectivite": "OK"}]
    r = client.put(f"{API}/actions/{action_id}", json=cur)
    assert r.status_code == 200
    assert len(r.json()["partie5"]["actions"]) == 1
    # verify persistence
    g = client.get(f"{API}/actions/{action_id}").json()
    assert g["partie5"]["actions"][0]["action"] == "Check machine"


def test_suivi_aggregates(client, action_id):
    r = client.get(f"{API}/suivi")
    assert r.status_code == 200
    rows = r.json()
    match = [x for x in rows if x["action_id"] == action_id]
    assert len(match) >= 1
    assert match[0]["fiche_numero"] == "TEST_FA-001"
    assert match[0]["numero"] == "1"
    assert match[0]["responsable"] == "Jean"


def test_actions_stats(client):
    r = client.get(f"{API}/actions/stats")
    assert r.status_code == 200
    d = r.json()
    for k in ["total", "closed", "in_progress", "late", "abandoned", "closure_rate", "by_status", "by_processus", "by_type", "by_responsable", "efficacite"]:
        assert k in d


def test_actions_archive(client, action_id):
    r = client.post(f"{API}/actions/{action_id}/archive")
    assert r.status_code == 200
    g = client.get(f"{API}/actions/{action_id}").json()
    assert g["archived"] is True


def test_actions_delete(client, action_id):
    r = client.delete(f"{API}/actions/{action_id}")
    assert r.status_code == 200
    g = client.get(f"{API}/actions/{action_id}")
    assert g.status_code == 404


def test_actions_404(client):
    r = client.get(f"{API}/actions/nonexistent-id")
    assert r.status_code == 404
