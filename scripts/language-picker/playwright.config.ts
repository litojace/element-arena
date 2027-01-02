import base from "../../tests/visual/playwright.config";

/** The pictures of docs/language-picker/ (look.spec.ts, looks.spec.ts). */
export default {
  ...base,
  testDir: ".",
  testMatch: "look*.spec.ts",
  outputDir: "../../test-results/language-picker",
};
