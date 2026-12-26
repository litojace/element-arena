// The visual harness's own server and a bare page on it, so a script can run
// the game's real rig (tests/visual/harness/) without opening the whole game.
import { spawn } from "node:child_process";
import type { Page } from "playwright";
import type { RedesignCast } from "../../tests/visual/harness/redesign";
import { withPage } from "./browser";

const PORT = process.env.MOTION_PORT ?? "4187";
const ORIGIN = `http://localhost:${PORT}`;

/** Runs `work` while the harness is served, and stops the server after. */
export async function withHarness(work: () => Promise<void>) {
  const server = spawn(
    "npx",
    ["vite", "--config", "tests/visual/vite.config.ts"],
    { env: { ...process.env, VISUAL_PORT: PORT }, detached: true },
  );
  try {
    for (let tries = 0; ; tries++) {
      if (
        await fetch(`${ORIGIN}/redesign.ts`).then(
          (r) => r.ok,
          () => false,
        )
      )
        break;
      if (tries > 120)
        throw new Error(`The harness did not answer on ${ORIGIN} in 60 s`);
      await new Promise((r) => setTimeout(r, 500));
    }
    await work();
  } finally {
    // The whole group: npx starts Vite as a child of its own.
    process.kill(-server.pid!);
  }
}

/**
 * A blank page on the harness; `cast` draws the redesigned champions, `prepare`
 * is done before it loads.
 */
export const withRigPage = <T>(
  cast: RedesignCast | null,
  work: (page: Page) => Promise<T>,
  prepare?: (page: Page) => Promise<void>,
) =>
  withPage({ width: 1600, height: 1200 }, async (page) => {
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await page.route(`${ORIGIN}/blank`, (route) =>
      route.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await prepare?.(page);
    await page.goto(`${ORIGIN}/blank`);
    await page.evaluate(async (cast) => {
      (window as any).__redesign = cast;
      // The costumes that wait for a yes too (tests/visual/harness/tailored.ts).
      (window as any).__tailored = "pick";
      await import("/redesign.ts" as string);
    }, cast);
    return work(page);
  });
