import { existsSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { termsUrl } from "../../apps/client/src/legal/terms-page";
import { TERMS_VERSION } from "../../packages/shared/src/terms";

// TERMS_VERSION (packages/shared/src/terms.ts) is the Agree panel's switch.
// Set without the page, every player would be asked to accept a dead link.
it("the game asks for the Terms only while their page is published", () => {
  const page = path.resolve(__dirname, "../../apps/client/public/terms.html");
  const published = existsSync(page);
  expect(TERMS_VERSION !== null, `TERMS_VERSION set, ${page} there`).toBe(
    published,
  );
  if (TERMS_VERSION) expect(TERMS_VERSION).toMatch(/^\d{4}-\d\d-\d\d$/);
  expect(termsUrl() !== null).toBe(published);
});
