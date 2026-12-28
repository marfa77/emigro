import type { ReactNode } from "react";

export function CaminoSectionHeading({ n, children }: { n: number; children: ReactNode }) {
  return (
    <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[26px]">
      <span
        className="mr-2.5 inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-corridor-50 text-base font-bold text-corridor-700 align-middle"
        aria-hidden
      >
        {n}
      </span>
      {children}
    </h2>
  );
}