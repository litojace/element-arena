// The website in six languages (owner, 18 Dec): English is index.html; each
// other language is a page written from it, /<lang>/index.html, with every
// word swapped for its line, and its own copy of the champion data,
// /<lang>/data/champions.json. A line the game already has
// (apps/client/src/i18n: a fighter's role, a skill, a skin, a boss) is the
// game's own translation, word for word; the site's own lines are in
// apps/site/i18n/<lang>.json, written in the game's voice
// (docs/localization.md). The page's script finds its own words in the
// page (#site-lines), and its pictures a folder up (html[data-base]).
//
//   npx tsx apps/site/tools/site-i18n.ts           # write the pages
//   npx tsx apps/site/tools/site-i18n.ts --status  # what each table lacks
//   npx tsx apps/site/tools/site-i18n.ts --missing # write i18n/missing.json
//
// Never edit apps/site/<lang>/: it is written here, after gen-data.ts.
// tests/unit/site-i18n.test.ts fails when a page is stale or a line missing.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as prettier from "prettier";
import path from "node:path";
import { withHeadingLines } from "./heading-lines";
import { MESSAGES } from "../../client/src/i18n/all";
import { pageText, encode } from "./page-text";
import {
  KEEP_ENGLISH,
  LANGUAGE_NAMES,
  SITE_LOCALES,
  type SiteLocale,
} from "./site-locales";

const site = path.resolve(import.meta.dirname, "..");
const ORIGIN = "https://tussletails.com";
const read = (f: string) => readFileSync(path.join(site, f), "utf8");

/** The game's lines that say one English line, by key, for one language. */
type GameLines = Map<string, Map<string, string>>;
/** The game's translations by their English line, for one language. */
export function gameLines(lang: SiteLocale): GameLines {
  const map: GameLines = new Map();
  const en = MESSAGES.en as Record<string, string>;
  const other = MESSAGES[lang] as Record<string, string>;
  const add = (english: string, key: string) =>
    map.set(
      english,
      (map.get(english) ?? new Map<string, string>()).set(key, other[key]),
    );
  for (const [key, line] of Object.entries(en)) {
    if (line.includes("{")) continue; // lines with numbers or names in them
    if (!other[key]) continue;
    add(line, key);
    // The game's lines take curly quotes; the data may have straight ones.
    const straight = line.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    if (straight !== line) add(straight, key);
  }
  return map;
}

/** The site's own table for a language (English line -> its line). */
export function siteTable(lang: SiteLocale): Record<string, string> {
  try {
    return JSON.parse(read(`i18n/${lang}.json`));
  } catch {
    return {};
  }
}

/**
 * A line in `lang`. Champion data names the game's keys it comes from
 * (`keys`, a prefix like "skills.role."), so the role "Support" is never the
 * help page's "Support". Any other line: the site's table first, then the
 * game's own. One English word the game says in two ways ("Close" shuts a
 * window, and is a short reach) must be chosen in the table, or this throws.
 */
export function translator(lang: SiteLocale) {
  const table = siteTable(lang);
  const game = gameLines(lang);
  return (line: string, keys?: string): string | undefined => {
    if (KEEP_ENGLISH.has(line)) return line;
    const all = [...(game.get(line) ?? [])];
    const own = keys ? all.filter(([key]) => key.startsWith(keys)) : [];
    if (!own.length && table[line] !== undefined) return table[line];
    const from = own.length ? own : all;
    if (new Set(from.map(([, words]) => words)).size > 1)
      throw new Error(
        `site-i18n: the game says "${line}" in more than one way in ${lang} (${from.map(([key, words]) => `${key}: ${words}`).join(", ")}); choose one in apps/site/i18n/${lang}.json`,
      );
    return from[0]?.[1];
  };
}

/** The script's own words: every T("…") in site.js. */
export function scriptLines(): string[] {
  const js = read("site.js");
  return [
    ...new Set(
      [...js.matchAll(/\bT\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) =>
        JSON.parse(`"${m[1]}"`),
      ),
    ),
  ];
}

type Champion = Record<string, unknown>;
/** The champion data's words the select screen shows, and the game's keys
 * each comes from (none: a line of the site's own). */
const CHAMPION_TEXT: Record<string, string | undefined> = {
  element: "fighters.element.",
  range: "fighters.range.",
  role: "skills.role.",
  description: "skills.bio.",
  passive: undefined,
};
const MOVE_TEXT: Record<string, string | undefined> = {
  name: "skills.name.",
  description: "skills.text.",
};
const SKIN_TEXT: Record<string, string | undefined> = { name: "shop.skin." };
type Word = (line: string, keys?: string) => string;
/** Champions with each of their words put through `word`. */
function wordedChampions(cs: Champion[], word: Word): Champion[] {
  const worded = (of: Champion, text: typeof CHAMPION_TEXT) => {
    const out: Champion = { ...of };
    for (const [k, keys] of Object.entries(text))
      if (typeof of[k] === "string") out[k] = word(of[k], keys);
    return out;
  };
  return cs.map((c) => ({
    ...worded(c, CHAMPION_TEXT),
    basic: worded(c.basic as Champion, MOVE_TEXT),
    skills: (c.skills as Champion[]).map((m) => worded(m, MOVE_TEXT)),
    ultimate: worded(c.ultimate as Champion, MOVE_TEXT),
    skins: (c.skins as Champion[]).map((s) => worded(s, SKIN_TEXT)),
  }));
}
/** The champion data's lines, each with the game's keys it comes from. */
function championLines(): [line: string, keys?: string][] {
  const out: [string, string?][] = [];
  wordedChampions(champions(), (line, keys) => {
    out.push([line, keys]);
    return line;
  });
  return out;
}
const champions = (): Champion[] => JSON.parse(read("data/champions.json"));

/** Every line a language needs: the page's, the script's, the data's. */
function needs(): [line: string, keys?: string][] {
  return [
    ...pageText(read("index.html")).map((p): [string] => [p.english]),
    ...scriptLines().map((line): [string] => [line]),
    ...championLines(),
  ];
}
export const linesNeeded = (): string[] => [
  ...new Set(needs().map(([line]) => line)),
];

/** The lines no table or game line covers, for a language. */
export function missing(lang: SiteLocale): string[] {
  const t = translator(lang);
  return [
    ...new Set(
      needs()
        .filter(([line, keys]) => t(line, keys) === undefined)
        .map(([line]) => line),
    ),
  ];
}

/** A relative address seen from a page one folder down. */
const up = (url: string) =>
  /^(?:[a-z]+:|\/|#)/i.test(url) || url === "" ? url : `../${url}`;
const upSet = (set: string) =>
  set
    .split(",")
    .map((part) => part.replace(/^(\s*)(\S+)/, (all, sp, url) => sp + up(url)))
    .join(",");

/** The alternate-language links every page carries (search engines). */
export function alternates(): string {
  const href = (l: string) => (l === "en" ? `${ORIGIN}/` : `${ORIGIN}/${l}/`);
  return [
    ...["en", ...SITE_LOCALES].map(
      (l) => `<link rel="alternate" hreflang="${l}" href="${href(l)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/" />`,
  ].join("\n    ");
}

/** The English page, the language's lines in place of its words. */
// The heading font each language draws, preloaded whole (both halves: no
// font is loaded Latin-only where Vietnamese can appear, font-subsets.test.ts).
// Vietnamese headings are Oswald (lang.css); the others are Anton.
const HEADING_FONT: Record<SiteLocale, [string, string]> = {
  vi: ["oswald", "700"],
  es: ["anton", "400"],
  "zh-Hans": ["anton", "400"],
  ja: ["anton", "400"],
  ko: ["anton", "400"],
};
const ENGLISH_PRELOAD =
  /<link\s+rel="preload"\s+href="fonts\/anton-latin-400-normal\.woff2"[^>]*\/>/;

export function headingPreloads(lang: SiteLocale): string {
  const [font, weight] = HEADING_FONT[lang];
  return ["latin", "vietnamese"]
    .map(
      (half) =>
        `<link rel="preload" href="fonts/${font}-${half}-${weight}-normal.woff2" as="font" type="font/woff2" crossorigin />`,
    )
    .join("\n    ");
}

/** Apple's App Store badge on the English page: its file and its size. */
const ENGLISH_BADGE =
  /src="badges\/app-store-en\.svg"([^>]*?)\swidth="\d+"\s+height="\d+"/;

/** The page with `lang`'s own badge. Apple draws each at its own width. */
function withStoreBadge(html: string, lang: SiteLocale): string {
  if (!ENGLISH_BADGE.test(html))
    throw new Error(
      "site-i18n: index.html no longer shows badges/app-store-en.svg with its width and height; update ENGLISH_BADGE",
    );
  const file = `badges/app-store-${lang}.svg`;
  const size = read(file).match(
    /<svg[^>]*\swidth="([\d.]+)" height="([\d.]+)"/,
  );
  if (!size) throw new Error(`site-i18n: ${file} has no width and height`);
  const [width, height] = size.slice(1).map((n) => Math.round(Number(n)));
  return html.replace(
    ENGLISH_BADGE,
    (_all, between) =>
      `src="${file}"${between} width="${width}" height="${height}"`,
  );
}

export function translatePage(
  lang: SiteLocale,
  html = read("index.html"),
): string {
  const t = translator(lang);
  const pieces = pageText(html);
  let out = html;
  for (const p of [...pieces].reverse()) {
    const line = t(p.english);
    if (line === undefined)
      throw new Error(`site-i18n: ${lang} has no line for "${p.english}"`);
    const raw = out.slice(p.start, p.end);
    const isBlock = /<\w/.test(p.english);
    const lead = raw.match(/^\s*/)![0];
    const tail = raw.match(/\s*$/)![0];
    out =
      out.slice(0, p.start) +
      lead +
      (isBlock ? line : encode(line)) +
      tail +
      out.slice(p.end);
  }
  if (!ENGLISH_PRELOAD.test(out))
    throw new Error(
      "site-i18n: index.html no longer preloads Anton's Latin half; update ENGLISH_PRELOAD",
    );
  out = out.replace(ENGLISH_PRELOAD, headingPreloads(lang));
  out = withStoreBadge(out, lang);
  // Addresses one folder down; this page's own address and language.
  out = out
    .replace(
      /(\s(?:src|href|poster|data-src)=")([^"]*)"/g,
      (all, a, url) => `${a}${up(url)}"`,
    )
    .replace(
      /(\s(?:srcset|data-srcset|imagesrcset)=")([^"]*)"/g,
      (all, a, set) => `${a}${upSet(set)}"`,
    )
    .replace('<html lang="en">', `<html lang="${lang}" data-base="../">`)
    // The language switcher: this page's own language is the one on show.
    .replace(/(data-lang="en")\s+aria-current="true"/, "$1")
    .replace(
      new RegExp(`(data-lang="${lang}")(\\s*)>`),
      '$1 aria-current="true"$2>',
    )
    .replace(
      `<link rel="canonical" href="${ORIGIN}/" />`,
      `<link rel="canonical" href="${ORIGIN}/${lang}/" />`,
    )
    .replace(
      `<meta property="og:url" content="${ORIGIN}/" />`,
      `<meta property="og:url" content="${ORIGIN}/${lang}/" />`,
    );
  // The script's own words, as data (never run: no hash needed in the CSP).
  const lines: Record<string, string> = {};
  for (const l of scriptLines()) {
    const v = t(l);
    if (v === undefined)
      throw new Error(`site-i18n: ${lang} has no line for the script's "${l}"`);
    lines[l] = v;
  }
  const json = JSON.stringify(lines).replace(/</g, "\\u003c");
  out = out.replace(
    "</body>",
    `  <script type="application/json" id="site-lines">${json}</script>\n  </body>`,
  );
  return withHeadingLines(out);
}

/** The champion data in a language. */
export function translateData(lang: SiteLocale): string {
  const t = translator(lang);
  const cs = wordedChampions(champions(), (line, keys) => {
    const words = t(line, keys);
    if (words === undefined)
      throw new Error(
        `site-i18n: ${lang} has no line for the data's "${line}"`,
      );
    return words;
  });
  return JSON.stringify(cs, null, 1) + "\n";
}

/** The English page with the alternate links (written in place). */
export function englishPage(html = read("index.html")): string {
  return withHeadingLines(withAlternates(html));
}

function withAlternates(html: string): string {
  const start = "<!-- alternates:start -->";
  const end = "<!-- alternates:end -->";
  const block = `${start}\n    ${alternates()}\n    ${end}`;
  if (html.includes(start))
    return html.replace(new RegExp(`${start}[\\s\\S]*?${end}`), block);
  return html.replace(
    `<link rel="canonical" href="${ORIGIN}/" />`,
    `<link rel="canonical" href="${ORIGIN}/" />\n    ${block}`,
  );
}

/** `text` as the repo's Prettier writes `file` (the site's pages are kept
 * formatted: gen-data.ts is followed by prettier --write). */
export async function formatted(file: string, text: string): Promise<string> {
  const config = (await prettier.resolveConfig(file)) ?? {};
  return prettier.format(text, { ...config, filepath: file });
}

/** Every file this writes, and what it holds. */
// Every page comes from the English page as this run writes it (its
// alternates block included), so one run is always enough.
export async function outputs(
  html = read("index.html"),
): Promise<[string, string][]> {
  const at = (f: string) => path.join(site, f);
  const english = await formatted(at("index.html"), englishPage(html));
  const out: [string, string][] = [[at("index.html"), english]];
  for (const lang of SITE_LOCALES) {
    const page = at(`${lang}/index.html`);
    out.push([page, await formatted(page, translatePage(lang, english))]);
    out.push([at(`${lang}/data/champions.json`), translateData(lang)]);
  }
  return out;
}

if (process.argv[1] === import.meta.filename) {
  if (process.argv.includes("--status")) {
    for (const lang of SITE_LOCALES)
      console.log(`${lang}: ${missing(lang).length} lines missing`);
  } else if (process.argv.includes("--missing")) {
    writeFileSync(
      path.join(site, "i18n", "missing.json"),
      JSON.stringify(missing("vi"), null, 1) + "\n",
    );
    console.log(`wrote i18n/missing.json (${missing("vi").length} lines)`);
  } else {
    for (const [file, text] of await outputs()) {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
    console.log(
      `wrote ${SITE_LOCALES.map((l) => `/${l}/`).join(" ")} (${LANGUAGE_NAMES.en} is index.html)`,
    );
  }
}
