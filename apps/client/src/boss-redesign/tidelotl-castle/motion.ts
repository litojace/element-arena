// What the crab king is doing: where its claws are, what falls off its castle,
// how the moat turns. Worked out from the fight's cue, then only placed by
// build.ts. Reduce motion holds each act still at its fullest.
import type { LotlCue, LotlPose } from "../../boss-tidelotl";
import { clamp, lerp, smooth } from "../kit/color";
import { vec, type Vec } from "../kit/view";
import { HOLDS, between, type Held, type Hold } from "./arms";
import { DOME, domeOf, driedAt, type Dome } from "./dome";
import { span } from "./timing";
import { frothOf, type Froth } from "./froth";
import { KEEP_AT, TOWER_AT, onSide, type LegName, type Side } from "./shape";

/** A small thing in the air: sand off a tower, or water its claws threw up. */
export interface Bit {
  key: string;
  piece: "crumb" | "crumb_wet" | "drop";
  at: Vec;
  size: number;
  turn: number;
  alpha: number;
}
export interface KingAct {
  hold: Hold;
  bits: Bit[];
  /** How far its towers swell as they fire: 0 to 1, and under 0 as they kick back. */
  cannon: number;
  /** How hard the moat turns round it, 0 to 1. */
  whirl: number;
  /** How high it breathes, in units. */
  breath: number;
  /** How far the castle of its last chapter has gone, 0 to 1. */
  fallen: number;
  /** How far its castle has dried and cracked out of the water, 0 to 1. */
  dried: number;
  /** The bubble over its castle as it dives and comes up. */
  dome: Dome;
  /** The bubbles at its mouth. */
  froth: Froth[];
  step(name: LegName, side: Side): { lift: number; swing: number };
}

const TAU = Math.PI * 2;

// ── at rest: a crumb falls, it minds, it pats it back, and is pleased ──
/** How long one round of it takes, by chapter (s). */
const ROUND = [0, 8, 5.6];
/** Its moments, as shares of a round. */
const FALLS = [0.1, 0.24] as const,
  MINDS = [0.13, 0.27] as const,
  PATS = [0.3, 0.36, 0.42, 0.48],
  PLEASED = [0.52, 0.72] as const,
  CLICKS = [0.68, 0.74, 0.9];
/** One quick beat about `at`, `wide` shares of a round to each side. */
const beat = (u: number, at: number, wide: number) =>
  span(u, at - wide, at, at, at + wide);
const within = (u: number, [from, to]: readonly [number, number]) =>
  u > from && u < to;

/** The outer edge of its left tower's top, and of a stump's. */
const LOOSE_AT = vec(TOWER_AT.x + 27, TOWER_AT.y + 76, TOWER_AT.z + 8),
  STUMP_AT = vec(TOWER_AT.x + 24, TOWER_AT.y + 34, TOWER_AT.z + 8);
/** A crumb `u` of the way (0 to 1) down from `from`, off the castle. */
function falling(
  key: string,
  piece: Bit["piece"],
  from: Vec,
  u: number,
  size: number,
): Bit[] {
  if (u <= 0 || u >= 1) return [];
  return [
    {
      key,
      piece,
      at: vec(
        from.x + Math.sign(from.x || 1) * 20 * u,
        from.y * (1 - u * u),
        from.z + 8 * u,
      ),
      size,
      turn: u * 4 * Math.sign(from.x || 1),
      alpha: span(u, 0, 0.2, 0.76, 1),
    },
  ];
}

interface Rest {
  L: Held;
  R: Held;
  bits: Bit[];
  mood?: "minds" | "pleased";
}
/** Its life while nobody makes it do anything. */
function atRest(phase: number, clock: number, full: boolean): Rest {
  if (phase > 2) {
    // Claws up, shaking, and shutting in turn.
    const shake = (side: Side, late: number): Held => {
      const { wrist, lean, gape } = HOLDS.threat[side],
        t = clock * 5 + late;
      return {
        wrist: vec(wrist.x, wrist.y + Math.sin(t) * 3, wrist.z),
        lean: lean + Math.sin(t * 0.5) * 0.07,
        gape: gape - 1.1 * beat((clock * 0.8 + late / TAU) % 1, 0.5, 0.12),
      };
    };
    return {
      R: shake("R", 0),
      L: shake("L", Math.PI),
      bits: full
        ? (["R", "L"] as const).flatMap((side, i) =>
            falling(
              `run${side}`,
              "crumb_wet",
              onSide(STUMP_AT, side),
              ((clock * 0.55 + i * 0.5) % 1) * 1.4,
              0.8,
            ),
          )
        : [],
    };
  }
  const u = (clock / ROUND[phase]) % 1,
    down = (u - FALLS[0]) / (FALLS[1] - FALLS[0]),
    near = span(u, 0.24, 0.3, 0.5, 0.58),
    pat = Math.max(...PATS.map((at) => beat(u, at, 0.028))),
    click = Math.max(...CLICKS.map((at) => beat(u, at, 0.026)));
  const spade = between(HOLDS.rest.L, HOLDS.pat.L, near);
  return {
    L: { ...spade, lean: spade.lean - 0.18 * pat },
    R: {
      ...HOLDS.rest.R,
      lean: HOLDS.rest.R.lean + Math.sin((clock / ROUND[phase]) * TAU) * 0.05,
      gape: HOLDS.rest.R.gape + 0.55 * click,
    },
    bits: [
      ...falling("crumb", "crumb", LOOSE_AT, down, 1),
      ...(full ? falling("grain", "crumb", LOOSE_AT, down - 0.12, 0.5) : []),
      ...(full && phase > 1
        ? falling(
            "runR",
            "crumb_wet",
            onSide(STUMP_AT, "R"),
            ((clock * 0.4) % 1) * 1.4,
            0.8,
          )
        : []),
    ],
    mood: within(u, MINDS)
      ? "minds"
      : within(u, PLEASED)
        ? "pleased"
        : undefined,
  };
}

// ── its attacks ──
/** Its claws come down on the water, stay a beat, and are lifted again (s). */
const STRIKE = { lands: 0.1, stays: 0.42, over: 0.85 };
/** What they throw up. */
function splash(age: number, count: number): Bit[] {
  const u = (age - STRIKE.lands * 0.8) / 0.6;
  if (u <= 0 || u >= 1) return [];
  return (["R", "L"] as const).flatMap((side) =>
    Array.from({ length: count }, (_, i): Bit => {
      const out = (i + 0.5) / count - 0.5,
        { wrist } = HOLDS.struck[side];
      return {
        key: `splash${side}${i}`,
        piece: "drop",
        at: onSide(
          vec(
            wrist.x + 14 + out * 170 * u,
            2 + (100 - Math.abs(out) * 60) * (u - u * u),
            wrist.z + 14 + 12 * (i % 2),
          ),
          side,
        ),
        size: 1.7 - 0.7 * u,
        turn: out * 1.6,
        alpha: span(u, 0, 0.1, 0.6, 1),
      };
    }),
  );
}
/** A chapter's wave licks a tower off: this one, in this long (s). */
const LICKED: Partial<Record<number, Side>> = { 2: "R", 3: "L" };
const LICK = 0.8;
function licked(phase: number, age: number, count: number): Bit[] {
  const side = LICKED[phase],
    u = age / LICK;
  if (!side || u <= 0 || u >= 1) return [];
  return thrown("lick", count, u, (out) =>
    onSide(
      vec(
        TOWER_AT.x + 10 + out * (50 + 110 * u),
        TOWER_AT.y + 20 + (230 - Math.abs(out) * 260) * (u - u * u) - 50 * u,
        TOWER_AT.z + 24,
      ),
      side,
    ),
  );
}
/** A turn that never lines two of them up (radians). */
const GOLDEN = 2.4;
/** What is left of the dome: drops off its skin, all round. */
const popped = (u: number, count: number) =>
  u <= 0 || u >= 1
    ? []
    : thrown("pop", count, u, (out) => {
        // Round it and over it, so they lie spread from every side.
        const round = out * count * GOLDEN,
          up = Math.asin(0.2 + 0.7 * (out + 0.5)),
          far = (1 + 0.12 * u) * Math.cos(up);
        return vec(
          DOME.at.x + Math.cos(round) * DOME.x * far,
          DOME.at.y + Math.sin(up) * DOME.y - 110 * u * u,
          DOME.at.z + Math.sin(round) * DOME.z * far,
        );
      });
/** `count` drops of one splash, each `out` (-0.5 to 0.5) to its side. */
const thrown = (
  key: string,
  count: number,
  u: number,
  at: (out: number) => Vec,
): Bit[] =>
  Array.from({ length: count }, (_, i) => {
    const out = (i + 0.5) / count - 0.5;
    return {
      key: `${key}${i}`,
      piece: "drop",
      at: at(out),
      size: 1.9 - 0.8 * u,
      turn: out * 1.6,
      alpha: span(u, 0, 0.1, 0.6, 1),
    };
  });
/** Its moat goes on turning this long after the cast (s). */
const WHIRLS = 3;
/** The spade goes round in the water. */
const stirring = (clock: number): Held => {
  const { wrist, lean, gape } = HOLDS.stir.L,
    a = -clock * 4.2;
  return {
    wrist: vec(
      wrist.x + 9 * Math.cos(a),
      wrist.y + 3 * Math.sin(a),
      wrist.z + 16 * Math.sin(a),
    ),
    lean: lean + 0.12 * Math.cos(a),
    gape,
  };
};

const both = (hold: Hold, to: Hold, t: number): Hold =>
  t <= 0 ? hold : { R: between(hold.R, to.R, t), L: between(hold.L, to.L, t) };

export function actOf(P: LotlPose, c: LotlCue): KingAct {
  const phase = clamp(Math.round(c.phase), 1, 3),
    moves = c.reduced ? 0 : 1,
    // Reduce motion stands at the start of its round: nothing on its way.
    clock = moves * c.clock,
    full = !!c.lavish && !!moves,
    calm = c.dead || c.stranded || c.stagger || c.beached,
    windup = clamp(c.windup),
    winds = (kind: string) => (c.windKind === kind ? windup : 0),
    since = (kind: string) =>
      moves && c.castKind === kind ? c.castAge : Infinity,
    rest = atRest(phase, clock, full),
    bits = calm ? [] : rest.bits,
    dome = domeOf(c);
  const beats = Math.min(since("wave"), since("hightide")),
    up = P.legF === "up" ? clamp((P.h - 24) / 20) : 0,
    struck =
      beats < STRIKE.lands
        ? beats / STRIKE.lands
        : 1 - smooth(STRIKE.stays, STRIKE.over, beats),
    whirls = since("undertow"),
    whirl = Math.max(
      winds("undertow"),
      whirls < WHIRLS ? 1 - smooth(WHIRLS - 0.6, WHIRLS, whirls) : 0,
    ),
    fires = clamp(Math.abs(P.puff)),
    swept = since("slam"),
    sweeps = Math.max(winds("slam"), 1 - smooth(0.45, 0.8, swept));
  let hold: Hold = rest;
  hold = both(hold, HOLDS.beat, up);
  if (beats < STRIKE.over)
    hold = both(beats < STRIKE.lands ? HOLDS.beat : hold, HOLDS.struck, struck);
  hold = both(hold, HOLDS.brace, Math.max(fires, 0.7 * clamp(c.hurt) * moves));
  hold = both(hold, { R: HOLDS.stir.R, L: stirring(clock) }, whirl);
  hold = both(
    hold,
    { ...HOLDS.pat, L: { ...HOLDS.pat.L, lean: HOLDS.pat.L.lean - 0.18 } },
    dome.patted,
  );
  hold = both(hold, HOLDS.limp, clamp(P.exposed) * (1 - sweeps));
  if (c.beached) hold = HOLDS.limp;
  hold = both(hold, HOLDS.sweep, sweeps);
  if (c.dead) {
    const wave = moves * Math.sin(P.clock * 4.4),
      { R, L } = HOLDS.beaten;
    hold = { R, L: { ...L, lean: L.lean + 0.2 * wave } };
  }
  const itself = P.expr === "idle" || P.expr === "annoyed";
  if (
    !calm &&
    itself &&
    rest.mood &&
    !c.windKind &&
    c.castAge > 1 &&
    c.hurt <= 0
  ) {
    if (rest.mood === "minds") P.mouth = "o";
    else [P.expr, P.mouth] = [P.expr === "idle" ? "smug" : P.expr, "grin"];
  }
  if (moves && (c.stranded || c.stagger) && !c.dead)
    // Out of the water it dries, and crumbles.
    for (const [i, side] of (["L", "R"] as const).entries())
      bits.push(
        ...falling(
          `dry${side}`,
          "crumb",
          onSide(LOOSE_AT, side),
          (clock * 0.7 + i * 0.55) % 1,
          0.9,
        ),
      );
  bits.push(...splash(beats, full ? 4 : 2));
  if (moves && !c.dead)
    bits.push(
      ...licked(phase, c.roarAge, full ? 6 : 3),
      ...popped(dome.burst, full ? 9 : 5),
    );
  const pace = moves * clamp(P.pace ?? 0),
    breath = calm ? 0 : 1 + moves * Math.sin(P.clock * 1.9);
  return {
    hold,
    bits,
    cannon: c.dead ? 0 : clamp(P.puff, -1, 1),
    whirl,
    breath: breath + pace * 1.5 * Math.abs(Math.sin(P.clock * 6)),
    fallen: P.turned ?? 1,
    dried: driedAt(c),
    dome,
    froth: phase > 2 && !calm ? frothOf(clock, full) : [],
    step(name, side) {
      const t =
        P.clock * 12 + ((name === "leg") === (side === "L") ? 0 : Math.PI);
      return {
        lift: pace * 5 * Math.max(0, Math.sin(t)),
        swing: pace * 0.07 * Math.cos(t),
      };
    },
  };
}

/** Where its bubbles leave its castle: its whole towers, or what is left of the keep. */
export function muzzlesOf(towers: readonly Side[], tall: Record<Side, number>) {
  return towers.length
    ? towers.map((side) =>
        onSide(vec(TOWER_AT.x, TOWER_AT.y + 92 * tall[side], TOWER_AT.z), side),
      )
    : [vec(KEEP_AT.x, KEEP_AT.y + lerp(0, 104, 0.86), KEEP_AT.z)];
}
