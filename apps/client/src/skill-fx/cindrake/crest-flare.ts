import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import type { Fx } from "../../fx-engine";
import { hash, type Follow, type G } from "../../fx-kits";
import { flamesTogether, type Flame } from "../../fire/burning";
import { casterKey } from "../../fx-bits/caster-key";
import { floorCone } from "../../fx-bits/floor-cone";
import { landmark } from "../../fx-bits/landmarks";
import { fireTones, type FireTones } from "../../fire/tones";
import { flare } from "../../ultimate-fx/flames";
import { edgeLeft } from "../../ultimate-fx/floor-edge";
import { hold } from "../../ultimate-fx/held";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";

/**
 * Cindrake · Crest Flare: the flame on its head is thrown forward. Tongues of
 * it come down in front of Cindrake and roll out over the floor, fanned over
 * the whole opening and growing as they go, as far as they burn.
 */
/** A tongue's way from the crest to the end of the reach (s). */
const ROLLS = 0.3,
  /** The fire already on its way when the breath stops burns out in this. */
  GOES = 0.22,
  /** By this share of its way it is on the floor. */
  LANDS = 0.32;

interface Breath extends Pt {
  a: Ability;
  angle: number;
  color: number;
  at?: Follow;
}

/** What a tongue at `p` stands behind: whoever it rolls over stays in sight,
 * and so does the head it leaves (`from`). */
function behindWhoItBurns(fx: Fx, p: Pt, from?: Pt) {
  let row = from ? Math.min(p.y, from.y - 2) : p.y;
  for (const f of fx.fighters())
    if (Math.abs(f.x - p.x) < 44 && p.y > f.y && p.y < f.y + 62)
      row = Math.min(row, f.y - 2);
  return row;
}

/** One billow of it, `u` of its way out: 0 on the crest, 1 at the end. */
function billow(
  fx: Fx,
  b: Breath,
  crest: Pt,
  n: number,
  u: number,
  tones: FireTones,
  alpha: number,
): Flame {
  // Spread over the whole opening, no two running in one line.
  const side = ((n * 0.618) % 1) * 2 - 1,
    way = b.angle + side * Math.acos(b.a.arc ?? 0.7) * 0.8,
    { tall, alpha: burns } = flare(u, 0.25, 0.72),
    long = (46 + 62 * u) * (0.75 + 0.5 * hash(n * 3.1)) * (0.3 + 0.7 * tall),
    // Its tip never past the reach.
    out = 18 + (b.a.range - 18 - long * 1.1) * u,
    air = (1 - Math.min(1, u / LANDS)) ** 2,
    p = {
      x: b.x + Math.cos(way) * out + (crest.x - b.x) * air,
      y: b.y + Math.sin(way) * out + (crest.y - b.y) * air,
    };
  return {
    ...p,
    wide: (34 + 62 * u) * (0.8 + 0.4 * hash(n * 7.7)),
    tall: long,
    seed: n,
    time: fx.reduced ? 0 : fx.time,
    tones,
    alpha: alpha * burns,
    // Outward over the floor, its tip lifting a little as fire does.
    turn: Math.atan2(Math.sin(way) * SQ - 0.22, Math.cos(way)) + Math.PI / 2,
    depth: fx.standDepth(behindWhoItBurns(fx, p, u < LANDS ? b : undefined)),
  };
}

function breath(fx: Fx, b: Breath, age: number, gone: number) {
  const tones = fireTones(b.color, "molten"),
    crest = landmark(b.at, "cindrake", "crest") ?? { x: b.x, y: b.y - 45 },
    shows = smoothstep(0, 0.05, age) * edgeLeft(gone * GOES),
    alpha = 1 - smoothstep(0.3, 1, gone),
    apart = ROLLS / (fx.lavish ? 17 : 9),
    // The last one left as the breath stopped.
    last = Math.floor((age - gone * GOES) / apart);
  fx.essential(() =>
    floorCone(
      fx,
      {
        x: b.x,
        y: b.y,
        range: b.a.range,
        angle: b.angle,
        spread: Math.acos(b.a.arc ?? 0.7),
        color: tones.body,
        ink: tones.ink,
      },
      0.2 * shows,
      0.9 * shows,
    ),
  );
  fx.glow(crest.x, crest.y, 30, tones.gold, 0.55 * shows);
  fx.glow(
    b.x + Math.cos(b.angle) * b.a.range * 0.55,
    b.y + Math.sin(b.angle) * b.a.range * 0.55,
    b.a.range * 0.34,
    tones.body,
    0.3 * shows,
    true,
  );
  const billows: Flame[] = [];
  if (fx.reduced)
    // The same fire standing still.
    for (let n = 0; n < 9; n++)
      billows.push(
        billow(fx, b, crest, n, 0.35 + 0.4 * hash(n * 5.3), tones, shows),
      );
  else
    for (let n = Math.max(0, Math.ceil((age - ROLLS) / apart)); n <= last; n++)
      billows.push(
        billow(fx, b, crest, n, (age - n * apart) / ROLLS, tones, alpha),
      );
  // The furthest out first: what follows runs up over its foot.
  flamesTogether(fx, billows, fx.standDepth(32) - fx.standDepth(0));
  if (fx.reduced) return;
  if (fx.lavish && !gone)
    fx.trail(`crest-embers${casterKey(b.at)}`, 0.07, () => {
      const way = b.angle + (Math.random() - 0.5) * 1.2,
        out = b.a.range * (0.4 + 0.5 * Math.random());
      fx.burst({
        x: b.x + Math.cos(way) * out,
        y: b.y + Math.sin(way) * out,
        z: 16,
        count: 1,
        kind: "ember",
        color: [tones.gold, tones.pale],
        speed: [30, 90],
        up: [60, 150],
        life: [0.35, 0.6],
        size: [1.2, 2],
        grav: 60,
      });
    });
}

const breathes = (
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  _now: number,
  at?: Follow,
) =>
  hold(
    g.scene,
    `crest-flare${casterKey(at)}`,
    { a, x, y, angle, color, at } as Breath,
    GOES,
    (fx, { held, age, gone }) => breath(fx, held, age, gone),
  );

export const crestFlare: MoveFx = {
  channel: breathes,
  hit: scorched(2, "molten"),
};
