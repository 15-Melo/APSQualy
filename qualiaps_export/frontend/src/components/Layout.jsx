import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutDashboard, ClipboardList, Activity, FolderLock, PlusCircle, ShieldCheck, Users, BarChart3 } from "lucide-react";
import Logo from "@/components/Logo";
import NotificationsBell from "@/components/NotificationsBell";

const nav = [
  { to: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard, testid: "nav-dashboard" },
  { to: "/actions", label: "Actions d'Amélioration", icon: ClipboardList, testid: "nav-actions" },
  { to: "/suivi", label: "Suivi des Actions", icon: Activity, testid: "nav-suivi" },
  { to: "/documents", label: "Maîtrise Documentaire", icon: FolderLock, testid: "nav-documents" },
  { to: "/audits", label: "Audits", icon: ShieldCheck, testid: "nav-audits" },
  { to: "/revues", label: "Revue de Direction", icon: Users, testid: "nav-revues" },
  { to: "/indicateurs", label: "Indicateurs Process", icon: BarChart3, testid: "nav-indicateurs" },
];

export default function Layout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="sidebar-dark w-[260px] fixed inset-y-0 left-0 flex flex-col" data-testid="sidebar">
        <div className="px-5 py-6 border-b border-slate-800 flex items-center justify-between gap-2">
          <div>
            <Logo onDark size="md" />
            <p className="text-[11px] text-slate-400 mt-2 tracking-wide">Management QSE · APS Consulting</p>
          </div>
          <NotificationsBell />
        </div>
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {nav.map(({ to, label, icon: Icon, testid }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
              data-testid={testid}
            >
              <Icon size={18} strokeWidth={1.7} />
              <span>{label}</span>
            </NavLink>
          ))}
          <div className="pt-4">
            <NavLink
              to="/actions/new"
              className="flex items-center gap-2 mx-2 mt-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-md transition"
              data-testid="nav-new-action"
            >
              <PlusCircle size={16} />
              Nouvelle fiche
            </NavLink>
          </div>
        </nav>
        <div className="px-5 py-4 border-t border-slate-800 text-xs text-slate-500">
          <div className="font-display font-semibold text-slate-300">QualiAPS v1.1</div>
          <div>ISO 9001:2015 · Pilotage QSE</div>
        </div>
      </aside>

      <main className="ml-[260px] flex-1 min-h-screen">
        <div className="px-6 md:px-10 py-6 md:py-8 max-w-[1800px]">
          <Outlet key={location.pathname} />
        </div>
      </main>
    </div>
  );
}
