import type { ReactNode } from "react";
import {
  CONTACT_EMAIL,
  MAILTO_CONTACT,
  WHATSAPP_BUSINESS_DISPLAY,
  WHATSAPP_BUSINESS_URL,
} from "@/lib/site-contact";

type FooterContactLinksProps = {
  whatsappLabel?: string;
  children?: ReactNode;
};

/** Inline footer contacts: email · WhatsApp · optional extras (e.g. Telegram). */
export function FooterContactLinks({ whatsappLabel = "WhatsApp", children }: FooterContactLinksProps) {
  return (
    <>
      <a href={MAILTO_CONTACT} className="text-corridor-600 hover:underline">
        {CONTACT_EMAIL}
      </a>
      {" · "}
      <a
        href={WHATSAPP_BUSINESS_URL}
        className="text-corridor-600 hover:underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        {whatsappLabel}
      </a>
      <span className="sr-only"> ({WHATSAPP_BUSINESS_DISPLAY})</span>
      {children}
    </>
  );
}