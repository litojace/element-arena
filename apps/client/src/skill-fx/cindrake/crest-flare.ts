import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { ease, type Follow, type G } from "../../fx-kits";
import { fireBreath } from "../../fire/burning";
import { SINGED } from "../../floor-marks/looks/fire";
import { leftBurnt } from "../../fire/left-burnt";
import { casterKey } from "../../fx-bits/caster-key";
import { floorCone } from "../../fx-bits/floor-cone";
import { landmark } from "../../fx-bits/landmarks";
import { fireTones, type FireTones } from "../../fire/tones";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { edgeLeft } from "../../ultimate-fx/floor-edge";
import { hold } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";

/**
 * Cindrake · Crest Flare: the flame on its head is thrown forward. It comes
 * down in front of Cindrake as one breath of fire and pours out over the whole
 * opening, torn into tongues at its far edge, as far as it burns.
 */
/** How long it takes to run out to the end of its reach (s). */
const ROLLS = 0.26,
  /** The fire already on its way when the breath stops burns out in this. */
  GOES = 0.22,
  /** Where it comes down, in front of its feet (px). */
  MOUTH = 14,
  /** It goes on by this much of its reach as it burns out. */
  RUNS_ON = 0.08,
  /** How far it singes the floor, of its reach and of its spread. */
  SINGES = { out: 0.94, aside: 0.86 };

interface Breath extends Pt {
  a: Ability;
  angle: number;
  color: number;
  at?: Follow;
}

/** What it is drawn behind: everybody it can roll over stays in sight, and so
 * does the head it leaves. */
function behindWhoItBurns(fx: Fx, { x, y, a, angle }: Breath) {
  const towards = Math.cos(Math.min(1.5, Math.acos(a.arc ?? 0.7) + 0.35));
  let row = y - 2;
  for (const f of fx.fighters()) {
    const far = Math.hypot(f.x - x, f.y - y),
      ahead = (f.x - x) * Math.cos(angle) + (f.y - y) * Math.sin(angle);
    if (far < a.range + 40 && ahead > far * towards)
      row = Math.min(row, f.y - 2);
  }
  return row;
}

/** The fire itself, `out` of its way (0 to 1). */
function pour(fx: Fx, b: Breath, tones: FireTones, out: number, alpha: number) {
  const { angle, a } = b,
    spread = Math.acos(a.arc ?? 0.7),
    depth = fx.standDepth(behindWhoItBurns(fx, b)),
    reach = (a.range - MOUTH) * out;
  fireBreath(fx, {
    x: b.x + Math.cos(angle) * MOUTH,
    y: b.y + Math.sin(angle) * MOUTH,
    ...{ way: angle, reach, spread: spread * 0.94, seed: 0, depth },
    time: fx.reduced ? 0 : fx.time,
    ...{ tones, alpha },
  });
}

function breath(fx: Fx, b: Breath, age: number, gone: number) {
  const tones = fireTones(b.color, "molten"),
    crest = landmark(b.at, "cindrake", "crest") ?? { x: b.x, y: b.y - 45 },
    shows = smoothstep(0, 0.05, age) * edgeLeft(gone * GOES),
    alpha = 1 - smoothstep(0.1, 1, gone);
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
  const out = fx.reduced ? 1 : ease(Math.min(1, (age + 0.03) / ROLLS));
  pour(fx, b, tones, out * (1 - RUNS_ON * (1 - gone)), shows * alpha);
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

/** Its breath is over: the floor it rolled over is singed. */
const breaths = drawnMemory<Breath & { key: string }, null>(
  ({ key }) => key,
  () => null,
  (scene, { x, y, a, angle, color }) =>
    leftBurnt(fxFor(scene), SINGED, fireTones(color, "molten"), {
      ...{ x, y, angle },
      r: a.range * SINGES.out,
      spread: Math.acos(a.arc ?? 0.7) * SINGES.aside,
    }),
);

const breathes = (
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  _now: number,
  at?: Follow,
) => {
  const key = `crest-flare${casterKey(at)}`,
    now: Breath = { a, x, y, angle, color, at };
  breaths.of(g.scene, { ...now, key });
  hold(g.scene, key, now, GOES, (fx, { held, age, gone }) =>
    breath(fx, held, age, gone),
  );
};

export const crestFlare: MoveFx = {
  channel: breathes,
  hit: scorched(2, "molten"),
};
