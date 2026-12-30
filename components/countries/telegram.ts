"use client";

export type TelegramApp = {
  initDataUnsafe?: { user?: { is_premium?: boolean } };
  ready?: () => void;
  expand?: () => void;
  isVersionAtLeast?: (version: string) => boolean;
  disableVerticalSwipes?: () => void;
  setHeaderColor?: (color: string) => void;
  shareMessage?: (id: string) => void;
  shareToStory?: (url: string, params?: { text?: string; widget_link?: { url: string; name?: string } }) => void;
  downloadFile?: (params: { url: string; file_name: string }) => void;
  openTelegramLink?: (url: string) => void;
};

/** The script also loads in ordinary browsers, so only versions tell what works. */
export function telegramApp(version = "6.0"): TelegramApp | null {
  const app = (window as unknown as { Telegram?: { WebApp?: TelegramApp & { platform?: string } } }).Telegram?.WebApp;
  return app && app.platform && app.platform !== "unknown" && app.isVersionAtLeast?.(version) ? app : null;
}
