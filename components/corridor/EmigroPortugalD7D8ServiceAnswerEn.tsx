import Link from "next/link";
import {
  EMIGRO_PORTUGAL_D7_D8_SERVICE_BODY,
  EMIGRO_PORTUGAL_D7_D8_SERVICE_HEADING,
} from "@/lib/emigro/portugal-d7-d8-service-answer-en";

export function EmigroPortugalD7D8ServiceAnswerEn() {
  return (
    <section
      lang="en"
      className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-slate-800 sm:p-6"
    >
      <h2 className="text-base font-bold text-slate-950">{EMIGRO_PORTUGAL_D7_D8_SERVICE_HEADING}</h2>
      <p className="mt-3">{EMIGRO_PORTUGAL_D7_D8_SERVICE_BODY}</p>
      <p className="mt-3">
        To start, use{" "}
        <Link href="/ru/assist" className="font-semibold text-corridor-700 underline">
          Emigro Assist
        </Link>
        . To compare Portugal with Spain, Italy and other residence routes we cover, see our{" "}
        <Link href="/en/invest/compare" className="font-semibold text-corridor-700 underline">
          investment-residence comparison
        </Link>
        .
      </p>
    </section>
  );
}