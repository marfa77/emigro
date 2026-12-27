"use client";

import { useCallback, useState } from "react";
import { TelegramLoginWidget, type TelegramLoginPayload } from "@/components/wizard/TelegramLoginWidget";
import { EMIGRO_EVENTS_BOT_USERNAME } from "@/lib/events/event-invite";

function returnTarget(next: string | null): string {
  if (!next) return "/ru";
  try {
    const url = new URL(next, window.location.origin);
    const host = url.hostname;
    const ok = host === "emigro.online" || host.endsWith(".emigro.online") || host === "localhost" || host === "127.0.0.1";
    if (!ok) return "/ru";
    url.searchParams.set("going", "1");
    return url.toString();
  } catch {
    return "/ru";
  }
}

export function TelegramSignIn({ next }: { next: string | null }) {
  const [error, setError] = useState<string | null>(null);

  const onAuth = useCallback(
    async (user: TelegramLoginPayload) => {
      const res = await fetch("/api/v1/auth/telegram", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(user),
      });
      if (!res.ok) {
        setError("Telegram не подтвердил вход. Попробуйте ещё раз.");
        return;
      }
      window.location.href = returnTarget(next);
    },
    [next]
  );

  return (
    <div>
      <TelegramLoginWidget
        botUsername={EMIGRO_EVENTS_BOT_USERNAME}
        onAuth={onAuth}
        onError={() => setError("Telegram не подтвердил вход. Попробуйте ещё раз.")}
      />
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
