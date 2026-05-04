// A4 preview with inline-editable fields. Receives action state + onChange to bubble edits.
import React from "react";

const Box = ({ children, className = "" }) => (
  <div className={`border border-slate-900 ${className}`}>{children}</div>
);

const Editable = ({ value, onChange, multiline = false, placeholder = "…", testid }) => {
  const handle = (e) => onChange(e.currentTarget.textContent);
  return (
    <span
      className="editable inline-block min-w-[30px] w-full"
      contentEditable
      suppressContentEditableWarning
      onBlur={handle}
      data-placeholder={placeholder}
      data-testid={testid}
      style={multiline ? { whiteSpace: "pre-wrap", minHeight: "1.4em" } : { minHeight: "1.2em" }}
    >
      {value}
    </span>
  );
};

export default function A4Preview({ action, set }) {
  const p1 = action.partie1, p2 = action.partie2, p3 = action.partie3, p4 = action.partie4,
        p5 = action.partie5, p6 = action.partie6, p7 = action.partie7, p8 = action.partie8;

  const mod = (path, val) => {
    const copy = JSON.parse(JSON.stringify(action));
    const parts = path.split(".");
    let o = copy;
    for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
    o[parts[parts.length - 1]] = val;
    set(copy);
  };

  const updateArr = (part, idx, field, v) => {
    const copy = JSON.parse(JSON.stringify(action));
    copy[part].actions ? (copy[part].actions[idx][field] = v) : null;
    set(copy);
  };

  return (
    <div className="a4-page print-area" id="a4-preview" data-testid="a4-preview">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-orange-500 rounded flex items-center justify-center text-white font-bold font-display">Q</div>
          <div>
            <div className="font-display font-bold text-sm">APS Consulting</div>
            <div className="text-[9px] text-slate-500">Management QSE</div>
          </div>
        </div>
        <div className="text-center">
          <div className="font-display font-bold text-base">FICHE D'AMELIORATION</div>
          <div className="text-[9px] text-slate-500">Réf. IMP-05 · V. 02</div>
        </div>
        <div className="text-[9px] text-right text-slate-500">Page 1/1</div>
      </div>

      {/* PARTIE 1 */}
      <h4>PARTIE 1 : DESCRIPTION DU PROBLÈME</h4>
      <table>
        <tbody>
          <tr>
            <th style={{ width: "22%" }}>Fiche N°</th><td><Editable value={p1.fiche_numero} onChange={(v) => mod("partie1.fiche_numero", v)} testid="p1-fiche" /></td>
            <th style={{ width: "22%" }}>Détecté par</th><td><Editable value={p1.detecte_par} onChange={(v) => mod("partie1.detecte_par", v)} /></td>
          </tr>
          <tr>
            <th>Type</th><td><Editable value={p1.type_action} onChange={(v) => mod("partie1.type_action", v)} /></td>
            <th>Objet</th><td><Editable value={p1.objet} onChange={(v) => mod("partie1.objet", v)} /></td>
          </tr>
          <tr>
            <th>Suite à</th><td><Editable value={p1.suite_a} onChange={(v) => mod("partie1.suite_a", v)} /></td>
            <th>Date</th><td><Editable value={p1.date} onChange={(v) => mod("partie1.date", v)} /></td>
          </tr>
          <tr>
            <th>Processus concerné</th><td><Editable value={p1.processus} onChange={(v) => mod("partie1.processus", v)} /></td>
            <th>Nature</th><td><Editable value={p1.nature} onChange={(v) => mod("partie1.nature", v)} /></td>
          </tr>
        </tbody>
      </table>
      <table className="mt-2">
        <tbody>
          <tr><th style={{ width: "22%" }}>Exigence</th><td><Editable multiline value={p1.exigence} onChange={(v) => mod("partie1.exigence", v)} /></td></tr>
          <tr><th>Défaillance</th><td><Editable multiline value={p1.defaillance} onChange={(v) => mod("partie1.defaillance", v)} /></td></tr>
          <tr><th>Preuve</th><td><Editable value={p1.preuve} onChange={(v) => mod("partie1.preuve", v)} /></td></tr>
          <tr><th>Risques potentiels</th><td><Editable multiline value={p1.risques} onChange={(v) => mod("partie1.risques", v)} /></td></tr>
          <tr><th>Raison du classement</th><td><Editable multiline value={p1.raison_classement} onChange={(v) => mod("partie1.raison_classement", v)} /></td></tr>
          <tr><th>Site(s) concerné(s)</th><td><Editable value={p1.sites} onChange={(v) => mod("partie1.sites", v)} /></td></tr>
        </tbody>
      </table>

      {/* PARTIE 2 */}
      <h4>PARTIE 2 : MESURES IMMÉDIATES</h4>
      <div className="text-[10pt] mb-1">Nécessité d'une action immédiate : <strong>{p2.necessite_action_immediate ? "OUI ✓" : "NON"}</strong></div>
      <table>
        <thead><tr><th>Action</th><th>Responsable</th><th>Date</th><th>Efficacité</th></tr></thead>
        <tbody>
          {(p2.mesures || []).map((m, i) => (
            <tr key={i}>
              <td><Editable value={m.action} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie2.mesures[i].action = v; set(c); }} /></td>
              <td><Editable value={m.responsable} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie2.mesures[i].responsable = v; set(c); }} /></td>
              <td><Editable value={m.date} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie2.mesures[i].date = v; set(c); }} /></td>
              <td><Editable value={m.efficacite} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie2.mesures[i].efficacite = v; set(c); }} /></td>
            </tr>
          ))}
          {(p2.mesures || []).length === 0 && <tr><td colSpan={4} className="text-slate-400 italic text-center">Aucune mesure immédiate</td></tr>}
        </tbody>
      </table>

      {/* PARTIE 3 */}
      <h4>PARTIE 3 : REVUE DU PROBLÈME</h4>
      <table>
        <tbody>
          <tr>
            <th>Problème similaire (historique) ?</th><td><Editable value={p3.probleme_similaire_historique} onChange={(v) => mod("partie3.probleme_similaire_historique", v)} /></td>
            <th>Peut se reproduire ?</th><td><Editable value={p3.probleme_similaire_possible} onChange={(v) => mod("partie3.probleme_similaire_possible", v)} /></td>
          </tr>
          <tr>
            <th>R/O identifié ?</th><td><Editable value={p3.risque_opportunite_identifie} onChange={(v) => mod("partie3.risque_opportunite_identifie", v)} /></td>
            <th>Moyen de maîtrise</th><td><Editable value={p3.moyen_maitrise} onChange={(v) => mod("partie3.moyen_maitrise", v)} /></td>
          </tr>
          <tr>
            <th>Correction suffisante ?</th><td colSpan={3}><Editable value={p3.correction_suffisante} onChange={(v) => mod("partie3.correction_suffisante", v)} /></td>
          </tr>
          <tr>
            <th>BDD R/O actualisée ?</th><td colSpan={3}>{p3.bdd_ro_actualise ? "OUI ✓" : "NON"}</td>
          </tr>
        </tbody>
      </table>

      {/* PARTIE 4 */}
      <h4>PARTIE 4 : ANALYSE DES CAUSES ET RECHERCHE DE SOLUTIONS</h4>
      <table><tbody><tr><td><Editable multiline value={p4.causes_racines} onChange={(v) => mod("partie4.causes_racines", v)} /></td></tr></tbody></table>

      {/* PARTIE 5 */}
      <h4>PARTIE 5 : PLAN D'ACTION</h4>
      <table>
        <thead><tr><th>N°</th><th>Action</th><th>Revue</th><th>Responsable</th><th>Ressources</th><th>Délai</th><th>Critères d'effectivité</th></tr></thead>
        <tbody>
          {(p5.actions || []).map((r, i) => (
            <tr key={i}>
              <td><Editable value={r.numero} onChange={(v) => updateArr("partie5", i, "numero", v)} /></td>
              <td><Editable value={r.action} onChange={(v) => updateArr("partie5", i, "action", v)} /></td>
              <td><Editable value={r.revue} onChange={(v) => updateArr("partie5", i, "revue", v)} /></td>
              <td><Editable value={r.responsable} onChange={(v) => updateArr("partie5", i, "responsable", v)} /></td>
              <td><Editable value={r.ressources} onChange={(v) => updateArr("partie5", i, "ressources", v)} /></td>
              <td><Editable value={r.delai} onChange={(v) => updateArr("partie5", i, "delai", v)} /></td>
              <td><Editable value={r.criteres_effectivite} onChange={(v) => updateArr("partie5", i, "criteres_effectivite", v)} /></td>
            </tr>
          ))}
          {(p5.actions || []).length === 0 && <tr><td colSpan={7} className="text-slate-400 italic text-center">Aucune action planifiée</td></tr>}
        </tbody>
      </table>
      <table className="mt-2">
        <thead><tr><th>Critère efficacité global</th><th>Objectif</th><th>Valeur cible</th><th>Mode calcul</th><th>Délais</th><th>Responsable</th></tr></thead>
        <tbody>
          <tr>
            <td><Editable value={p5.critere_efficacite_ensemble} onChange={(v) => mod("partie5.critere_efficacite_ensemble", v)} /></td>
            <td><Editable value={p5.objectif_amelioration} onChange={(v) => mod("partie5.objectif_amelioration", v)} /></td>
            <td><Editable value={p5.valeur_cible} onChange={(v) => mod("partie5.valeur_cible", v)} /></td>
            <td><Editable value={p5.mode_calcul} onChange={(v) => mod("partie5.mode_calcul", v)} /></td>
            <td><Editable value={p5.delais} onChange={(v) => mod("partie5.delais", v)} /></td>
            <td><Editable value={p5.responsable_efficacite} onChange={(v) => mod("partie5.responsable_efficacite", v)} /></td>
          </tr>
        </tbody>
      </table>
      <div className="text-[10pt] mt-2"><strong>Approbation :</strong> Date : <Editable value={p5.approbation_date} onChange={(v) => mod("partie5.approbation_date", v)} /> · Visa : <Editable value={p5.approbation_visa} onChange={(v) => mod("partie5.approbation_visa", v)} /></div>

      {/* PARTIE 6 */}
      <h4>PARTIE 6 : SUIVI</h4>
      <div className="text-[10pt]">Date de suivi : <Editable value={p6.date_suivi} onChange={(v) => mod("partie6.date_suivi", v)} /></div>
      <table>
        <thead><tr><th>N°</th><th>Action</th><th>État de réalisation</th><th>Commentaire / Décision</th></tr></thead>
        <tbody>
          {(p6.suivis || []).map((s, i) => (
            <tr key={i}>
              <td><Editable value={s.numero} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie6.suivis[i].numero = v; set(c); }} /></td>
              <td><Editable value={s.action} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie6.suivis[i].action = v; set(c); }} /></td>
              <td><Editable value={s.etat_realisation} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie6.suivis[i].etat_realisation = v; set(c); }} /></td>
              <td><Editable value={s.commentaire} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie6.suivis[i].commentaire = v; set(c); }} /></td>
            </tr>
          ))}
          {(p6.suivis || []).length === 0 && <tr><td colSpan={4} className="text-slate-400 italic text-center">Aucun suivi</td></tr>}
        </tbody>
      </table>
      <div className="text-[10pt] mt-2"><strong>Commentaire auditeur :</strong> <Editable multiline value={p6.commentaire_auditeur} onChange={(v) => mod("partie6.commentaire_auditeur", v)} /></div>

      {/* PARTIE 7 */}
      <h4>PARTIE 7 : ÉVALUATION DE L'EFFICACITÉ</h4>
      <table>
        <thead><tr><th>Critère d'efficacité</th><th>Date d'évaluation</th><th>Valeur enregistrée</th></tr></thead>
        <tbody>
          <tr>
            <td><Editable value={p7.critere_combinaison} onChange={(v) => mod("partie7.critere_combinaison", v)} /></td>
            <td><Editable value={p7.date_evaluation} onChange={(v) => mod("partie7.date_evaluation", v)} /></td>
            <td><Editable value={p7.valeur_enregistree} onChange={(v) => mod("partie7.valeur_enregistree", v)} /></td>
          </tr>
        </tbody>
      </table>
      <div className="text-[10pt] mt-2"><strong>Décision motivée :</strong> <Editable value={p7.decision_motivee} onChange={(v) => mod("partie7.decision_motivee", v)} /></div>

      {/* PARTIE 8 */}
      <h4>PARTIE 8 : RETOUR D'EXPÉRIENCE</h4>
      <table>
        <thead><tr><th>Action</th><th>O/N</th><th>Décision</th><th>Responsable</th></tr></thead>
        <tbody>
          {(p8.retours || []).map((r, i) => (
            <tr key={i}>
              <td>{r.action}</td>
              <td>{r.valide ? "OUI ✓" : "NON"}</td>
              <td><Editable value={r.decision} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie8.retours[i].decision = v; set(c); }} /></td>
              <td><Editable value={r.responsable} onChange={(v) => { const c = JSON.parse(JSON.stringify(action)); c.partie8.retours[i].responsable = v; set(c); }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-[10pt] mt-2"><strong>Clôturée le :</strong> <Editable value={p8.cloturee_date} onChange={(v) => mod("partie8.cloturee_date", v)} /> · Visa : <Editable value={p8.cloturee_visa} onChange={(v) => mod("partie8.cloturee_visa", v)} /></div>
    </div>
  );
}
