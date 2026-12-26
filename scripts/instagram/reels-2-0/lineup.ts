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
import { BAND, CELL, SCALE, STOP_BEATS } from "./lineup-layout";
import { FPS, OUT } from "./plan";
import { REELS } from "./reels";
import { ELEMENTS, championsOf, linePicture } from "./words";

/**
 * The frame of its film each champion is on as its band comes to rest: just
 * before the best of its win (chosen by eye from every fifth frame).
 */
const AT_REST: Record<CharacterId, number> = {
  cindrake: 23, // leaps, its flame flaring
  pyranda: 46, // the shy one throws its arms up
  tidefin: 21, // a flip in the air
  glacelle: 38, // twirls and rises
  voltkit: 40, // takes off on its wings
  coilemur: 53, // shakes its magnets, then jumps
  pangrove: 49, // hops with its arms out
  mossloth: 28, // a slow, huge stretch
  terradon: 15, // one small jump, one big thump
  wombolder: 36, // digs, then hops
  lumoth: 45, // opens all four wings
  sunbara: 28, // leans and offers a hug
  duskveil: 92, // its arms up from its boo, back from nowhere
  shadopus: 49, // back from its blink, tilts its head
  mystowl: 38, // spreads its night-sky wings
  astrabun: 44, // the highest of its moon hops
  auralynx: 36, // opens its eyes from its trance
  halcyra: 48, // lands and bows with one wing
};
/** Its win, the most its own of a champion's moves, from standing. */
const STEPS: FilmStep[] = [
  { move: "idle", seconds: 0.5 },
  { move: "victory", seconds: 3 },
];
/**
 * What the two who vanish in their win do instead, or for longer: they are
 * whole from the first pixel seen of them to the last (lineup-picture.py
 * refuses a faint one).
 */
const OWN_STEPS: Partial<Record<CharacterId, FilmStep[]>> = {
  duskveil: [
    { move: "idle", seconds: 0.5 },
    { move: "victory", seconds: 4.5 },
  ],
  shadopus: [
    { move: "wave", seconds: 2 },
    { move: "idle", seconds: 1.5 },
  ],
};
const stepsOf = (id: CharacterId) => OWN_STEPS[id] ?? STEPS;
const LOOK: FilmLook = {
  cell: CELL,
  scale: SCALE,
  background: "transparent",
  sharp: true,
};
const AT_ONCE = 4;
/** The Reel this line-up is for. */
const REEL = "1-roster";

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
    band: BAND,
    cell: { ...CELL, feet: CELL.height * CELL.feet },
    pairs: ELEMENTS.map((element) => ({
      element,
      champions: championsOf(element).map((id) => ({
        id,
        rests: AT_REST[id],
        filmed: Math.round(
          stepsOf(id).reduce((sum, s) => sum + s.seconds, 0) * FPS,
        ),
        // Its ground, as every front view has it (ground.ts), in pixels.
        drop: (groundDrop(id) / 2) * SCALE,
        shadow: menuFootprint(id) * SCALE,
      })),
    })),
    // The Reel's line it lies under (reels.ts, `behind`).
    line: linePicture(
      REEL,
      REELS[REEL].lines.findIndex((l) => l.behind),
    ),
    // A shadow's height over its width, and how dark it is from its middle
    // to its rim.
    flat: MENU_GROUND_FLAT,
    shade: Array.from(
      { length: 65 },
      (_, i) => SHADOW_ALPHA * shadowShade(i / 64),
    ),
    // Frames each band stays, on the song's beats (not whole).
    stop: STOP_BEATS * beatFrames("pvp-alt"),
  }),
);
