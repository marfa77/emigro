"use client";

import { useCallback, useEffect, useState } from "react";
import { useCalendarCopy } from "@/components/satellite/CalendarLocale";
import { botEntry, ensureWebAppSession, insideTelegramApp, webAppInitData } from "@/components/satellite/webapp-session";
import { mainSiteUrl } from "@/lib/satellite/paths";

type Person = { name: string; username: string | null; photo: string | null };
type State = { count: number; me: boolean; people: Person[]; user: { name: string } | null };

const EMPTY: State = { count: 0, me: false, people: [], user: null };

function initials(name: string): string {
  return name.trim().slice(0, 1).toUpperCase() || "·";
}

function Avatar({ person }: { person: Person }) {
  const inner = person.photo ? (
    // Telegram serves avatars from its own CDN.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={person.photo} alt="" className="h-full w-full object-cover" loading="lazy" />
  ) : (
    <span className="grid h-full w-full place-items-center bg-azulejo-100 text-sm font-semibold text-azulejo-700">{initials(person.name)}</span>
  );
  const ring = "block h-9 w-9 overflow-hidden rounded-full ring-2 ring-white";
  return person.username ? (
    <a href={`https://t.me/${person.username}`} title={person.name} className={`${ring} focus-visible:outline focus-visible:outline-2 focus-visible:outline-azulejo-600`}>
      {inner}
    </a>
  ) : (
    <span title={person.name} className={ring}>
      {inner}
    </span>
  );
}

export function GoingBlock({
  slug,
  pin = false,
  ticketHref,
  ticketLabel,
}: {
  slug: string;
  pin?: boolean;
  ticketHref?: string;
  ticketLabel?: string;
}) {
  const copy = useCalendarCopy();
  const [state, setState] = useState<State>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (going: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const body = JSON.stringify({ slug, going, initData: webAppInitData() || undefined, auth: botEntry() || undefined });
        const res = await fetch("/api/v1/events/going", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body,
        });
        if (res.status === 401) {
          if (await ensureWebAppSession()) {
            const again = await fetch("/api/v1/events/going", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ slug, going, initData: webAppInitData() || undefined, auth: botEntry() || undefined }),
            });
            if (again.ok) {
              setState((await again.json()) as State);
              return;
            }
          }
          if (insideTelegramApp()) {
            setError(copy.loginError);
            return;
          }
          window.location.href = mainSiteUrl(`/ru/tg-login?next=${encodeURIComponent(window.location.href.split("?")[0]!)}`);
          return;
        }
        if (!res.ok) throw new Error();
        setState((await res.json()) as State);
      } catch {
        setError(copy.saveError);
      } finally {
        setBusy(false);
      }
    },
    [slug, copy.loginError, copy.saveError]
  );

  useEffect(() => {
    let alive = true;
    ensureWebAppSession()
      .then(() => {
        const initData = webAppInitData();
        const auth = botEntry();
        const headers: Record<string, string> = {};
        if (initData) headers["x-telegram-init-data"] = initData;
        if (auth) headers["x-bot-entry"] = auth;
        return fetch(`/api/v1/events/going?slug=${encodeURIComponent(slug)}`, {
          cache: "no-store",
          headers,
        });
      })
      .then((res) => (res.ok ? res.json() : EMPTY))
      .then((data: State) => {
        if (!alive) return;
        setState(data);
        setLoaded(true);
        const params = new URLSearchParams(window.location.search);
        if (params.get("going") === "1") {
          params.delete("going");
          const query = params.toString();
          const hash = window.location.hash;
          window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${hash}`);
          if (data.user && !data.me) void send(true);
        }
      })
      .catch(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [slug, send]);

  function onClick() {
    if (!state.user) {
      void (async () => {
        const user = await ensureWebAppSession();
        if (user) {
          setState((current) => ({ ...current, user: { name: user.name } }));
          await send(true);
          return;
        }
        if (insideTelegramApp()) {
          setError(copy.loginError);
          return;
        }
        window.location.href = mainSiteUrl(`/ru/tg-login?next=${encodeURIComponent(window.location.href.split("?")[0]!)}`);
      })();
      return;
    }
    void send(!state.me);
  }

  const shown = state.people.slice(0, 8);
  const goingButton = (
    <button
      type="button"
      onClick={onClick}
      disabled={busy || !loaded}
      aria-pressed={state.me}
      className={`flex min-h-[50px] ${pin ? "flex-1 rounded-[14px]" : "w-full rounded-full"} items-center justify-center gap-2 px-5 text-[17px] font-semibold transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black active:opacity-80 disabled:opacity-60 ${
        state.me ? "bg-eletrico-400 text-granite-900" : pin ? "bg-black text-white" : "bg-azulejo-600 text-white hover:bg-azulejo-700"
      }`}
    >
      {state.me ? copy.goingDone : copy.going}
    </button>
  );
  const people = state.count ? (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {shown.map((person, index) => (
          <Avatar key={`${person.username || person.name}-${index}`} person={person} />
        ))}
      </div>
      <p className="text-[15px] text-black">
        {state.count} {state.count === 1 ? copy.goingOne : copy.goingMany}
      </p>
    </div>
  ) : loaded ? (
    <p className="text-[14px] leading-snug text-granite-500 [html.tg-calendar_&]:hidden">{copy.nobody}</p>
  ) : null;

  if (pin) {
    return (
      <>
        {people}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/[0.06] bg-[#F2F2F7]/95 px-4 pt-2 backdrop-blur" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <div className="mx-auto flex max-w-lg gap-2">
            {goingButton}
            {ticketHref ? (
              <a href={ticketHref} className="flex min-h-[50px] flex-1 items-center justify-center rounded-[14px] bg-[#E5E5EA] px-4 text-[17px] font-semibold text-black active:opacity-80">
                {ticketLabel}
              </a>
            ) : null}
          </div>
          {state.me ? (
            <button type="button" onClick={() => void send(false)} disabled={busy} className="mx-auto mt-1 block min-h-[32px] text-[15px] font-medium text-[#FF3B30]">
              {copy.cantGo}
            </button>
          ) : null}
          {error === copy.loginError ? (
            <a href="https://t.me/emigro_ebot?start=cal" className="mx-auto mt-1 block max-w-lg text-center text-[13px] font-medium text-[#FF3B30]">
              {error}
            </a>
          ) : error ? (
            <p className="mx-auto mt-1 max-w-lg text-center text-[13px] text-[#FF3B30]">{error}</p>
          ) : null}
        </div>
      </>
    );
  }

  return (
    <div className="mt-6">
      {goingButton}
      {state.me ? (
        <button type="button" onClick={() => void send(false)} disabled={busy} className="mt-1 min-h-[40px] w-full text-center text-[15px] font-medium text-granite-700 underline underline-offset-2">
          {copy.cantGo}
        </button>
      ) : null}
      {people ? <div className="mt-4">{people}</div> : null}
      {!state.user && loaded ? <p className="mt-2 text-[14px] leading-snug text-granite-500 [html.tg-calendar_&]:hidden">{copy.loginHint}</p> : null}
      {error === copy.loginError ? (
        <a href="https://t.me/emigro_ebot?start=cal" className="mt-2 block text-center text-[13px] font-medium text-[#FF3B30]">
          {error}
        </a>
      ) : error ? (
        <p className="mt-2 text-sm text-red-700">{error}</p>
      ) : null}
    </div>
  );
}
