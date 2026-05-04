import { Card } from "@/components/ui/card";

export default function StatCard({ label, value, sub, icon: Icon, accent = "slate", testid }) {
  const accentMap = {
    slate: "bg-slate-100 text-slate-700",
    orange: "bg-orange-100 text-orange-700",
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
  };
  return (
    <Card className="p-5 border-slate-200 hover:shadow-md transition-shadow" data-testid={testid}>
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-500">{label}</div>
          <div className="text-3xl font-display font-bold text-slate-900 mt-1.5">{value}</div>
          {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
        </div>
        {Icon && (
          <div className={`h-9 w-9 rounded-md flex items-center justify-center ${accentMap[accent]}`}>
            <Icon size={18} strokeWidth={1.7} />
          </div>
        )}
      </div>
    </Card>
  );
}
