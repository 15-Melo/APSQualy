import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, ArrowLeft, TrendingUp } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from "recharts";
import { toast } from "sonner";

const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];
const currentYear = new Date().getFullYear();

export default function IndicateursProcessus() {
  const { processus } = useParams();
  const decoded = decodeURIComponent(processus || "");
  const [kpis, setKpis] = useState([]);
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(String(currentYear));
  const [draft, setDraft] = useState({ processus: decoded, nom: "", unite: "", cible: 0, sens: "max", mode_calcul: "" });
  const [selectedKpi, setSelectedKpi] = useState(null);

  const load = async () => {
    const { data } = await api.get(`/kpis?processus=${encodeURIComponent(decoded)}`);
    setKpis(data);
    if (data.length && !selectedKpi) setSelectedKpi(data[0]);
  };
  useEffect(() => { load(); }, [decoded]);

  const save = async () => {
    if (!draft.nom) return toast.error("Nom requis");
    await api.post("/kpis", { ...draft, cible: parseFloat(draft.cible) || 0 });
    setOpen(false);
    setDraft({ processus: decoded, nom: "", unite: "", cible: 0, sens: "max", mode_calcul: "" });
    toast.success("KPI créé");
    load();
  };
  const remove = async (id) => {
    if (!window.confirm("Supprimer ce KPI ?")) return;
    await api.delete(`/kpis/${id}`);
    if (selectedKpi?.id === id) setSelectedKpi(null);
    load();
  };

  const saveValeur = async (kpi, mois, val) => {
    const key = `${year}-${String(mois + 1).padStart(2, "0")}`;
    const newK = { ...kpi, valeurs: { ...(kpi.valeurs || {}), [key]: parseFloat(val) || 0 } };
    if (val === "" || val === null) delete newK.valeurs[key];
    const { data } = await api.put(`/kpis/${kpi.id}`, newK);
    setKpis(kpis.map(k => k.id === kpi.id ? data : k));
    if (selectedKpi?.id === kpi.id) setSelectedKpi(data);
  };

  const chartData = useMemo(() => {
    if (!selectedKpi) return [];
    return MOIS.map((m, i) => {
      const key = `${year}-${String(i + 1).padStart(2, "0")}`;
      const v = selectedKpi.valeurs?.[key];
      return { mois: m, valeur: v !== undefined ? v : null, cible: selectedKpi.cible };
    });
  }, [selectedKpi, year]);

  return (
    <div className="space-y-6" data-testid="indicateurs-processus-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Link to="/indicateurs"><Button variant="ghost" size="sm"><ArrowLeft size={16} /></Button></Link>
          <div>
            <div className="text-[11px] tracking-[0.15em] uppercase text-orange-600 font-semibold">Tableau de bord processus</div>
            <h1 className="text-4xl font-display font-bold text-slate-900 mt-1">{decoded}</h1>
            <p className="text-slate-500 mt-1.5">Saisissez vos valeurs mensuelles et suivez l'évolution.</p>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <Label className="text-xs">Année</Label>
          <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} className="w-24" />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button className="bg-orange-500 hover:bg-orange-600" data-testid="btn-new-kpi"><Plus size={16} className="mr-2" /> Nouveau KPI</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Nouveau KPI · {decoded}</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Nom de l'indicateur</Label><Input value={draft.nom} onChange={(e) => setDraft({ ...draft, nom: e.target.value })} /></div>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Unité</Label><Input placeholder="%, €, jours" value={draft.unite} onChange={(e) => setDraft({ ...draft, unite: e.target.value })} /></div>
                  <div><Label>Cible</Label><Input type="number" value={draft.cible} onChange={(e) => setDraft({ ...draft, cible: e.target.value })} /></div>
                  <div><Label>Sens</Label>
                    <Select value={draft.sens} onValueChange={(v) => setDraft({ ...draft, sens: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="max">↑ plus = mieux</SelectItem><SelectItem value="min">↓ moins = mieux</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
                <div><Label>Mode de calcul</Label><Input value={draft.mode_calcul} onChange={(e) => setDraft({ ...draft, mode_calcul: e.target.value })} /></div>
              </div>
              <DialogFooter><Button onClick={save} className="bg-orange-500 hover:bg-orange-600">Enregistrer</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {kpis.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-slate-300">
          <TrendingUp className="mx-auto text-slate-300 mb-3" size={48} />
          <h3 className="font-display font-semibold text-slate-900 text-lg">Aucun KPI pour ce processus</h3>
        </Card>
      ) : (
        <>
          {/* Matrix saisie */}
          <Card className="border-slate-200 overflow-hidden">
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-900 text-slate-100">
                  <tr>
                    <th className="px-3 py-3 text-left font-semibold">Indicateur</th>
                    <th className="px-2 py-3 text-center">Cible</th>
                    {MOIS.map(m => <th key={m} className="px-2 py-3 text-center font-semibold w-16">{m}</th>)}
                    <th className="px-2 py-3 text-center">Moy.</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {kpis.map(k => {
                    const vals = MOIS.map((_, i) => k.valeurs?.[`${year}-${String(i + 1).padStart(2, "0")}`]);
                    const defined = vals.filter(v => v !== undefined);
                    const avg = defined.length ? (defined.reduce((a, b) => a + b, 0) / defined.length).toFixed(1) : "—";
                    return (
                      <tr key={k.id} onClick={() => setSelectedKpi(k)} className={`border-b border-slate-100 hover:bg-slate-50 cursor-pointer ${selectedKpi?.id === k.id ? "bg-orange-50" : ""}`} data-testid={`kpi-row-${k.id}`}>
                        <td className="px-3 py-2">
                          <div className="font-semibold text-slate-900 text-sm">{k.nom}</div>
                          <div className="text-[10px] text-slate-500">{k.unite} · {k.sens === "max" ? "↑" : "↓"}</div>
                        </td>
                        <td className="px-2 py-2 text-center font-semibold text-slate-700">{k.cible}{k.unite}</td>
                        {vals.map((v, i) => (
                          <td key={i} className="px-1 py-1 text-center">
                            <input
                              type="number"
                              step="any"
                              defaultValue={v ?? ""}
                              onClick={(e) => e.stopPropagation()}
                              onBlur={(e) => { if (e.target.value !== String(v ?? "")) saveValeur(k, i, e.target.value); }}
                              className="w-14 px-1 py-1 text-center text-xs border border-transparent hover:border-slate-200 focus:border-orange-400 rounded"
                              data-testid={`kpi-input-${k.id}-${i}`}
                            />
                          </td>
                        ))}
                        <td className="px-2 py-2 text-center font-semibold text-orange-600">{avg}</td>
                        <td className="px-2 text-center" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => remove(k.id)} className="text-red-500 hover:text-red-700"><Trash2 size={13} /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Chart selected KPI */}
          {selectedKpi && (
            <Card className="p-5 border-slate-200">
              <div className="flex items-baseline justify-between mb-4">
                <div>
                  <h3 className="font-display font-semibold text-slate-900 text-lg">{selectedKpi.nom}</h3>
                  <p className="text-xs text-slate-500">Évolution {year} · Cible : {selectedKpi.cible}{selectedKpi.unite} ({selectedKpi.sens === "max" ? "à maximiser" : "à minimiser"})</p>
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="mois" stroke="#64748B" fontSize={11} />
                    <YAxis stroke="#64748B" fontSize={11} />
                    <Tooltip />
                    <Legend />
                    <ReferenceLine y={selectedKpi.cible} stroke="#DC2626" strokeDasharray="4 4" label={{ value: "Cible", fill: "#DC2626", fontSize: 10, position: "insideTopRight" }} />
                    <Line type="monotone" dataKey="valeur" stroke="#F97316" strokeWidth={2.5} dot={{ r: 5, fill: "#F97316" }} connectNulls name="Réalisé" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
