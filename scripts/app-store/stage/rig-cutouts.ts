/**
 * Figures of the App Store pictures as the game's own rig has them at a moment
 * of a move, each alone on nothing, at the scale of cutouts.ts.
 *
 *   PW_CHROMIUM=<chromium> npx tsx scripts/app-store/stage/rig-cutouts.ts <folder> <stills.json>
 *
 * stills.json: { "<key>": { id, skin, move, at, mood } } (RigStill).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type {
  RigStill,
  StillCanvas,
} from "../../../tests/visual/harness/rig-stills";
import { withHarness, withRigPage } from "../../champion-redesign/harness";

/** A champion's drawing is 1,632 px high here as in cutouts.ts (sizes.py): 202
 *  art units, two of them a rig unit. */
const CANVAS: StillCanvas = { side: 2400, scale: (2 * 1632) / 202, floor: 0.9 };

const [folder, list] = process.argv.slice(2);
if (!folder || !list)
  throw new Error("usage: rig-cutouts.ts <folder> <stills.json>");
const stills = JSON.parse(readFileSync(list, "utf8")) as Record<
  string,
  RigStill
>;
mkdirSync(folder, { recursive: true });
await withHarness(() =>
  withRigPage("polished", async (page) => {
    for (const [key, still] of Object.entries(stills)) {
      const url = await page.evaluate(
        async ([still, canvas]) => {
          const { rigStill } = await import("/rig-stills.ts" as string);
          return rigStill(still, canvas) as Promise<string>;
        },
        [still, CANVAS] as const,
      );
      writeFileSync(
        `${folder}/${key}.png`,
        Buffer.from(url.split(",")[1]!, "base64"),
      );
      console.log(`cut ${key}`);
    }
  }),
);
