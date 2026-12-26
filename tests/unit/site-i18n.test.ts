// The website in six languages (apps/site/tools/site-i18n.ts): every line the
// pages need has its translation, each keeps its {placeholders} and tags,
// and the written pages are up to date with index.html and the tables.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  gameLines,
  linesNeeded,
  missing,
  outputs,
  siteTable,
  translator,
} from "../../apps/site/tools/site-i18n";
import { SITE_LOCALES } from "../../apps/site/tools/site-locales";

const SITE = path.resolve(import.meta.dirname, "../../apps/site");
const read = (f: string) => readFileSync(path.join(SITE, f), "utf8");
const FIX = "run npx tsx apps/site/tools/site-i18n.ts";

const placeholders = (s: string) =>
  [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const tags = (s: string) => [...s.matchAll(/<[^>]+>/g)].map((m) => m[0]).sort();

describe("the website's languages", () => {
  it(`writes each page and its data from index.html and the tables (${FIX})`, async () => {
    for (const [file, text] of await outputs())
      expect(
        readFileSync(file, "utf8"),
        `${path.relative(SITE, file)}: ${FIX}`,
      ).toBe(text);
  });

  // The first run used to build the languages' pages from index.html before
  // writing its alternates block, so it took two runs to settle.
  it("settles in one run, even from a page with no alternates block yet", async () => {
    const bare = read("index.html").replace(
      /\s*<!-- alternates:start -->[\s\S]*?<!-- alternates:end -->/,
      "",
    );
    const pages = new Map(await outputs(bare));
    const english = pages.get(path.join(SITE, "index.html"))!;
    expect(english).toContain("<!-- alternates:start -->");
    // Each language's page carries the same alternates block in its head.
    const block = english.match(
      /<!-- alternates:start -->[\s\S]*?<!-- alternates:end -->/,
    )![0];
    for (const lang of SITE_LOCALES)
      expect(pages.get(path.join(SITE, `${lang}/index.html`)), lang).toContain(
        block,
      );
  });

  it("names each language's page to search engines", () => {
    for (const l of ["en", ...SITE_LOCALES])
      expect(read("index.html")).toContain(`hreflang="${l}"`);
    expect(read("index.html")).toContain('hreflang="x-default"');
  });

  // The build took the game's first line with the same English, so a short
  // reach ("Close") was the × button's word and Sunbara's role ("Support")
  // the help desk's (23 Dec).
  it("stops at an English word the game says in two ways, until the table chooses", () => {
    const table = siteTable("zh-Hans");
    const twoWays = [...gameLines("zh-Hans")].filter(
      ([, lines]) => new Set(lines.values()).size > 1,
    );
    const open = twoWays.find(([line]) => !(line in table))![0];
    expect(() => translator("zh-Hans")(open)).toThrow(/more than one way/);
    const chosen = twoWays.find(([line]) => line in table)![0];
    expect(translator("zh-Hans")(chosen)).toBe(table[chosen]);
  });

  it("takes a champion's words from the game's own lines for them", () => {
    for (const lang of SITE_LOCALES) {
      const sunbara = JSON.parse(read(`${lang}/data/champions.json`)).find(
        (c: { id: string }) => c.id === "sunbara",
      );
      expect(sunbara.role, lang).toBe(MESSAGES[lang]["skills.role.sunbara"]);
    }
  });

  for (const lang of SITE_LOCALES) {
    describe(lang, () => {
      it("has a line for every line the page, its script and its data need", () => {
        expect(missing(lang)).toEqual([]);
      });

      it("keeps no line the site no longer has", () => {
        const needed = new Set(linesNeeded());
        expect(
          Object.keys(siteTable(lang)).filter((k) => !needed.has(k)),
        ).toEqual([]);
      });

      it("keeps each line's {placeholders} and tags", () => {
        for (const [en, line] of Object.entries(siteTable(lang))) {
          expect(placeholders(line), en).toEqual(placeholders(en));
          expect(tags(line), en).toEqual(tags(en));
        }
      });

      it("is a page in its own language, its pictures a folder up", () => {
        expect(existsSync(path.join(SITE, lang, "index.html"))).toBe(true);
        const page = read(`${lang}/index.html`);
        expect(page).toContain(`<html lang="${lang}" data-base="../">`);
        expect(page).toContain(
          `<link rel="canonical" href="https://tussletails.com/${lang}/" />`,
        );
        expect(page).toContain('href="../site.css"');
        // Every local address in the page points a folder up (a preload's
        // imagesrcset once kept its own, so its picture was a 404).
        const local = (url: string) =>
          url !== "" && !/^(\.\.\/|#|[a-z]+:|\/)/.test(url);
        for (const [, attr, value] of page.matchAll(
          /\s((?:data-)?src|href|poster|(?:data-|image)?srcset)="([^"]*)"/g,
        )) {
          const urls = attr.endsWith("srcset")
            ? value.split(",").map((c) => c.trim().split(/\s+/)[0])
            : [value];
          for (const url of urls)
            expect(local(url), `${lang} ${attr}="${url}"`).toBe(false);
        }
        expect(page).toMatch(
          new RegExp(`data-lang="${lang}"\\s+aria-current="true"`),
        );
      });
    });
  }
});
