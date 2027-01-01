import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Two of a party and a stranger at the Plaza's fountain, filmed from three
 * real clients on one real server (README.md here).
 */
const port = (process.env.CLIP_PORT ??= "4191"),
  serverPort = (process.env.CLIP_SERVER_PORT ??= "4192");
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 3_600_000,
  workers: 1,
  retries: 0,
  reporter: "line",
  outputDir: "../../test-results/plaza-party-clip",
  use: { ...visual.use, baseURL: `http://localhost:${port}` },
  webServer: {
    command: "npx vite --config scripts/plaza-party-clip/vite.config.ts",
    cwd: "../..",
    env: { CLIP_PORT: port, CLIP_SERVER_PORT: serverPort },
    url: `http://localhost:${port}`,
    timeout: 120_000,
  },
});
