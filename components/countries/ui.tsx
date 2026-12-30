import type { ReactNode } from "react";

export const BUTTON = "min-h-12 w-full rounded-xl px-4 text-[17px] font-bold disabled:opacity-60";

export function CheckRow({ checked, onChange, className = "", children }: { checked: boolean; onChange: (on: boolean) => void; className?: string; children: ReactNode }) {
  return (
    <label className={`flex min-h-12 items-center justify-between gap-4 text-[17px] font-medium ${className}`}>
      {children}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 shrink-0 accent-azulejo-600" />
    </label>
  );
}

export function TaskNote({ children }: { children: string }) {
  return children ? (
    <p role="status" className="mt-3 text-base font-bold">
      {children}
    </p>
  ) : null;
}
