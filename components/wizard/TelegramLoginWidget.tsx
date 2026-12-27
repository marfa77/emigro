"use client";

import { useEffect, useRef } from "react";

export type TelegramLoginPayload = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
};

const DEFAULT_BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim() ?? "";

type Props = {
  /** Defaults to NEXT_PUBLIC_TELEGRAM_BOT_USERNAME (@emigro_chat_bot on wizard flows). */
  botUsername?: string;
  onAuth: (user: TelegramLoginPayload) => void | Promise<void>;
  onError?: (message: string) => void;
  buttonSize?: "large" | "medium" | "small";
};

declare global {
  interface Window {
    onEmigroTelegramAuth?: (user: TelegramLoginPayload) => void;
  }
}

export function TelegramLoginWidget({ botUsername, onAuth, onError, buttonSize = "large" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const resolvedUsername = (botUsername ?? DEFAULT_BOT_USERNAME).trim();

  useEffect(() => {
    if (!resolvedUsername || !containerRef.current) return;

    window.onEmigroTelegramAuth = async (user) => {
      try {
        await onAuth(user);
      } catch {
        onError?.("Не удалось отправить отчёт в Telegram");
      }
    };

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?22";
    script.async = true;
    script.setAttribute("data-telegram-login", resolvedUsername.replace(/^@/, ""));
    script.setAttribute("data-size", buttonSize);
    script.setAttribute("data-onauth", "onEmigroTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");

    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(script);

    return () => {
      delete window.onEmigroTelegramAuth;
    };
  }, [onAuth, onError, buttonSize, resolvedUsername]);

  if (!resolvedUsername) {
    return (
      <p className="text-sm text-amber-800">
        Виджет Telegram не настроен: задайте <code>botUsername</code> или{" "}
        <code>NEXT_PUBLIC_TELEGRAM_BOT_USERNAME</code> (тот же бот, что токен на сервере для этой страницы).
      </p>
    );
  }

  return <div ref={containerRef} className="min-h-[44px]" />;
}
