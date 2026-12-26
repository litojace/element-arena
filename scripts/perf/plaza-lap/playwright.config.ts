import { defineConfig } from "@playwright/test";
import base from "../../../tests/visual/playwright.config";

/**
 * The visual harness, running only the Plaza's lap and pitch measurements
 * (README.md here). GPU raster and GPU canvases on a software Vulkan device,
 * so the page's thread records and hands over a frame as a phone's does.
 */
export default defineConfig({
  ...base,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 1_200_000,
  workers: 1,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/plaza-lap",
  use: {
    ...base.use,
    launchOptions: {
      ...base.use?.launchOptions,
      args: [
        "--use-angle=swiftshader",
        "--use-vulkan=swiftshader",
        "--enable-features=Vulkan",
        "--ignore-gpu-blocklist",
        "--enable-gpu-rasterization",
        "--enable-unsafe-swiftshader",
      ],
    },
  },
  webServer: { ...(base.webServer as object), cwd: "../../.." } as never,
});
