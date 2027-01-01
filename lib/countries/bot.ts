import { cardAction, cardText, TOKEN_PATTERN } from "@/lib/countries/card";
import { COPIES, type Lang } from "@/lib/countries/copy";
import { cardImage, loadCard, type ShareRepo } from "@/lib/countries/share";
import { publicSiteUrl } from "@/lib/site-url";

type Reply = { text: string; photo: string | null; button: { text: string; web_app: { url: string } } };

const START = new RegExp(`^/start(?:@\\w+)?\\s+(?:map(_en)?|c(e?)_(${TOKEN_PATTERN}))$`);

/** /start map, or /start c_<token> from a friend's card (ce_ for an English one). Null when the message is about something else. */
export async function countriesStart(text: string, repo: ShareRepo): Promise<Reply | null> {
  const match = text.trim().match(START);
  if (!match) return null;
  const lang: Lang = match[1] || match[2] ? "en" : "ru";
  const copy = COPIES[lang];
  const app = `${publicSiteUrl()}/${lang}/countries`;
  const own = { text: copy.makeMap, web_app: { url: app } };
  const token = match[3];
  if (!token) return { text: copy.botReady, photo: null, button: own };
  const card = await loadCard(token, repo).catch(() => null);
  if (!card) return { text: copy.botGone, photo: null, button: own };
  if (card.kind !== "map") return { text: copy.botGone, photo: null, button: own };
  return {
    text: cardText(card, lang),
    photo: cardImage(card, token, "wide", lang),
    button: { text: cardAction(card, lang), web_app: { url: `${app}?from=${token}` } },
  };
}
