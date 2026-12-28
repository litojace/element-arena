import { defineConfig } from "@playwright/test";
import base from "../../../tests/visual/playwright.config";

/**
 * The visual harness, running only the heat measurements (README.md here).
 *
 * Its Chromium composites and rasters on a software Vulkan device, so the
 * page takes a phone's path (GPU raster, accelerated canvases) and what a
 * phone's GPU would do shows as the GPU process's CPU time: ratios only.
 */
export default defineConfig({
  ...base,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 900_000,
  workers: 1,
  retries: 0,
  reporter: "line",
  outputDir: "../../../test-results/heat",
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
