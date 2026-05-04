import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, ShieldCheck, Calendar, FileCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";

const TYPES_AUDIT = ["Interne", "Externe", "Tierce partie", "Fournisseur"];
const STATUTS = ["Planifié", "En cours", "Réalisé", "Clôturé", "Reporté"];

const tabs = [
  { key: "planning", label: "Planning", icon: Calendar },
  { key: "programme", label: "Programme", icon: ShieldCheck },
  { key: "rapport", label: "Rapport", icon: FileCheck },
  { key: "evaluation", label: "Évaluation auditeur", icon: UserCheck },
];

const emptyAudit = (kind) => ({
  kind, titre: "", date: "", auditeur: "", audite: "", processus: "", type_audit: "Interne", statut: "Planifié", contenu: {}
});

export default function Audits() {
  const [tab, setTab] = useState("planning");
  const [items, setItems] = useState({ planning: [], programme: [], rapport: [], evaluation: [] });
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emptyAudit("planning"));

  const load = async () => {
    const all = {};
    for (const t of tabs) {
      const { data } = await api.get(`/audits?kind=${t.key}`);
      all[t.key] = data;
    }
    setItems(all);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!draft.titre) return toast.error("Titre requis");
    await api.post("/audits", draft);
    toast.success("Enregistré");
    setOpen(false);
    setDraft(emptyAudit(tab));
    load();
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer ?")) return;
    await api.delete(`/audits/${id}`);
    load();
  };

  const openCreate = () => { setDraft(emptyAudit(tab)); setOpen(true); };

  const updContenu = (k, v) => setDraft({ ...draft, contenu: { ...(draft.contenu || {}), [k]: v } });

  return (
    <div className="space-y-6" data-testid="audits-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-[11px] tracking-[0.15em] uppercase text-orange-600 font-semibold">Module Audits</div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mt-1">Audits QSE</h1>
          <p className="text-slate-500 mt-1.5">Planifiez, programmez, auditez et évaluez vos auditeurs.</p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setDraft(emptyAudit(v)); }}>
        <TabsList className="grid grid-cols-4 w-full md:w-[640px]">
          {tabs.map(t => <TabsTrigger key={t.key} value={t.key} data-testid={`tab-${t.key}`}>{t.label}</TabsTrigger>)}
        </TabsList>

        {tabs.map(t => (
          <TabsContent key={t.key} value={t.key} className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={open && draft.kind === t.key} onOpenChange={(o) => { setOpen(o); if (o) setDraft(emptyAudit(t.key)); }}>
                <DialogTrigger asChild>
                  <Button className="bg-orange-500 hover:bg-orange-600" onClick={openCreate} data-testid={`btn-new-${t.key}`}>
                    <Plus size={16} className="mr-2" /> Nouveau
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader><DialogTitle>Nouveau · {t.label}</DialogTitle></DialogHeader>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2"><Label>Titre</Label><Input value={draft.titre} onChange={(e) => setDraft({ ...draft, titre: e.target.value })} /></div>
                    <div><Label>Date</Label><Input placeholder="JJ/MM/AAAA" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></div>
                    <div><Label>Processus</Label><Input value={draft.processus} onChange={(e) => setDraft({ ...draft, processus: e.target.value })} /></div>
                    <div><Label>Auditeur</Label><Input value={draft.auditeur} onChange={(e) => setDraft({ ...draft, auditeur: e.target.value })} /></div>
                    <div><Label>Audité</Label><Input value={draft.audite} onChange={(e) => setDraft({ ...draft, audite: e.target.value })} /></div>
                    <div><Label>Type</Label>
                      <Select value={draft.type_audit} onValueChange={(v) => setDraft({ ...draft, type_audit: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{TYPES_AUDIT.map(x => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div><Label>Statut</Label>
                      <Select value={draft.statut} onValueChange={(v) => setDraft({ ...draft, statut: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>{STATUTS.map(x => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    {t.key === "rapport" && (
                      <>
                        <div className="col-span-2"><Label>Constats / écarts</Label><Textarea rows={4} value={draft.contenu?.constats || ""} onChange={(e) => updContenu("constats", e.target.value)} /></div>
                        <div className="col-span-2"><Label>Recommandations</Label><Textarea rows={3} value={draft.contenu?.recommandations || ""} onChange={(e) => updContenu("recommandations", e.target.value)} /></div>
                        <div><Label>Score global</Label><Input value={draft.contenu?.score || ""} onChange={(e) => updContenu("score", e.target.value)} /></div>
                      </>
                    )}
                    {t.key === "evaluation" && (
                      <>
                        <div><Label>Compétence technique /10</Label><Input type="number" value={draft.contenu?.competence || ""} onChange={(e) => updContenu("competence", e.target.value)} /></div>
                        <div><Label>Professionnalisme /10</Label><Input type="number" value={draft.contenu?.professionnalisme || ""} onChange={(e) => updContenu("professionnalisme", e.target.value)} /></div>
                        <div><Label>Respect du planning /10</Label><Input type="number" value={draft.contenu?.ponctualite || ""} onChange={(e) => updContenu("ponctualite", e.target.value)} /></div>
                        <div><Label>Communication /10</Label><Input type="number" value={draft.contenu?.communication || ""} onChange={(e) => updContenu("communication", e.target.value)} /></div>
                        <div className="col-span-2"><Label>Commentaire</Label><Textarea rows={3} value={draft.contenu?.commentaire || ""} onChange={(e) => updContenu("commentaire", e.target.value)} /></div>
                      </>
                    )}
                    {t.key === "programme" && (
                      <div className="col-span-2"><Label>Programme détaillé / objectifs</Label><Textarea rows={5} value={draft.contenu?.programme || ""} onChange={(e) => updContenu("programme", e.target.value)} /></div>
                    )}
                    {t.key === "planning" && (
                      <div className="col-span-2"><Label>Notes / préparation</Label><Textarea rows={3} value={draft.contenu?.notes || ""} onChange={(e) => updContenu("notes", e.target.value)} /></div>
                    )}
                  </div>
                  <DialogFooter><Button onClick={save} className="bg-orange-500 hover:bg-orange-600" data-testid={`btn-save-${t.key}`}>Enregistrer</Button></DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {items[t.key].length === 0 ? (
              <Card className="p-12 text-center border-dashed border-slate-300">
                <t.icon className="mx-auto text-slate-300 mb-3" size={48} />
                <h3 className="font-display font-semibold text-slate-900 text-lg">Aucun {t.label.toLowerCase()}</h3>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items[t.key].map(a => (
                  <Card key={a.id} className="p-5 border-slate-200 hover:shadow-md transition" data-testid={`audit-card-${a.id}`}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-semibold text-slate-900">{a.titre}</h3>
                      <Badge className="bg-slate-100 text-slate-700">{a.statut}</Badge>
                    </div>
                    <div className="mt-3 text-xs text-slate-500 space-y-1">
                      <div><span className="font-semibold text-slate-700">Date :</span> {a.date || "—"}</div>
                      <div><span className="font-semibold text-slate-700">Processus :</span> {a.processus || "—"}</div>
                      <div><span className="font-semibold text-slate-700">Auditeur :</span> {a.auditeur || "—"}</div>
                      <div><span className="font-semibold text-slate-700">Audité :</span> {a.audite || "—"}</div>
                      <div><span className="font-semibold text-slate-700">Type :</span> {a.type_audit}</div>
                      {a.contenu?.score && <div><span className="font-semibold text-slate-700">Score :</span> {a.contenu.score}</div>}
                    </div>
                    <div className="flex justify-end mt-3 pt-3 border-t border-slate-100">
                      <Button size="sm" variant="ghost" onClick={() => remove(a.id)} className="text-red-600"><Trash2 size={14} /></Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
