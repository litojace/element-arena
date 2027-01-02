/**
 * Figures of the App Store pictures as the game's own rig has them at a moment
 * of a move, each alone on nothing, at the scale of cutouts.ts.
 *
 *   PW_CHROMIUM=<chromium> npx tsx scripts/app-store/stage/rig-cutouts.ts <folder> [stills.json]
 *
 * It draws stills.ts, or to try poses out a file of its own: { "<key>": RigStill }.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type {
  RigStill,
  StillCanvas,
} from "../../../tests/visual/harness/rig-stills";
import { withHarness, withRigPage } from "../../champion-redesign/harness";
import { OVER_THE_TOP, STILLS } from "./stills";

/** A champion's drawing is 1,632 px high here as in cutouts.ts (sizes.py): 202
 *  art units, two of them a rig unit. */
const CANVAS: StillCanvas = { side: 2400, scale: (2 * 1632) / 202, floor: 0.9 };
/** How far, in rig units, a tail or a seat may pass its line: a champion is
 *  about 85 tall. No tail hangs under a seat (the owner, 2 Jan 2027, of
 *  Voltkit's: "phần đuôi t nói nhiều lần rồi nè vẫn còn bị"). */
const FLOOR_GIVES = 1.25;

/** Everybody in stills.ts, and the arms alone of who holds on to the top edge. */
const cast = (): Record<string, RigStill> => ({
  ...STILLS,
  ...Object.fromEntries(
    OVER_THE_TOP.map((key) => [
      `${key}-grip`,
      { ...STILLS[key]!, armsOnly: true },
    ]),
  ),
});

const [folder, list] = process.argv.slice(2);
if (!folder) throw new Error("usage: rig-cutouts.ts <folder> [stills.json]");
const stills = list
  ? (JSON.parse(readFileSync(list, "utf8")) as Record<string, RigStill>)
  : cast();
mkdirSync(folder, { recursive: true });
await withHarness(() =>
  withRigPage("polished", async (page) => {
    const low: string[] = [];
    for (const [key, still] of Object.entries(stills)) {
      const { picture, under } = await page.evaluate(
        async ([still, canvas]) => {
          const { rigStill } = await import("/rig-stills.ts" as string);
          return rigStill(still, canvas) as Promise<{
            picture: string;
            under?: number;
          }>;
        },
        [still, CANVAS] as const,
      );
      writeFileSync(
        `${folder}/${key}.png`,
        Buffer.from(picture.split(",")[1]!, "base64"),
      );
      console.log(
        `cut ${key}${under === undefined ? "" : `, its tail ${under.toFixed(2)} under its floor`}`,
      );
      if (under !== undefined && under > FLOOR_GIVES)
        low.push(`${key} by ${under.toFixed(2)}`);
    }
    if (low.length)
      throw new Error(`under its floor or seat, rig units: ${low.join(", ")}`);
  }),
);
