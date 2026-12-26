// Measure where every rig part's drawings really reach and save it
// (playwright.config.ts here says how to run it; docs/rig-bounds.md). The
// drawings are the client's own (animation/rig-drawings.ts), drawn in the
// visual harness's page as the game draws them; this saves each part's box,
// with a margin, to animation/rig-bounds.data.ts, and each look's fingerprint
// to rig-bounds.inputs.json for tests/unit/rig-bounds-fresh.test.ts.
import { test, type BrowserContext, type Page } from "@playwright/test";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { showAskedCast } from "../../tests/visual/cast";
import {
  BOUNDS_FILE,
  INPUTS_FILE,
  MARGIN,
  ALPHA,
  compactLooks,
  expandLooks,
  readBounds,
  writeBounds,
  type RigBoundsFile,
} from "./files";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const only = process.env.CHAMPIONS?.split(",");

/** Pages measuring at once (each draws in its own renderer process). */
const PAGES = Number(process.env.RIG_PAGES) || 4;
type Measured = Record<
  string,
  { print: string; boxes: Record<string, Record<string, number[] | null>> }
>;

/** A blank page of the visual harness that can import the client's code. */
async function harnessPage(context: BrowserContext) {
  const page = await context.newPage();
  await page.route("**/rig-bounds-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/rig-bounds-page");
  await showAskedCast(page);
  // esbuild's keepNames helper, which page.evaluate's code may call.
  await page.evaluate("window.__name = (f) => f");
  return page;
}

/** Measure some looks (by key) in a page: each part's box and fingerprint. */
function measure(page: Page, batch: string[]): Promise<Measured> {
  return page.evaluate(
    async ({ root, batch, margin, alpha }) => {
      const { rigLooks, lookDrawings, lookFingerprint } = await import(
        `/@fs${root}apps/client/src/animation/rig-drawings.ts`
      );
      const { extentOf, union, MEASURE_VIEWBOX } = await import(
        `/@fs${root}scripts/rig-bounds/extent.ts`
      );
      const out: Record<string, unknown> = {};
      for (const look of rigLooks().filter((l: { key: string }) =>
        batch.includes(l.key),
      )) {
        const boxes: Record<string, Record<string, number[] | null>> = {};
        for (const { dir, part, draw } of lookDrawings(look)) {
          let e: number[] | null = null;
          for (const d of draw)
            e = union(e, await extentOf(d(MEASURE_VIEWBOX), alpha));
          (boxes[dir] ??= {})[part] = e && [
            e[0] - margin,
            e[1] - margin,
            e[2] - e[0] + 2 * margin,
            e[3] - e[1] + 2 * margin,
          ];
        }
        out[look.key] = { print: lookFingerprint(look), boxes };
      }
      return out as Measured;
    },
    { root: ROOT, batch, margin: MARGIN, alpha: ALPHA },
  );
}

test("measure every rig part", async ({ context }) => {
  const first = await harnessPage(context);
  const keys: string[] = await first.evaluate(
    async ({ root, only }) => {
      const { rigLooks } = await import(
        `/@fs${root}apps/client/src/animation/rig-drawings.ts`
      );
      return rigLooks()
        .filter((l: { id: string }) => !only || only.includes(l.id))
        .map((l: { key: string }) => l.key);
    },
    { root: ROOT, only },
  );
  const bounds: RigBoundsFile =
    existsSync(BOUNDS_FILE) && only
      ? readBounds()
      : { margin: MARGIN, alpha: ALPHA, looks: {} };
  bounds.looks = expandLooks(bounds.looks);
  if (bounds.margin !== MARGIN || bounds.alpha !== ALPHA)
    throw new Error(
      `rig-bounds.data.ts was measured with margin ${bounds.margin} and alpha ${bounds.alpha}, not ${MARGIN} and ${ALPHA}: measure every champion (no CHAMPIONS)`,
    );
  const inputs: Record<string, string> =
    existsSync(INPUTS_FILE) && only
      ? JSON.parse(readFileSync(INPUTS_FILE, "utf8")).looks
      : {};
  // Small batches from one queue, so the pages finish together and a long
  // run shows progress.
  const queue = [...keys];
  let done = 0;
  const pages = [
    first,
    ...(await Promise.all(
      Array.from({ length: PAGES - 1 }, () => harnessPage(context)),
    )),
  ];
  await Promise.all(
    pages.map(async (page) => {
      for (
        let batch = queue.splice(0, 4);
        batch.length;
        batch = queue.splice(0, 4)
      ) {
        for (const [key, { print, boxes }] of Object.entries(
          await measure(page, batch),
        )) {
          bounds.looks[key] = boxes;
          inputs[key] = print;
        }
        done += batch.length;
        console.log(`measured ${done}/${keys.length}`);
      }
    }),
  );
  // Keys in a fixed order, so a rerun with nothing changed writes the same.
  const sorted = <T>(o: Record<string, T>) =>
    Object.fromEntries(
      Object.keys(o)
        .sort()
        .map((k) => [k, o[k]]),
    );
  writeBounds({ ...bounds, looks: sorted(compactLooks(bounds.looks)) });
  writeFileSync(
    INPUTS_FILE,
    JSON.stringify({ looks: sorted(inputs) }, null, 1) + "\n",
  );
});
