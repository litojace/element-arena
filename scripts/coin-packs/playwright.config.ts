import { defineConfig } from "@playwright/test";
import base from "../../tests/visual/playwright.config";

/** Pictures of the coin packs in the Shop: OUT=<folder>, DIRS=a,b, LANGS=en. */
export default defineConfig({
  ...base,
  testDir: ".",
  webServer: { ...base.webServer, cwd: "../.." } as typeof base.webServer,
});
