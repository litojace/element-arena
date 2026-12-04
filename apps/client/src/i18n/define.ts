/**
 * One area's lines (areas/<area>/): English in en.ts, the source, and one
 * file for each other language with exactly English's keys, typed
 * `Lines<typeof area>`. TypeScript fails on a line missing or left over;
 * tests/unit/i18n.test.ts on {params} that differ.
 */
export type Locale = "en" | "vi" | "es" | "zh-Hans" | "ja" | "ko";

export type Lines<E> = { readonly [K in keyof E]: string };
