import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { licenseLine } from "../../apps/client/src/legal/terms-page";
import { TERMS_VERSION } from "../../packages/shared/src/terms";
import {
  DRAFT_MARK,
  legalDraftsIn,
  legalWords,
} from "../../scripts/legal-drafts.mjs";
import {
  WAVES,
  dayInWords,
  published,
} from "../../scripts/publish-legal-drafts.mjs";

// Legal pages that aren't in force yet live in
// apps/client/legal-drafts/, which nothing serves. The game's build copies
// all of apps/client/public, and the website is apps/site as it is.
const ROOT = path.resolve(__dirname, "../..");
const DRAFTS = path.join(ROOT, "apps/client/legal-drafts");
const SERVED = ["apps/client/public", "apps/site"];
// (Empty once every draft is published.)
const drafts = existsSync(DRAFTS)
  ? readdirSync(DRAFTS).filter((name) => name.endsWith(".html"))
  : [];

it("what you buy says it is a license, with the Terms once they are published", () => {
  // (That the page and TERMS_VERSION go together: terms-page-live.test.ts.)
  expect(licenseLine().includes("<a ")).toBe(TERMS_VERSION !== null);
});

// The words the owner approved on January 1, 2027, as a fingerprint
// (docs/legal-2-0-changes.md). A page moves from the drafts to `page` with the
// same words (scripts/publish-legal-drafts.mjs). `from`: the live words the
// draft started from.
const APPROVED = [
  {
    draft: "terms.html",
    page: "terms.html",
    from: "a9c495b01b72028d",
    words: "6c0aaff3f76fb2b7",
  },
  {
    draft: "privacy-2-0.html",
    page: "privacy.html",
    from: "54bdde82c9d537c7",
    words: "c2001ffc37cfe0c6",
  },
  {
    draft: "support-coin-packs.html",
    page: "support.html",
    from: "69b462c85fd71713",
    words: "bdd8b80df6245ceb",
  },
];
const draftOf = (name: string) => path.join(DRAFTS, name);
const liveOf = (name: string) => path.join(ROOT, "apps/client/public", name);
const wordsOf = (file: string) => legalWords(readFileSync(file, "utf8"));
const fingerprint = (file: string) =>
  createHash("sha256").update(wordsOf(file)).digest("hex").slice(0, 16);

describe("the words the owner approved", () => {
  it.each(APPROVED)("$draft still says them", ({ draft, page, words }) => {
    const file = existsSync(draftOf(draft)) ? draftOf(draft) : liveOf(page);
    const now = fingerprint(file);
    expect(
      now,
      `${path.relative(ROOT, file)} changed. Any change of meaning goes to the owner first; then put the new fingerprint (${now}) here`,
    ).toBe(words);
  });

  it("are read without the page's markup and notice", () => {
    const page = `<main id="main"><p class="callout"><strong>This is a draft.</strong> No.</p>
      <p>You must be <mark>at least</mark> 13.</p></main >`;
    expect(legalWords(page)).toBe("You must be at least 13.");
  });

  // Each change, word for word, as on the page the owner read.
  it("are those of docs/legal-2-0-changes.md", () => {
    const changes = readFileSync(
      path.join(ROOT, "docs/legal-2-0-changes.md"),
      "utf8",
    );
    const said = APPROVED.map(({ draft, page }) =>
      wordsOf(existsSync(draftOf(draft)) ? draftOf(draft) : liveOf(page)),
    )
      .join(" ")
      // The spaces that markup leaves before a mark.
      .replace(/ ([.,:;])/g, "$1");
    // T, P and S (S3 takes S1's place); G and D are in other places.
    const rows = [
      ...changes.matchAll(
        /\*\*([TPS]\d)\. [\s\S]*?\n\| -+ \| -+ \|\n\|.*? \| (.*?) +\|\n/g,
      ),
    ].filter(([, id]) => id !== "S1");
    expect(rows.map(([, id]) => id)).toEqual(
      "T1 T2 T3 P1 P2 P3 P4 P5 S2 S3 S4 S5".split(" "),
    );
    for (const [, id, words] of rows)
      for (const part of words.split("<br><br>"))
        expect(said, id).toContain(part);
  });
});

describe("legal drafts", () => {
  it("are marked as drafts, for people and for search engines", () => {
    for (const name of drafts) {
      const html = readFileSync(draftOf(name), "utf8");
      expect(html, name).toContain(DRAFT_MARK);
      expect(html, name).toContain("This is a draft.");
      expect(html, name).toContain('<meta name="robots" content="noindex" />');
    }
  });

  it.each(APPROVED.filter(({ draft }) => drafts.includes(draft)))(
    "$draft starts from the live page as it is",
    ({ draft, page, from }) => {
      // Published over newer words, the draft would undo them.
      const now = fingerprint(liveOf(page));
      expect(
        now,
        `public/${page} changed: bring its new words into ${draft}, then put ${now} here`,
      ).toBe(from);
    },
  );

  it("become the page with nothing of the draft left, and the day on it", () => {
    for (const { dated, pages } of Object.values(WAVES))
      for (const { draft } of pages.filter((p) => drafts.includes(p.draft))) {
        const html = readFileSync(draftOf(draft), "utf8");
        const page = published(html, "2027-01-05");
        expect(page, draft).not.toMatch(/draft|noindex|EFFECTIVE_DAY/i);
        expect(page.split("Effective January 5, 2027").length - 1, draft).toBe(
          dated ? 2 : 0,
        );
        expect(legalWords(page), draft).toBe(legalWords(html));
        // Dated pages say who runs the game; the name comes at the build.
        expect(page.includes("{{LEGAL_NAME}}"), draft).toBe(dated);
      }
    for (const day of ["", "January 5", "2027-02-30"])
      expect(() => dayInWords(day)).toThrow("isn't a day like");
  });

  it("aren't in anything the game or the website serves", () => {
    for (const folder of SERVED)
      expect(legalDraftsIn(path.join(ROOT, folder)), folder).toEqual([]);
  });

  it("aren't linked from the game or the website", () => {
    const pages = [
      "apps/client/index.html",
      "apps/client/public/privacy.html",
      "apps/client/public/support.html",
      "apps/site/index.html",
      "apps/site/privacy/index.html",
      "apps/site/support/index.html",
      "apps/site/sitemap.xml",
      "apps/client/src/accounts.ts",
      "apps/client/src/native.ts",
      "apps/client/src/settings/settings.ts",
    ];
    // A page of the same name that is published is linked, and is no draft.
    const waiting = drafts.filter(
      (name) => !existsSync(path.join(ROOT, "apps/client/public", name)),
    );
    for (const name of waiting) {
      const page = path.basename(name, ".html");
      const address = new RegExp(`/${page}(\\.html|/|["'#<])`);
      for (const file of pages)
        expect(
          readFileSync(path.join(ROOT, file), "utf8"),
          `${file} links to ${name}`,
        ).not.toMatch(address);
    }
  });
});
