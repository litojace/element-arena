/** Where everyone stands in the first knock, and what they do. */
import type { CharacterId } from "@arena/shared";
import type { ArmPose } from "../../engine/arms";
import { gaitAt, STANDING, stepsOver } from "../../engine/gait";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { bump, ease, jolt, mix } from "../../engine/time";
import type { Cling } from "../../props/cling";
import { POLE, TABLE } from "../../props/furniture";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { BEATS } from "./first-knock";
import { OUT_OF_THE_BALL } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";

const FEET = 612;
/** Where Voltkit clings to the pole. */
const HUNG = 712;
const [rap1, rap2] = BEATS.raps;
const [reply1, reply2] = BEATS.replies;

/** To rap on the lid Mossloth comes nearer, by steps of its own. */
const COMES = { from: 16.05, to: 17, x: 540, steps: 2 } as const;
const MOSSLOTH = { y: 563, tall: tallAt(566) } as const;
const MOSSLOTH_SIZE = MOSSLOTH.tall / RIG_TALL,
  MOSSLOTH_WAITS = COMES.x - COMES.steps * STANDING * MOSSLOTH_SIZE;
const NEARER = stepsOver({
  ...{ from: MOSSLOTH_WAITS, to: COMES.x, size: MOSSLOTH_SIZE },
  lifts: 1.8,
});
const mosslothAt = (t: number) => ({
  ...MOSSLOTH,
  x: mix(MOSSLOTH_WAITS, COMES.x, ease(t, COMES.from, COMES.to)),
});
/** Its steps while it is on its way. */
const mosslothsGait = (t: number) =>
  t >= COMES.from && t < COMES.to
    ? gaitAt(
        NEARER,
        { x: mosslothAt(t).x, y: MOSSLOTH.y, size: MOSSLOTH_SIZE },
        "right",
      )
    : undefined;
function placedAt(t: number): Placed[] {
  const dark = t >= BEATS.hidden;
  return [
    dark
      ? {
          id: "voltkit",
          x: HUNG + Math.sin(t * 41) * 0.35,
          y: POLE.y,
          tall: tallAt(578),
          clings: clingsAt(t),
          fluff: 1,
          before: false,
          shadow: false,
        }
      : {
          // On a stump behind the table, to see over the box.
          id: "voltkit",
          x: 622,
          y: TABLE.top - 30,
          tall: tallAt(578),
          before: false,
          shadow: false,
        },
    {
      // On the floor behind the table's left end: the lid is in reach.
      id: "mossloth",
      ...mosslothAt(t),
      before: false,
      shadow: true,
      arms: mosslothsArms(t),
      legs: mosslothsGait(t)?.legs,
    },
    {
      id: "pyranda",
      x: dark ? 704 : 738,
      y: FEET,
      tall: tallAt(FEET),
      wound: dark,
      before: true,
      shadow: true,
      holds: dark
        ? undefined
        : {
            ...{ what: "chestnuts", x: 6.4, y: 7, turn: 0.1 },
            squeezed: 0.06 + 0.06 * Math.max(0, Math.sin(t * 2.3)),
            hugged: true,
          },
    },
  ];
}

function voltkit(t: number, speaks: Speaks): Acting {
  const hanging = t >= BEATS.hidden;
  const waits = ease(t, 8.6, 9.5) * (t < BEATS.knock ? 1 : 0);
  // Not a word from the ceiling; at the answer its jaw drops.
  const gapes = t >= reply2 + 0.15;
  return {
    facing: "down",
    mouth:
      speaks(t, "voltkit") ??
      (gapes ? "agape" : hanging || t >= BEATS.knock ? "eek" : "shut"),
    act(s) {
      alive(s, t, hanging ? 6.2 : 3.1, 1);
      const p = s.p;
      if (hanging) {
        // Stiff with fright. (How it holds on: clingsAt.)
        p.ears.rotation = Math.sin(t * 13) * 0.05;
        s.shut(blinks(t, [16.7, 18.7]));
        const cry = effort(speaks, t, "voltkit");
        s.squash(1 - cry * 0.03, 1 + cry * 0.05);
        return;
      }
      // Restless until it knocks: looks to whoever speaks, then at the box.
      const toPyranda = bump(t, 1.1, 5.4),
        toMossloth = bump(t, 5.8, 8.8);
      p.head.rotation += toPyranda * 0.09 - toMossloth * 0.09;
      p.head.y += 1.6 * waits;
      s.spin(toPyranda * 0.05 - toMossloth * 0.05);
      p.ears.rotation = Math.sin(t * 2.6) * 0.05 + waits * 0.1;
      p.tail.rotation = Math.sin(t * 4.4) * 0.16 * (1 - waits * 0.8);
      p.armL.rotation = 0.12 + waits * 0.24;
      p.armR.rotation = -0.12 - waits * 0.24;
      s.shut(blinks(t, [1.4, 3.6, 7.6]));
      const start = jolt(t, BEATS.knock, 30, 7);
      s.move(0, -7 * Math.max(0, start));
      s.squash(1 - 0.06 * start, 1 + 0.09 * start);
    },
  };
}
/** Round the pole, stiff with fright; its head hangs back and shivers. */
const clingsAt = (t: number): Cling => ({
  neck: { x: -20.6, y: 25.8, turn: -1.95 + Math.sin(t * 2.1) * 0.05 },
  scarf: { x: -10.5, y: 15, turn: -1.85 },
  tail: 1.5 + Math.sin(t * 9) * 0.05,
});
/** How far Mossloth's paw is up at the box, and out on the lid. */
const pointsAt = (t: number) =>
  ease(t, ...BEATS.points) * (1 - ease(t, ...BEATS.lowers));
const rapsAt = (t: number) => ease(t, 16.6, 17.2) * (1 - ease(t, 18.75, 19.45));
/** The lid's left end: what it raps on. */
const LID = { x: 558, y: 507 } as const;
function mosslothsArms(t: number): ArmPose[] {
  const points = pointsAt(t),
    raps = rapsAt(t);
  // The far arm points: past its body, straight at the box.
  const far: ArmPose = {
    arm: "armL",
    paw: { turn: mix(0.1, 1.62, points) },
    elbow: 1,
  };
  if (raps < 0.02) return [far];
  // Drawn back from the lid, then down on it, on the beat.
  const drawn =
    t > rap2
      ? 0
      : Math.max(...[rap1, rap2].map((at) => bump(t, at - 0.27, at)));
  const rests = { x: mosslothAt(t).x + 4, y: 545 };
  return [
    far,
    {
      arm: "armR",
      paw: {
        x: mix(rests.x, LID.x, raps) - 3 * drawn,
        y: mix(rests.y, LID.y, raps) - 9 * drawn,
      },
      elbow: 1,
      layer: "over",
    },
  ];
}

function pyranda(t: number, speaks: Speaks): Acting {
  const wound = t >= BEATS.hidden;
  const [from, to] = BEATS.smiles;
  const smiles = t >= from && t < to;
  const fears = ease(t, 7.6, 9.4);
  return {
    facing: wound ? "down" : "left",
    mouth:
      speaks(t, "pyranda") ?? (smiles ? "forced" : fears > 0.5 ? "eek" : "own"),
    only: wound ? OUT_OF_THE_BALL : undefined,
    act(s) {
      const p = s.p;
      if (wound) {
        // Only the ears show, and they shake; up straight at the answer.
        const hears = ease(t, reply1, reply1 + 0.15);
        p.ears.rotation =
          Math.sin(t * 34) * 0.035 + Math.sin(t * 2.2) * 0.05 - 0.1 * hears;
        p.head.y = -1 - 1.6 * hears + Math.sin(t * 34) * 0.25;
        return;
      }
      alive(s, t, 3.7, 0.9);
      // Leans in to ask, draws back from the answer.
      const asks = ease(t, 0.8, 1.6) * (1 - ease(t, 4.4, 5.6));
      const hears = ease(t, 7.4, 8.4);
      s.spin(-0.07 * asks + 0.06 * hears + 0.04 * fears);
      p.head.rotation += -0.05 * asks + 0.05 * hears;
      p.head.y += 1.4 * fears;
      p.ears.rotation = 0.05 * Math.sin(t * 2) + 0.18 * fears;
      p.tail.rotation = Math.sin(t * 1.9) * 0.08 + 0.12 * fears;
      // Hugs the bag for all it is worth.
      p.armL.rotation = 0.72 + 0.05 * Math.sin(t * 2.3);
      p.armR.rotation = 0.6;
      s.shut(blinks(t, [0.7, 3.2, 5.5, 7.2]));
      const start = jolt(t, BEATS.knock + 0.03, 32, 7);
      s.move(3 * Math.max(0, start), -6 * Math.max(0, start));
      s.squash(1 - 0.05 * start, 1 + 0.08 * start);
    },
  };
}

function mossloth(t: number, speaks: Speaks): Acting {
  // Straight at the box, and down again.
  const points = pointsAt(t),
    raps = rapsAt(t);
  return {
    facing: "right",
    mouth: speaks(t, "mossloth") ?? "own",
    act(s) {
      alive(s, t, 1.35, 1.1);
      s.move(0, -(mosslothsGait(t)?.rise ?? 0));
      const p = s.p;
      // It has not moved. It turns its ear to the box, long after the fact.
      const listens = ease(t, 18.8, 19.1) * (1 - ease(t, 20.1, 20.4));
      s.spin(0.05 * points + 0.06 * raps + 0.05 * listens);
      p.head.rotation += 0.06 * listens;
      p.head.y += 0.9 * effort(speaks, t, "mossloth");
      p.tail.rotation = Math.sin(t * 0.9) * 0.05;
      p.head.y += 2.6 * bump(t, BEATS.nods, BEATS.nods + 0.65);
      // (Not while its paw is up.)
      s.shut(blinks(t, [2.6, 9.1, 13, 16.3, 20.5, 22.6], 0.42));
    },
  };
}

/** The box: how far it has jumped, how it tips, and how its lid stands up. */
function boxAt(t: number) {
  const hits = [
    // Clear off the table; from inside, only the lid, and softly.
    { at: BEATS.knock, k: 1, leaps: 17, lasts: 0.24 },
    { at: reply1, k: 0.5, leaps: 0, lasts: 0.15 },
    { at: reply2, k: 0.45, leaps: 0, lasts: 0.15 },
  ];
  let hop = 0,
    tip = 0,
    lid = 0;
  for (const { at, k, leaps, lasts } of hits) {
    hop += leaps * bump(t, at, at + lasts);
    if (leaps && t > at + 0.02) tip += 0.045 * jolt(t, at, 30, 8);
    lid +=
      9 * k * bump(t, at, at + 0.17) + 2.4 * k * bump(t, at + 0.18, at + 0.28);
  }
  for (const at of [rap1, rap2]) lid -= 0.7 * bump(t, at, at + 0.1);
  return { hop, tip, lid };
}
/** The lamp: how bright, and how far it swings. */
const lampAt = (t: number) => ({
  power:
    t < BEATS.lampOut
      ? 1 - 0.05 * Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.9))
      : 1 - ease(t, BEATS.lampOut, BEATS.lampOut + 0.1),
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
/** The ember in the tail: it comes up slowly and breathes. */
const emberAt = (t: number) =>
  ease(t, BEATS.ember, BEATS.ember + 1) *
  (1 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7));
/** The static that holds Voltkit up lights them: it wavers, never flashes. */
const staticAt = (t: number) =>
  ease(t, 12.9, 13.6) *
  (0.9 + 0.07 * Math.sin(t * 6.1) + 0.05 * Math.sin(t * 10.3));
/** The eyes in the dark: from when, to when, and where each pair goes. */
function eyesAt(t: number, id: CharacterId) {
  const shown =
    ease(t, BEATS.lampOut + 0.06, BEATS.lampOut + 0.2) *
    (1 - ease(t, BEATS.ember + 0.15, BEATS.ember + 0.7));
  const flees = t - BEATS.scream;
  if (id === "voltkit")
    // Straight up, and gone.
    return {
      alpha: shown * (1 - ease(t, BEATS.hidden - 0.25, BEATS.hidden - 0.1)),
      rise: 620 * ease(flees, 0.35, 1) ** 2,
    };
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
      boxAt,
      lampAt,
      emberAt,
      flashAt,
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
