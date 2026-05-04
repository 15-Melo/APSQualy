import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, ArrowRight, TrendingUp, Database } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { toast } from "sonner";

export default function IndicateursGlobal() {
  const [stats, setStats] = useState(null);
  const [processus, setProcessus] = useState([]);
  const [kpiCount, setKpiCount] = useState(0);

  const load = async () => {
    const [s, p, k] = await Promise.all([
      api.get("/kpis/stats"),
      api.get("/kpis/processus"),
      api.get("/kpis"),
    ]);
    setStats(s.data);
    setProcessus(p.data);
    setKpiCount(k.data.length);
  };
  useEffect(() => { load(); }, []);

  const seed = async () => {
    const { data } = await api.post("/kpis/seed");
    toast.success(data.message || "Initialisé");
    load();
  };

  if (!stats) return <div className="text-slate-500">Chargement…</div>;

  const byProc = stats.by_processus || {};
  const chartData = Object.entries(byProc).map(([p, v]) => ({
    name: p.replace(/^P\d+ /, "").replace(/^PP /, ""),
    total: v.count, ok: v.ok, taux: v.count ? Math.round((v.ok / v.count) * 100) : 0
  }));
  const radarData = chartData.map(c => ({ axe: c.name, value: c.taux }));

  return (
    <div className="space-y-6" data-testid="indicateurs-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-[11px] tracking-[0.15em] uppercase text-orange-600 font-semibold">Module Indicateurs Process</div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mt-1">Tableau de bord global</h1>
          <p className="text-slate-500 mt-1.5">Vue consolidée de tous vos KPI par processus. Cliquez sur un processus pour détailler.</p>
        </div>
        {kpiCount === 0 && (
          <Button variant="outline" onClick={seed} data-testid="btn-seed-kpi"><Database size={16} className="mr-2" /> Initialiser KPI exemples</Button>
        )}
      </div>

      {kpiCount === 0 ? (
        <Card className="p-12 text-center border-dashed border-slate-300">
          <BarChart3 className="mx-auto text-slate-300 mb-3" size={48} />
          <h3 className="font-display font-semibold text-slate-900 text-lg">Aucun KPI</h3>
          <p className="text-slate-500 text-sm mt-1">Initialisez les KPI d'exemple ou créez les vôtres depuis chaque processus.</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5 border-slate-200">
              <h3 className="font-display font-semibold text-slate-900 text-lg flex items-center gap-2"><TrendingUp size={18} className="text-orange-500" /> Taux d'atteinte par processus</h3>
              <p className="text-xs text-slate-500 mb-4">% de KPI atteignant leur cible</p>
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={10} interval={0} angle={-15} textAnchor="end" height={60} />
                    <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="taux" fill="#F97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-5 border-slate-200">
              <h3 className="font-display font-semibold text-slate-900 text-lg">Santé globale (radar)</h3>
              <p className="text-xs text-slate-500 mb-4">Vue 360° de la performance QSE</p>
              <div className="h-72">
                <ResponsiveContainer>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#CBD5E1" />
                    <PolarAngleAxis dataKey="axe" tick={{ fill: "#334155", fontSize: 10 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 10 }} />
                    <Radar name="Atteinte" dataKey="value" stroke="#2563EB" fill="#2563EB" fillOpacity={0.4} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <div>
            <h3 className="font-display font-semibold text-slate-900 text-xl mb-3">Processus</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {processus.map(p => {
                const s = byProc[p] || { count: 0, ok: 0, latest: [] };
                const taux = s.count ? Math.round((s.ok / s.count) * 100) : 0;
                return (
                  <Link key={p} to={`/indicateurs/${encodeURIComponent(p)}`} className="block" data-testid={`proc-card-${p}`}>
                    <Card className="p-5 border-slate-200 hover:shadow-lg hover:border-orange-300 transition cursor-pointer h-full">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">Processus</div>
                          <div className="font-display font-bold text-lg text-slate-900">{p}</div>
                        </div>
                        <ArrowRight size={16} className="text-slate-400" />
                      </div>
                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-display font-bold text-slate-900">{s.count}</span>
                        <span className="text-xs text-slate-500">KPI</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-orange-400 to-orange-600" style={{ width: `${taux}%` }} />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">{taux}%</span>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
