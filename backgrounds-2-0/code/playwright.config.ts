import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";
export default defineConfig({ ...visual, testDir: ".", testMatch: "*.spec.ts", timeout: 400_000, workers: 3, retries: 0, reporter: "line", outputDir: "/tmp/claude-0/s/960173730396/scratchpad/pw2", webServer: { ...visual.webServer!, cwd: "../.." } as any });
