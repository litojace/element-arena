/**
 * Films the line-up of Reel 1: all 18 champions alive on the game's own rig
 * (scripts/champion-redesign/film-rig.ts), each on a transparent ground, to
 * OUT/lineup/<champion>-0000.png on (README.md here).
 *
 *   npx tsx scripts/instagram/reels-2-0/lineup.ts [champion,champion]
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type {
  FilmLook,
  FilmStep,
} from "../../../tests/visual/harness/rig-film";
import { filmRig } from "../../champion-redesign/film-rig";
import { withHarness } from "../../champion-redesign/harness";
import { BAND, CELL, FLOOR, HEADER } from "./lineup-layout";
import { FPS, OUT } from "./plan";
import { ELEMENTS, championsOf } from "./words";

/** Standing as its band comes up, its cast and its win in the middle. */
const STEPS: FilmStep[] = [
  { move: "idle", seconds: 2.2 },
  { move: "basic", seconds: 0.6, castMs: 220 },
  { move: "victory", seconds: 3 },
];
const LOOK: FilmLook = {
  cell: CELL,
  scale: 4.2,
  background: "transparent",
  sharp: true,
};
const AT_ONCE = 4;

const ids = (process.argv[2]?.split(",") ??
  Object.keys(CHARACTERS)) as CharacterId[];
for (const id of ids)
  if (!CHARACTERS[id]) throw new Error(`lineup: no champion "${id}"`);
mkdirSync(`${OUT}/lineup`, { recursive: true });
await withHarness(async () => {
  for (let i = 0; i < ids.length; i += AT_ONCE)
    await Promise.all(
      ids
        .slice(i, i + AT_ONCE)
        .map((id) =>
          filmRig(`${OUT}/lineup/${id}`, "polished", id, ["down"], STEPS, LOOK),
        ),
    );
});
if (!existsSync(`${OUT}/lineup/${ids[0]}-0000.png`))
  throw new Error(`lineup: nothing was filmed in ${OUT}/lineup`);
const total = STEPS.reduce((sum, s) => sum + s.seconds, 0);
writeFileSync(
  `${OUT}/lineup/plan.json`,
  JSON.stringify({
    fps: FPS,
    header: HEADER,
    band: BAND.height,
    floor: FLOOR,
    cell: { ...CELL, feet: CELL.height * CELL.feet },
    pairs: ELEMENTS.map((element) => ({
      element,
      champions: championsOf(element),
    })),
    // The frame of a film its cast starts on: shown mid-screen.
    cast: STEPS[0].seconds * FPS,
    filmed: Math.round(total * FPS),
  }),
);
