"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useCopy } from "@/components/countries/lang";

/** Native dialog: focus stays inside, Escape and a tap outside close it. */
export function BottomSheet({
  title,
  onClose,
  children,
  footer,
  compact,
  fitViewport,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Pinned below body (e.g. unlock actions). */
  footer?: ReactNode;
  /** Smaller title row for unlock sheet. */
  compact?: boolean;
  /** No body scroll — flex child fills remaining viewport height. */
  fitViewport?: boolean;
}) {
  const copy = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);

  const padX = compact ? "px-3" : "px-5";
  const padTop = compact ? "pt-2" : "pt-5";

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      aria-labelledby="sheet-title"
      className={`m-0 mt-auto flex w-full max-w-none flex-col overflow-hidden rounded-t-2xl bg-white p-0 text-azulejo-900 backdrop:bg-azulejo-900/60 sm:mx-auto sm:max-w-[480px] ${
        fitViewport && footer ? "h-[92dvh] max-h-[92dvh]" : "max-h-[92dvh]"
      }`}
    >
      <div className={`flex min-h-0 flex-1 flex-col ${padX} ${padTop}`}>
        <div className={`flex shrink-0 items-center justify-between gap-2 ${compact ? "" : "items-start gap-4"}`}>
          <h2 id="sheet-title" className={`min-w-0 font-bold leading-tight ${compact ? "truncate text-lg" : "text-2xl"}`}>
            {title}
          </h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className={`shrink-0 font-medium text-azulejo-600 ${compact ? "min-h-9 px-1 text-sm" : "-mr-2 -mt-1 min-h-11 px-2 text-base"}`}
          >
            {copy.close}
          </button>
        </div>
        <div
          className={
            fitViewport && footer
              ? "flex min-h-0 flex-1 flex-col overflow-hidden"
              : footer
                ? "min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3"
                : "min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[calc(1.25rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom)))]"
          }
        >
          {children}
        </div>
        {footer ? (
          <div
            className={`shrink-0 border-t border-azulejo-100 pb-[calc(0.75rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom)))] ${compact ? "pt-2" : "pt-3"}`}
          >
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>
  );
}