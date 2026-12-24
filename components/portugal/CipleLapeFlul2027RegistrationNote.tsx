import { PARTNER_LINK_REL } from "@/lib/partners/link";
import {
  CIPLE_CAPLE_OFFICIAL_URL,
  CIPLE_LAPE_FLUL_CALENDAR_URL,
  CIPLE_REGISTRATION_FEE_EUR,
  LAPE_FLUL_CIPLE_SESSIONS_2027,
  LAPE_FLUL_REGISTRATION_2027_OPENS_EN,
  prep2GoVagasUrl,
} from "@/lib/portugal/ciple-caple-facts";

type Props = {
  locale: "en" | "ru";
  vagasUtmContent: string;
  vagasUtmMedium?: string;
  className?: string;
};

export function CipleLapeFlul2027RegistrationNote({
  locale,
  vagasUtmContent,
  vagasUtmMedium = "guide",
  className = "",
}: Props) {
  const vagasHref = prep2GoVagasUrl(vagasUtmContent, vagasUtmMedium);

  if (locale === "ru") {
    return null;
  }

  return (
    <div className={`text-sm leading-relaxed text-slate-800 ${className}`}>
      <p className="mt-2 font-semibold text-slate-950">CIPLE A2 — LAPE-FLUL calendar 2027 (Lisbon centre)</p>
      <p className="mt-2">
        Verified 24 Dec 2026 against the{" "}
        <a
          href={CIPLE_LAPE_FLUL_CALENDAR_URL}
          className="font-medium text-teal-800 underline"
          rel="noopener noreferrer"
        >
          official LAPE-FLUL CAPLE calendar
        </a>
        . Registration for 2027 exams opens <strong>{LAPE_FLUL_REGISTRATION_2027_OPENS_EN}</strong>. CAPLE lists the
        CIPLE registration fee at <strong>€{CIPLE_REGISTRATION_FEE_EUR}</strong> on{" "}
        <a href={CIPLE_CAPLE_OFFICIAL_URL} className="font-medium text-teal-800 underline" rel="noopener noreferrer">
          caple.letras.ulisboa.pt
        </a>
        .
      </p>
      <LapeFlulTable />
      <p className="mt-2 text-xs text-slate-600">
        *15 May 2027 — date to be confirmed on the LAPE calendar. † In May, July and November, LAPE-FLUL holds CIPLE on a
        different date than the national CAPLE page (Lisbon centre only, not all centres).
      </p>
      <p className="mt-2">
        <a href={vagasHref} target="_blank" rel={PARTNER_LINK_REL} className="font-semibold text-teal-800 underline">
          Free CAPLE registration alerts on Prep2Go
        </a>{" "}
        email you when a session opens in your chosen city (not remaining seat counts).
      </p>
    </div>
  );
}

function LapeFlulTable() {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[280px] border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="border-b border-teal-200 bg-teal-50/80">
            <th className="px-2 py-1.5 font-semibold">Exam (LAPE-FLUL)</th>
            <th className="px-2 py-1.5 font-semibold">Registration deadline</th>
          </tr>
        </thead>
        <tbody>
          {LAPE_FLUL_CIPLE_SESSIONS_2027.map((s) => (
            <tr key={s.examDate} className="border-b border-slate-100">
              <td className="px-2 py-1.5">
                {s.examDate}
                {s.examDateTbc ? "*" : ""}
                {s.lapeDateDiffersFromCaplePage ? " †" : ""}
              </td>
              <td className="px-2 py-1.5">{s.registrationDeadline}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}