/** Where everyone stands in the first knock, and what they do. */
import {
  BALL_ASIDE,
  BALLS_X,
  BOX_SEEN,
  BOX_STANDS,
  LETTERS_STAND,
  MOSSLOTHS_X,
} from "./on-the-table";
import { PAWS_ON_LID, pawsOnLid } from "./paws-on-lid";
import { movedTail, swung } from "../../engine/tail-moves";
import { FIRST_KNOCK_TAILS } from "./tails";
import type { CharacterId } from "@arena/shared";
import type { ArmPose } from "../../engine/arms";
import { arm, both, FRONT, posesOf } from "../../engine/arm-poses";
import { gaitAt, stepsOver } from "../../engine/gait";
import { HUGGED } from "../../engine/holding";
import { RIG_TALL } from "../../engine/studio";
import { bagBeside } from "./dropped-bag";
import { between } from "../../engine/skeleton";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, ease, mix, startle, unsure } from "../../engine/time";
import type { TailLight } from "../../props/tail-lights";
import { jumpDust, jumping, type Jump } from "../../props/box-jump";
import { CLINGS, type Cling } from "../../props/cling";
import { POLE, TABLE } from "../../props/furniture";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { BEATS, FIRST_KNOCK } from "./first-knock";
import {
  HEAD_SWINGS,
  LEAP,
  leaping,
  leaps,
  swingsOut,
} from "./leap-to-the-pole";
import { OUT_OF_THE_BALL } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";

const FEET = 612;
/** Where Voltkit clings to the pole. */
const HUNG = 712;
const [rap1, rap2] = BEATS.raps;
const [reply1, reply2] = BEATS.replies;

/** Mossloth, on the floor behind the table's left end: its mouth is clear
 *  of the box, whose side is in reach when it leans in. */
export const MOSSLOTH = { x: MOSSLOTHS_X, y: 563, tall: tallAt(566) } as const;
/** While we are close and it speaks, it is a little further from the box, so
 *  that its whole mouth is clear. (Between two cuts; from there its paw would not
 *  reach.) */
const isClose = (t: number) => t >= BEATS.toMossloth && t < BEATS.toWide;
const mosslothsX = (t: number) => MOSSLOTH.x - (isClose(t) ? 26 : 0);
/** Pyranda, a step back from the box, and half of it nearer again before the
 *  wide picture shows him. */
const PYRANDA = { x: 738, back: 34, stays: BALLS_X - 738 } as const;
const pyrandasX = (t: number) =>
  PYRANDA.x +
  PYRANDA.back * ease(t, ...BEATS.shrinks) -
  (PYRANDA.back - PYRANDA.stays) *
    ease(t, BEATS.toMossloth + 0.1, BEATS.toWide);
const SHRINKS = stepsOver({
  from: PYRANDA.x,
  to: PYRANDA.x + PYRANDA.back,
  size: tallAt(FEET) / RIG_TALL,
  lifts: 1.8,
});
const shrinksGait = (t: number) =>
  t >= BEATS.shrinks[0] && t < BEATS.shrinks[1]
    ? gaitAt(
        SHRINKS,
        { x: pyrandasX(t), y: FEET, size: tallAt(FEET) / RIG_TALL },
        "left",
      )
    : undefined;
const onTheLid = pawsOnLid(BOX_STANDS, BOX_SEEN, PAWS_ON_LID.table);
/** Voltkit's paws are on the lid, till it jumps under them. */
function voltkitsArms(t: number): ArmPose[] {
  if (t < BEATS.knock) return onTheLid();
  // (Off the lid over a few pictures, from just where they lay.)
  const starts = ease(t, BEATS.knock, BEATS.knock + 0.17);
  if (starts >= 1) return both(FRONT.startled);
  const off = { to: FRONT.startled, much: starts };
  return onTheLid(off, off);
}
/** All three wait for the next one: 0 to 1. */
const waits = (t: number) => ease(t, 8.6, 9.5) * (t < BEATS.knock ? 1 : 0);
/** Did he hear that? His first doubt: 0 to 1, until it knocks. */
const doubts = (t: number) =>
  ease(t, BEATS.doubts, BEATS.doubts + 0.4) * (t < BEATS.knock ? 1 : 0);
/** Behind the table, on a stump, to see over the box; and the leap from there. */
function standsAt(t: number): Placed {
  const stands: Placed = {
    ...{ id: "voltkit", x: BOX_STANDS.x + 4, y: TABLE.top - 50 },
    ...{ tall: tallAt(578), before: false, shadow: false },
    arms: voltkitsArms(t),
    tail: movedTail(FIRST_KNOCK_TAILS.voltkit, t, {
      sway: (then) => 9 * Math.sin(then * 4.4) * (1 - 0.8 * waits(then)),
      cuts: FIRST_KNOCK.cuts,
    }),
  };
  if (!leaps(t)) return stands;
  return {
    ...{ ...stands, ...leaping(stands, hungAt(LEAP.to), t) },
    // (Off the stump his tail has no ground under it, from the first moment.)
    tail: { ...stands.tail!, edge: -Infinity },
  };
}
/** Once it is dark: Voltkit up under the pole, Pyranda in his own tail. */
const hungAt = (t: number): Placed & { clings: Cling } => ({
  id: "voltkit",
  x: HUNG + 0.8 * unsure(t),
  y: POLE.y,
  tall: tallAt(578),
  clings: clingsAt(t),
  fluff: 1,
  before: false,
  shadow: false,
});
const WOUND: Placed = {
  id: "pyranda",
  // (Where he stood when it went dark.)
  x: BALLS_X,
  y: FEET,
  tall: tallAt(FEET),
  wound: true,
  ballAside: BALL_ASIDE,
  before: true,
  shadow: true,
  holds: bagBeside(BALLS_X),
};
function placedAt(t: number): Placed[] {
  const dark = t >= BEATS.hidden;
  return [
    dark ? hungAt(t) : standsAt(t),
    {
      id: "mossloth",
      ...{ ...MOSSLOTH, x: mosslothsX(t) },
      before: false,
      shadow: true,
      arms: mosslothsArms(t),
    },
    dark
      ? WOUND
      : {
          id: "pyranda",
          x: pyrandasX(t),
          y: FEET,
          tall: tallAt(FEET),
          before: true,
          shadow: true,
          legs: shrinksGait(t)?.legs,
          holds: {
            ...{ what: "chestnuts", ...HUGGED.side },
            squeezed: 0.06 + 0.06 * Math.max(0, Math.sin(t * 2.3)),
            hugged: true,
          },
          tail: {
            ...movedTail(FIRST_KNOCK_TAILS.pyranda, t, {
              sway: (then) => 5 * Math.sin(then * 1.9),
              cuts: FIRST_KNOCK.cuts,
              stands: (then) => ({ x: pyrandasX(then), y: FEET }),
            }),
            fire: tailLightAt(t, "pyranda")?.size,
            lit: 1 - ducked(t),
          },
        },
  ];
}

function voltkit(t: number, speaks: Speaks): Acting {
  const hanging = t >= BEATS.hidden;
  // Not a word from the ceiling; at the answer its jaw drops.
  const gapes = t >= reply2 + 0.15;
  return {
    facing: "down",
    mouth:
      speaks(t, "voltkit") ??
      (gapes
        ? "agape"
        : hanging || t >= BEATS.knock
          ? "eek"
          : doubts(t) > 0.5
            ? "flat"
            : "shut"),
    act(s) {
      alive(s, t, (at) => (at >= BEATS.hidden ? 6.2 : 3.1), 1);
      const p = s.p;
      if (hanging) {
        // Stiff with fright. (How it holds on: clingsAt.)
        p.ears.rotation = Math.sin(t * 13) * 0.05;
        s.shut(blinks(t, [IN_THE_DARK.blinks, 16.7, 18.7]));
        const cry = effort(speaks, t, "voltkit");
        s.squash(1 - cry * 0.03, 1 + cry * 0.05);
        return;
      }
      // Restless until it knocks: looks to whoever speaks, then at the box.
      const toPyranda = bump(t, 2.2, 6.3),
        toMossloth = bump(t, 6.2, 9.3);
      p.head.rotation += toPyranda * 0.09 - toMossloth * 0.09;
      // (An ear nearer to the lid.)
      p.head.y += 1.6 * waits(t) + 1.8 * doubts(t);
      p.head.rotation -= 0.05 * doubts(t);
      s.spin(toPyranda * 0.05 - toMossloth * 0.05);
      p.ears.rotation = Math.sin(t * 2.6) * 0.05 + waits(t) * 0.1;
      // Its lids come down a little, to hear better.
      s.shut(Math.max(0.3 * doubts(t), blinks(t, [2.5, 4.7, 9.1])));
      const start = startle(t, BEATS.knock) + 0.6 * startle(t, BEATS.cracks);
      // (Up with the box it leans on: its lid never covers a chin.)
      s.move(0, -Math.max(7 * start, THROWN * jumping(t, JUMPS).hop));
      // (And he ducks before he leaps.)
      const ducks = bump(t, LEAP.from - 0.2, LEAP.from + 0.08);
      s.squash(
        1 - 0.06 * start + 0.05 * ducks,
        1 + 0.09 * start - 0.08 * ducks,
      );
    },
  };
}
/** Up there, before the light comes: when he blinks, and how far the tip of his
 *  tail swings on, in degrees. */
const IN_THE_DARK = { blinks: 12.35, tailSwings: -26 } as const;
/** Round the pole, stiff with fright; its head hangs back. */
const clingsAt = (t: number): Cling => ({
  neck: {
    ...CLINGS.neck,
    turn:
      CLINGS.neck.turn + Math.sin(t * 2.1) * 0.05 + HEAD_SWINGS * swingsOut(t),
  },
  tail: swung(
    CLINGS.tail,
    5 * Math.sin(t * 2.1) +
      2 * Math.sin(t * 9) +
      IN_THE_DARK.tailSwings * swingsOut(t),
  ),
});
/** How far Mossloth's paw is up at the box, and out on the lid. */
const pointsAt = (t: number) =>
  ease(t, ...BEATS.points) * (1 - ease(t, ...BEATS.lowers));
const rapsAt = (t: number) => ease(t, 16.6, 17.2) * (1 - ease(t, 18.75, 19.45));
/** How far a paw that raps is drawn back from the wood, in degrees. */
const DRAWN = { upper: -24, fore: -18 } as const;
/** Its far arm points straight at the box, and raps on it: that one reaches. */
function mosslothsArms(t: number): ArmPose[] {
  const { side } = posesOf("mossloth"),
    out = Math.max(pointsAt(t), rapsAt(t)),
    { upper, fore } = between(side.farHangs, side.points, out);
  // Drawn back, then on the wood, on the beat.
  const drawn =
    t > rap2
      ? 0
      : Math.max(...[rap1, rap2].map((at) => bump(t, at - 0.27, at)));
  return [
    arm("armL", {
      upper: upper + DRAWN.upper * drawn,
      fore: fore + DRAWN.fore * drawn,
    }),
  ];
}

function pyranda(t: number, speaks: Speaks): Acting {
  const wound = t >= BEATS.hidden;
  const [from, to] = BEATS.smiles;
  const smiles = t >= from && t < to;
  const fears = ease(t, 7.9, 9.5);
  return {
    facing: wound ? "down" : "left",
    mouth:
      speaks(t, "pyranda") ?? (smiles ? "forced" : fears > 0.5 ? "eek" : "own"),
    only: wound ? OUT_OF_THE_BALL : undefined,
    act(s) {
      const p = s.p;
      if (wound) {
        // Only the ears show, and they quiver; up straight at the answer.
        const hears = ease(t, reply1, reply1 + 0.15);
        p.ears.rotation = 0.07 * unsure(t) - 0.1 * hears;
        p.head.y = -1 - 1.6 * hears;
        return;
      }
      alive(s, t, 3.7, 0.9);
      // Leans in to ask, draws back from the answer.
      const asks = ease(t, 1.9, 2.7) * (1 - ease(t, 5.4, 6.2));
      const hears = ease(t, 7.7, 8.7);
      s.spin(-0.07 * asks + 0.06 * hears + 0.04 * fears);
      p.head.rotation += -0.05 * asks + 0.05 * hears;
      p.head.y += 1.4 * fears;
      p.ears.rotation = 0.05 * Math.sin(t * 2) + 0.18 * fears;
      s.shut(blinks(t, [1.8, 4.3, 6.05]));
      const start =
        startle(t, BEATS.knock + 0.03) + 0.7 * startle(t, BEATS.cracks);
      s.move(3 * Math.max(0, start), -6 * Math.max(0, start));
      s.squash(1 - 0.05 * start, 1 + 0.08 * start);
    },
  };
}

function mossloth(t: number, speaks: Speaks): Acting {
  const raps = rapsAt(t);
  return {
    facing: "right",
    mouth: speaks(t, "mossloth") ?? "own",
    act(s) {
      alive(s, t, 1.35, 1.1);
      const p = s.p;
      // It has not moved. It turns its ear to the box, long after the fact.
      const listens = ease(t, 18.8, 19.1) * (1 - ease(t, 20.1, 20.4));
      s.spin(0.06 * raps + 0.05 * listens * (1 - raps));
      p.head.rotation += 0.06 * listens;
      p.head.y += 0.9 * effort(speaks, t, "mossloth");
      p.head.y += 2.6 * bump(t, BEATS.nods, BEATS.nods + 0.65);
      // (Not while its paw is up.)
      s.shut(blinks(t, [3.7, 7.7, 13, 16.3, 20.5, 22.3], 0.42));
    },
  };
}

/** The box: clear off the table; then, being polite, two small hops. */
const JUMPS: readonly Jump[] = [
  { at: BEATS.knock, high: 17, lasts: 0.24 },
  { at: reply1, high: 6, lasts: 0.16 },
  { at: reply2, high: 5, lasts: 0.15 },
];
/** As a share of the first, how far Voltkit goes up with it. */
const THROWN = 1.1;
/** The lamp: how bright, and how far it swings. */
const lampAt = (t: number) => ({
  power:
    (1 -
      0.05 *
        Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9)) *
        (1 - ease(t, BEATS.knock, BEATS.strikes)) -
      0.72 * bump(t, BEATS.lampJerks, BEATS.lampOut)) *
    (1 - ease(t, BEATS.lampOut, BEATS.lampOut + 0.17)),
  swing:
    0.025 * Math.sin(t * 1.5) +
    0.07 *
      (t > BEATS.knock ? Math.exp(-(t - BEATS.knock) * 0.7) : 0) *
      Math.sin((t - BEATS.knock) * 4),
});
/** The lightning: it swells and dies away, and once more, softer. */
const flashAt = (t: number) => {
  const swell = (at: number, dies: number) =>
    ease(t, at, at + 0.2) * (1 - ease(t, at + 0.2, at + 0.2 + dies));
  return Math.max(
    swell(BEATS.flash, 0.5),
    0.45 * swell(BEATS.flash + 0.55, 0.6),
  );
};
/** The strike that puts the lamp out: up in three pictures, down, and once more,
 *  softer, for a second. The bolt itself is there for the first of it only. */
const STRIKE = { up: 0.1, down: 0.24, again: 0.36, much: 0.5 } as const;
function strikeAt(t: number) {
  const since = t - BEATS.strikes,
    { up, down, again, much } = STRIKE;
  const first = ease(since, 0, up) * (1 - ease(since, up + 0.03, up + down)),
    second =
      ease(since, again - 0.1, again) *
      Math.exp(-5 * Math.max(0, since - again));
  return {
    bolt: first,
    light: Math.max(first, much * second * (1 - ease(since, 1, 1.5))),
  };
}
/** The ember in the tail: it comes up slowly and breathes. */
const emberAt = (t: number) =>
  ease(t, BEATS.ember, BEATS.ember + 1) *
  (1 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7));
/** The static that holds Voltkit up lights them: it wavers, never flashes. */
const staticAt = (t: number) =>
  ease(t, 12.9, 13.6) *
  (0.9 + 0.07 * Math.sin(t * 6.1) + 0.05 * Math.sin(t * 10.3));
/** What burns at their tails' tips while the lamp is out: beads, fainter than
 *  the eyes, that light nothing. */
const BEAD = {
  bright: { pyranda: 0.66, voltkit: 0.5 },
  /** (Glass doesn't shrink.) */
  size: { pyranda: 0.42, voltkit: 1 },
  /** The lamp goes, and in 3 frames so do they. */
  ducks: [BEATS.lampOut, BEATS.lampOut + 0.1],
  /** After the scream: round and into the ball with Pyranda's tail. (Voltkit's
   *  goes where his tail is.) */
  goes: [0.4, 1.1],
  /** How far round it: under his face, clear of the eye and of the scream. */
  round: 0.35,
} as const;
/** How far they are down to beads: 0 while the lamp burns. */
const ducked = (t: number) => ease(t, ...BEAD.ducks);
function tailLightAt(t: number, id: CharacterId): TailLight | undefined {
  if (t < BEAD.ducks[0] || id === "mossloth") return;
  if (id !== "voltkit" && id !== "pyranda")
    throw new Error(`${id} has no light at its tail's tip`);
  const small = ducked(t),
    // As the room is lit again, that shows it: the flame lights the room
    // itself, and the bead is left a soft glow.
    back = id === "pyranda" ? Math.min(1, emberAt(t)) : 0.4 * staticAt(t),
    along = id === "pyranda" ? ease(t - BEATS.scream, ...BEAD.goes) : 0;
  const hiding = t < BEATS.hidden && along > 0;
  return {
    bright: BEAD.bright[id] * small * (1 - back),
    size: mix(mix(1, BEAD.size[id], small), 1, back),
    goes: hiding ? { to: WOUND, along, round: BEAD.round } : undefined,
  };
}
/** The eyes in the dark: from when, to when, and how far a pair goes that is
 *  about to hide. (Voltkit's are on his face, wherever he is.) */
function eyesAt(t: number, id: CharacterId) {
  const shown =
    ease(t, BEATS.lampOut + 0.06, BEATS.lampOut + 0.2) *
    (1 - ease(t, BEATS.ember + 0.15, BEATS.ember + 0.7));
  const flees = t - BEATS.scream;
  if (id === "pyranda")
    // Down into the tail.
    return {
      alpha: shown * (1 - ease(flees, 0.75, 0.95)),
      rise: -22 * ease(flees, 0.5, 0.95),
    };
  return { alpha: shown, rise: 0 };
}

export const firstKnockFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: (t) => ({ ...jumping(t, JUMPS), x: BOX_STANDS.x, view: BOX_SEEN }),
      dustAt: (t, foot) => jumpDust(t, JUMPS, foot),
      lampAt,
      emberAt,
      postAt: () => LETTERS_STAND,
      tailLightAt,
      flashAt,
      strikeAt,
      staticAt,
      peekAt: (t) =>
        ease(t, BEATS.peeks, BEATS.peeks + 0.35) +
        0.4 * ease(t, reply1, reply1 + 0.12),
      snapsAt: (t) =>
        t < 12.9
          ? []
          : [-48, 48].map((x) => ({ x: HUNG + x, y: POLE.y + 140 })),
      eyesShow: (t) => t > BEATS.lampOut && t < BEATS.ember + 1,
      eyesAt,
    }),
});
