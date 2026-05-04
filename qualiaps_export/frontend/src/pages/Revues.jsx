import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Users, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Revues() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ date: "", participants: "", ordre_du_jour: "", decisions: "" });

  const load = async () => {
    const { data } = await api.get("/revues");
    setItems(data);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    await api.post("/revues", draft);
    toast.success("Revue enregistrée");
    setOpen(false);
    setDraft({ date: "", participants: "", ordre_du_jour: "", decisions: "" });
    load();
  };
  const remove = async (id) => {
    if (!window.confirm("Supprimer ?")) return;
    await api.delete(`/revues/${id}`);
    load();
  };

  return (
    <div className="space-y-6" data-testid="revues-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-[11px] tracking-[0.15em] uppercase text-orange-600 font-semibold">Module Revue de Direction</div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mt-1">Revues de Direction</h1>
          <p className="text-slate-500 mt-1.5">Archivez vos revues de direction et leurs décisions clés.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600" data-testid="btn-new-revue"><Plus size={16} className="mr-2" /> Nouvelle revue</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>Nouvelle Revue de Direction</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>Date</Label><Input placeholder="JJ/MM/AAAA" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></div>
              <div><Label>Participants</Label><Textarea rows={2} value={draft.participants} onChange={(e) => setDraft({ ...draft, participants: e.target.value })} /></div>
              <div><Label>Ordre du jour</Label><Textarea rows={4} value={draft.ordre_du_jour} onChange={(e) => setDraft({ ...draft, ordre_du_jour: e.target.value })} /></div>
              <div><Label>Décisions / actions issues</Label><Textarea rows={4} value={draft.decisions} onChange={(e) => setDraft({ ...draft, decisions: e.target.value })} /></div>
            </div>
            <DialogFooter><Button onClick={save} className="bg-orange-500 hover:bg-orange-600">Enregistrer</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-slate-300">
          <Users className="mx-auto text-slate-300 mb-3" size={48} />
          <h3 className="font-display font-semibold text-slate-900 text-lg">Aucune revue de direction</h3>
          <p className="text-slate-500 text-sm mt-1">Créez votre première revue pour commencer.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map(r => (
            <Card key={r.id} className="p-5 border-slate-200" data-testid={`revue-${r.id}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Date</div>
                  <div className="font-display font-bold text-xl text-slate-900">{r.date || "—"}</div>
                </div>
                <Button size="sm" variant="ghost" onClick={() => remove(r.id)} className="text-red-500"><Trash2 size={14} /></Button>
              </div>
              {r.participants && <div className="mt-3"><div className="text-[10px] uppercase text-slate-400 font-semibold">Participants</div><div className="text-sm text-slate-700">{r.participants}</div></div>}
              {r.ordre_du_jour && <div className="mt-3"><div className="text-[10px] uppercase text-slate-400 font-semibold">Ordre du jour</div><div className="text-sm text-slate-700 whitespace-pre-wrap">{r.ordre_du_jour}</div></div>}
              {r.decisions && <div className="mt-3"><div className="text-[10px] uppercase text-slate-400 font-semibold">Décisions</div><div className="text-sm text-slate-700 whitespace-pre-wrap">{r.decisions}</div></div>}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
