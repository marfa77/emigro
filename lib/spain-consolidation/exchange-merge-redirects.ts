import mergeConfig from "./exchange-merge-redirects.json";

/** Canon slug → list of donor slugs merged Dec 2026 (Spain exchange cluster). */
export const SPAIN_EXCHANGE_MERGE_BY_CANON = mergeConfig as Record<string, string[]>;

/** Flat donor → canon map for middleware/tests/next.config. */
export const SPAIN_EXCHANGE_MERGE_REDIRECTS: Record<string, string> = Object.fromEntries(
  Object.entries(SPAIN_EXCHANGE_MERGE_BY_CANON).flatMap(([canon, donors]) =>
    donors.map((donor) => [donor, canon] as const),
  ),
);

export const SPAIN_EXCHANGE_CANON_SLUGS = Object.keys(SPAIN_EXCHANGE_MERGE_BY_CANON);

export const SPAIN_EXCHANGE_DONOR_SLUGS = Object.keys(SPAIN_EXCHANGE_MERGE_REDIRECTS);