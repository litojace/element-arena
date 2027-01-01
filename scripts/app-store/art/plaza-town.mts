/**
 * Writes the Plaza's layout (scripts/plaza-blender) for walk_in.py, with
 * `standing`: each thing on the map by its sprite, where it stands, how far
 * up it is drawn and how large.
 */
import { writeFileSync } from "node:fs";
import * as map from "../../../packages/shared/src/plaza";
import { PLAZA_SCALE } from "../../../apps/client/src/plaza/plaza-surround";
import { layout } from "../../plaza-blender/plaza-layout";

type Standing = { key: string; x: number; y: number; up: number; k: number };

const work = process.argv[2];
if (!work) throw new Error("usage: plaza-town.mts <work folder>");

const keys = Object.keys(layout.sprites);
const named = (what: string, fits: (key: string) => boolean) => {
  const key = keys.find(fits);
  if (!key) throw new Error(`plaza-town: the Plaza has no sprite of ${what}`);
  return key;
};
const at = (
  key: string,
  p: { x: number; y: number },
  up = 0,
  k = 1,
): Standing => ({ key, x: p.x, y: p.y, up, k });

/** A tree's crown and trunk, by its place in the list (plaza-scene.ts TREES). */
function tree(t: (typeof map.PLAZA_TREES)[number], i: number): Standing[] {
  const seed = 11 + i;
  if (t.kind === "pine")
    return [
      at(
        named(
          `pine ${seed}`,
          (k) => k.startsWith("pine:") && k.endsWith(`:${seed}`),
        ),
        t,
      ),
    ];
  const crown = named(
    `tree ${seed}`,
    (k) => k.startsWith("can:") && k.split(":")[3] === `${seed}`,
  );
  const tall = Math.round((Number(crown.split(":")[2]) / 150) * 58);
  const bark = { cherry: 1, lime: 1 }[t.kind as string] ?? 0;
  return [at(`trunk:${tall}:${bark}`, t), at(crown, t, tall - 14)];
}

const standing: Standing[] = [
  ...map.PLAZA_TREES.flatMap(tree),
  ...map.PLAZA_BUSHES.map((b) =>
    at(
      named(`bush ${b.seed}`, (k) => k.startsWith(`bush:${b.kind}:${b.seed}:`)),
      b,
    ),
  ),
  ...map.PLAZA_HOUSES.map((h) =>
    at(
      named(
        `house ${h.o.sd}`,
        (k) => k.startsWith("house:") && k.includes(`"sd":${h.o.sd},`),
      ),
      h,
      0,
      PLAZA_SCALE.house,
    ),
  ),
  ...layout.lamps.map((l: { x: number; y: number }) =>
    at("lamp", l, 0, PLAZA_SCALE.lamp),
  ),
  ...layout.benches.map((b: { x: number; y: number }) => at("bench", b)),
  ...layout.around.flatMap(
    (p: { x: number; y: number; pictures: [string, number, number][] }) =>
      p.pictures.map(([key, up, k]) => at(key, p, Math.max(0, up), k)),
  ),
  at("fountain-basin:126:80:24", layout.fountain),
  at("fountain-tiers", layout.fountain),
  at(
    named("the stage's screen", (k) => k.startsWith("led-rig:")),
    {
      x: layout.led.x0,
      y: layout.led.y0,
    },
  ),
  at("truck", layout.cafe),
  at("map-board", layout.board),
];
for (const s of standing)
  if (!layout.sprites[s.key])
    throw new Error(`plaza-town: no sprite "${s.key}" at ${s.x}, ${s.y}`);
writeFileSync(`${work}/layout.json`, JSON.stringify({ ...layout, standing }));
