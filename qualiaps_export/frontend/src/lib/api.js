import axios from "axios";

export const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const ACTION_STATUSES = ["En cours", "Clôturée", "Abandonnée", "En retard"];
export const TYPE_ACTIONS = ["Action corrective", "Action préventive", "Action d'amélioration"];
export const OBJETS = ["Processus", "Produit", "Service", "Fournisseur"];
export const SUITE_A = ["Audit interne", "Audit externe", "Revue de direction", "Réclamation client", "Inspection", "Autre"];
export const NATURES = ["Insuffisance Documentaire", "Non-conformité produit", "Non-conformité processus", "Écart organisationnel", "Opportunité d'amélioration"];
export const ETAT_REALISATION = ["En cours", "Fait", "Abandonnée", "En retard", "Non démarrée"];
export const ACCESS_CODES = ["", "A", "X", "L", "PQ"];
