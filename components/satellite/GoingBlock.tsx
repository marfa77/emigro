"use client";

import { useCallback, useEffect, useState } from "react";
import { mainSiteUrl } from "@/lib/satellite/paths";

type Person = { name: string; username: string | null; photo: string | null };
type State = { count: number; me: boolean; people: Person[]; user: { name: string } | null };

const EMPTY: State = { count: 0, me: false, people: [], user: null };

function initials(name: string): string {
  return name.trim().slice(0, 1).toUpperCase() || "·";
}

function goingWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "идёт";
  return "идут";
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

export function GoingBlock({ slug }: { slug: string }) {
  const [state, setState] = useState<State>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    async (going: boolean) => {
      setBusy(true);
      setError(null);
      try {
        const res = await fetch("/api/v1/events/going", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ slug, going }),
        });
        if (res.status === 401) {
          window.location.href = mainSiteUrl(`/ru/tg-login?next=${encodeURIComponent(window.location.href.split("?")[0]!)}`);
          return;
        }
        if (!res.ok) throw new Error();
        setState((await res.json()) as State);
      } catch {
        setError("Не получилось сохранить. Обновите страницу и нажмите ещё раз.");
      } finally {
        setBusy(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    let alive = true;
    fetch(`/api/v1/events/going?slug=${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : EMPTY))
      .then((data: State) => {
        if (!alive) return;
        setState(data);
        setLoaded(true);
        const params = new URLSearchParams(window.location.search);
        if (params.get("going") === "1") {
          params.delete("going");
          const query = params.toString();
          window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
          if (data.user && !data.me) void send(true);
        }
      })
      .catch(() => setLoaded(true));
    return () => {
      alive = false;
    };
  }, [slug, send]);

  function onClick() {
    if (!state.user) {
      window.location.href = mainSiteUrl(`/ru/tg-login?next=${encodeURIComponent(window.location.href.split("?")[0]!)}`);
      return;
    }
    void send(!state.me);
  }

  const shown = state.people.slice(0, 8);
  return (
    <div className="mt-6 border-t border-granite-100 pt-5">
      <button
        type="button"
        onClick={onClick}
        disabled={busy || !loaded}
        aria-pressed={state.me}
        className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-600 disabled:opacity-60 ${
          state.me ? "bg-eletrico-400 text-granite-900 hover:bg-eletrico-300" : "border-2 border-granite-900 text-granite-900 hover:bg-granite-50"
        }`}
      >
        {state.me ? "Вы идёте" : "Я иду"}
      </button>
      {state.me ? (
        <button type="button" onClick={() => void send(false)} disabled={busy} className="mt-2 w-full text-center text-sm text-granite-500 underline underline-offset-2">
          Не смогу пойти
        </button>
      ) : null}
      {state.count ? (
        <div className="mt-4 flex items-center gap-3">
          <div className="flex -space-x-2">
            {shown.map((person, index) => (
              <Avatar key={`${person.username || person.name}-${index}`} person={person} />
            ))}
          </div>
          <p className="text-sm text-granite-700">
            {state.count} {goingWord(state.count)}
          </p>
        </div>
      ) : loaded ? (
        <p className="mt-3 text-sm text-granite-500">Пока никто не отметился. Отметьтесь первым, чтобы другие знали, с кем встретиться.</p>
      ) : null}
      {!state.user && loaded ? (
        <p className="mt-2 text-xs text-granite-500">Вход через Telegram. Другие увидят ваше имя и аватар.</p>
      ) : null}
      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
