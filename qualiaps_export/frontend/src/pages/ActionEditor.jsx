import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, TYPE_ACTIONS, OBJETS, SUITE_A, NATURES, ACTION_STATUSES, ETAT_REALISATION } from "@/lib/api";
import A4Preview from "@/components/A4Preview";
import Attachments from "@/components/Attachments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ArrowLeft, Save, Printer, Download, Archive, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const empty = {
  partie1: { fiche_numero: "", detecte_par: "", type_action: "Action corrective", objet: "Processus", suite_a: "", date: "", processus: "", nature: "", exigence: "", defaillance: "", preuve: "", risques: "", raison_classement: "", sites: "" },
  partie2: { necessite_action_immediate: false, mesures: [], derogation_client: false, derogation_date: "", derogation_visa: "" },
  partie3: { probleme_similaire_historique: "", probleme_similaire_possible: "", risque_opportunite_identifie: "", moyen_maitrise: "", correction_suffisante: "", bdd_ro_actualise: false },
  partie4: { causes_racines: "" },
  partie5: { actions: [], critere_efficacite_ensemble: "", objectif_amelioration: "", valeur_cible: "", mode_calcul: "", delais: "", responsable_efficacite: "", approbation_date: "", approbation_visa: "" },
  partie6: { date_suivi: "", suivis: [], commentaire_auditeur: "" },
  partie7: { critere_combinaison: "", date_evaluation: "", valeur_enregistree: "", decision_motivee: "" },
  partie8: { retours: [
    { action: "Changer standard / documentation", valide: false, decision: "", responsable: "" },
    { action: "Alimenter base risques", valide: false, decision: "", responsable: "" },
    { action: "Alimenter base connaissances", valide: false, decision: "", responsable: "" },
    { action: "Autres", valide: false, decision: "", responsable: "" },
  ], cloturee_date: "", cloturee_visa: "" },
  statut_global: "En cours",
};

export default function ActionEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [action, setAction] = useState(empty);
  const [tab, setTab] = useState("1");

  useEffect(() => {
    if (id) api.get(`/actions/${id}`).then(({ data }) => setAction(data));
  }, [id]);

  const save = async () => {
    try {
      if (id) {
        const { data } = await api.put(`/actions/${id}`, action);
        setAction(data);
        toast.success("Fiche enregistrée");
      } else {
        const { data } = await api.post("/actions", action);
        toast.success("Fiche créée");
        navigate(`/actions/${data.id}`);
      }
    } catch (e) {
      toast.error("Erreur: " + (e.response?.data?.detail || e.message));
    }
  };

  const archive = async () => {
    if (!id) return toast.error("Enregistrez d'abord la fiche.");
    await api.post(`/actions/${id}/archive`);
    toast.success("Fiche archivée");
    navigate("/actions");
  };

  const printDoc = () => window.print();

  const downloadHtml = () => {
    const html = document.getElementById("a4-preview").outerHTML;
    const style = `<style>${Array.from(document.styleSheets).map(s => { try { return Array.from(s.cssRules).map(r => r.cssText).join("\n"); } catch { return ""; } }).join("\n")}</style>`;
    const full = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fiche ${action.partie1?.fiche_numero || ""}</title>${style}</head><body>${html}</body></html>`;
    const blob = new Blob([full], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FA_${action.partie1?.fiche_numero || "nouvelle"}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Document téléchargé");
  };

  const upd = (path, val) => {
    const c = JSON.parse(JSON.stringify(action));
    const parts = path.split(".");
    let o = c;
    for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
    o[parts[parts.length - 1]] = val;
    setAction(c);
  };

  const addRow = (part, field, template) => {
    const c = JSON.parse(JSON.stringify(action));
    c[part][field] = [...(c[part][field] || []), template];
    setAction(c);
  };
  const rmRow = (part, field, idx) => {
    const c = JSON.parse(JSON.stringify(action));
    c[part][field].splice(idx, 1);
    setAction(c);
  };

  const p1 = action.partie1, p2 = action.partie2, p3 = action.partie3, p4 = action.partie4,
        p5 = action.partie5, p6 = action.partie6, p7 = action.partie7;

  return (
    <div className="space-y-5" data-testid="action-editor-page">
      <div className="flex items-center justify-between flex-wrap gap-3 no-print">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/actions")} data-testid="btn-back"><ArrowLeft size={16} /></Button>
          <div>
            <div className="text-[11px] tracking-[0.15em] uppercase text-orange-600 font-semibold">Fiche d'Amélioration IMP-05</div>
            <h1 className="text-2xl font-display font-bold text-slate-900">{id ? `Fiche ${p1?.fiche_numero || "(sans n°)"}` : "Nouvelle fiche"}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Select value={action.statut_global} onValueChange={(v) => upd("statut_global", v)}>
            <SelectTrigger className="w-[160px]" data-testid="statut-global"><SelectValue /></SelectTrigger>
            <SelectContent>{ACTION_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Button variant="outline" onClick={printDoc} data-testid="btn-print"><Printer size={16} className="mr-2" /> Imprimer</Button>
          <Button variant="outline" onClick={downloadHtml} data-testid="btn-download"><Download size={16} className="mr-2" /> Télécharger</Button>
          <Button variant="outline" onClick={archive} data-testid="btn-archive"><Archive size={16} className="mr-2" /> Archiver</Button>
          <Button onClick={save} className="bg-orange-500 hover:bg-orange-600" data-testid="btn-save"><Save size={16} className="mr-2" /> Enregistrer</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Form */}
        <Card className="p-5 border-slate-200 no-print" data-testid="form-card">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="grid grid-cols-4 mb-4">
              <TabsTrigger value="1">P1 Problème</TabsTrigger>
              <TabsTrigger value="2">P2 Mesures</TabsTrigger>
              <TabsTrigger value="3">P3 Revue</TabsTrigger>
              <TabsTrigger value="4">P4 Causes</TabsTrigger>
            </TabsList>
            <TabsList className="grid grid-cols-4 mb-4">
              <TabsTrigger value="5">P5 Plan</TabsTrigger>
              <TabsTrigger value="6">P6 Suivi</TabsTrigger>
              <TabsTrigger value="7">P7 Évaluation</TabsTrigger>
              <TabsTrigger value="8">P8 REX</TabsTrigger>
            </TabsList>

            <TabsContent value="1" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Fiche N°" v={p1.fiche_numero} on={(v) => upd("partie1.fiche_numero", v)} testid="inp-fiche-numero" />
                <Field label="Détecté par (Nom/Fonction)" v={p1.detecte_par} on={(v) => upd("partie1.detecte_par", v)} />
                <SelectField label="Type" value={p1.type_action} onChange={(v) => upd("partie1.type_action", v)} options={TYPE_ACTIONS} />
                <SelectField label="Objet" value={p1.objet} onChange={(v) => upd("partie1.objet", v)} options={OBJETS} />
                <SelectField label="Suite à" value={p1.suite_a} onChange={(v) => upd("partie1.suite_a", v)} options={SUITE_A} />
                <Field label="Date (JJ/MM/AAAA)" v={p1.date} on={(v) => upd("partie1.date", v)} />
                <Field label="Processus concerné" v={p1.processus} on={(v) => upd("partie1.processus", v)} />
                <SelectField label="Nature" value={p1.nature} onChange={(v) => upd("partie1.nature", v)} options={NATURES} />
              </div>
              <Area label="Exigence" v={p1.exigence} on={(v) => upd("partie1.exigence", v)} />
              <Area label="Défaillance / Description" v={p1.defaillance} on={(v) => upd("partie1.defaillance", v)} />
              <Field label="Preuve" v={p1.preuve} on={(v) => upd("partie1.preuve", v)} />
              <Area label="Risques potentiels et/ou avérés" v={p1.risques} on={(v) => upd("partie1.risques", v)} />
              <Area label="Raison du classement" v={p1.raison_classement} on={(v) => upd("partie1.raison_classement", v)} />
              <Field label="Site(s) concerné(s)" v={p1.sites} on={(v) => upd("partie1.sites", v)} />
            </TabsContent>

            <TabsContent value="2" className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Nécessité d'une action immédiate</Label>
                <Switch checked={p2.necessite_action_immediate} onCheckedChange={(v) => upd("partie2.necessite_action_immediate", v)} />
              </div>
              <div className="space-y-2">
                {(p2.mesures || []).map((m, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2 items-start">
                    <Input className="col-span-4" placeholder="Action" value={m.action} onChange={(e) => upd(`partie2.mesures.${i}.action`, e.target.value)} />
                    <Input className="col-span-3" placeholder="Responsable" value={m.responsable} onChange={(e) => upd(`partie2.mesures.${i}.responsable`, e.target.value)} />
                    <Input className="col-span-2" placeholder="Date" value={m.date} onChange={(e) => upd(`partie2.mesures.${i}.date`, e.target.value)} />
                    <Input className="col-span-2" placeholder="Efficacité" value={m.efficacite} onChange={(e) => upd(`partie2.mesures.${i}.efficacite`, e.target.value)} />
                    <Button variant="ghost" size="sm" onClick={() => rmRow("partie2", "mesures", i)} className="col-span-1 text-red-500"><Trash2 size={14} /></Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => addRow("partie2", "mesures", { action: "", responsable: "", date: "", efficacite: "" })}><Plus size={14} className="mr-1" /> Ajouter une mesure</Button>
              </div>
              <div className="flex items-center justify-between mt-3">
                <Label>Dérogation client</Label>
                <Switch checked={p2.derogation_client} onCheckedChange={(v) => upd("partie2.derogation_client", v)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Date dérogation" v={p2.derogation_date} on={(v) => upd("partie2.derogation_date", v)} />
                <Field label="Visa" v={p2.derogation_visa} on={(v) => upd("partie2.derogation_visa", v)} />
              </div>
            </TabsContent>

            <TabsContent value="3" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Problème similaire déjà survenu ?" v={p3.probleme_similaire_historique} on={(v) => upd("partie3.probleme_similaire_historique", v)} />
                <Field label="Peut-il se reproduire ?" v={p3.probleme_similaire_possible} on={(v) => upd("partie3.probleme_similaire_possible", v)} />
                <Field label="R/O identifié ?" v={p3.risque_opportunite_identifie} on={(v) => upd("partie3.risque_opportunite_identifie", v)} />
                <Field label="Moyen de maîtrise" v={p3.moyen_maitrise} on={(v) => upd("partie3.moyen_maitrise", v)} />
                <Field label="Correction immédiate suffisante ?" v={p3.correction_suffisante} on={(v) => upd("partie3.correction_suffisante", v)} />
              </div>
              <div className="flex items-center justify-between"><Label>BDD R/O actualisée ?</Label><Switch checked={p3.bdd_ro_actualise} onCheckedChange={(v) => upd("partie3.bdd_ro_actualise", v)} /></div>
            </TabsContent>

            <TabsContent value="4" className="space-y-3">
              <Area label="Cause(s) racine(s) identifiée(s)" v={p4.causes_racines} on={(v) => upd("partie4.causes_racines", v)} rows={10} />
            </TabsContent>

            <TabsContent value="5" className="space-y-3">
              <Label className="text-sm font-semibold">Plan d'actions</Label>
              <div className="space-y-2">
                {(p5.actions || []).map((r, i) => (
                  <div key={i} className="border border-slate-200 rounded-md p-3 bg-slate-50">
                    <div className="grid grid-cols-12 gap-2 mb-2">
                      <Input className="col-span-1" placeholder="N°" value={r.numero} onChange={(e) => upd(`partie5.actions.${i}.numero`, e.target.value)} />
                      <Input className="col-span-5" placeholder="Action" value={r.action} onChange={(e) => upd(`partie5.actions.${i}.action`, e.target.value)} />
                      <Input className="col-span-2" placeholder="Revue O/N" value={r.revue} onChange={(e) => upd(`partie5.actions.${i}.revue`, e.target.value)} />
                      <Input className="col-span-3" placeholder="Responsable" value={r.responsable} onChange={(e) => upd(`partie5.actions.${i}.responsable`, e.target.value)} />
                      <Button variant="ghost" size="sm" onClick={() => rmRow("partie5", "actions", i)} className="col-span-1 text-red-500"><Trash2 size={14} /></Button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Input placeholder="Ressources" value={r.ressources} onChange={(e) => upd(`partie5.actions.${i}.ressources`, e.target.value)} />
                      <Input placeholder="Délai" value={r.delai} onChange={(e) => upd(`partie5.actions.${i}.delai`, e.target.value)} />
                      <Input placeholder="Critères d'effectivité" value={r.criteres_effectivite} onChange={(e) => upd(`partie5.actions.${i}.criteres_effectivite`, e.target.value)} />
                    </div>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => addRow("partie5", "actions", { numero: String((p5.actions?.length || 0) + 1).padStart(2, "0"), action: "", revue: "OUI", responsable: "", ressources: "", delai: "", criteres_effectivite: "" })} data-testid="btn-add-plan">
                  <Plus size={14} className="mr-1" /> Ajouter une action
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200">
                <Field label="Critère d'efficacité global" v={p5.critere_efficacite_ensemble} on={(v) => upd("partie5.critere_efficacite_ensemble", v)} />
                <Field label="Objectif recherché" v={p5.objectif_amelioration} on={(v) => upd("partie5.objectif_amelioration", v)} />
                <Field label="Valeur cible" v={p5.valeur_cible} on={(v) => upd("partie5.valeur_cible", v)} />
                <Field label="Mode de calcul" v={p5.mode_calcul} on={(v) => upd("partie5.mode_calcul", v)} />
                <Field label="Délais" v={p5.delais} on={(v) => upd("partie5.delais", v)} />
                <Field label="Responsable" v={p5.responsable_efficacite} on={(v) => upd("partie5.responsable_efficacite", v)} />
                <Field label="Approbation - Date" v={p5.approbation_date} on={(v) => upd("partie5.approbation_date", v)} />
                <Field label="Approbation - Visa" v={p5.approbation_visa} on={(v) => upd("partie5.approbation_visa", v)} />
              </div>
            </TabsContent>

            <TabsContent value="6" className="space-y-3">
              <Field label="Date de suivi" v={p6.date_suivi} on={(v) => upd("partie6.date_suivi", v)} />
              <Label className="text-sm font-semibold">Suivi par action</Label>
              <div className="space-y-2">
                {(p6.suivis || []).map((s, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2">
                    <Input className="col-span-1" placeholder="N°" value={s.numero} onChange={(e) => upd(`partie6.suivis.${i}.numero`, e.target.value)} />
                    <Input className="col-span-5" placeholder="Action" value={s.action} onChange={(e) => upd(`partie6.suivis.${i}.action`, e.target.value)} />
                    <div className="col-span-3">
                      <Select value={s.etat_realisation} onValueChange={(v) => upd(`partie6.suivis.${i}.etat_realisation`, v)}>
                        <SelectTrigger><SelectValue placeholder="État" /></SelectTrigger>
                        <SelectContent>{ETAT_REALISATION.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <Input className="col-span-2" placeholder="Commentaire" value={s.commentaire} onChange={(e) => upd(`partie6.suivis.${i}.commentaire`, e.target.value)} />
                    <Button variant="ghost" size="sm" onClick={() => rmRow("partie6", "suivis", i)} className="col-span-1 text-red-500"><Trash2 size={14} /></Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => addRow("partie6", "suivis", { numero: "", action: "", etat_realisation: "En cours", commentaire: "" })}><Plus size={14} className="mr-1" /> Ajouter un suivi</Button>
              </div>
              <Area label="Commentaire auditeur" v={p6.commentaire_auditeur} on={(v) => upd("partie6.commentaire_auditeur", v)} />
            </TabsContent>

            <TabsContent value="7" className="space-y-3">
              <Field label="Critère d'efficacité de la combinaison des actions" v={p7.critere_combinaison} on={(v) => upd("partie7.critere_combinaison", v)} />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Date d'évaluation" v={p7.date_evaluation} on={(v) => upd("partie7.date_evaluation", v)} />
                <Field label="Valeur enregistrée" v={p7.valeur_enregistree} on={(v) => upd("partie7.valeur_enregistree", v)} />
              </div>
              <SelectField label="Décision motivée" value={p7.decision_motivee} onChange={(v) => upd("partie7.decision_motivee", v)} options={["Efficace", "Non efficace", "À réévaluer"]} />
            </TabsContent>

            <TabsContent value="8" className="space-y-3">
              <Label className="text-sm font-semibold">Retour d'expérience</Label>
              {(action.partie8.retours || []).map((r, i) => (
                <div key={i} className="flex items-center gap-3 border-b border-slate-100 pb-2">
                  <div className="flex-1 font-medium text-sm">{r.action}</div>
                  <Switch checked={r.valide} onCheckedChange={(v) => upd(`partie8.retours.${i}.valide`, v)} />
                  <Input className="w-40" placeholder="Décision" value={r.decision} onChange={(e) => upd(`partie8.retours.${i}.decision`, e.target.value)} />
                  <Input className="w-40" placeholder="Responsable" value={r.responsable} onChange={(e) => upd(`partie8.retours.${i}.responsable`, e.target.value)} />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3 pt-3">
                <Field label="Clôturée le" v={action.partie8.cloturee_date} on={(v) => upd("partie8.cloturee_date", v)} />
                <Field label="Visa" v={action.partie8.cloturee_visa} on={(v) => upd("partie8.cloturee_visa", v)} />
              </div>
              <div className="pt-4 mt-4 border-t border-slate-200">
                <Attachments
                  actionId={id}
                  attachments={action.attachments || []}
                  onChange={(a) => upd("attachments", a)}
                />
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Preview */}
        <div className="xl:sticky xl:top-4 xl:self-start">
          <div className="text-xs text-slate-500 mb-2 font-semibold uppercase tracking-widest no-print">Prévisualisation PDF (cliquez pour modifier directement)</div>
          <div className="overflow-auto bg-slate-100 rounded-lg p-4 max-h-[85vh]">
            <div className="a4-scale-wrap">
              <A4Preview action={action} set={setAction} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, v, on, testid }) => (
  <div>
    <Label className="text-xs text-slate-600 font-semibold">{label}</Label>
    <Input value={v} onChange={(e) => on(e.target.value)} className="mt-1" data-testid={testid} />
  </div>
);
const Area = ({ label, v, on, rows = 3 }) => (
  <div>
    <Label className="text-xs text-slate-600 font-semibold">{label}</Label>
    <Textarea rows={rows} value={v} onChange={(e) => on(e.target.value)} className="mt-1" />
  </div>
);
const SelectField = ({ label, value, onChange, options }) => (
  <div>
    <Label className="text-xs text-slate-600 font-semibold">{label}</Label>
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="mt-1"><SelectValue placeholder="Choisir…" /></SelectTrigger>
      <SelectContent>{options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  </div>
);
