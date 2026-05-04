import { Hexagon } from "lucide-react";

export default function Logo({ size = "md", onDark = false }) {
  const textSize = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";
  const iconSize = size === "lg" ? 32 : size === "sm" ? 20 : 26;
  return (
    <div className="flex items-center gap-2.5" data-testid="app-logo">
      <div className="relative">
        <Hexagon size={iconSize} strokeWidth={2.2} className="text-orange-500" fill="#F97316" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-[10px] font-display">Q</span>
        </div>
      </div>
      <div className={`font-display font-bold ${textSize} leading-none`}>
        <span className={onDark ? "text-white" : "text-slate-900"}>Quali</span>
        <span className="text-orange-500">APS</span>
      </div>
    </div>
  );
}
