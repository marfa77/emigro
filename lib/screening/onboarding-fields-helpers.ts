import { SCREENING_FIELDS } from "@/lib/screening/questions";

export function optionsOf(id: string): readonly string[] {
  return SCREENING_FIELDS.find((field) => field.id === id)?.options ?? [];
}