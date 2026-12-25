import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import type { Fx } from "../../fx-engine";
import { hash, type Follow, type G } from "../../fx-kits";
import { casterKey } from "../../fx-bits/caster-key";
import { floorCone } from "../../fx-bits/floor-cone";
import { landmark } from "../../fx-bits/landmarks";
import {
  fireTones,
  flameTail,
  flare,
  type FireTones,
  type FlameShape,
} from "../../ultimate-fx/flames";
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
const SHAPES: readonly FlameShape[] = ["lick", "fork", "curl"];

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

/** One tongue, `u` of its way out: 0 on the crest, 1 at the end. */
function tongue(
  fx: Fx,
  b: Breath,
  crest: Pt,
  n: number,
  u: number,
  tones: FireTones,
  alpha: number,
) {
  // Spread over the whole opening, no two running in one line.
  const side = ((n * 0.618) % 1) * 2 - 1,
    way = b.angle + side * Math.acos(b.a.arc ?? 0.7) * 0.88,
    { tall, alpha: burns } = flare(u, 0.2, 0.7),
    long = (36 + 46 * u) * (0.7 + 0.6 * hash(n * 3.1)) * tall,
    // Its tip never past the reach.
    out = 22 + (b.a.range - 22 - long * 1.2) * u,
    air = (1 - Math.min(1, u / LANDS)) ** 2,
    p = {
      x: b.x + Math.cos(way) * out + (crest.x - b.x) * air,
      y: b.y + Math.sin(way) * out + (crest.y - b.y) * air,
    };
  flameTail(
    fx.stand(behindWhoItBurns(fx, p, u < LANDS ? b : undefined)),
    p.x,
    p.y,
    (8 + 11 * u) * (0.75 + 0.5 * hash(n * 7.7)) * tall,
    long,
    // Outward over the floor, its tip lifting a little as fire does.
    Math.atan2(Math.sin(way) * SQ - 0.22, Math.cos(way)),
    fx.reduced ? n : u * 5 + n * 1.9,
    alpha * burns,
    tones,
    SHAPES[n % SHAPES.length],
  );
}

function breath(fx: Fx, b: Breath, age: number, gone: number) {
  const tones = fireTones(b.color),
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
  if (fx.reduced) {
    // The same fire standing still.
    for (let n = 0; n < 9; n++)
      tongue(fx, b, crest, n, 0.35 + 0.4 * hash(n * 5.3), tones, shows);
    return;
  }
  for (let n = Math.max(0, Math.ceil((age - ROLLS) / apart)); n <= last; n++)
    tongue(fx, b, crest, n, (age - n * apart) / ROLLS, tones, alpha);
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

export const crestFlare: MoveFx = { channel: breathes, hit: scorched(2) };
