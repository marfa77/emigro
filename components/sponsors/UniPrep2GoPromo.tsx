"use client";

import type { ReactNode } from "react";
import { BookOpen, ExternalLink, FlaskConical, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics/client";
import { tapTarget } from "@/lib/ui/mobile";
import { externalLinkRel, PARTNER_LINK_REL } from "@/lib/partners/link";
import { hasPrep2GoBuddy, PREP2GO_BUDDY_HANDLE, prep2GoBuddyUrl } from "@/lib/prep2go-buddy";
import {
  type UniPrepLocale,
  type UniPrepOffer,
  UNIPREP_CITIZENSHIP_HUB,
  getUniPrepOfferForTopic,
  getUniPrepOfferForTopics,
  uniPrepLinkBlurb,
  uniPrepLinkTitle,
  uniPrepOfferCopy,
  withPrep2GoUtm,
  withUniPrepUtm,
} from "@/lib/uniprep2go/catalog";

export type UniPrepPlacement =
  | "guide_article"
  | "guide_sidebar"
  | "corridor_landing"
  | "digest"
  | "wizard_results"
  | "citizenship_hub"
  | "destination_hub";

type Props = {
  placement: UniPrepPlacement;
  topicKey?: string;
  topicKeys?: string[];
  /** Override resolved offer (e.g. multi-country citizenship guide). */
  offer?: UniPrepOffer | null;
  contentId?: string;
  compact?: boolean;
  className?: string;
  locale?: UniPrepLocale;
};

function resolveOffer(props: Props): UniPrepOffer | null {
  if (props.offer !== undefined) return props.offer;
  if (props.topicKey) return getUniPrepOfferForTopic(props.topicKey);
  return getUniPrepOfferForTopics(props.topicKeys);
}

function trackClick(params: {
  placement: UniPrepPlacement;
  topicKey?: string;
  product: "mock" | "deck" | "prep2go_mock" | "hub";
  path: string;
  contentId?: string;
}) {
  trackEvent("provider_click", {
    provider_id: params.product === "prep2go_mock" ? "prep2go" : "uniprep2go",
    placement: params.placement,
    topic_key: params.topicKey,
    product: params.product,
    path: params.path,
    content_id: params.contentId,
  });
}

function CtaLink({
  href,
  children,
  onClick,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
}) {
  const base =
    variant === "primary"
      ? "bg-teal-700 text-white hover:bg-teal-800"
      : "border border-teal-300 bg-white text-teal-900 hover:bg-teal-50";
  const sponsored = href.includes("gumroad.com");
  return (
    <a
      href={href}
      target="_blank"
      rel={externalLinkRel(href, { sponsored })}
      onClick={onClick}
      className={`inline-flex ${tapTarget} items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${base}`}
    >
      {children}
      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
    </a>
  );
}

/** One quiet line: Prep2Go Buddy Telegram bot for the same language/exam. */
export function Prep2GoBuddyLine({
  topicKey,
  placement,
  contentId,
  locale = "ru",
  className = "",
}: {
  topicKey: string;
  placement: string;
  contentId?: string;
  locale?: UniPrepLocale;
  className?: string;
}) {
  if (!hasPrep2GoBuddy(topicKey)) return null;
  const href = prep2GoBuddyUrl(topicKey);
  const lead =
    locale === "es"
      ? "Practicar desde el móvil: bot de Telegram"
      : locale === "fr"
        ? "S'entraîner sur mobile : bot Telegram"
        : "Тренироваться с телефона: Telegram-бот";
  const tail =
    locale === "es"
      ? "— idioma y preparación del examen."
      : locale === "fr"
        ? "— langue et préparation à l'examen."
        : "— язык и подготовка к экзамену.";
  return (
    <p className={`mt-3 flex items-start gap-1.5 text-sm text-slate-600 ${className}`}>
      <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
      <span>
        {lead}{" "}
        <a
          href={href}
          target="_blank"
          rel="noopener"
          onClick={() =>
            trackEvent("provider_click", {
              provider_id: "prep2go_buddy",
              placement,
              topic_key: topicKey,
              product: "telegram_bot",
              content_id: contentId,
            })
          }
          className="font-semibold text-teal-800 underline underline-offset-2 hover:text-teal-900"
        >
          {PREP2GO_BUDDY_HANDLE}
        </a>{" "}
        {tail}
      </span>
    </p>
  );
}

/** Multi-country citizenship guides (PT+ES, DE+PL). */
export function UniPrepCitizenshipHubPromo({
  placement,
  contentId,
  className = "",
  locale = "ru",
}: {
  placement: UniPrepPlacement;
  contentId?: string;
  className?: string;
  locale?: UniPrepLocale;
}) {
  const hubHref = withUniPrepUtm(UNIPREP_CITIZENSHIP_HUB.path, {
    medium: placement,
    campaign: "citizenship_hub",
    content: contentId,
  });
  const decksHref = withUniPrepUtm("/language-certification-decks", {
    medium: placement,
    campaign: "citizenship_hub",
    content: contentId ? `${contentId}_decks` : "decks",
  });

  const isEs = locale === "es";
  const isFr = locale === "fr";

  return (
    <section
      className={`rounded-2xl border-2 border-teal-200 bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-5 sm:p-6 ${className}`}
      aria-labelledby="uniprep-hub-heading"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-teal-800">
        {isEs
          ? "Producto hermano · UniPrep2Go"
          : isFr
            ? "Produit frère · UniPrep2Go"
            : "Сестринский продукт · UniPrep2Go"}
      </p>
      <h2 id="uniprep-hub-heading" className="mt-2 text-lg font-semibold text-slate-900">
        {isEs
          ? "Mocks y mazos Anki para naturalización"
          : isFr
            ? "Mocks et decks Anki pour la naturalisation"
            : "Моки и Anki-колоды для натурализации"}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        {isEs
          ? "Checks timed gratuitos (CCSE, Leben in Deutschland, naturalisation FR, PL, CZ…) y mazos Anki para exámenes de idioma (CIPLE, DELE, CELI, DELF, German A2). No son exámenes oficiales — material de estudio UniPrep2Go."
          : isFr
            ? "Checks timed gratuits (CCSE, Leben in Deutschland, naturalisation FR, PL, CZ…) et decks Anki pour examens de langue (CIPLE, DELE, CELI, DELF…). Ce ne sont pas des examens officiels — matériel UniPrep2Go."
            : "Бесплатные timed readiness checks (CCSE, Leben in Deutschland, naturalisation FR, PL, CZ…) и Anki-колоды для языковых экзаменов (CIPLE, DELE, CELI, DELF, German A2). Не официальные экзамены — учебные материалы UniPrep2Go."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <CtaLink
          href={hubHref}
          onClick={() =>
            trackClick({
              placement,
              product: "hub",
              path: UNIPREP_CITIZENSHIP_HUB.path,
              contentId,
            })
          }
        >
          <FlaskConical className="h-4 w-4" aria-hidden="true" />
          {isEs ? "Ver mocks" : isFr ? "Voir les mocks" : "Смотреть моки"}
        </CtaLink>
        <CtaLink
          href={decksHref}
          variant="secondary"
          onClick={() =>
            trackClick({
              placement,
              product: "deck",
              path: "/language-certification-decks",
              contentId,
            })
          }
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          {isEs ? "Mazos Anki" : isFr ? "Decks Anki" : "Anki-колоды"}
        </CtaLink>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {isEs
          ? "uniprep2go.study · familia PixID Studio · no sustituye la inscripción oficial al examen"
          : isFr
            ? "uniprep2go.study · famille PixID Studio · ne remplace pas l'inscription officielle à l'examen"
            : "uniprep2go.study · семейство PixID Studio · не заменяет официальную запись на экзамен"}
      </p>
    </section>
  );
}

export function UniPrep2GoPromo({
  placement,
  topicKey,
  topicKeys,
  offer: offerProp,
  contentId,
  compact = false,
  className = "",
  locale = "ru",
}: Props) {
  const offer = resolveOffer({ placement, topicKey, topicKeys, offer: offerProp });
  if (!offer) return null;

  const copy = uniPrepOfferCopy(offer, locale);
  const campaign = `uniprep_${offer.topicKey}`;
  const content = contentId ?? offer.topicKey;
  const isEs = locale === "es";
  const isFr = locale === "fr";
  const chrome = {
    brother: isEs
      ? "Producto hermano · UniPrep2Go"
      : isFr
        ? "Produit frère · UniPrep2Go"
        : "Сестринский продукт · UniPrep2Go",
    recommend: isEs ? "Recomendamos" : isFr ? "Nous recommandons" : "Рекомендуем",
  };
  const mockHref = offer.mock
    ? withUniPrepUtm(offer.mock.path, { medium: placement, campaign, content: `${content}_mock` })
    : null;
  const deckOnPrep2Go = Boolean(
    offer.deck?.path.startsWith("/shop/") || offer.deck?.path.includes("prep2go.study"),
  );
  const deckOnGumroad = Boolean(offer.deck?.path.includes("gumroad.com"));
  const deckHref = offer.deck
    ? deckOnPrep2Go
      ? withPrep2GoUtm(offer.deck.path, {
          medium: placement,
          campaign: `prep2go_${offer.topicKey}`,
          content: `${content}_deck`,
        })
      : withUniPrepUtm(offer.deck.path, { medium: placement, campaign, content: `${content}_deck` })
    : null;
  const prep2goHref = offer.prep2goMock
    ? withPrep2GoUtm(offer.prep2goMock.path, {
        medium: placement,
        campaign: `prep2go_${offer.topicKey}`,
        content: `${content}_prep2go_mock`,
      })
    : null;

  if (compact) {
    const primaryHref = mockHref ?? deckHref ?? prep2goHref;
    const primaryLabel = offer.mock
      ? uniPrepLinkTitle(offer.mock, locale)
      : offer.deck
        ? uniPrepLinkTitle(offer.deck, locale)
        : offer.prep2goMock
          ? uniPrepLinkTitle(offer.prep2goMock, locale)
          : "UniPrep2Go";
    if (!primaryHref) return null;
    return (
      <section
        className={`rounded-xl border border-teal-200 bg-teal-50/80 p-4 ${className}`}
        aria-label="UniPrep2Go"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-teal-800">
          {chrome.recommend} · {copy.examLabel}
        </p>
        <p className="mt-1 text-sm font-medium text-slate-900">{copy.headline}</p>
        <a
          href={primaryHref}
          target="_blank"
          rel={PARTNER_LINK_REL}
          onClick={() =>
            trackClick({
              placement,
              topicKey: offer.topicKey,
              product: offer.mock ? "mock" : offer.deck ? "deck" : "prep2go_mock",
              path: offer.mock?.path ?? offer.deck?.path ?? offer.prep2goMock?.path ?? "",
              contentId: content,
            })
          }
          className={`mt-3 inline-flex ${tapTarget} items-center gap-1.5 text-sm font-semibold text-teal-800 underline-offset-2 hover:underline`}
        >
          {primaryLabel}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>
    );
  }

  return (
    <section
      className={`rounded-2xl border-2 border-teal-200 bg-gradient-to-br from-teal-50 via-white to-cyan-50 p-5 sm:p-6 ${className}`}
      aria-labelledby={`uniprep-promo-${offer.topicKey}`}
    >
      <p className="text-xs font-bold uppercase tracking-wider text-teal-800">
        {chrome.brother}
      </p>
      <h2 id={`uniprep-promo-${offer.topicKey}`} className="mt-2 text-lg font-semibold text-slate-900">
        {copy.headline}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">{copy.body}</p>

      <ul className="mt-4 space-y-2 text-sm text-slate-700">
        {offer.mock && (
          <li className="flex gap-2">
            <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <span>
              <strong>{uniPrepLinkTitle(offer.mock, locale)}</strong> — {uniPrepLinkBlurb(offer.mock, locale)}
            </span>
          </li>
        )}
        {offer.deck && (
          <li className="flex gap-2">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <span>
              <strong>{uniPrepLinkTitle(offer.deck, locale)}</strong> — {uniPrepLinkBlurb(offer.deck, locale)}
            </span>
          </li>
        )}
        {offer.prep2goMock && (
          <li className="flex gap-2">
            <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-violet-700" aria-hidden="true" />
            <span>
              <strong>{uniPrepLinkTitle(offer.prep2goMock, locale)}</strong> —{" "}
              {uniPrepLinkBlurb(offer.prep2goMock, locale)}
            </span>
          </li>
        )}
      </ul>

      <div className="mt-4 flex flex-wrap gap-3">
        {mockHref && offer.mock && (
          <CtaLink
            href={mockHref}
            onClick={() =>
              trackClick({
                placement,
                topicKey: offer.topicKey,
                product: "mock",
                path: offer.mock!.path,
                contentId: content,
              })
            }
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            {uniPrepLinkTitle(offer.mock, locale)}
          </CtaLink>
        )}
        {deckHref && offer.deck && (
          <CtaLink
            href={deckHref}
            variant={mockHref ? "secondary" : "primary"}
            onClick={() =>
              trackClick({
                placement,
                topicKey: offer.topicKey,
                product: "deck",
                path: offer.deck!.path,
                contentId: content,
              })
            }
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            {uniPrepLinkTitle(offer.deck, locale)}
          </CtaLink>
        )}
        {prep2goHref && offer.prep2goMock && (
          <CtaLink
            href={prep2goHref}
            variant="secondary"
            onClick={() =>
              trackClick({
                placement,
                topicKey: offer.topicKey,
                product: "prep2go_mock",
                path: offer.prep2goMock!.path,
                contentId: content,
              })
            }
          >
            {uniPrepLinkTitle(offer.prep2goMock, locale)}
          </CtaLink>
        )}
      </div>
      <Prep2GoBuddyLine topicKey={offer.topicKey} placement={placement} contentId={content} locale={locale} />
      <p className="mt-3 text-xs text-slate-500">
        {deckOnGumroad
          ? isEs
            ? "Gumroad · Prep2Go · familia PixID Studio · material de estudio, no examen oficial"
            : isFr
              ? "Gumroad · Prep2Go · famille PixID Studio · matériel d'étude, pas un examen officiel"
              : "Gumroad · Prep2Go · семейство PixID Studio · учебные материалы, не официальный экзамен"
          : deckOnPrep2Go || prep2goHref
            ? isEs
              ? "prep2go.study / uniprep2go.study · familia PixID Studio · material de estudio, no examen oficial"
              : isFr
                ? "prep2go.study / uniprep2go.study · famille PixID Studio · matériel d'étude, pas un examen officiel"
                : "prep2go.study / uniprep2go.study · семейство PixID Studio · учебные материалы, не официальный экзамен"
            : isEs
              ? "uniprep2go.study · familia PixID Studio · material de estudio, no examen oficial"
              : isFr
                ? "uniprep2go.study · famille PixID Studio · matériel d'étude, pas un examen officiel"
                : "uniprep2go.study · семейство PixID Studio · учебные материалы, не официальный экзамен"}
      </p>
    </section>
  );
}
