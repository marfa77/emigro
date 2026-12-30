import { COUNTRIES } from "@/lib/countries/list";

export type Pace = { yearsLeft: number; finish: number; oneMore: number };

export const MAX_AGE = 110;

const STEPS = [1, 1.5, 2, 3, 5, 7];

/**
 * The only numbers a card may show: 10, 15, 20, 30, 50, 70, 100, 150… The exact number, together with
 * the country count, gives the age away; steps this wide leave at least eight possible ages for an adult.
 */
export function roundYears(years: number): number {
  let best = 10;
  for (let scale = 10; scale <= 10_000; scale *= 10)
    for (const step of STEPS) if (Math.abs(Math.log(years / (step * scale))) < Math.abs(Math.log(years / best))) best = step * scale;
  return best;
}

export function isRoundYears(value: unknown): value is number {
  return typeof value === "number" && value >= 10 && value <= 50_000 && roundYears(value) === value;
}

/** The same number of new countries per year of life until none are left. */
export function travelPace(visited: number, age: number, now = new Date().getUTCFullYear()): Pace | null {
  if (visited < 1 || !Number.isInteger(age) || age < 1 || age > MAX_AGE) return null;
  const perYear = visited / age;
  const left = Math.max(0, COUNTRIES.length - visited);
  const yearsLeft = Math.ceil(left / perYear);
  return { yearsLeft, finish: now + yearsLeft, oneMore: Math.ceil(left / (perYear + 1)) };
}
