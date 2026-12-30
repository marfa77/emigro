import { cardText, isFestive } from "@/lib/countries/card";
import { COPY } from "@/lib/countries/copy";
import { cardImage, loadCard, type ShareRepo } from "@/lib/countries/share";
import { publicSiteUrl } from "@/lib/site-url";

type Reply = { text: string; photo: string | null; button: { text: string; web_app: { url: string } } };

/** /start map, or /start c_<token> from a friend's card. Null when the message is about something else. */
export async function countriesStart(text: string, repo: ShareRepo): Promise<Reply | null> {
  const payload = text.trim().match(/^\/start(?:@\w+)?\s+(map|c_[A-Za-z0-9_-]{22})$/)?.[1];
  if (!payload) return null;
  const app = `${publicSiteUrl()}/en/countries`;
  const own = { text: "Make my map", web_app: { url: app } };
  if (payload === "map") return { text: "Your travel map is ready. Tap the countries you’ve been to.", photo: null, button: own };
  const token = payload.slice(2);
  const card = await loadCard(token, repo).catch(() => null);
  if (!card) return { text: "This link doesn’t work anymore. You can still make your own map.", photo: null, button: own };
  return {
    text: cardText(card),
    photo: cardImage(card, token, "wide"),
    button: { text: card.kind === "plan" ? (isFestive() ? COPY.writeLetter : COPY.makePlan) : "Make my map", web_app: { url: `${app}?from=${token}` } },
  };
}
