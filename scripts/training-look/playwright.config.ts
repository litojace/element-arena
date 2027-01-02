import { defineConfig } from "@playwright/test";
import look from "../plaza-look/playwright.config";

/**
 * Clips of the training match, played by touch on a phone, for approval
 * (docs/onboarding.md). LOOK_OUT=<folder> says where they go:
 *
 *   LOOK_OUT=<folder> npx playwright test --config scripts/training-look/playwright.config.ts
 */
export default defineConfig({
  ...look,
  outputDir: "../../test-results/training-look",
  use: {
    ...look.use,
    launchOptions: {
      ...look.use?.launchOptions,
      args: [
        ...(look.use?.launchOptions?.args ?? []),
        // The screencast sends the phone's own pixels, two to a CSS pixel.
        "--force-device-scale-factor=2",
      ],
    },
  },
});
