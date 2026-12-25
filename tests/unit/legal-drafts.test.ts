import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DRAFT_MARK, legalDraftsIn } from "../../scripts/legal-drafts.mjs";

// Legal pages the owner and a lawyer haven't approved yet live in
// apps/client/legal-drafts/, which nothing serves. The game's build copies
// all of apps/client/public, and the website is apps/site as it is.
const ROOT = path.resolve(__dirname, "../..");
const DRAFTS = path.join(ROOT, "apps/client/legal-drafts");
const SERVED = ["apps/client/public", "apps/site"];
const drafts = readdirSync(DRAFTS).filter((name) => name.endsWith(".html"));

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
    for (const name of drafts) {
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
