// The hammock it caught them in: a rope along each edge from horn to horn, and
// a net between them that hangs down in the hollow. Two edges, so the dreams
// lie in it: the far half goes behind them and the near half over them.
import { lerp } from "../kit/color";
import { vec, type Vec, type View } from "../kit/view";
import type { Part } from "../sculpt/scene";
import { lumps, type Lump } from "../sculpt/shapes";
import type { Chapter } from "./cloud";
import { TIED } from "./measures";
import { finishes, type Stuff } from "./palette";

/** From knot to knot, and how far each edge stands out from the middle. */
const HALF = TIED.x - TIED.r - 2,
  OUT = 27;
/** How far its edges sag, and its net under them: what lies in it weighs. */
const SAG = 24,
  DEEP = 26;
/** A place on it: `u` along it, −1 to 1; `v` across it, −1 its back edge. */
export function onNet(u: number, v: number): Vec {
  const belly = 1 - u * u;
  return vec(
    u * HALF,
    TIED.y - SAG * belly - DEEP * belly * (1 - v * v),
    OUT * Math.sqrt(belly) * v,
  );
}
interface Rope {
  at(t: number): Vec;
  r: number;
}
const EDGE = 2.5,
  STRAND = 1.6,
  /** How many meshes along it. */
  MESHES = 6;
/** A rope's broken end hangs straight down from where it broke. */
const hanging = (from: Vec, long: number, r: number): Rope => ({
  at: (t) => vec(from.x + 3 * Math.sin(t * 3), from.y - long * t, from.z),
  r,
});
/** Where it is torn: from here to there along it, in the last chapter. */
const HOLE = { from: 0.02, to: 0.66 };
function edges(chapter: Chapter): Rope[] {
  const run = (v: number, from: number, to: number): Rope => ({
    at: (t) => onNet(lerp(from, to, t), v),
    r: EDGE,
  });
  if (chapter < 3) return [run(-1, -1, 1), run(1, -1, 1)];
  return [
    run(-1, -1, 1),
    run(1, -1, HOLE.from),
    hanging(onNet(HOLE.from, 1), 26, EDGE),
    run(1, HOLE.to, 1),
    hanging(onNet(HOLE.to, 1), 20, EDGE),
  ];
}
/** The strands that have given way in the second chapter, by their number. */
const FRAYED = [3, 8];
function strands(chapter: Chapter): Rope[] {
  const out: Rope[] = [];
  let n = 0;
  for (let i = -1; i < MESHES; i++)
    for (const way of [1, -1]) {
      const from = -1 + (2 * (i + (way < 0 ? 1 : 0))) / MESHES,
        to = from + (way * 4) / MESHES;
      n++;
      const at = (t: number) => {
          const u = lerp(from, to, t);
          return Math.abs(u) <= 1 ? onNet(u, -1 + 2 * t) : undefined;
        },
        whole = (t: number) => {
          if (chapter === 2 && FRAYED.includes(n)) return t < 0.66;
          const u = lerp(from, to, t);
          return chapter < 3 || t < 0.4 || u < HOLE.from || u > HOLE.to;
        };
      // Its unbroken stretches.
      let start: number | undefined;
      const STEPS = 24;
      for (let s = 0; s <= STEPS + 1; s++) {
        const t = s / STEPS,
          on = s <= STEPS && at(t) && whole(t);
        if (on && start === undefined) start = t;
        if (on || start === undefined) continue;
        const [a, b] = [start, (s - 1) / STEPS];
        start = undefined;
        if (b <= a) continue;
        out.push({ at: (k) => at(lerp(a, b, k))!, r: STRAND });
        if (b < 1 && !whole(b + 1 / STEPS) && at(b + 1 / STEPS))
          out.push(hanging(at(b)!, 9, STRAND));
      }
    }
  return out;
}
/** A rope as a string of beads, close enough to be one round cord. */
function beads({ at, r }: Rope, id: number): Lump[] {
  const long = (() => {
      let sum = 0;
      for (let i = 0; i < 16; i++) {
        const [a, b] = [at(i / 16), at((i + 1) / 16)];
        sum += Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      }
      return sum;
    })(),
    count = Math.max(2, Math.ceil(long / (r * 0.8)));
  return Array.from({ length: count + 1 }, (_, i) => ({
    at: at(i / count),
    r,
    id,
  }));
}
/** The half of it nearer to us than its middle line, or the other. */
export function hammock(
  view: View,
  half: "near" | "far",
  chapter: Chapter,
  m: Stuff,
): Part {
  const rope = finishes(m).rope,
    nearer = Math.sign(view.turn(vec(0, 0, 1)).z) || 1,
    ropes = [...edges(chapter), ...strands(chapter)].flatMap(beads),
    mine = ropes.filter(
      ({ at }) => at.z * nearer >= -0.5 === (half === "near"),
    );
  return {
    name: "net",
    field: lumps(mine, 1).field,
    paint: (h) => rope(h, 0.12 + 0.06 * Math.sin((h.p.x + h.p.y) * 1.6)),
    ink: m.ropePen,
    shadeless: false,
  };
}
