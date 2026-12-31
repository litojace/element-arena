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

// Legal pages the owner and a lawyer haven't approved yet live in
// apps/client/legal-drafts/, which nothing serves. The game's build copies
// all of apps/client/public, and the website is apps/site as it is.
const ROOT = path.resolve(__dirname, "../..");
const DRAFTS = path.join(ROOT, "apps/client/legal-drafts");
const SERVED = ["apps/client/public", "apps/site"];
const drafts = readdirSync(DRAFTS).filter((name) => name.endsWith(".html"));

it("what you buy says it is a license, with the Terms once they are published", () => {
  // (That the page and TERMS_VERSION go together: terms-page-live.test.ts.)
  expect(licenseLine().includes("<a ")).toBe(TERMS_VERSION !== null);
});

// The words the owner approved on 25 Dec 2026, as a fingerprint
// (docs/coin-packs-store-drafts.md, section 6). A page moves from the drafts
// to `published` with the same words.
const APPROVED = [
  { draft: "terms.html", published: "terms.html", words: "b14dca71a6e89f86" },
  {
    draft: "privacy-2-0.html",
    published: "privacy.html",
    words: "bb76a27deda44492",
  },
];

describe("the words the owner approved", () => {
  it.each(APPROVED)("$draft still says them", ({ draft, published, words }) => {
    const waiting = path.join(DRAFTS, draft);
    const file = existsSync(waiting)
      ? waiting
      : path.join(ROOT, "apps/client/public", published);
    const now = createHash("sha256")
      .update(legalWords(readFileSync(file, "utf8")))
      .digest("hex")
      .slice(0, 16);
    expect(
      now,
      `${path.relative(ROOT, file)} changed. Any change of meaning goes to the owner first; then put the new fingerprint (${now}) here`,
    ).toBe(words);
  });

  it("are read without the page's markup, notice and questions", () => {
    const page = `<main id="main"><p class="callout"><strong>This is a draft.</strong> No.</p>
      <p>You must be <mark>at least</mark> 13.</p>
      <section id="questions"><p>Why?</p></section ></main >`;
    expect(legalWords(page)).toBe("You must be at least 13.");
  });
});

describe("legal drafts", () => {
  it("are marked as drafts, for people and for search engines", () => {
    expect(drafts).toContain("terms.html");
    for (const name of drafts) {
      const html = readFileSync(path.join(DRAFTS, name), "utf8");
      expect(html, name).toContain(DRAFT_MARK);
      expect(html, name).toContain("This is a draft.");
      expect(html, name).toContain('<meta name="robots" content="noindex" />');
    }
  });

  it.each([
    ["privacy-2-0.html", "privacy.html"],
    ["terms.html", "terms.html"],
  ])("%s says which live page it starts from, or is behind", (draft, page) => {
    // Published as it is, an older copy would undo what the live page says.
    const read = (file: string) =>
      readFileSync(path.join(ROOT, "apps/client", file), "utf8");
    const live = /Effective (\w+ \d+, \d{4})/.exec(read(`public/${page}`))?.[1];
    expect(live).toBeTruthy();
    const notice = read(`legal-drafts/${draft}`).replace(/\s+/g, " ");
    const [starts, behind] = [
      `the page effective ${live} with the changes`,
      `The page effective ${live} has newer words: they go in here before this is published.`,
    ];
    expect(notice.includes(starts) || notice.includes(behind), live).toBe(true);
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
    expect(waiting).toContain("privacy-2-0.html");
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
