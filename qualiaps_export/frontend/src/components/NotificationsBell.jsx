import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link } from "react-router-dom";

export default function NotificationsBell() {
  const [notifs, setNotifs] = useState({ count: 0, items: [] });

  const load = async () => {
    try {
      const { data } = await api.get("/notifications");
      setNotifs(data);
    } catch {}
  };
  useEffect(() => {
    load();
    const i = setInterval(load, 60000);
    return () => clearInterval(i);
  }, []);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="relative p-2 rounded-md hover:bg-white/5 transition" data-testid="notif-bell">
          <Bell size={18} className="text-slate-300" />
          {notifs.count > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center">
              {notifs.count > 9 ? "9+" : notifs.count}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0 bg-white" align="start" side="right" data-testid="notif-popover">
        <div className="px-4 py-3 border-b border-slate-200">
          <div className="font-display font-semibold text-slate-900">Actions en retard</div>
          <div className="text-xs text-slate-500">{notifs.count} action{notifs.count > 1 ? "s" : ""} nécessite{notifs.count > 1 ? "nt" : ""} votre attention</div>
        </div>
        <div className="max-h-96 overflow-auto divide-y divide-slate-100">
          {notifs.items.length === 0 && (
            <div className="p-6 text-center text-sm text-slate-400">Tout est à jour ✓</div>
          )}
          {notifs.items.map((n, i) => (
            <Link key={i} to={`/actions/${n.action_id}`} className="block px-4 py-3 hover:bg-slate-50" data-testid={`notif-item-${i}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-orange-600 font-semibold">Fiche {n.fiche_numero} · N°{n.numero}</div>
                  <div className="text-sm text-slate-800 truncate">{n.action}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Responsable : {n.responsable || "—"} · Délai : {n.delai}</div>
                </div>
                <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded whitespace-nowrap">+{n.retard_jours}j</span>
              </div>
            </Link>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
