import { defineConfig } from "@playwright/test";
import founder from "../founder/playwright.config";

/** The coin packs' picture for App Review (iap-review.spec.ts). */
export default defineConfig({
  ...founder,
  outputDir: "../../test-results/coin-packs",
});
