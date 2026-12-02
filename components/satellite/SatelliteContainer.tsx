"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Header and footer width follow the page: the calendar runs wider than guides. */
export function SatelliteContainer({ className, children }: { className: string; children: ReactNode }) {
  const wide = (usePathname() || "").includes("/calendar");
  return <div className={`mx-auto ${wide ? "max-w-5xl" : "max-w-3xl"} ${className}`}>{children}</div>;
}
