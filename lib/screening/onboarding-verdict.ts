import {
  CITIZENSHIP_TO_ISO2,
  DESTINATION_LABEL_TO_ISO2,
  findOnboardingRule,
  INCOME_BAND_MID_EUR,
} from "@/lib/screening/onboarding-rules";

export type ScreeningVerdict = {
  decision: "go" | "no_go" | "needs_specialist_check";
  score: number;
  reasons: string[];
  red_flags: string[];
  rule_id: string | null;
  source_hint: string | null;
};

export type VerdictInput = {
  answers: Record<string, string>;
  onboarding?: Record<string, string>;
};

function isoFromAnswers(answers: Record<string, string>) {
  const dest =
    DESTINATION_LABEL_TO_ISO2[answers.destination?.trim() ?? ""] ??
    (answers.destination?.length === 2 ? answers.destination.toUpperCase() : null);
  let cit: string | null = null;
  for (const [label, iso] of Object.entries(CITIZENSHIP_TO_ISO2)) {
    if (answers.citizenship?.includes(label)) {
      cit = iso;
      break;
    }
  }
  if (!cit && answers.citizenship?.trim().toLowerCase().includes("казах")) cit = "KZ";
  return { destination_iso2: dest, citizenship_iso2: cit };
}

export function computeOnboardingVerdict(input: VerdictInput): ScreeningVerdict {
  const { answers } = input;
  const { destination_iso2, citizenship_iso2 } = isoFromAnswers(answers);
  const goal = answers.goal ?? "";
  const rule = findOnboardingRule({ destination_iso2, citizenship_iso2, goal });

  if (!rule || rule.id === "generic-corridor") {
    return {
      decision: "needs_specialist_check",
      score: 50,
      reasons: ["Нет точного правила в таблице Emigro для этой связки гражданство × страна × цель."],
      red_flags: [],
      rule_id: rule?.id ?? null,
      source_hint: rule?.source_hint ?? null,
    };
  }

  const reasons = [...rule.go_notes];
  const red_flags: string[] = [...rule.red_flag_hints];

  if (answers.refusals === "Были") {
    red_flags.push("Были отказы в визах или ВНЖ — нужны детали и стратегия объяснения.");
  }

  const incomeMid = answers.income_monthly ? INCOME_BAND_MID_EUR[answers.income_monthly] : undefined;
  let score = rule.baseline_score;

  if (rule.min_income_eur != null && incomeMid != null && incomeMid < rule.min_income_eur) {
    score -= 25;
    red_flags.push(`Доход ниже ориентира правила (~€${rule.min_income_eur}/мес) — проверить порог по официальному источнику.`);
  } else if (incomeMid != null && rule.min_income_eur) {
    reasons.push(`Доход в заявленном диапазоне — сверить с ${rule.source_hint.split("—")[0]?.trim() || "официальным порогом"}.`);
    score += 5;
  }

  if (answers.timeline?.includes("3 месяц")) {
    reasons.push("Сжатый срок — заранее проверить консульство и легализацию документов.");
  }

  score = Math.max(0, Math.min(100, score));

  let decision: ScreeningVerdict["decision"] = "go";
  if (score < 40) decision = "no_go";
  else if (rule.id === "generic-corridor" || !destination_iso2 || !citizenship_iso2) {
    decision = "needs_specialist_check";
  }

  return {
    decision,
    score,
    reasons,
    red_flags: [...new Set(red_flags)],
    rule_id: rule.id,
    source_hint: rule.source_hint,
  };
}

export function formatVerdictForOwner(verdict: ScreeningVerdict): string {
  const label =
    verdict.decision === "go"
      ? "✅ go"
      : verdict.decision === "no_go"
        ? "⛔ no-go"
        : "🔎 needs specialist check";
  return [
    `<b>Скрининг (онбординг-агент):</b> ${label} · score ${verdict.score}/100`,
    verdict.rule_id ? `Правило: ${verdict.rule_id}` : "",
    verdict.reasons.length ? `Почему: ${verdict.reasons.join(" ")}` : "",
    verdict.red_flags.length ? `Флаги: ${verdict.red_flags.join(" | ")}` : "",
    verdict.source_hint ? `Источник: ${verdict.source_hint}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}