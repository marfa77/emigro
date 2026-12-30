"use client";

import { BottomSheet } from "@/components/countries/BottomSheet";
import { COPY } from "@/lib/countries/copy";
import type { Country } from "@/lib/countries/list";
import { isCounted, STATUSES, type Status } from "@/lib/countries/marks";
import { STATUS_COLOR } from "@/lib/countries/status-color";

type Props = {
  country: Country;
  current?: Status;
  onPick: (status: Status | null) => void;
  onClose: () => void;
};

export function StatusSheet({ country, current, onPick, onClose }: Props) {
  return (
    <BottomSheet title={country.name} onClose={onClose}>
      <ul className="mt-3">
        {STATUSES.map((status) => (
          <li key={status} className="border-b border-azulejo-100">
            <button
              type="button"
              aria-pressed={current === status}
              onClick={() => onPick(status)}
              className="flex min-h-14 w-full items-center gap-3 text-left text-lg"
            >
              <span aria-hidden className="h-5 w-5 shrink-0 rounded-full border border-azulejo-600" style={{ background: STATUS_COLOR[status] }} />
              <span className={current === status ? "font-bold" : "font-medium"}>{COPY.status[status]}</span>
              {!isCounted(status) && <span className="ml-auto text-sm text-granite-700">{COPY.notCounted}</span>}
            </button>
          </li>
        ))}
      </ul>
      {current && (
        <button type="button" onClick={() => onPick(null)} className="mt-2 min-h-12 text-base font-medium text-red-700">
          {COPY.remove}
        </button>
      )}
    </BottomSheet>
  );
}
