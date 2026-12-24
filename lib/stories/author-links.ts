/** t.me / telegram.me → handle without @ */
export function telegramHandleFromUrl(url: string): string | null {
  try {
    const { hostname, pathname } = new URL(url);
    if (hostname !== "t.me" && hostname !== "telegram.me") return null;
    const handle = pathname.replace(/^\//, "").split("/").filter(Boolean)[0];
    return handle ?? null;
  } catch {
    return null;
  }
}

export function telegramLinkLabel(url: string): string {
  const handle = telegramHandleFromUrl(url);
  return handle ? `Telegram @${handle}` : "Telegram";
}