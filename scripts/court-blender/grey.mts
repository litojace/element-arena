// A raid arena or a Spire zone as plain grey solids, to see its layout before
// a model is begun (docs/modeled-courts.md):
//
//   PYTHON=<venv>/bin/python npx tsx scripts/court-blender/grey.mts lagoon
//   PYTHON=<venv>/bin/python npx tsx scripts/court-blender/grey.mts 1 gates
//
// Leaves grey.png, and grey-lines.png with the layout's numbers drawn over it,
// in WORK (or a folder of its own in the temporary one).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { RULES } from "../../packages/shared/src/index";
import { FIGHTS, type Fight } from "./boss-places";
import { RAID_ARENAS, raidLayoutOf } from "./raid-layout";
import {
  SPIRE_LAYOUT_IDS,
  SPIRE_ZONE_IDS,
  spireLayoutOf,
} from "./spire-layout";
import type { Spot, Window } from "./windows";

const SCALE = "0.75";
const sized = (spots: readonly Spot[], r: number) =>
  spots.map(({ x, y }) => ({ x, y, r }));
const middle = ([x0, x1, y0, y1]: Window): Spot => ({
  x: (x0 + x1) / 2,
  y: (y0 + y1) / 2,
});

/** A raid arena's fight, as grey/court.py takes it. */
function raidGrey(arena: (typeof RAID_ARENAS)[number], fight: Fight) {
  const layout = raidLayoutOf(arena),
    { zones, starts, rests, body } = layout.fights[fight];
  return {
    ...layout,
    marks: zones,
    boss: sized(starts, body),
    raiders: sized(layout.raiders, RULES.radius),
    foes: [],
    rests: [rests],
  };
}
/** A Spire zone's court: an Echo in the middle of each place they appear. */
function spireGrey(zone: number, id: (typeof SPIRE_LAYOUT_IDS)[number]) {
  const layout = spireLayoutOf(zone, id);
  // The captain comes on its own floor alone.
  const echoes = layout.echoes.filter(
    (e) => (e.role === "captain") === (id === "captain"),
  );
  return {
    ...layout,
    marks: [
      { ...layout.ring, flat: true },
      ...sized(layout.orbs, RULES.orbRadius),
    ],
    boss: [],
    raiders: sized(layout.raiders, RULES.radius),
    foes: sized(
      echoes.map((e) => middle(e.at)),
      RULES.radius,
    ),
    rests: echoes.map((e) => e.at),
  };
}

const [what, which] = process.argv.slice(2);
const arena = RAID_ARENAS.find((id) => id === what),
  zone = SPIRE_ZONE_IDS.find((id) => `${id}` === what);
const set = SPIRE_LAYOUT_IDS.find((id) => id === (which ?? "gates")),
  fight = FIGHTS.find((id) => id === (which ?? "raid"));
const layout =
  arena && fight
    ? raidGrey(arena, fight)
    : zone && set
      ? spireGrey(zone, set)
      : undefined;
if (!layout)
  throw new Error(
    `grey.mts: no layout for "${what} ${which ?? ""}": <${RAID_ARENAS.join("|")}> [${FIGHTS.join("|")}] or <${SPIRE_ZONE_IDS.join("|")}> [${SPIRE_LAYOUT_IDS.join("|")}]`,
  );

const work = process.env.WORK ?? `${tmpdir()}/court-grey-${layout.folder}`;
mkdirSync(work, { recursive: true });
writeFileSync(
  `${work}/layout.json`,
  JSON.stringify({ ...layout, folder: "grey", look: true }),
);
const python = (script: string, ...args: string[]) =>
  execFileSync(
    process.env.PYTHON ?? "python3",
    [fileURLToPath(new URL(script, import.meta.url)), work, ...args],
    { stdio: "inherit" },
  );
python("render.py", "--part", "around", "--scale", SCALE, "--name", "grey");
python("grey/picture.py");
console.log(`${work}/grey.png`);
