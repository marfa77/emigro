"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useCopy } from "@/components/countries/lang";

/** Native dialog: focus stays inside, Escape and a tap outside close it. */
export function BottomSheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Pinned below scrollable body (e.g. unlock actions). */
  footer?: ReactNode;
}) {
  const copy = useCopy();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      aria-labelledby="sheet-title"
      className="m-0 mt-auto flex max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-2xl bg-white p-0 text-azulejo-900 backdrop:bg-azulejo-900/60 sm:mx-auto sm:max-w-[480px]"
    >
      <div className="flex min-h-0 flex-1 flex-col px-5 pt-5">
        <div className="flex shrink-0 items-start justify-between gap-4">
          <h2 id="sheet-title" className="text-2xl font-bold leading-tight">
            {title}
          </h2>
          <button type="button" onClick={() => dialog.current?.close()} className="-mr-2 -mt-1 min-h-11 px-2 text-base font-medium text-azulejo-600">
            {copy.close}
          </button>
        </div>
        <div
          className={
            footer
              ? "min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3"
              : "min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[calc(1.25rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom)))]"
          }
        >
          {children}
        </div>
        {footer ? (
          <div className="shrink-0 border-t border-azulejo-100 pb-[calc(1.25rem+var(--tg-safe-area-inset-bottom,env(safe-area-inset-bottom)))] pt-3">
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
