import { defineConfig } from "@playwright/test";
import visual from "../../tests/visual/playwright.config";

/**
 * Look at the dens as the Lobby's camera shows them (docs/lobby-dens.md,
 * "The camera"): the real Lobby at every size, alone and with friends,
 * each den, saved to DEN_VIEWS (a folder).
 *
 *   DEN_VIEWS=/tmp/views npx playwright test --config scripts/den-views/playwright.config.ts
 *
 * `DENS=club,roof`, `SIZES=667x375` and `PARTY=1,4` take some; `BARE=1`
 * hides everything but the den, and `WHOLE=1` also saves each whole drawing.
 * `DPR=2` for pictures somebody else will look at.
 * `LAID=room.png` with one den shows a room not built yet in its place.
 * `clip.spec.ts` records six seconds of a den's motion (CLIP), and
 * `calm.spec.ts` takes it on Low and with Reduce motion, where nothing may
 * move (CALM); both are skipped without their folder.
 * What it measured lies beside them: `node scripts/den-views/middles.mjs
 * <folder>` prints whether the party stands in the middle of the rug.
 */
export default defineConfig({
  ...visual,
  testDir: ".",
  testMatch: "*.spec.ts",
  timeout: 600_000,
  fullyParallel: true,
  retries: 0,
  reporter: "list",
  use: { ...visual.use, deviceScaleFactor: Number(process.env.DPR ?? 1) },
  outputDir: "../../test-results/den-views",
  webServer: { ...visual.webServer!, cwd: "../.." } as any,
});
