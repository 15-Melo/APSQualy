# QualiAPS

**Outil de management QSE** pour APS Consulting — conforme ISO 9001:2015.

## Modules
- 📊 **Tableau de bord** QSE avec KPI + charts (pie/bar/radar)
- 📋 **Actions d'Amélioration** (IMP-05) : formulaire 8 parties + prévisualisation A4 modifiable + PDF + pièces jointes
- 🎯 **Suivi des Actions** (IMP-13) : agrégation automatique des plans d'action
- 🗂 **Maîtrise Documentaire** (IMP-03) : matrice 25 rôles × documents avec droits A/X/L/PQ
- 🛡 **Audits** : planning / programme / rapport / évaluation auditeur
- 👥 **Revue de Direction**
- 📈 **Indicateurs Process** : dashboard global + KPI par processus avec saisie mensuelle
- 🔔 **Notifications in-app** des actions en retard

## Stack
- **Backend** : FastAPI + Motor (MongoDB)
- **Frontend** : React 19 + Recharts + Shadcn UI + Tailwind
- **Pièces jointes** : stockées en base64 dans MongoDB (GDPR-safe, pas de storage externe)

## Installation

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # ou venv\Scripts\activate sur Windows
pip install -r requirements.txt
# Configurer backend/.env avec MONGO_URL et DB_NAME
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend
```bash
cd frontend
yarn install
# Configurer frontend/.env : REACT_APP_BACKEND_URL=http://localhost:8001
yarn start
```

### Variables d'environnement

**backend/.env**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=qualiaps
CORS_ORIGINS=*
```

**frontend/.env**
```
REACT_APP_BACKEND_URL=http://localhost:8001
```

## Endpoints API principaux
- `POST /api/actions` — créer une fiche
- `GET /api/actions/stats` — statistiques dashboard
- `GET /api/suivi` — suivi agrégé
- `GET /api/notifications` — actions en retard
- `POST /api/actions/{id}/attachments` — upload pièce jointe (base64)
- `POST /api/documents/seed` — seed matrice IMP-03 (20 docs)
- `POST /api/kpis/seed` — seed 12 KPI exemples
- `GET /api/kpis/stats` — stats par processus
- `POST /api/audits` / `POST /api/revues`

## Déploiement
L'application est conçue pour un déploiement auto-hébergé (GDPR-compliant). Fichiers stockés directement dans votre base MongoDB.
