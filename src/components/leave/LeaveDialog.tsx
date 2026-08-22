"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { LeaveForm } from "./LeaveForm";

export function LeaveDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const listener = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [onClose, open]);
  if (!open) return null;
  return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="leave-dialog-title" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl sm:p-7"><div className="mb-6 flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Time away</p><h2 id="leave-dialog-title" className="mt-1 text-2xl font-bold">Request leave</h2><p className="mt-1 text-sm text-slate-500">Share the dates and a short reason.</p></div><button aria-label="Close leave request" onClick={onClose} className="rounded-xl border p-2 text-slate-500 hover:bg-slate-50"><X size={18} /></button></div><LeaveForm onSubmitted={onClose} /></div></div>;
}
