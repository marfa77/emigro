import Link from "next/link";
import { Search } from "lucide-react";
import { EmigroLogo } from "@/components/brand/EmigroLogo";
import { TrackedAssistLink } from "@/components/assist/TrackedAssistLink";
import { MobileBottomBar, MobileNav } from "@/components/layout/MobileNav";
import { Disclaimer } from "./Disclaimer";
import { HUB_WIZARD_PATH } from "@/lib/corridor/paths";
import { ES_PATHS } from "@/lib/es/corridor";
import { FR_PATHS } from "@/lib/fr/corridor";
import type { UiLocale } from "@/lib/locale";
import { FooterContactLinks } from "@/components/contact/FooterContactLinks";
import { getHeaderNavLinks } from "@/lib/site-nav";
import { COMMUNITY_PATH } from "@/lib/community";
import { portoChatDeepLink } from "@/lib/telegram/deep-link";
import { safeAreaTopStyle } from "@/lib/ui/mobile";
import { withEmigroEsimUtm } from "@/lib/emigro-esim";

function isHttpHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function isAssistHref(href: string): boolean {
  return href === "/ru/assist" || href === ES_PATHS.assist || href === FR_PATHS.assist;
}

function navAriaLabel(locale: UiLocale): string {
  if (locale === "es") return "Menú principal";
  if (locale === "fr") return "Menu principal";
  if (locale === "en") return "Main navigation";
  return "Основное меню";
}

export function SiteHeader({ locale = "ru" }: { locale?: UiLocale }) {
  const navLinks = getHeaderNavLinks(locale);
  const homeHref =
    locale === "es" ? ES_PATHS.home : locale === "fr" ? FR_PATHS.home : "/ru";

  return (
    <>
      <header
        className="relative z-50 border-b border-slate-200 bg-white"
        style={safeAreaTopStyle}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <EmigroLogo href={homeHref} />
          <nav
            className="hidden gap-x-4 text-sm text-slate-600 md:flex"
            aria-label={navAriaLabel(locale)}
          >
            {navLinks.map((link) =>
              isAssistHref(link.href) ? (
                <TrackedAssistLink
                  key={link.href}
                  href={link.href}
                  placement="desktop_header"
                  linkLabel={link.label}
                  locale={locale === "es" || locale === "fr" ? locale : "ru"}
                  className="font-medium text-corridor-700 hover:text-corridor-600"
                >
                  {link.label}
                </TrackedAssistLink>
              ) : isHttpHref(link.href) ? (
                <a key={link.href} href={link.href} className="hover:text-corridor-600" rel="noopener noreferrer">
                  {link.label}
                </a>
              ) : (
                <Link key={link.href} href={link.href} className="hover:text-corridor-600">
                  {link.label}
                </Link>
              )
            )}
          </nav>
          <div className="flex items-center gap-1">
            {locale === "ru" ? (
              <Link
                href="/ru/guides#poisk"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-corridor-600"
                aria-label="Поиск по гайдам"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </Link>
            ) : null}
            <MobileNav links={navLinks} locale={locale} />
          </div>
        </div>
      </header>
      <MobileBottomBar locale={locale} />
    </>
  );
}

/** Подпись студии-разработчика в футере. */
function StudioCredit({ label }: { label: string }) {
  return (
    <>
      {label}{" "}
      <a
        href="https://www.webmorp.art/"
        className="text-corridor-600 hover:underline"
        target="_blank"
        rel="noopener"
      >
        webmorp.art
      </a>
    </>
  );
}

function EsSiteFooter() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-slate-50 pb-20 md:pb-8">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600" aria-label="Pie de página">
          <Link href={ES_PATHS.home} className="font-medium text-corridor-700 hover:text-corridor-600">
            Emigro ES
          </Link>
          <Link href={ES_PATHS.uruguay} className="hover:text-corridor-600">
            🇺🇾 Uruguay
          </Link>
          <Link href={ES_PATHS.ecuador} className="hover:text-corridor-600">
            🇪🇨 Ecuador
          </Link>
          <Link href={ES_PATHS.peru} className="hover:text-corridor-600">
            🇵🇪 Perú
          </Link>
          <Link href={ES_PATHS.paraguay} className="hover:text-corridor-600">
            🇵🇾 Paraguay
          </Link>
          <Link href={ES_PATHS.colombia} className="hover:text-corridor-600">
            🇨🇴 Colombia
          </Link>
          <Link href={ES_PATHS.chile} className="hover:text-corridor-600">
            🇨🇱 Chile
          </Link>
          <Link href={ES_PATHS.wizard} className="hover:text-corridor-600">
            Evaluador
          </Link>
          <Link href={ES_PATHS.assist} className="hover:text-corridor-600">
            Assist
          </Link>
          <Link href={ES_PATHS.roleRadar} className="hover:text-corridor-600">
            Role Radar
          </Link>
          <a href={withEmigroEsimUtm("footer_es")} className="hover:text-corridor-600">
            Emigro eSIM
          </a>
          <Link href={ES_PATHS.spain} className="hover:text-corridor-600">
            🇪🇸 España
          </Link>
          <Link href={ES_PATHS.portugal} className="hover:text-corridor-600">
            🇵🇹 Portugal
          </Link>
          <Link href={ES_PATHS.guides} className="hover:text-corridor-600">
            Guías
          </Link>
          <Link href={ES_PATHS.contact} className="hover:text-corridor-600">
            Contacto
          </Link>
          <Link href="/ru/press" className="hover:text-corridor-600">
            Press
          </Link>
          <Link href={ES_PATHS.privacy} className="hover:text-corridor-600">
            Privacidad
          </Link>
          <Link href={ES_PATHS.terms} className="hover:text-corridor-600">
            Términos
          </Link>
          <Link href="/ru" className="hover:text-corridor-600">
            Versión en ruso
          </Link>
          <Link href="/ru/community" className="hover:text-corridor-600">
            Comunidades Telegram
          </Link>
        </nav>
        <Disclaimer locale="es" />
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Emigro · <FooterContactLinks /> · <StudioCredit label="Hecho en" />
        </p>
      </div>
    </footer>
  );
}

function FrSiteFooter() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-slate-50 pb-20 md:pb-8">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600" aria-label="Pied de page">
          <Link href={FR_PATHS.home} className="font-medium text-corridor-700 hover:text-corridor-600">
            Emigro FR
          </Link>
          <Link href={FR_PATHS.maroc} className="hover:text-corridor-600">
            Maroc
          </Link>
          <Link href={FR_PATHS.algerie} className="hover:text-corridor-600">
            Algérie
          </Link>
          <Link href={FR_PATHS.tunisie} className="hover:text-corridor-600">
            Tunisie
          </Link>
          <Link href={FR_PATHS.senegal} className="hover:text-corridor-600">
            Sénégal
          </Link>
          <Link href={FR_PATHS.france} className="hover:text-corridor-600">
            France
          </Link>
          <Link href={FR_PATHS.guides} className="hover:text-corridor-600">
            Guides
          </Link>
          <Link href={FR_PATHS.wizard} className="hover:text-corridor-600">
            Évaluateur
          </Link>
          <Link href={FR_PATHS.contact} className="hover:text-corridor-600">
            Contact
          </Link>
          <Link href="/ru/press" className="hover:text-corridor-600">
            Press
          </Link>
          <Link href={FR_PATHS.assist} className="hover:text-corridor-600">
            Assist
          </Link>
          <a href={withEmigroEsimUtm("footer_fr")} className="hover:text-corridor-600">
            Emigro eSIM
          </a>
          <Link href={FR_PATHS.privacy} className="hover:text-corridor-600">
            Confidentialité
          </Link>
          <Link href={FR_PATHS.terms} className="hover:text-corridor-600">
            Conditions
          </Link>
          <Link href="/ru" className="hover:text-corridor-600">
            Version russe
          </Link>
          <Link href={ES_PATHS.home} className="hover:text-corridor-600">
            Español (LATAM)
          </Link>
        </nav>
        <Disclaimer locale="fr" />
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Emigro · <FooterContactLinks /> · <StudioCredit label="Réalisé par" />
        </p>
      </div>
    </footer>
  );
}

export function SiteFooter({ locale = "ru" }: { locale?: UiLocale }) {
  if (locale === "es") return <EsSiteFooter />;
  if (locale === "fr") return <FrSiteFooter />;

  return (
    <footer className="mt-12 border-t border-slate-200 bg-slate-50 pb-20 md:pb-8">
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600" aria-label="Подвал">
          <Link href={HUB_WIZARD_PATH} className="font-medium text-corridor-700 hover:text-corridor-600">
            {locale === "ru" ? "Подбор маршрута" : "Route finder"}
          </Link>
          <Link href="/ru" className="hover:text-corridor-600">
            {locale === "ru" ? "Все направления" : "All destinations"}
          </Link>
          <Link href="/ru/news" className="hover:text-corridor-600">
            {locale === "ru" ? "Новости" : "News"}
          </Link>
          <Link href="/ru/portugal" className="hover:text-corridor-600">
            {locale === "ru" ? "🇵🇹 Португалия" : "🇵🇹 Portugal"}
          </Link>
          <Link href="/ru/spain" className="hover:text-corridor-600">
            {locale === "ru" ? "🇪🇸 Испания" : "🇪🇸 Spain"}
          </Link>
          <Link href="/ru/france" className="hover:text-corridor-600">
            {locale === "ru" ? "🇫🇷 Франция" : "🇫🇷 France"}
          </Link>
          <Link href="/ru/italy" className="hover:text-corridor-600">
            {locale === "ru" ? "🇮🇹 Италия" : "🇮🇹 Italy"}
          </Link>
          <Link href="/ru/germany" className="hover:text-corridor-600">
            {locale === "ru" ? "🇩🇪 Германия" : "🇩🇪 Germany"}
          </Link>
          <Link href="/ru/netherlands" className="hover:text-corridor-600">
            {locale === "ru" ? "🇳🇱 Нидерланды" : "🇳🇱 Netherlands"}
          </Link>
          <Link href="/ru/sweden" className="hover:text-corridor-600">
            {locale === "ru" ? "🇸🇪 Швеция" : "🇸🇪 Sweden"}
          </Link>
          <Link href="/ru/norway" className="hover:text-corridor-600">
            {locale === "ru" ? "🇳🇴 Норвегия" : "🇳🇴 Norway"}
          </Link>
          <Link href="/ru/finland" className="hover:text-corridor-600">
            {locale === "ru" ? "🇫🇮 Финляндия" : "🇫🇮 Finland"}
          </Link>
          <Link href="/ru/denmark" className="hover:text-corridor-600">
            {locale === "ru" ? "🇩🇰 Дания" : "🇩🇰 Denmark"}
          </Link>
          <Link href="/ru/guides" className="hover:text-corridor-600">
            {locale === "ru" ? "Гайды" : "Guides"}
          </Link>
          <Link href={locale === "en" ? "/en/invest" : "/ru/invest"} className="hover:text-corridor-600">
            {locale === "ru" ? "Инвестиционная миграция" : "Investment migration"}
          </Link>
          <Link href="/ru/role-radar" className="hover:text-corridor-600">
            Role Radar
          </Link>
          <a href={withEmigroEsimUtm("footer_ru")} className="hover:text-corridor-600">
            Emigro eSIM
          </a>
          <Link href="/ru/stories" className="hover:text-corridor-600">
            {locale === "ru" ? "Истории" : "Stories"}
          </Link>
          <Link href={COMMUNITY_PATH} className="hover:text-corridor-600">
            {locale === "ru" ? "Сообщества Telegram" : "Telegram communities"}
          </Link>
          <Link href="/ru/partners" className="hover:text-corridor-600">
            {locale === "ru" ? "Партнёрам" : "Partners"}
          </Link>
          <Link href="/ru/contact" className="hover:text-corridor-600">
            {locale === "ru" ? "Контакты" : "Contact"}
          </Link>
          <Link href="/ru/press" className="hover:text-corridor-600">
            Press
          </Link>
          <Link href="/ru/assist" className="hover:text-corridor-600">
            Assist
          </Link>
          <Link href="/ru/privacy" className="hover:text-corridor-600">
            {locale === "ru" ? "Конфиденциальность" : "Privacy"}
          </Link>
          <Link href="/ru/terms" className="hover:text-corridor-600">
            {locale === "ru" ? "Условия" : "Terms"}
          </Link>
          <Link href="/ru/cookies" className="hover:text-corridor-600">
            Cookies
          </Link>
          <Link href={ES_PATHS.home} className="hover:text-corridor-600">
            {locale === "ru" ? "Español (LATAM → Europa)" : "Spanish (LATAM → Europe)"}
          </Link>
          <Link href={FR_PATHS.home} className="hover:text-corridor-600">
            {locale === "ru" ? "Français (Afrique → France)" : "French (Afrique → France)"}
          </Link>
        </nav>
        <nav
          className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600"
          aria-label={locale === "ru" ? "Транзитные хабы" : "Transit hubs"}
        >
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {locale === "ru" ? "Транзитные хабы:" : "Transit hubs:"}
          </span>
          <Link href="/ru/serbia" className="hover:text-corridor-600">
            {locale === "ru" ? "🇷🇸 Сербия" : "🇷🇸 Serbia"}
          </Link>
          <Link href="/ru/georgia" className="hover:text-corridor-600">
            {locale === "ru" ? "🇬🇪 Грузия" : "🇬🇪 Georgia"}
          </Link>
          <Link href="/ru/montenegro" className="hover:text-corridor-600">
            {locale === "ru" ? "🇲🇪 Черногория" : "🇲🇪 Montenegro"}
          </Link>
          <Link href="/ru/armenia" className="hover:text-corridor-600">
            {locale === "ru" ? "🇦🇲 Армения" : "🇦🇲 Armenia"}
          </Link>
          <Link href="/ru/uae" className="hover:text-corridor-600">
            {locale === "ru" ? "🇦🇪 ОАЭ" : "🇦🇪 UAE"}
          </Link>
          <Link href="/ru/thailand" className="hover:text-corridor-600">
            {locale === "ru" ? "🇹🇭 Таиланд" : "🇹🇭 Thailand"}
          </Link>
        </nav>
        <Disclaimer locale={locale} />
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Emigro ·{" "}
          <FooterContactLinks>
            {" · "}
            <a href={portoChatDeepLink("footer")} className="text-corridor-600 hover:underline" rel="noopener noreferrer">
              {locale === "ru" ? "Для своих · Порту" : "Porto chat"}
            </a>
          </FooterContactLinks>{" "}
          · <StudioCredit label={locale === "ru" ? "Сделано в" : "Made by"} />
        </p>
      </div>
    </footer>
  );
}
