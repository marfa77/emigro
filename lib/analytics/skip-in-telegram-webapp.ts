/** True when the calendar Mini App (Telegram WebView) should not load marketing analytics. */
export function shouldSkipMarketingAnalytics(): boolean {
  if (typeof window === "undefined") return false;
  try {
    // Session recorders must never see which countries a person marks.
    if (/^\/(?:en|ru)\/countries(?:\/|$)/.test(window.location.pathname)) return true;
    if (document.documentElement.classList.contains("tg-calendar")) return true;
    if (/[?&]app=1(?:&|$)/.test(window.location.search)) return true;
    if (/(?:^|; )emigro_cal_app=1(?:;|$)/.test(document.cookie)) return true;
    if (/Telegram/i.test(navigator.userAgent)) return true;
    if (
      Boolean((window as Window & { TelegramWebviewProxy?: unknown }).TelegramWebviewProxy) ||
      Boolean((window as Window & { Telegram?: { WebApp?: { initData?: string } } }).Telegram?.WebApp?.initData)
    ) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}