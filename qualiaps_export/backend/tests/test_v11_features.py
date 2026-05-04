"""QualiAPS V1.1 backend tests: attachments, audits, kpis, revues, notifications."""
import os
import base64
from datetime import date, timedelta
import pytest
import requests

BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def late_action_id(client):
    """Create an action with a plan d'action whose delai is in the past, no Fait suivi."""
    payload = {
        "partie1": {"fiche_numero": "TEST_LATE-001", "processus": "P4 Production", "date": "2024-01-01"},
        "partie5": {
            "actions": [
                {"numero": "1", "action": "Action en retard", "responsable": "Tester",
                 "delai": "01/01/2024", "revue": "OUI", "ressources": "", "criteres_effectivite": ""}
            ]
        },
    }
    r = client.post(f"{API}/actions", json=payload)
    assert r.status_code == 200, r.text
    aid = r.json()["id"]
    yield aid
    client.delete(f"{API}/actions/{aid}")


# ---------- ATTACHMENTS ----------
class TestAttachments:
    def test_add_get_delete_attachment(self, client, late_action_id):
        b64 = base64.b64encode(b"hello qualiaps").decode()
        # Add
        r = client.post(f"{API}/actions/{late_action_id}/attachments",
                        json={"filename": "preuve.txt", "content_type": "text/plain",
                              "data": b64, "size": 14})
        assert r.status_code == 200, r.text
        att = r.json()
        assert att["filename"] == "preuve.txt"
        assert att["data"] == b64
        assert att["size"] == 14
        assert "id" in att
        att_id = att["id"]

        # Verify persistence on action document
        a = client.get(f"{API}/actions/{late_action_id}").json()
        assert any(x["id"] == att_id for x in a.get("attachments", []))

        # Get attachment
        r2 = client.get(f"{API}/actions/{late_action_id}/attachments/{att_id}")
        assert r2.status_code == 200
        assert r2.json()["data"] == b64

        # Delete
        r3 = client.delete(f"{API}/actions/{late_action_id}/attachments/{att_id}")
        assert r3.status_code == 200
        assert r3.json()["deleted"] is True

        # Verify removed
        r4 = client.get(f"{API}/actions/{late_action_id}/attachments/{att_id}")
        assert r4.status_code == 404

    def test_attachment_404_action(self, client):
        r = client.post(f"{API}/actions/no-such-action/attachments",
                        json={"filename": "x", "data": "", "size": 0})
        assert r.status_code == 404


# ---------- NOTIFICATIONS ----------
class TestNotifications:
    def test_notifications_lists_late_action(self, client, late_action_id):
        r = client.get(f"{API}/notifications")
        assert r.status_code == 200
        d = r.json()
        assert "count" in d and "items" in d
        match = [n for n in d["items"] if n["action_id"] == late_action_id]
        assert len(match) == 1
        n = match[0]
        for key in ("action_id", "fiche_numero", "numero", "action", "responsable", "delai", "retard_jours"):
            assert key in n
        assert n["fiche_numero"] == "TEST_LATE-001"
        assert n["delai"] == "01/01/2024"
        assert n["retard_jours"] > 0

    def test_notifications_excludes_fait(self, client):
        # Create another late action then mark suivi as Fait → must not appear
        payload = {
            "partie1": {"fiche_numero": "TEST_FAIT-001"},
            "partie5": {"actions": [{"numero": "1", "action": "X", "delai": "02/01/2024",
                                      "revue": "OUI", "responsable": "", "ressources": "",
                                      "criteres_effectivite": ""}]},
            "partie6": {"suivis": [{"numero": "1", "action": "X", "etat_realisation": "Fait", "commentaire": ""}]},
        }
        r = client.post(f"{API}/actions", json=payload)
        aid = r.json()["id"]
        try:
            n = client.get(f"{API}/notifications").json()
            assert not any(x["action_id"] == aid for x in n["items"]), "Fait actions must be excluded"
        finally:
            client.delete(f"{API}/actions/{aid}")


# ---------- AUDITS ----------
class TestAudits:
    @pytest.fixture
    def audit_id(self, client):
        payload = {"kind": "rapport", "titre": "TEST_Audit_Rapport", "date": "2026-02-15",
                   "auditeur": "Jean", "audite": "Atelier", "processus": "P4 Production",
                   "type_audit": "interne", "statut": "Réalisé",
                   "contenu": {"constats": "C1", "recommandations": "R1", "score": 8}}
        r = client.post(f"{API}/audits", json=payload)
        assert r.status_code == 200
        aid = r.json()["id"]
        yield aid
        client.delete(f"{API}/audits/{aid}")

    def test_create_and_filter_by_kind(self, client, audit_id):
        r = client.get(f"{API}/audits", params={"kind": "rapport"})
        assert r.status_code == 200
        items = r.json()
        assert any(a["id"] == audit_id for a in items)
        assert all(a["kind"] == "rapport" for a in items)

    def test_update_audit(self, client, audit_id):
        cur = [a for a in client.get(f"{API}/audits").json() if a["id"] == audit_id][0]
        cur["statut"] = "Clôturé"
        cur["contenu"]["score"] = 9
        r = client.put(f"{API}/audits/{audit_id}", json=cur)
        assert r.status_code == 200
        assert r.json()["statut"] == "Clôturé"
        assert r.json()["contenu"]["score"] == 9

    def test_audits_no_objectid(self, client, audit_id):
        items = client.get(f"{API}/audits").json()
        assert all("_id" not in a for a in items)

    def test_evaluation_audit_create(self, client):
        payload = {"kind": "evaluation", "titre": "TEST_eval_auditeur", "date": "2026-02-01",
                   "auditeur": "Jean", "contenu": {"competence": 9, "professionnalisme": 8,
                                                    "ponctualite": 10, "communication": 7}}
        r = client.post(f"{API}/audits", json=payload)
        assert r.status_code == 200
        aid = r.json()["id"]
        try:
            r2 = client.get(f"{API}/audits", params={"kind": "evaluation"})
            assert any(a["id"] == aid for a in r2.json())
        finally:
            client.delete(f"{API}/audits/{aid}")


# ---------- KPI ----------
class TestKPI:
    def test_processus_list(self, client):
        r = client.get(f"{API}/kpis/processus")
        assert r.status_code == 200
        procs = r.json()
        assert len(procs) == 8
        assert "P4 Production" in procs

    def test_seed_idempotent(self, client):
        r1 = client.post(f"{API}/kpis/seed")
        assert r1.status_code == 200
        r2 = client.post(f"{API}/kpis/seed")
        assert r2.status_code == 200
        assert "Déjà initialisé" in r2.json().get("message", "")
        # at least 12 KPIs
        kpis = client.get(f"{API}/kpis").json()
        assert len(kpis) >= 12

    def test_filter_by_processus(self, client):
        r = client.get(f"{API}/kpis", params={"processus": "P4 Production"})
        assert r.status_code == 200
        items = r.json()
        assert len(items) >= 1
        assert all(k["processus"] == "P4 Production" for k in items)

    def test_kpi_crud_with_monthly_values(self, client):
        # Create
        r = client.post(f"{API}/kpis", json={"processus": "P7 RH", "nom": "TEST_KPI",
                                              "unite": "%", "cible": 80, "sens": "max"})
        assert r.status_code == 200
        k = r.json()
        kid = k["id"]
        # Update with monthly values
        k["valeurs"] = {"2026-01": 75.5, "2026-02": 82.0}
        r2 = client.put(f"{API}/kpis/{kid}", json=k)
        assert r2.status_code == 200
        assert r2.json()["valeurs"]["2026-02"] == 82.0
        # GET and check persistence
        items = client.get(f"{API}/kpis").json()
        got = next(x for x in items if x["id"] == kid)
        assert got["valeurs"]["2026-01"] == 75.5
        # Delete
        r3 = client.delete(f"{API}/kpis/{kid}")
        assert r3.status_code == 200

    def test_kpi_stats(self, client):
        r = client.get(f"{API}/kpis/stats")
        assert r.status_code == 200
        d = r.json()
        assert "by_processus" in d and "total" in d
        # by_processus should aggregate seeded KPIs
        for proc, info in d["by_processus"].items():
            assert "count" in info and "ok" in info and "latest" in info


# ---------- REVUES ----------
class TestRevues:
    def test_revue_crud(self, client):
        payload = {"date": "2026-02-20", "participants": "Gérant, RMQ",
                   "ordre_du_jour": "Bilan KPIs", "decisions": "Plan Q2 validé"}
        r = client.post(f"{API}/revues", json=payload)
        assert r.status_code == 200
        rid = r.json()["id"]
        # List
        items = client.get(f"{API}/revues").json()
        assert any(x["id"] == rid for x in items)
        match = next(x for x in items if x["id"] == rid)
        assert match["participants"] == "Gérant, RMQ"
        assert "_id" not in match
        # Delete
        r3 = client.delete(f"{API}/revues/{rid}")
        assert r3.status_code == 200
        assert r3.json()["deleted"] == 1
