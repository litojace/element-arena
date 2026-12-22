import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";
export default defineConfig({ ...visual, testDir: ".", testMatch: "zz-film.spec.ts", timeout: 3_000_000, workers: 1, retries: 0, reporter: "list", outputDir: "../../test-results/zz", webServer: { ...visual.webServer!, cwd: "../.." } as any });
