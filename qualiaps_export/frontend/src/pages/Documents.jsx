import { useEffect, useMemo, useState } from "react";
import { api, ACCESS_CODES } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Database } from "lucide-react";
import { toast } from "sonner";

const badgeClass = (code) => {
  if (!code) return "access-badge access-empty";
  return `access-badge access-${code}`;
};

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [roles, setRoles] = useState([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ code: "", designation: "", version: "", date_edition: "", nature: "Document", emplacement: "", preuve_mise_service: "", duree_conservation: "", duree_archivage: "", obs: "", droits_acces: {} });
  const [q, setQ] = useState("");
  const [natureFilter, setNatureFilter] = useState("Tous");

  const load = async () => {
    const [d, r] = await Promise.all([api.get("/documents"), api.get("/roles")]);
    setDocs(d.data);
    setRoles(r.data);
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => docs.filter(d => {
    const s = (d.code + " " + d.designation).toLowerCase();
    const mQ = s.includes(q.toLowerCase());
    const mN = natureFilter === "Tous" || d.nature === natureFilter;
    return mQ && mN;
  }), [docs, q, natureFilter]);

  const seed = async () => {
    const { data } = await api.post("/documents/seed");
    toast.success(data.message);
    load();
  };

  const save = async () => {
    if (!draft.code || !draft.designation) return toast.error("Code et désignation requis");
    await api.post("/documents", draft);
    setOpen(false);
    setDraft({ code: "", designation: "", version: "", date_edition: "", nature: "Document", emplacement: "", preuve_mise_service: "", duree_conservation: "", duree_archivage: "", obs: "", droits_acces: {} });
    toast.success("Document ajouté");
    load();
  };

  const updateCell = async (doc, role, val) => {
    const newDoc = { ...doc, droits_acces: { ...(doc.droits_acces || {}), [role]: val } };
    setDocs(docs.map(d => d.id === doc.id ? newDoc : d));
    try {
      await api.put(`/documents/${doc.id}`, newDoc);
    } catch (e) { toast.error("Erreur"); }
  };

  const cycleCode = (doc, role) => {
    const cur = doc.droits_acces?.[role] || "";
    const next = ACCESS_CODES[(ACCESS_CODES.indexOf(cur) + 1) % ACCESS_CODES.length];
    updateCell(doc, role, next);
  };

  const remove = async (id) => {
    if (!window.confirm("Supprimer ce document ?")) return;
    await api.delete(`/documents/${id}`);
    toast.success("Supprimé");
    load();
  };

  return (
    <div className="space-y-6" data-testid="documents-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-[11px] tracking-[0.15em] uppercase text-orange-600 font-semibold">Module IMP-03</div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mt-1">Maîtrise Documentaire</h1>
          <p className="text-slate-500 mt-1.5">Matrice documents / enregistrements et droits d'accès par rôle — cliquez sur une cellule pour cycler <b>A → X → L → PQ</b>.</p>
        </div>
        <div className="flex gap-2">
          {docs.length === 0 && <Button variant="outline" onClick={seed} data-testid="btn-seed"><Database size={16} className="mr-2" /> Initialiser IMP-03</Button>}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-orange-500 hover:bg-orange-600" data-testid="btn-new-doc"><Plus size={16} className="mr-2" /> Nouveau document</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader><DialogTitle>Nouveau document / enregistrement</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Code</Label><Input value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} /></div>
                <div><Label>Désignation</Label><Input value={draft.designation} onChange={(e) => setDraft({ ...draft, designation: e.target.value })} /></div>
                <div><Label>Version</Label><Input value={draft.version} onChange={(e) => setDraft({ ...draft, version: e.target.value })} /></div>
                <div><Label>Date d'édition</Label><Input value={draft.date_edition} onChange={(e) => setDraft({ ...draft, date_edition: e.target.value })} /></div>
                <div><Label>Nature</Label>
                  <Select value={draft.nature} onValueChange={(v) => setDraft({ ...draft, nature: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Document">Document</SelectItem><SelectItem value="Enregistrement">Enregistrement</SelectItem></SelectContent>
                  </Select>
                </div>
                <div><Label>Emplacement</Label><Input value={draft.emplacement} onChange={(e) => setDraft({ ...draft, emplacement: e.target.value })} /></div>
                <div><Label>Preuve mise en service</Label><Input value={draft.preuve_mise_service} onChange={(e) => setDraft({ ...draft, preuve_mise_service: e.target.value })} /></div>
                <div><Label>Durée conservation</Label><Input value={draft.duree_conservation} onChange={(e) => setDraft({ ...draft, duree_conservation: e.target.value })} /></div>
                <div><Label>Durée archivage</Label><Input value={draft.duree_archivage} onChange={(e) => setDraft({ ...draft, duree_archivage: e.target.value })} /></div>
                <div className="col-span-2"><Label>Observation</Label><Input value={draft.obs} onChange={(e) => setDraft({ ...draft, obs: e.target.value })} /></div>
              </div>
              <DialogFooter><Button onClick={save} className="bg-orange-500 hover:bg-orange-600" data-testid="btn-save-doc">Enregistrer</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="p-4 border-slate-200">
        <div className="flex items-center gap-3 flex-wrap">
          <Input placeholder="Rechercher un document…" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" data-testid="search-docs" />
          <Select value={natureFilter} onValueChange={setNatureFilter}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Tous">Toutes natures</SelectItem>
              <SelectItem value="Document">Documents</SelectItem>
              <SelectItem value="Enregistrement">Enregistrements</SelectItem>
            </SelectContent>
          </Select>
          <div className="ml-auto flex items-center gap-3 text-xs text-slate-600">
            <span className="flex items-center gap-1.5"><span className="access-badge access-A">A</span> Admin</span>
            <span className="flex items-center gap-1.5"><span className="access-badge access-X">X</span> Accès total</span>
            <span className="flex items-center gap-1.5"><span className="access-badge access-L">L</span> Lecture</span>
            <span className="flex items-center gap-1.5"><span className="access-badge access-PQ">PQ</span> Partiel</span>
          </div>
        </div>
      </Card>

      <div className="matrix-scroll" data-testid="matrix-scroll">
        <table className="matrix-table">
          <thead>
            <tr>
              <th className="sticky-col text-left" style={{ minWidth: 260 }}>Code / Désignation</th>
              <th>Version</th>
              <th>Date</th>
              <th>Nature</th>
              <th>Emplacement</th>
              <th>Conservation</th>
              <th>Archivage</th>
              {roles.map(r => <th key={r} className="role-head">{r}</th>)}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7 + roles.length + 1} className="text-center py-16 text-slate-400">
                Aucun document. Cliquez sur "Initialiser IMP-03" pour charger la matrice de base.
              </td></tr>
            )}
            {filtered.map(d => (
              <tr key={d.id} data-testid={`doc-row-${d.id}`}>
                <td className="sticky-col">
                  <div className="font-semibold text-slate-900 text-[11px]">{d.code}</div>
                  <div className="text-slate-600 text-[11px] truncate">{d.designation}</div>
                </td>
                <td className="text-center">{d.version}</td>
                <td className="text-center">{d.date_edition}</td>
                <td className="text-center text-[10px]">{d.nature === "Enregistrement" ? "Enr." : "Doc."}</td>
                <td className="text-[10px]">{d.emplacement}</td>
                <td className="text-center text-[10px]">{d.duree_conservation}</td>
                <td className="text-center text-[10px]">{d.duree_archivage}</td>
                {roles.map(role => {
                  const code = d.droits_acces?.[role] || "";
                  return (
                    <td key={role} className="text-center p-0.5" onClick={() => cycleCode(d, role)} style={{ cursor: "pointer" }}>
                      <span className={badgeClass(code)}>{code || ""}</span>
                    </td>
                  );
                })}
                <td className="text-center">
                  <button onClick={() => remove(d.id)} className="text-red-500 hover:text-red-700"><Trash2 size={13} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
