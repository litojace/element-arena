import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { iceTones } from "../../fx-bits/crystal";
import { fxFor, type Fx } from "../../fx-engine";
import { FROSTED } from "../../floor-marks/looks/settled";
import { hash, type G } from "../../fx-kits";
import { BandShape } from "../../graphics-list/band-shape";
import type { CrystalTones } from "../../ultimate-fx/crystal";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { hold, type Moment } from "../../ultimate-fx/held";
import { leaf, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { rimed } from "./rimed";

/**
 * Frost Breath: "A freezing cone that slows." Her breath rolls out along the
 * floor in fronts of thick low fog, one after another, wider as they go; the
 * floor under them turns white, and hoarfrost stands in teeth along the
 * cone's edges.
 */
/** Fronts on their way at once, and seconds each takes to the far edge. */
const FRONTS = 3,
  CROSSES = 0.72;
/** Seconds the last of it takes to thin out. */
const CLEARS = 0.35;
const TEETH = 8;

interface Breath {
  from: Pt;
  angle: number;
  half: number;
  range: number;
  ice: CrystalTones;
}
/** A spot in the cone: `r` out, `off` round from its middle. */
const spot = ({ from, angle }: Breath, r: number, off: number): Pt => ({
  x: from.x + Math.cos(angle + off) * r,
  y: from.y + Math.sin(angle + off) * r,
});

/** The cone on the floor: its true edge, frosting over. */
function ground(fx: Fx, cone: Breath, alpha: number) {
  const g = fx.floorSolid,
    arc = Array.from({ length: 15 }, (_, i) =>
      spot(cone, cone.range, (i / 7 - 1) * cone.half),
    ),
    edge = [cone.from, ...arc];
  fx.essential(() => {
    // The frost lies under the fog, the edge over it.
    fx.ground.fillStyle(cone.ice.mid, 0.5 * alpha).fillPoints(edge, true);
    g.lineStyle(5, cone.ice.ink, 0.7 * alpha).strokePoints(edge, true, true);
    g.lineStyle(2.2, cone.ice.core, alpha).strokePoints(edge, true, true);
  });
}

/** Hoarfrost along both edges, leaning in: none of it stands outside. */
function teeth(fx: Fx, cone: Breath, grown: number, alpha: number) {
  const g = fx.floorSolid;
  for (const side of [-1, 1])
    for (let i = 0; i < TEETH; i++) {
      const own = hash(i * 3 + side),
        r = ((i + 0.9) / (TEETH + 0.6)) * cone.range,
        long = (9 + 1.7 * i) * (0.75 + 0.5 * own) * grown,
        lean = cone.angle + side * (cone.half - 0.75 - 0.3 * own),
        a = spot(cone, r - 4 - 0.5 * i, side * cone.half),
        b = spot(cone, r + 4 + 0.5 * i, side * cone.half),
        tip = {
          x: (a.x + b.x) / 2 + Math.cos(lean) * long,
          y: (a.y + b.y) / 2 + Math.sin(lean) * long,
        },
        mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      g.lineStyle(2, cone.ice.ink, 0.8 * alpha).strokePoints(
        [a, tip, b],
        false,
      );
      g.fillStyle(cone.ice.core, alpha).fillPoints([a, tip, mid], true);
      g.fillStyle(cone.ice.shade, alpha).fillPoints([mid, tip, b], true);
    }
}

/** Its back, the faintest first: [how far back it reaches, how strong]. */
const MELTS = [
  [1, 0.26],
  [0.62, 0.36],
  [0.24, 0.6],
] as const;

/** The front being drawn: from its edge to its back. */
const body = new BandShape();
/**
 * One front of fog at `k` of the way: a crescent, its leading edge rolling
 * in round heads, crisp, and its back melting into the air behind it.
 */
function front(g: G, cone: Breath, k: number, seed: number, alpha: number) {
  const shown = smoothstep(0, 0.12, k) * (1 - smoothstep(0.76, 1, k)) * alpha,
    deep = 9 + 25 * k,
    r = 20 + (cone.range - 26 - deep) * k,
    n = 40,
    heads = 3 + Math.round(3 * k + hash(seed)),
    /** Across it, `u` from -1 to 1: how far its edge and its back reach there. */
    across = Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n) * 2 - 1,
        full = deep * Math.sqrt(Math.max(0, 1 - u * u)),
        head = Math.abs(Math.sin((u * 0.5 + 0.5) * heads * Math.PI)) ** 0.6;
      return {
        off: u * cone.half * 0.9,
        lead: full * (0.45 + 0.5 * head),
        back: full * (-0.55 - 0.14 * Math.sin(u * 9 + seed)),
      };
    });
  if (shown <= 0.02) return;
  g.lineStyle(3.4, cone.ice.ink, 0.85 * shown).strokePoints(
    across.map(({ off, lead }) => spot(cone, r + lead, off)),
  );
  // Its shaded body, then its lit top, smaller and a little higher.
  for (const [tone, share, lift] of [
    [cone.ice.shade, 1, 0],
    [cone.ice.core, 0.66, deep * 0.08],
  ])
    for (const [far, strong] of MELTS) {
      body.begin();
      for (const { off, lead, back } of across) {
        const a = spot(cone, r + share * lead, off),
          b = spot(cone, r + share * far * back, off);
        body.add(a.x, a.y, b.x, b.y);
      }
      body.fill(g.fillStyle(tone, strong * shown), -lift * 0.6, -lift);
    }
}

/** Threads of cold blown straight out between the fronts. */
function wisps(fx: Fx, cone: Breath, time: number, alpha: number) {
  const count = fx.lavish ? 11 : 6;
  for (let i = 0; i < count; i++) {
    const run = time * 1.9 + hash(i * 3.1),
      k = run % 1,
      off = (hash(i * 7 + Math.floor(run)) * 2 - 1) * cone.half * 0.86,
      long = 26 + 38 * k,
      head = 24 + (cone.range - 34) * k,
      shown = Math.sin(Math.PI * k) * alpha;
    leaf(
      fx.floorSolid,
      spot(cone, Math.max(14, head - long), off),
      spot(cone, head, off),
      1.4 + 1.6 * k,
      cone.ice.core,
      0.9 * shown,
    );
  }
}

function drawBreath(fx: Fx, { held, age, gone }: Moment<Breath>) {
  const comes = smoothstep(-0.06, 0.08, age),
    alpha = comes * (1 - gone),
    // Where it bites goes the moment it stops biting; the fog drifts off.
    bites = comes * (1 - smoothstep(0, 0.4, gone)),
    slow = fx.reduced ? 2.5 : 1,
    time = age / slow,
    /** How far a front has gone since she shut her mouth: none leaves after. */
    shut = (gone * CLEARS) / slow / CROSSES;
  ground(fx, held, bites);
  teeth(fx, held, smoothstep(0, 0.35, age), bites);
  if (!fx.reduced) wisps(fx, held, time, alpha);
  // The first leaves as she opens her mouth. The far ones first, so each
  // rolls up behind the one ahead.
  Array.from({ length: FRONTS }, (_, i) => time / CROSSES - i / FRONTS)
    .filter((run) => run >= 0)
    .map((run, i) => ({ k: run % 1, seed: i * 9 + Math.floor(run) * 31 }))
    .filter(({ k }) => k >= shut)
    .sort((p, q) => q.k - p.k)
    .forEach(({ k, seed }) => front(fx.ground, held, k, seed, alpha));
}

/** The floor she breathed over stays frozen a while, a little inside the cone. */
const FROZEN = { out: 0.97, aside: 0.94 };
interface Breathed extends Breath {
  id: string;
}
const breaths = drawnMemory<Breathed, null>(
  ({ id }) => id,
  () => null,
  (scene, cone) =>
    fxFor(scene).mark({
      look: FROSTED,
      ...cone.from,
      r: cone.range * FROZEN.out,
      angle: cone.angle,
      spread: cone.half * FROZEN.aside,
    }),
);

const channel: MoveFx["channel"] = (
  g,
  a: Ability,
  x,
  y,
  angle,
  color,
  _now,
  at,
) => {
  const cone: Breathed = {
    id: `frost-breath:${at?.id ?? ""}`,
    from: { x, y },
    angle,
    half: Math.acos(a.arc ?? 0.7),
    range: a.range,
    ice: iceTones(color),
  };
  breaths.of(g.scene, cone);
  hold<Breath>(g.scene, cone.id, cone, CLEARS, drawBreath);
};

export const frostBreath: MoveFx = { channel, hit: rimed(2, 9) };
