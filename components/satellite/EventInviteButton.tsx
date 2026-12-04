"use client";

import { useRef, useState } from "react";
import { Send } from "lucide-react";
import { useCalendarCopy } from "@/components/satellite/CalendarLocale";
import { telegramShareUrl } from "@/lib/telegram/public-url";

type WebApp = {
  initData?: string;
  platform?: string;
  shareMessage?: (id: string, callback?: (sent: boolean) => void) => void;
  openTelegramLink?: (url: string) => void;
  HapticFeedback?: {
    impactOccurred?: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred?: (type: "error" | "success" | "warning") => void;
  };
  onEvent?: (event: string, handler: (payload?: { error?: string }) => void) => void;
  offEvent?: (event: string, handler: (payload?: { error?: string }) => void) => void;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: WebApp };
    TelegramWebviewProxy?: unknown;
  }
}

type Prepared = { id: string; exp: number };

function absoluteUrl(href: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  return new URL(href, window.location.origin).toString();
}

function telegramApp(): WebApp | null {
  const app = window.Telegram?.WebApp;
  if (!app || !app.platform || app.platform === "unknown") return null;
  return app;
}

function insideTelegram(): boolean {
  if (window.TelegramWebviewProxy) return true;
  if (telegramApp()) return true;
  return /Telegram/i.test(navigator.userAgent);
}

function sharePrepared(app: WebApp, id: string): Promise<"sent" | "declined" | "unsupported"> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: "sent" | "declined" | "unsupported") => {
      if (settled) return;
      settled = true;
      app.offEvent?.("shareMessageSent", onSent);
      app.offEvent?.("shareMessageFailed", onFailed);
      resolve(value);
    };
    const onSent = () => finish("sent");
    const onFailed = (payload?: { error?: string }) => finish(payload?.error === "UNSUPPORTED" ? "unsupported" : "declined");
    app.onEvent?.("shareMessageSent", onSent);
    app.onEvent?.("shareMessageFailed", onFailed);
    try {
      app.shareMessage?.(id, (sent) => finish(sent ? "sent" : "declined"));
    } catch {
      finish("unsupported");
    }
  });
}

async function systemShare(title: string, text: string, url: string): Promise<boolean> {
  if (!navigator.share) return false;
  try {
    await navigator.share({ title, text, url });
    return true;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return true;
    try {
      await navigator.share({ title, text: `${text}\n${url}` });
      return true;
    } catch (again) {
      if (again instanceof Error && again.name === "AbortError") return true;
      return false;
    }
  }
}

export function EventInviteButton({
  slug,
  href,
  title,
  text,
  variant = "bar",
}: {
  slug: string;
  href: string;
  title: string;
  text: string;
  variant?: "bar" | "icon";
}) {
  const copy = useCalendarCopy();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const prepared = useRef<Prepared | null>(null);

  async function preparedId(initData: string): Promise<string | null> {
    const cached = prepared.current;
    if (cached && cached.exp > Date.now() / 1000 + 15) return cached.id;
    const res = await fetch("/api/v1/events/share", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug, initData }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: string; expiration_date?: number | null };
    if (!data.id) return null;
    prepared.current = { id: data.id, exp: data.expiration_date || Math.floor(Date.now() / 1000) + 60 * 10 };
    return data.id;
  }

  async function invite() {
    if (busy) return;
    setBusy(true);
    const url = absoluteUrl(href);
    const app = telegramApp();
    app?.HapticFeedback?.impactOccurred?.("medium");
    try {
      if (app?.initData && app.shareMessage) {
        const id = await preparedId(app.initData);
        if (id) {
          const result = await sharePrepared(app, id);
          if (result === "sent") {
            setSent(true);
            app.HapticFeedback?.notificationOccurred?.("success");
            return;
          }
          if (result === "declined") return;
        }
      }
      if (insideTelegram()) {
        const share = telegramShareUrl({ url, text });
        if (app?.openTelegramLink) app.openTelegramLink(share);
        else window.location.href = `tg://msg_url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
        setSent(true);
        return;
      }
      if (await systemShare(title, text, url)) {
        setSent(true);
        return;
      }
      window.location.assign(telegramShareUrl({ url, text }));
    } finally {
      setBusy(false);
    }
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          void invite();
        }}
        disabled={busy}
        aria-label={sent ? copy.inviteAgain : copy.invite}
        className="grid h-11 w-11 place-items-center rounded-full text-[#8E8E93] active:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007AFF] disabled:opacity-60"
      >
        <Send size={18} aria-hidden />
      </button>
    );
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => void invite()}
        disabled={busy}
        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#E5E5EA] px-5 text-[17px] font-semibold text-black active:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:opacity-60"
      >
        <Send size={16} aria-hidden />
        {sent ? copy.inviteAgain : copy.invite}
      </button>
      <p className="mt-2 text-center text-[13px] text-[#8E8E93]">
        {sent ? copy.inviteSent : copy.inviteHint}
      </p>
    </div>
  );
}
