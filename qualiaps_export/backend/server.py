from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ================= MODELS =================

class Partie1(BaseModel):
    fiche_numero: str = ""
    detecte_par: str = ""
    type_action: str = "Action corrective"   # Action corrective / preventive / amelioration
    objet: str = "Processus"
    suite_a: str = ""
    date: str = ""
    processus: str = ""
    nature: str = ""
    exigence: str = ""
    defaillance: str = ""
    preuve: str = ""
    risques: str = ""
    raison_classement: str = ""
    sites: str = ""

class MesureImmediate(BaseModel):
    action: str = ""
    responsable: str = ""
    date: str = ""
    efficacite: str = ""

class Partie2(BaseModel):
    necessite_action_immediate: bool = False
    mesures: List[MesureImmediate] = []
    derogation_client: bool = False
    derogation_date: str = ""
    derogation_visa: str = ""

class Partie3(BaseModel):
    probleme_similaire_historique: str = ""
    probleme_similaire_possible: str = ""
    risque_opportunite_identifie: str = ""
    moyen_maitrise: str = ""
    correction_suffisante: str = ""
    bdd_ro_actualise: bool = False

class Partie4(BaseModel):
    causes_racines: str = ""

class PlanActionRow(BaseModel):
    numero: str = ""
    action: str = ""
    revue: str = "OUI"
    responsable: str = ""
    ressources: str = ""
    delai: str = ""
    criteres_effectivite: str = ""

class Partie5(BaseModel):
    actions: List[PlanActionRow] = []
    critere_efficacite_ensemble: str = ""
    objectif_amelioration: str = ""
    valeur_cible: str = ""
    mode_calcul: str = ""
    delais: str = ""
    responsable_efficacite: str = ""
    approbation_date: str = ""
    approbation_visa: str = ""

class SuiviRow(BaseModel):
    numero: str = ""
    action: str = ""
    etat_realisation: str = ""  # En cours / Fait / Abandonnée / En retard
    commentaire: str = ""

class Partie6(BaseModel):
    date_suivi: str = ""
    suivis: List[SuiviRow] = []
    commentaire_auditeur: str = ""

class Partie7(BaseModel):
    critere_combinaison: str = ""
    date_evaluation: str = ""
    valeur_enregistree: str = ""
    decision_motivee: str = ""

class RetourRow(BaseModel):
    action: str
    valide: bool = False
    decision: str = ""
    responsable: str = ""

class Partie8(BaseModel):
    retours: List[RetourRow] = []
    cloturee_date: str = ""
    cloturee_visa: str = ""

class Attachment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    content_type: str = ""
    size: int = 0
    data: str = ""  # base64
    uploaded_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class Action(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    partie1: Partie1 = Field(default_factory=Partie1)
    partie2: Partie2 = Field(default_factory=Partie2)
    partie3: Partie3 = Field(default_factory=Partie3)
    partie4: Partie4 = Field(default_factory=Partie4)
    partie5: Partie5 = Field(default_factory=Partie5)
    partie6: Partie6 = Field(default_factory=Partie6)
    partie7: Partie7 = Field(default_factory=Partie7)
    partie8: Partie8 = Field(default_factory=Partie8)
    attachments: List[Attachment] = []
    statut_global: str = "En cours"  # En cours / Clôturée / Abandonnée / En retard
    archived: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class DocumentItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    code: str = ""
    designation: str = ""
    version: str = ""
    date_edition: str = ""
    nature: str = "Document"  # Document / Enregistrement
    emplacement: str = ""
    preuve_mise_service: str = ""
    duree_conservation: str = ""
    duree_archivage: str = ""
    obs: str = ""
    droits_acces: Dict[str, str] = Field(default_factory=dict)  # role -> A/X/L/PQ/""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


ROLES = [
    "Gérant", "Responsable commercial", "Responsable technique", "Responsable production",
    "RMQ", "Chef d'équipe", "Ingénieur méthodes responsable", "Ingénieur méthodes",
    "Fraiseur CN", "Fraiseur", "Tourneur CN", "Tourneur", "Ajusteur",
    "Ouvrier Polyvalent", "Apprenti", "Opérateur jet d'eau", "Magasinier",
    "Assistante principale", "Assistante commerciale", "Comptable",
    "Technico-commercial", "Démarcheur-chauffeur", "Contrôleur qualité",
    "Tailleur-ajusteur", "Gardien"
]


# ================= ROUTES =================

@api_router.get("/")
async def root():
    return {"app": "QualiAPS", "version": "1.0", "status": "ok"}

@api_router.get("/roles", response_model=List[str])
async def get_roles():
    return ROLES

# ---------- ACTIONS ----------
@api_router.post("/actions", response_model=Action)
async def create_action(action: Action):
    doc = action.model_dump()
    await db.actions.insert_one(doc)
    return action

@api_router.get("/actions", response_model=List[Action])
async def list_actions(archived: Optional[bool] = None):
    q: Dict[str, Any] = {}
    if archived is not None:
        q["archived"] = archived
    items = await db.actions.find(q, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return items

@api_router.get("/actions/stats")
async def actions_stats():
    items = await db.actions.find({}, {"_id": 0}).to_list(5000)
    total = len(items)
    by_status: Dict[str, int] = {}
    by_processus: Dict[str, int] = {}
    by_type: Dict[str, int] = {}
    by_responsable: Dict[str, int] = {}
    efficacite_counts = {"Efficace": 0, "Non efficace": 0, "Non évaluée": 0}
    now = datetime.now(timezone.utc)
    late = 0
    closed = 0
    in_progress = 0
    abandoned = 0
    for a in items:
        s = a.get("statut_global", "En cours")
        by_status[s] = by_status.get(s, 0) + 1
        if s == "Clôturée": closed += 1
        elif s == "Abandonnée": abandoned += 1
        elif s == "En retard": late += 1
        else: in_progress += 1
        p = (a.get("partie1") or {}).get("processus") or "Non défini"
        by_processus[p] = by_processus.get(p, 0) + 1
        t = (a.get("partie1") or {}).get("type_action") or "Non défini"
        by_type[t] = by_type.get(t, 0) + 1
        for plan in (a.get("partie5") or {}).get("actions", []) or []:
            resp = plan.get("responsable") or "Non assigné"
            by_responsable[resp] = by_responsable.get(resp, 0) + 1
        dec = (a.get("partie7") or {}).get("decision_motivee") or ""
        if "Efficace" in dec and "Non" not in dec:
            efficacite_counts["Efficace"] += 1
        elif "Non" in dec:
            efficacite_counts["Non efficace"] += 1
        else:
            efficacite_counts["Non évaluée"] += 1
    return {
        "total": total,
        "closed": closed,
        "in_progress": in_progress,
        "late": late,
        "abandoned": abandoned,
        "closure_rate": round((closed / total) * 100, 1) if total else 0,
        "by_status": by_status,
        "by_processus": by_processus,
        "by_type": by_type,
        "by_responsable": by_responsable,
        "efficacite": efficacite_counts,
    }

@api_router.get("/actions/{action_id}", response_model=Action)
async def get_action(action_id: str):
    item = await db.actions.find_one({"id": action_id}, {"_id": 0})
    if not item:
        raise HTTPException(404, "Action introuvable")
    return item

@api_router.put("/actions/{action_id}", response_model=Action)
async def update_action(action_id: str, action: Action):
    action.id = action_id
    action.updated_at = datetime.now(timezone.utc).isoformat()
    doc = action.model_dump()
    result = await db.actions.replace_one({"id": action_id}, doc)
    if result.matched_count == 0:
        raise HTTPException(404, "Action introuvable")
    return action

@api_router.delete("/actions/{action_id}")
async def delete_action(action_id: str):
    r = await db.actions.delete_one({"id": action_id})
    return {"deleted": r.deleted_count}

@api_router.post("/actions/{action_id}/archive")
async def archive_action(action_id: str):
    r = await db.actions.update_one({"id": action_id}, {"$set": {"archived": True, "updated_at": datetime.now(timezone.utc).isoformat()}})
    if r.matched_count == 0:
        raise HTTPException(404, "Action introuvable")
    return {"archived": True}

# ---------- ATTACHMENTS ----------
class AttachmentUpload(BaseModel):
    filename: str
    content_type: str = ""
    data: str  # base64
    size: int = 0

@api_router.post("/actions/{action_id}/attachments", response_model=Attachment)
async def add_attachment(action_id: str, up: AttachmentUpload):
    action = await db.actions.find_one({"id": action_id}, {"_id": 0})
    if not action:
        raise HTTPException(404, "Action introuvable")
    att = Attachment(filename=up.filename, content_type=up.content_type, data=up.data, size=up.size)
    attachments = action.get("attachments", []) or []
    attachments.append(att.model_dump())
    await db.actions.update_one({"id": action_id}, {"$set": {"attachments": attachments, "updated_at": datetime.now(timezone.utc).isoformat()}})
    return att

@api_router.get("/actions/{action_id}/attachments/{att_id}")
async def get_attachment(action_id: str, att_id: str):
    action = await db.actions.find_one({"id": action_id}, {"_id": 0})
    if not action:
        raise HTTPException(404)
    for a in action.get("attachments", []) or []:
        if a.get("id") == att_id:
            return a
    raise HTTPException(404, "Pièce jointe introuvable")

@api_router.delete("/actions/{action_id}/attachments/{att_id}")
async def delete_attachment(action_id: str, att_id: str):
    action = await db.actions.find_one({"id": action_id}, {"_id": 0})
    if not action:
        raise HTTPException(404)
    attachments = [a for a in (action.get("attachments", []) or []) if a.get("id") != att_id]
    await db.actions.update_one({"id": action_id}, {"$set": {"attachments": attachments}})
    return {"deleted": True}

# ---------- SUIVI (derived from actions) ----------
@api_router.get("/suivi")
async def get_suivi():
    """Aggregate the plan d'action rows from all actions into a flat suivi table."""
    items = await db.actions.find({}, {"_id": 0}).to_list(5000)
    rows = []
    for a in items:
        fiche = (a.get("partie1") or {}).get("fiche_numero") or a.get("id", "")[:8]
        plan = (a.get("partie5") or {}).get("actions", []) or []
        suivis = {s.get("numero", ""): s for s in (a.get("partie6") or {}).get("suivis", []) or []}
        for p in plan:
            s = suivis.get(p.get("numero", ""), {})
            rows.append({
                "action_id": a.get("id"),
                "fiche_numero": fiche,
                "numero": p.get("numero", ""),
                "action": p.get("action", ""),
                "responsable": p.get("responsable", ""),
                "ressources": p.get("ressources", ""),
                "delai": p.get("delai", ""),
                "criteres_effectivite": p.get("criteres_effectivite", ""),
                "etat_realisation": s.get("etat_realisation", "En cours"),
                "commentaire": s.get("commentaire", ""),
                "statut_global": a.get("statut_global", "En cours"),
                "processus": (a.get("partie1") or {}).get("processus", ""),
                "type_action": (a.get("partie1") or {}).get("type_action", ""),
                "date": (a.get("partie1") or {}).get("date", ""),
            })
    return rows

# ---------- DOCUMENTS ----------
@api_router.post("/documents", response_model=DocumentItem)
async def create_document(doc: DocumentItem):
    await db.documents.insert_one(doc.model_dump())
    return doc

@api_router.get("/documents", response_model=List[DocumentItem])
async def list_documents():
    items = await db.documents.find({}, {"_id": 0}).sort("code", 1).to_list(5000)
    return items

@api_router.put("/documents/{doc_id}", response_model=DocumentItem)
async def update_document(doc_id: str, doc: DocumentItem):
    doc.id = doc_id
    result = await db.documents.replace_one({"id": doc_id}, doc.model_dump())
    if result.matched_count == 0:
        raise HTTPException(404, "Document introuvable")
    return doc

@api_router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str):
    r = await db.documents.delete_one({"id": doc_id})
    return {"deleted": r.deleted_count}

@api_router.post("/documents/seed")
async def seed_documents():
    """Seed documents from the APS matrix if empty."""
    existing = await db.documents.count_documents({})
    if existing > 0:
        return {"message": "Déjà initialisé", "count": existing}
    seed = [
        ("MQ", "MANUEL QUALITE", "V06", "03/02/2025", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PQ", "POLITIQUE QUALITE", "V02", "2025", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PRO-01", "PROCEDURE DE MAITRISE DES DOCUMENTS", "V04", "2024", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PRO-02", "PROCEDURE DE MAITRISE DU PRODUIT NON-CONFORME", "V05", "2024", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PRO-03", "PROCEDURE D'ACTIONS CORRECTIVES", "V04", "2024", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PRO-04", "PROCEDURE DE MAITRISE DES PLANS", "V03", "2024", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PRO-05", "PROCEDURE DE MAITRISE DES ESM", "V06", "2024", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PRO-06", "PROCEDURE D'ACHAT", "V02", "2024", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("PRO-07", "PROCEDURE D'AUDIT INTERNE", "V01", "2024", "Document", "REGISTRE DE PLANIFICATION", "Tant que version en vigueur", "A VIE", "A VIE"),
        ("IMP-01", "FICHE DE CONTRÔLE OF", "V05", "2024", "Enregistrement", "REGISTRE DE PLANIFICATION", "E", "IMP-02", "A VIE"),
        ("IMP-02", "REGISTRE DE PLANIFICATION", "V01", "2024", "Enregistrement", "Chez RMQ", "E", "CTXT", "A VIE"),
        ("IMP-03", "MATRICE DOCS/ENRS/DROITS D'ACCES", "V01", "2024", "Document", "RMQ", "E", "A VIE", "A VIE"),
        ("IMP-04", "TABLEAU DE SUIVI DES OBJECTIFS QUALITE", "V01", "2024", "Enregistrement", "Chez RMQ", "E", "CTXT", "A VIE"),
        ("IMP-05", "FICHE D'AMELIORATION", "V02", "2024", "Enregistrement", "Chez RMQ", "E", "IMP-02", "A VIE"),
        ("IMP-10", "QUESTIONNAIRE DE SATISFACTION CLIENT", "V01", "2024", "Enregistrement", "Commercial", "E", "IMP-02", "A VIE"),
        ("IMP-11", "SUIVI DE SATISFACTION CLIENT", "V01", "2024", "Enregistrement", "Chez RMQ", "E", "CTXT", "A VIE"),
        ("IMP-12", "TABLEAU DE TRAITEMENT DE RECLAMATION CLIENT", "V01", "2024", "Enregistrement", "Chez RMQ", "E", "CTXT", "A VIE"),
        ("IMP-13", "ETAT DE SUIVI DES ACTIONS", "V02", "2024", "Enregistrement", "Chez RMQ", "E", "A VIE", "A VIE"),
        ("IMP-19", "PLAN DE FORMATION", "V06", "2024", "Enregistrement", "RH", "E", "ANNEE", "A VIE"),
        ("IMP-35", "FICHE DE POSTE", "V01", "2024", "Document", "RH", "Tant que version en vigueur", "A VIE", "A VIE"),
    ]
    docs = []
    for (code, desig, ver, date_ed, nat, empl, preuve, dc, da) in seed:
        d = DocumentItem(
            code=code, designation=desig, version=ver, date_edition=date_ed,
            nature=nat, emplacement=empl, preuve_mise_service=preuve,
            duree_conservation=dc, duree_archivage=da,
            droits_acces={r: ("A" if r in ["Gérant", "RMQ"] else ("X" if r in ["Responsable commercial", "Responsable technique", "Responsable production", "Chef d'équipe"] else "L")) for r in ROLES}
        )
        docs.append(d.model_dump())
    await db.documents.insert_many(docs)
    return {"message": "Initialisé", "count": len(docs)}

@api_router.get("/documents/stats")
async def documents_stats():
    items = await db.documents.find({}, {"_id": 0}).to_list(5000)
    total = len(items)
    by_nature: Dict[str, int] = {}
    for d in items:
        n = d.get("nature", "Autre")
        by_nature[n] = by_nature.get(n, 0) + 1
    # maturité : % docs ayant version + date
    mature = sum(1 for d in items if d.get("version") and d.get("date_edition"))
    return {
        "total": total,
        "by_nature": by_nature,
        "maturite_rate": round((mature / total) * 100, 1) if total else 0,
    }


# ---------- AUDITS ----------
class Audit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    kind: str  # "planning" | "programme" | "rapport" | "evaluation"
    titre: str = ""
    date: str = ""
    auditeur: str = ""
    audite: str = ""
    processus: str = ""
    type_audit: str = ""  # interne / externe / tierce partie
    statut: str = "Planifié"
    contenu: Dict[str, Any] = Field(default_factory=dict)  # constats, recommandations, note, critères
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

@api_router.post("/audits", response_model=Audit)
async def create_audit(a: Audit):
    await db.audits.insert_one(a.model_dump())
    return a

@api_router.get("/audits", response_model=List[Audit])
async def list_audits(kind: Optional[str] = None):
    q: Dict[str, Any] = {}
    if kind: q["kind"] = kind
    return await db.audits.find(q, {"_id": 0}).sort("date", -1).to_list(2000)

@api_router.put("/audits/{aid}", response_model=Audit)
async def update_audit(aid: str, a: Audit):
    a.id = aid
    r = await db.audits.replace_one({"id": aid}, a.model_dump())
    if r.matched_count == 0: raise HTTPException(404)
    return a

@api_router.delete("/audits/{aid}")
async def delete_audit(aid: str):
    r = await db.audits.delete_one({"id": aid})
    return {"deleted": r.deleted_count}

# ---------- INDICATEURS / KPI ----------
PROCESSUS = ["P1 Entreprise", "P2 Management", "P3 Technico-commercial", "P4 Production", "P5 Achat", "P6 Maintenance", "P7 RH", "PP Métrologie"]

class KPI(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    processus: str
    nom: str
    unite: str = ""
    cible: float = 0
    mode_calcul: str = ""
    sens: str = "max"  # max (plus c'est haut mieux) ou min
    valeurs: Dict[str, float] = Field(default_factory=dict)  # "2026-01": 92.5
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

@api_router.post("/kpis", response_model=KPI)
async def create_kpi(k: KPI):
    await db.kpis.insert_one(k.model_dump())
    return k

@api_router.get("/kpis", response_model=List[KPI])
async def list_kpis(processus: Optional[str] = None):
    q: Dict[str, Any] = {}
    if processus: q["processus"] = processus
    return await db.kpis.find(q, {"_id": 0}).sort("processus", 1).to_list(500)

@api_router.get("/kpis/processus")
async def list_processus():
    return PROCESSUS

@api_router.put("/kpis/{kid}", response_model=KPI)
async def update_kpi(kid: str, k: KPI):
    k.id = kid
    r = await db.kpis.replace_one({"id": kid}, k.model_dump())
    if r.matched_count == 0: raise HTTPException(404)
    return k

@api_router.delete("/kpis/{kid}")
async def delete_kpi(kid: str):
    r = await db.kpis.delete_one({"id": kid})
    return {"deleted": r.deleted_count}

@api_router.post("/kpis/seed")
async def seed_kpis():
    if await db.kpis.count_documents({}) > 0:
        return {"message": "Déjà initialisé"}
    seeds = [
        ("P3 Technico-commercial", "Taux de satisfaction client", "%", 90, "max"),
        ("P3 Technico-commercial", "Taux de réclamations", "%", 5, "min"),
        ("P4 Production", "Taux de rebut", "%", 3, "min"),
        ("P4 Production", "Respect délai de livraison", "%", 95, "max"),
        ("P5 Achat", "Taux de fournisseurs qualifiés", "%", 90, "max"),
        ("P5 Achat", "Délai moyen d'approvisionnement", "jours", 15, "min"),
        ("P6 Maintenance", "Taux de disponibilité machines", "%", 90, "max"),
        ("P7 RH", "Taux de formation réalisé", "%", 80, "max"),
        ("P7 RH", "Taux d'absentéisme", "%", 5, "min"),
        ("P2 Management", "Taux de clôture des actions", "%", 85, "max"),
        ("PP Métrologie", "Taux d'ESM vérifiés à temps", "%", 95, "max"),
        ("P1 Entreprise", "Chiffre d'affaires", "kDA", 0, "max"),
    ]
    docs = [KPI(processus=p, nom=n, unite=u, cible=c, sens=s).model_dump() for (p, n, u, c, s) in seeds]
    await db.kpis.insert_many(docs)
    return {"count": len(docs)}

@api_router.get("/kpis/stats")
async def kpis_stats():
    items = await db.kpis.find({}, {"_id": 0}).to_list(500)
    by_proc: Dict[str, Dict[str, Any]] = {}
    for k in items:
        p = k.get("processus", "—")
        vals = list((k.get("valeurs") or {}).values())
        latest = vals[-1] if vals else None
        cible = k.get("cible", 0)
        sens = k.get("sens", "max")
        ok = (latest is not None) and ((latest >= cible) if sens == "max" else (latest <= cible))
        by_proc.setdefault(p, {"count": 0, "ok": 0, "latest": []})
        by_proc[p]["count"] += 1
        if ok: by_proc[p]["ok"] += 1
        if latest is not None:
            by_proc[p]["latest"].append({"nom": k.get("nom"), "valeur": latest, "cible": cible, "unite": k.get("unite"), "ok": ok})
    return {"by_processus": by_proc, "total": len(items)}

# ---------- REVUE DE DIRECTION ----------
class RevueDirection(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str = ""
    participants: str = ""
    ordre_du_jour: str = ""
    decisions: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

@api_router.post("/revues", response_model=RevueDirection)
async def create_revue(r: RevueDirection):
    await db.revues.insert_one(r.model_dump())
    return r

@api_router.get("/revues", response_model=List[RevueDirection])
async def list_revues():
    return await db.revues.find({}, {"_id": 0}).sort("date", -1).to_list(200)

@api_router.delete("/revues/{rid}")
async def delete_revue(rid: str):
    r = await db.revues.delete_one({"id": rid})
    return {"deleted": r.deleted_count}

# ---------- NOTIFICATIONS (derived: late actions) ----------
@api_router.get("/notifications")
async def get_notifications():
    """Retourne les actions en retard (délai dépassé et pas Fait/Abandonnée)."""
    items = await db.actions.find({}, {"_id": 0}).to_list(5000)
    today = datetime.now(timezone.utc).date()
    notifs = []
    for a in items:
        for p in (a.get("partie5") or {}).get("actions", []) or []:
            delai = p.get("delai", "")
            suivis = {s.get("numero"): s for s in (a.get("partie6") or {}).get("suivis", []) or []}
            etat = (suivis.get(p.get("numero"), {}) or {}).get("etat_realisation", "En cours")
            if etat in ("Fait", "Abandonnée"): continue
            # Parse delai "JJ/MM/AAAA"
            try:
                parts = delai.split("/")
                if len(parts) == 3:
                    d = datetime(int(parts[2]), int(parts[1]), int(parts[0])).date()
                    if d < today:
                        notifs.append({
                            "action_id": a.get("id"),
                            "fiche_numero": (a.get("partie1") or {}).get("fiche_numero", ""),
                            "numero": p.get("numero"),
                            "action": p.get("action", ""),
                            "responsable": p.get("responsable", ""),
                            "delai": delai,
                            "retard_jours": (today - d).days,
                        })
            except Exception:
                pass
    notifs.sort(key=lambda n: n["retard_jours"], reverse=True)
    return {"count": len(notifs), "items": notifs}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
