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
import {
  SHADOW_ALPHA,
  shadowShade,
} from "../../../apps/client/src/battle/fighter-shadow";
import {
  MENU_GROUND_FLAT,
  groundDrop,
  menuFootprint,
} from "../../../apps/client/src/ground";
import { filmRig } from "../../champion-redesign/film-rig";
import { withHarness } from "../../champion-redesign/harness";
import { beatFrames } from "./beats";
import {
  ACROSS,
  CELL,
  FIRST_BEST,
  FLOOR,
  PARADE_BEATS,
  ROWS,
  SCALE,
} from "./lineup-layout";
import { FPS, OUT } from "./plan";

/**
 * How far into its win (frames) each champion is at the best of it (chosen by
 * eye from every fifth frame).
 */
const BEST: Record<CharacterId, number> = {
  cindrake: 8, // leaps, its flame flaring
  pyranda: 31, // the shy one throws its arms up
  tidefin: 6, // a flip in the air
  glacelle: 23, // twirls and rises
  voltkit: 25, // takes off on its wings
  coilemur: 38, // shakes its magnets, then jumps
  pangrove: 34, // hops with its arms out
  mossloth: 13, // a slow, huge stretch
  terradon: 0, // one small jump, one big thump
  wombolder: 21, // digs, then hops
  lumoth: 30, // opens all four wings
  sunbara: 13, // leans and offers a hug
  duskveil: 77, // its arms up from its boo, back from nowhere
  shadopus: 49, // back from its blink, tilts its head
  mystowl: 23, // spreads its night-sky wings
  astrabun: 29, // the highest of its moon hops
  auralynx: 21, // opens its eyes from its trance
  halcyra: 33, // lands and bows with one wing
};
/** It stands this long (s) before its win, and after it: each row waits its turn. */
const STANDS = { before: 2, after: 1.5 };
/** Its win, the most its own of a champion's moves. */
const WIN: FilmStep[] = [{ move: "victory", seconds: 3 }];
/**
 * What the two who vanish in their win do instead, or for longer: they are
 * whole from the first pixel seen of them to the last (lineup-picture.py
 * refuses a faint one).
 */
const OWN_WIN: Partial<Record<CharacterId, FilmStep[]>> = {
  duskveil: [{ move: "victory", seconds: 4.5 }],
  shadopus: [
    { move: "wave", seconds: 2 },
    { move: "idle", seconds: 1 },
  ],
};
const stepsOf = (id: CharacterId): FilmStep[] => [
  { move: "idle", seconds: STANDS.before },
  ...(OWN_WIN[id] ?? WIN),
  { move: "idle", seconds: STANDS.after },
];
const LOOK: FilmLook = {
  cell: CELL,
  scale: SCALE,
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
          filmRig(
            `${OUT}/lineup/${id}`,
            "polished",
            id,
            ["down"],
            stepsOf(id),
            LOOK,
          ),
        ),
    );
});
if (!existsSync(`${OUT}/lineup/${ids[0]}-0000.png`))
  throw new Error(`lineup: nothing was filmed in ${OUT}/lineup`);
writeFileSync(
  `${OUT}/lineup/plan.json`,
  JSON.stringify({
    fps: FPS,
    scale: SCALE,
    cell: { ...CELL, feet: CELL.height * CELL.feet },
    rows: ROWS.map((row, i) =>
      row.map((id, k) => ({
        id,
        x: ACROSS.middle + (k - (row.length - 1) / 2) * ACROSS.apart,
        floor: FLOOR.first + i * FLOOR.step,
        // The frame of the picture it is at its best on, and of its own film.
        best: Math.round(
          (FIRST_BEST + ROWS.length - 1 - i) * beatFrames("pvp-alt"),
        ),
        bestInFilm: STANDS.before * FPS + BEST[id],
        filmed: Math.round(
          stepsOf(id).reduce((sum, s) => sum + s.seconds, 0) * FPS,
        ),
        // Its ground, as every front view has it (ground.ts), in pixels.
        drop: (groundDrop(id) / 2) * SCALE,
        shadow: menuFootprint(id) * SCALE,
      })),
    ),
    // A shadow's height over its width, and how dark it is from its middle
    // to its rim.
    flat: MENU_GROUND_FLAT,
    shade: Array.from(
      { length: 65 },
      (_, i) => SHADOW_ALPHA * shadowShade(i / 64),
    ),
    frames: Math.round(PARADE_BEATS * beatFrames("pvp-alt")),
  }),
);
