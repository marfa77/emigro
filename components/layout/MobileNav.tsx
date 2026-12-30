"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ES_PATHS } from "@/lib/es/corridor";
import { FR_PATHS } from "@/lib/fr/corridor";
import type { UiLocale } from "@/lib/locale";
import { trackEvent } from "@/lib/analytics/client";

function isHttpHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function isAssistHref(href: string): boolean {
  return href === "/ru/assist" || href === ES_PATHS.assist || href === FR_PATHS.assist;
}

type NavLink = {
  href: string;
  label: string;
};

type MobileNavProps = {
  links: NavLink[];
  locale?: UiLocale;
};

export function MobileNav({ links, locale = "ru" }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (!open || !panelRef.current) return;

    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const openLabel =
    locale === "es" ? "Abrir menú" : locale === "fr" ? "Ouvrir le menu" : locale === "en" ? "Open menu" : "Открыть меню";
  const closeLabel =
    locale === "es" ? "Cerrar menú" : locale === "fr" ? "Fermer le menu" : locale === "en" ? "Close menu" : "Закрыть меню";
  const closeShort = locale === "es" ? "Cerrar" : locale === "fr" ? "Fermer" : locale === "en" ? "Close" : "Закрыть";
  const mobileNavLabel =
    locale === "es" ? "Menú móvil" : locale === "fr" ? "Menu mobile" : "Мобильное меню";
  const analyticsLocale = locale === "es" || locale === "fr" ? locale : "ru";

  function closeAndTrack(link: NavLink) {
    if (isAssistHref(link.href)) {
      trackEvent("assist_cta_click", {
        placement: "mobile_menu",
        link_label: link.label,
        target_path: link.href,
        locale: analyticsLocale,
      });
    }
    close();
  }

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-corridor-600"
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
      </button>

      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-slate-900/20"
            aria-label={closeLabel}
            onClick={close}
          />
          <div
            id="mobile-nav-panel"
            ref={panelRef}
            className="absolute left-0 right-0 top-full z-50 border-b border-slate-200 bg-white shadow-lg"
          >
            <nav className="flex flex-col px-4 py-3" aria-label={mobileNavLabel}>
              {links.map((link) =>
                isHttpHref(link.href) ? (
                  <a
                    key={link.href}
                    href={link.href}
                    rel="noopener noreferrer"
                    className="border-b border-slate-100 py-3 text-base text-slate-700 last:border-b-0 hover:text-corridor-600"
                    onClick={() => closeAndTrack(link)}
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="border-b border-slate-100 py-3 text-base text-slate-700 last:border-b-0 hover:text-corridor-600"
                    onClick={() => closeAndTrack(link)}
                  >
                    {link.label}
                  </Link>
                )
              )}
            </nav>
            <div className="flex justify-end border-t border-slate-100 px-4 py-2">
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-corridor-600"
                onClick={close}
              >
                <X className="h-4 w-4" aria-hidden="true" />
                {closeShort}
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

type MobileBottomBarProps = {
  locale?: UiLocale;
};

/**
 * Questionnaire pages own the bottom edge (sticky «Далее»). The hub results page renders its own
 * session-aware bar (Telegram report), so the generic «Подбор маршрута» bar would only duplicate it.
 */
function isWizardFormPath(pathname: string | null): boolean {
  // Pages that are themselves the request form: the global bar only covers their submit button.
  return Boolean(
    pathname &&
      (/\/wizard\/?$/.test(pathname) ||
        /^\/ru\/wizard\/results\/?$/.test(pathname) ||
        /^\/ru\/[a-z-]+\/results\/?$/.test(pathname) ||
        /^\/(?:ru|es|fr)\/assist\/?$/.test(pathname) ||
        /^\/ru\/anketa\/?$/.test(pathname) ||
        // The event calendar: the bar covered the list and the «Я иду» button.
        /^\/ru\/portugal\/calendar(\/|$)/.test(pathname) ||
        // The Camino hub invites people to a walk; visa buttons do not belong there.
        /^\/(?:ru|en)\/camino\/?$/.test(pathname))
  );
}

export function MobileBottomBar({ locale = "ru" }: MobileBottomBarProps) {
  const pathname = usePathname();
  if (isWizardFormPath(pathname)) return null;

  // RU program pages carry the help form inline (#help): one button straight to it.
  if (pathname && /^\/ru\/[a-z-]+\/programs\/[^/]+\/?$/.test(pathname)) {
    return (
      <div className="site-bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
        <div className="mx-auto max-w-5xl px-4 py-2" style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
          <a
            href="#help"
            data-placement="mobile_bottom_bar"
            className="flex w-full items-center justify-center rounded-lg bg-corridor-600 px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-corridor-700"
          >
            Получить помощь — бесплатно
          </a>
        </div>
      </div>
    );
  }

  const investLocale = pathname?.startsWith("/en/invest") ? "en" : "ru";
  const isInvestPath = Boolean(pathname && /^\/(?:ru|en)\/invest(?:\/|$)/.test(pathname));
  const isInvestResultsPath = Boolean(pathname && /^\/(?:ru|en)\/invest\/results(?:\/|$)/.test(pathname));
  const investHubPath = investLocale === "en" ? "/en/invest" : "/ru/invest";

  const helpLabel =
    locale === "es"
      ? "Encontrar especialista"
      : locale === "fr"
        ? "Trouver un spécialiste"
        : locale === "ru"
          ? "Найти специалиста"
          : "Find a specialist";
  const primaryHref = isInvestPath
    ? isInvestResultsPath
      ? `${investHubPath}#qualifier`
      : `${pathname}#invest-quick`
    : locale === "es"
      ? ES_PATHS.wizard
      : locale === "fr"
        ? FR_PATHS.wizard
        : locale === "en"
          ? "/en/invest"
          : "/ru/wizard";
  const primaryLabel = isInvestPath
    ? locale === "en"
      ? "Investment match"
      : "Инвест-подбор"
    : locale === "es"
      ? "Evaluador"
      : locale === "fr"
        ? "Évaluateur"
        : locale === "ru"
          ? "Подбор маршрута"
          : "Investment routes";
  // Land on the form itself: on mobile it is far below the pricing and FAQ (2026-11-10 drop-offs).
  const secondaryHref =
    locale === "es"
      ? `${ES_PATHS.assist}#assist-form`
      : locale === "fr"
        ? `${FR_PATHS.assist}#assist-form`
        : locale === "en"
          ? "/en/assist"
          : "/ru/assist#assist-form";

  return (
    <div className="site-bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
      <div
        className="mx-auto flex max-w-5xl gap-2 px-4 py-2"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        <Link
          href={primaryHref}
          data-placement="mobile_bottom_bar"
          className="flex flex-1 items-center justify-center rounded-lg bg-corridor-600 px-2 py-2.5 text-center text-sm font-medium leading-tight text-white hover:bg-corridor-700"
        >
          {primaryLabel}
        </Link>
        <Link
          href={secondaryHref}
          onClick={(event) => {
            // Guides carry the request form at the end: scroll to it instead of leaving the page.
            const form = document.getElementById("help");
            if (form) {
              event.preventDefault();
              form.scrollIntoView({ block: "start" });
            }
            trackEvent("assist_cta_click", {
              placement: "mobile_bottom_bar",
              link_label: helpLabel,
              target_path: form ? `${pathname}#help` : secondaryHref,
              locale: locale === "es" || locale === "fr" ? locale : "ru",
            });
          }}
          className="flex flex-1 items-center justify-center rounded-lg border border-corridor-200 bg-white px-2 py-2.5 text-center text-sm font-medium leading-tight text-corridor-700 hover:border-corridor-300 hover:bg-corridor-50"
        >
          {helpLabel}
        </Link>
      </div>
    </div>
  );
}
