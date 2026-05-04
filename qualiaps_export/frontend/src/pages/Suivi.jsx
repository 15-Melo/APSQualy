import { useEffect, useState, useMemo } from "react";
import { api } from "@/lib/api";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ExternalLink, Search } from "lucide-react";

const etatColor = {
  "En cours": "bg-blue-100 text-blue-800",
  "Fait": "bg-green-100 text-green-800",
  "Abandonnée": "bg-slate-200 text-slate-700",
  "En retard": "bg-red-100 text-red-800",
  "Non démarrée": "bg-slate-100 text-slate-600",
};

export default function Suivi() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("Tous");

  useEffect(() => { api.get("/suivi").then(({ data }) => setRows(data)); }, []);

  const filtered = useMemo(() => rows.filter(r => {
    const matchQ = (r.action + r.responsable + r.fiche_numero + r.processus).toLowerCase().includes(q.toLowerCase());
    const matchF = filter === "Tous" || r.etat_realisation === filter;
    return matchQ && matchF;
  }), [rows, q, filter]);

  return (
    <div className="space-y-6" data-testid="suivi-page">
      <div>
        <div className="text-[11px] tracking-[0.15em] uppercase text-orange-600 font-semibold">Module Suivi (IMP-13)</div>
        <h1 className="text-4xl font-display font-bold text-slate-900 mt-1">Suivi des Actions</h1>
        <p className="text-slate-500 mt-1.5">Toutes les actions issues de vos fiches sont agrégées ici automatiquement.</p>
      </div>

      <Card className="p-4 border-slate-200">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input placeholder="Rechercher une action, fiche, responsable…" value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" data-testid="search-suivi" />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Tous">Tous les états</SelectItem>
              <SelectItem value="En cours">En cours</SelectItem>
              <SelectItem value="Fait">Fait</SelectItem>
              <SelectItem value="En retard">En retard</SelectItem>
              <SelectItem value="Abandonnée">Abandonnée</SelectItem>
              <SelectItem value="Non démarrée">Non démarrée</SelectItem>
            </SelectContent>
          </Select>
          <div className="ml-auto text-sm text-slate-500">{filtered.length} / {rows.length} actions</div>
        </div>
      </Card>

      <Card className="border-slate-200 overflow-hidden">
        <div className="overflow-auto max-h-[70vh]">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-slate-100 sticky top-0">
              <tr>
                <th className="px-3 py-3 text-left font-semibold">Fiche</th>
                <th className="px-3 py-3 text-left font-semibold">N°</th>
                <th className="px-3 py-3 text-left font-semibold">Action</th>
                <th className="px-3 py-3 text-left font-semibold">Responsable</th>
                <th className="px-3 py-3 text-left font-semibold">Processus</th>
                <th className="px-3 py-3 text-left font-semibold">Délai</th>
                <th className="px-3 py-3 text-left font-semibold">État</th>
                <th className="px-3 py-3 text-left font-semibold">Commentaire</th>
                <th className="px-3 py-3 text-center font-semibold"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="text-center py-12 text-slate-400 italic">Aucune action pour le moment. Créez votre première fiche !</td></tr>
              )}
              {filtered.map((r, i) => (
                <tr key={i} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`suivi-row-${i}`}>
                  <td className="px-3 py-2.5 font-semibold text-slate-900">{r.fiche_numero}</td>
                  <td className="px-3 py-2.5 text-slate-600">{r.numero}</td>
                  <td className="px-3 py-2.5 text-slate-800 max-w-md">{r.action}</td>
                  <td className="px-3 py-2.5 text-slate-600">{r.responsable || "—"}</td>
                  <td className="px-3 py-2.5 text-slate-600">{r.processus || "—"}</td>
                  <td className="px-3 py-2.5 text-slate-600">{r.delai || "—"}</td>
                  <td className="px-3 py-2.5"><Badge className={etatColor[r.etat_realisation] || "bg-slate-100"}>{r.etat_realisation || "—"}</Badge></td>
                  <td className="px-3 py-2.5 text-slate-500 max-w-sm truncate">{r.commentaire || "—"}</td>
                  <td className="px-3 py-2.5 text-center">
                    <Link to={`/actions/${r.action_id}`} className="text-orange-600 hover:text-orange-700"><ExternalLink size={14} /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
