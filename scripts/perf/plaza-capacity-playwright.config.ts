import { defineConfig } from "@playwright/test";
import base from "../../tests/visual/playwright.config";

/** The visual harness, running only scripts/perf/plaza-capacity-client.spec.ts. */
export default defineConfig({
  ...base,
  testDir: ".",
  testMatch: "plaza-capacity-client.spec.ts",
  timeout: 300_000,
  outputDir: "../../test-results/plaza-capacity",
  webServer: { ...(base.webServer as object), cwd: "../.." } as never,
});
