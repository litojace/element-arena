/**
 * One area's lines in every language (areas/*.ts): English first, then the
 * other five, each with exactly English's keys. TypeScript fails on a line
 * missing or left over; tests/unit/i18n.test.ts on {params} that differ.
 */
export type Locale = "en" | "vi" | "es" | "zh-Hans" | "ja" | "ko";

export type Lines<E> = { readonly [K in keyof E]: string };

export function strings<const E extends Readonly<Record<string, string>>>(
  en: E,
  others: { readonly [L in Exclude<Locale, "en">]: Lines<E> },
): { readonly [L in Locale]: Lines<E> } {
  return { en, ...others };
}
