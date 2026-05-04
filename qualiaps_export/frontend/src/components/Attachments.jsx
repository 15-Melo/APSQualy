import { useEffect, useState, useRef } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Paperclip, Upload, Trash2, Download, File as FileIcon } from "lucide-react";
import { toast } from "sonner";

export default function Attachments({ actionId, attachments = [], onChange }) {
  const ref = useRef();
  const [busy, setBusy] = useState(false);

  const upload = async (files) => {
    if (!actionId) return toast.error("Enregistrez d'abord la fiche.");
    setBusy(true);
    try {
      for (const f of files) {
        if (f.size > 10 * 1024 * 1024) { toast.error(`${f.name}: max 10 Mo`); continue; }
        const b64 = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result.split(",")[1]);
          r.onerror = rej;
          r.readAsDataURL(f);
        });
        const { data } = await api.post(`/actions/${actionId}/attachments`, {
          filename: f.name, content_type: f.type, data: b64, size: f.size
        });
        onChange([...(attachments || []), data]);
      }
      toast.success("Pièce(s) jointe(s) ajoutée(s)");
    } catch (e) {
      toast.error("Erreur upload: " + (e.response?.data?.detail || e.message));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };

  const dl = async (att) => {
    const { data } = await api.get(`/actions/${actionId}/attachments/${att.id}`);
    const bin = atob(data.data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const blob = new Blob([bytes], { type: data.content_type || "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = data.filename; a.click();
    URL.revokeObjectURL(url);
  };

  const rm = async (attId) => {
    if (!window.confirm("Supprimer cette pièce jointe ?")) return;
    await api.delete(`/actions/${actionId}/attachments/${attId}`);
    onChange(attachments.filter(a => a.id !== attId));
    toast.success("Supprimée");
  };

  const fmtSize = (b) => b < 1024 ? `${b} o` : b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} Ko` : `${(b / 1024 / 1024).toFixed(2)} Mo`;

  return (
    <div className="space-y-3" data-testid="attachments">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Paperclip size={16} /> Pièces jointes ({attachments.length})
        </div>
        <Button size="sm" variant="outline" onClick={() => ref.current?.click()} disabled={busy || !actionId} data-testid="btn-upload">
          <Upload size={14} className="mr-1.5" /> {busy ? "Chargement…" : "Ajouter"}
        </Button>
        <input ref={ref} type="file" multiple className="hidden" onChange={(e) => upload(Array.from(e.target.files))} />
      </div>
      {!actionId && <div className="text-xs text-slate-400 italic">Enregistrez la fiche pour ajouter des preuves.</div>}
      <div className="space-y-1.5">
        {attachments.map(a => (
          <div key={a.id} className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm" data-testid={`att-${a.id}`}>
            <FileIcon size={14} className="text-orange-500 shrink-0" />
            <span className="truncate flex-1 text-slate-800">{a.filename}</span>
            <span className="text-xs text-slate-500 whitespace-nowrap">{fmtSize(a.size || 0)}</span>
            <button onClick={() => dl(a)} className="p-1 text-slate-600 hover:text-slate-900"><Download size={14} /></button>
            <button onClick={() => rm(a.id)} className="p-1 text-red-500 hover:text-red-700"><Trash2 size={14} /></button>
          </div>
        ))}
        {attachments.length === 0 && actionId && <div className="text-xs text-slate-400 italic py-2">Aucune preuve jointe.</div>}
      </div>
    </div>
  );
}
