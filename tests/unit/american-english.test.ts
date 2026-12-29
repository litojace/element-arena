import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import * as shared from "../../packages/shared/src/index";
import * as raid from "../../packages/shared/src/raid";
import * as shop from "../../packages/shared/src/shop";

// Players read American English, never British (owner, 27 Dec;
// docs/localization.md, "English (en)"). Two lines, two skins' names and a
// raid trait had slipped through. Spelling only: which word to use (soccer,
// vacation) is the writer's to know, but for the one that slipped through.
const BRITISH = new RegExp(
  `\\b(${[
    "(dis)?colou?r(?<=our)(s|ed|ful|less|ing)?",
    "(favou?r|hono?ur|armo?ur|neighbou?r|behavio?ur|flavou?r|humou?r|harbou?r|rumou?r|savio?ur|vigou?r|parlou?r|labou?r|vapou?r|splendou?r|odou?r)(?<=our)(s|ed|ing|ite|ites|hood|y|able)?",
    "gr(ey)(s|er|est|ish)?",
    "(centre|theatre|metre|litre|fibre)(s|d)?",
    "(real|recogn|organ|apolog|custom|special|summar|memor|personal|maxim|minim|optim|emphas|critic|final|energ|hypnot|mesmer)is(e|es|ed|ing)",
    "practis(e|es|ed|ing)",
    "(cancell|travell|modell|labell|marvell|levell|signall|fuell)(ed|ing|er|ous)",
    "(snow)?plough(s|ed|ing)?|s?mould(s|y|er|ers|ered|ering)?",
    "(cheque|storey|tyre|kerb|moustache|aeroplane)s?",
    "defence|offence|licence|jewellery|pyjamas|whilst|amongst|cosy|cosier|mum",
    "skilful|fulfil|enrol|learnt|dreamt|spelt|sceptic|sceptical",
    // A soccer field; no line we publish means a sound's pitch.
    "pitch(es)?",
  ].join("|")})\\b`,
  "i",
);

const britishIn = (words: string) =>
  words.match(new RegExp(BRITISH, "gi")) ?? [];

/** Every line of words in a shared table, with the way to it. An id or a
 * key, one word in small letters, is nothing anybody reads. */
function linesIn(value: unknown, at: string, seen = new Set<unknown>()) {
  const lines: [string, string][] = [];
  if (typeof value === "string") {
    if (/^[A-Z]|\s/.test(value)) lines.push([at, value]);
  } else if (value && typeof value === "object" && !seen.has(value)) {
    seen.add(value);
    for (const [key, inner] of Object.entries(value))
      lines.push(...linesIn(inner, `${at}.${key}`, seen));
  }
  return lines;
}

/** What a page says: its text, and the words its attributes carry. */
function pageWords(html: string): string {
  const page = html.replace(
    /<(script|style)[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g,
    " ",
  );
  const attributes = [
    ...page.matchAll(/\s(?:alt|title|aria-label|content)="([^"]*)"/g),
  ].map((match) => match[1]);
  return [page.replace(/<[^>]*>/g, " "), ...attributes].join("\n");
}

/** What a document says, without its code and its links' addresses. */
const docWords = (markdown: string) =>
  markdown.replace(/```[\s\S]*?```|`[^`\n]*`|\]\([^)]*\)/g, " ");

describe("American English", () => {
  it("knows British spelling from American", () => {
    for (const word of [
      ...["colour", "Grey", "centre", "favourite", "cancelled"],
      ...["Snowplough", "Smouldering", "optimised"],
    ])
      expect(word).toMatch(BRITISH);
    for (const word of [
      ...["color", "Gray", "center", "favorite", "canceled"],
      ...["Snowplow", "Smoldering", "optimized", "shoulder", "promise"],
    ])
      expect(word).not.toMatch(BRITISH);
  });

  it("is what every line of the game is written in", () => {
    const lines = Object.entries(MESSAGES.en as Record<string, string>);
    expect(lines.length).toBeGreaterThan(1000);
    expect(lines.filter(([, line]) => BRITISH.test(line))).toEqual([]);
  });

  it.each([
    { table: "rules and champions", words: { ...shared } },
    { table: "raids", words: { ...raid } },
    { table: "Shop", words: { ...shop } },
  ])("is what the shared $table are written in", ({ table, words }) => {
    const lines = linesIn(words, table);
    expect(lines.length).toBeGreaterThan(100);
    expect(lines.filter(([, line]) => BRITISH.test(line))).toEqual([]);
  });

  it.each([
    "apps/site/index.html",
    "apps/site/account/index.html",
    "apps/site/iphone/index.html",
    "apps/site/stats/index.html",
    "apps/site/support/index.html",
  ])("is what the website says, alt texts too: %s", (page) => {
    expect(britishIn(pageWords(readFileSync(page, "utf8")))).toEqual([]);
  });

  it.each([
    "README.md",
    "docs/player-guide.md",
    "docs/app-store-listing.md",
    "docs/coin-packs-store-drafts.md",
  ])("is what we publish about the game: %s", (doc) => {
    expect(britishIn(docWords(readFileSync(doc, "utf8")))).toEqual([]);
  });
});
