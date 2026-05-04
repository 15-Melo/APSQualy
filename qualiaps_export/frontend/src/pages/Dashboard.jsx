import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";
import { Card } from "@/components/ui/card";
import { Activity, CheckCircle2, Clock, AlertTriangle, FolderLock } from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";

const COLORS = ["#F97316", "#2563EB", "#16A34A", "#DC2626", "#0EA5E9", "#A855F7"];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [docStats, setDocStats] = useState(null);

  const load = async () => {
    const [a, d] = await Promise.all([api.get("/actions/stats"), api.get("/documents/stats")]);
    setStats(a.data);
    setDocStats(d.data);
  };

  useEffect(() => { load(); }, []);

  if (!stats) return <div className="text-slate-500">Chargement…</div>;

  const statusData = Object.entries(stats.by_status || {}).map(([k, v]) => ({ name: k, value: v }));
  const processusData = Object.entries(stats.by_processus || {}).map(([k, v]) => ({ name: k, value: v }));
  const radarData = [
    { axe: "Actions créées", value: Math.min(stats.total * 10, 100) },
    { axe: "Taux clôture", value: stats.closure_rate },
    { axe: "Maturité docs", value: docStats?.maturite_rate || 0 },
    { axe: "Efficacité", value: stats.efficacite?.Efficace ? Math.min(stats.efficacite.Efficace * 20, 100) : 0 },
    { axe: "Réactivité", value: Math.max(100 - (stats.late || 0) * 15, 0) },
  ];

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.15em] uppercase text-orange-600">APS Consulting · Management QSE</div>
          <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-slate-900 mt-1">Tableau de bord</h1>
          <p className="text-slate-500 mt-1.5">Pilotez vos actions d'amélioration, votre maîtrise documentaire et vos indicateurs ISO 9001 en un seul écran.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard label="Fiches d'amélioration" value={stats.total} sub="Total cumulé" icon={Activity} accent="slate" testid="stat-total" />
        <StatCard label="Clôturées" value={stats.closed} sub={`${stats.closure_rate}% de clôture`} icon={CheckCircle2} accent="green" testid="stat-closed" />
        <StatCard label="En cours" value={stats.in_progress} icon={Clock} accent="blue" testid="stat-inprogress" />
        <StatCard label="En retard" value={stats.late} icon={AlertTriangle} accent="red" testid="stat-late" />
        <StatCard label="Documents QSE" value={docStats?.total || 0} sub={`${docStats?.maturite_rate || 0}% à jour`} icon={FolderLock} accent="orange" testid="stat-docs" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="p-5 border-slate-200 lg:col-span-1" data-testid="chart-status">
          <h3 className="font-display font-semibold text-slate-900 text-lg">Répartition des statuts</h3>
          <p className="text-xs text-slate-500 mb-4">Actions par état global</p>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={85} paddingAngle={3}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 border-slate-200 lg:col-span-2" data-testid="chart-processus">
          <h3 className="font-display font-semibold text-slate-900 text-lg">Actions par processus</h3>
          <p className="text-xs text-slate-500 mb-4">Quels processus génèrent le plus d'améliorations ?</p>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={processusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#F97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 border-slate-200 lg:col-span-3" data-testid="chart-radar">
          <h3 className="font-display font-semibold text-slate-900 text-lg">Maturité QSE · Vue radar</h3>
          <p className="text-xs text-slate-500 mb-4">Santé globale du système de management (scores sur 100)</p>
          <div className="h-80">
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis dataKey="axe" tick={{ fill: "#334155", fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 10 }} />
                <Radar name="Score" dataKey="value" stroke="#F97316" fill="#F97316" fillOpacity={0.45} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
