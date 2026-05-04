import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, FileText, Trash2, Archive } from "lucide-react";
import { toast } from "sonner";

const statusColor = {
  "En cours": "bg-blue-100 text-blue-800 border-blue-200",
  "Clôturée": "bg-green-100 text-green-800 border-green-200",
  "Abandonnée": "bg-slate-200 text-slate-700 border-slate-300",
  "En retard": "bg-red-100 text-red-800 border-red-200",
};

export default function ActionsList() {
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  const load = async () => {
    const { data } = await api.get("/actions");
    setItems(data);
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm("Supprimer cette fiche ?")) return;
    await api.delete(`/actions/${id}`);
    toast.success("Fiche supprimée");
    load();
  };

  const archive = async (id) => {
    await api.post(`/actions/${id}/archive`);
    toast.success("Fiche archivée");
    load();
  };

  return (
    <div className="space-y-6" data-testid="actions-list-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.15em] uppercase text-orange-600">Module Actions</div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mt-1">Fiches d'Amélioration</h1>
          <p className="text-slate-500 mt-1.5">Créez, suivez et archivez vos FA (IMP-05) conformément à la norme ISO 9001:2015.</p>
        </div>
        <Button onClick={() => navigate("/actions/new")} className="bg-orange-500 hover:bg-orange-600" data-testid="btn-new-action">
          <PlusCircle size={16} className="mr-2" /> Nouvelle Fiche
        </Button>
      </div>

      {items.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-slate-300" data-testid="empty-state">
          <FileText className="mx-auto text-slate-300 mb-3" size={48} />
          <h3 className="font-display font-semibold text-slate-900 text-lg">Aucune fiche pour le moment</h3>
          <p className="text-slate-500 text-sm mt-1">Commencez par créer votre première fiche d'amélioration.</p>
          <Button onClick={() => navigate("/actions/new")} className="mt-5 bg-slate-900 hover:bg-slate-800">
            Créer une fiche
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((a) => (
            <Card key={a.id} className="p-5 border-slate-200 hover:shadow-lg transition cursor-pointer" onClick={() => navigate(`/actions/${a.id}`)} data-testid={`action-card-${a.id}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Fiche N°</div>
                  <div className="font-display font-bold text-lg text-slate-900">{a.partie1?.fiche_numero || "Sans numéro"}</div>
                </div>
                <Badge className={`${statusColor[a.statut_global] || statusColor["En cours"]} border`}>{a.statut_global}</Badge>
              </div>
              <div className="mt-3 text-sm text-slate-700 line-clamp-2 min-h-[2.5em]">
                {a.partie1?.defaillance || a.partie1?.exigence || "—"}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-500">
                <div><span className="uppercase tracking-wider text-[10px] font-semibold">Type</span><div className="text-slate-700">{a.partie1?.type_action || "—"}</div></div>
                <div><span className="uppercase tracking-wider text-[10px] font-semibold">Processus</span><div className="text-slate-700">{a.partie1?.processus || "—"}</div></div>
                <div><span className="uppercase tracking-wider text-[10px] font-semibold">Date</span><div className="text-slate-700">{a.partie1?.date || "—"}</div></div>
                <div><span className="uppercase tracking-wider text-[10px] font-semibold">Détecté par</span><div className="text-slate-700 truncate">{a.partie1?.detecte_par || "—"}</div></div>
              </div>
              <div className="flex justify-end gap-1 mt-4 pt-3 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                <Button size="sm" variant="ghost" className="text-slate-600" onClick={() => archive(a.id)} data-testid={`archive-${a.id}`}>
                  <Archive size={14} />
                </Button>
                <Button size="sm" variant="ghost" className="text-red-600" onClick={() => remove(a.id)} data-testid={`delete-${a.id}`}>
                  <Trash2 size={14} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
