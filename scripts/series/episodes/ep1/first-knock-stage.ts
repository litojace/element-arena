/** Where everyone stands in the first knock, and what they do. */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../../apps/client/src/animation/assets";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, ease, jolt, mix } from "../../engine/time";
import { RAFTER, TABLE } from "../../props/furniture";
import type { Reach } from "../../props/reach";
import { openTreehouse, tallAt } from "../../places/treehouse";
import { alive, blinks, effort, type Speaks } from "../../engine/acting";
import { BEATS } from "./first-knock";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";

const FEET = 612;
/** Where Voltkit hangs from the beam. */
const HUNG = 702;
const [rap1, rap2] = BEATS.raps;
const [reply1, reply2] = BEATS.replies;

function placedAt(t: number): Placed[] {
  const dark = t >= BEATS.hidden;
  return [
    dark
      ? {
          id: "voltkit",
          x: HUNG,
          y: RAFTER.foot + 1,
          tall: tallAt(578),
          hangs: true,
          fluff: 1,
          before: false,
          shadow: false,
        }
      : {
          // On a stump behind the table, to see over the box.
          id: "voltkit",
          x: 603,
          y: TABLE.top - 30,
          tall: tallAt(578),
          before: false,
          shadow: false,
        },
    {
      id: "mossloth",
      x: 488,
      y: FEET,
      tall: tallAt(FEET),
      before: true,
      shadow: true,
    },
    {
      id: "pyranda",
      x: dark ? 704 : 712,
      y: FEET,
      tall: tallAt(FEET),
      wound: dark,
      before: true,
      shadow: true,
      holds: dark
        ? undefined
        : {
            ...{ what: "chestnuts", x: -10, y: 7, turn: -0.1 },
            squeezed: 0.06 + 0.06 * Math.max(0, Math.sin(t * 2.3)),
            under: ["armL"],
          },
    },
  ];
}

/** All of Voltkit but its arms, and of Mossloth but the far one. */
const ARMLESS: readonly Part[] = [
  ...(["body", "head", "eyes", "ears", "earFar", "flame"] as const),
  ...(["hat", "tail", "wings", "legL", "legR"] as const),
];
const ONE_ARMED: readonly Part[] = [...ARMLESS, "armR"];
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
    only: hanging ? ARMLESS : undefined,
    act(s) {
      alive(s, t, hanging ? 6.2 : 3.1, 1);
      const p = s.p;
      if (hanging) {
        // Stiff with fright: a fine tremble. (Its arms: huggingArms.)
        s.move(Math.sin(t * 41) * 0.35, 0);
        p.head.rotation = Math.sin(t * 2.1) * 0.05;
        p.ears.rotation = Math.sin(t * 13) * 0.05;
        p.tail.rotation = 0.3 + Math.sin(t * 9) * 0.08;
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
/** Voltkit's arms round the beam, a mitt over its edge on each side. */
function huggingArms(t: number): Reach[] {
  const beam = RAFTER.foot;
  return ([-1, 1] as const).map((side) => {
    const x = HUNG + Math.sin(t * 41) * 0.5;
    return {
      who: "voltkit",
      arm: {
        from: { x: x + side * 17, y: beam + 31 },
        bend: { x: x + side * 56, y: beam + 38 },
        to: { x: x + side * 47, y: beam + 3 },
      },
      turn: side * -0.16,
    };
  });
}
/** Mossloth's arm goes the whole way over the table, to the lid. */
const LID = { x: 566, y: 493 } as const;
function rappingArm(t: number): Reach[] {
  const out = ease(t, 16.4, 17.15) * (1 - ease(t, 18.75, 19.1 + 0.35));
  if (out < 0.02) return [];
  // Drawn back from the lid, then down on it, on the beat.
  const drawn = Math.max(
    out < 1 || t > rap2 ? 0 : 1,
    ...[rap1, rap2].map((at) => bump(t, at - 0.27, at)),
  );
  const to = {
    x: mix(520, LID.x, out) - 3 * drawn,
    y: mix(575, LID.y + 6, out) - 17 * drawn * (t < rap2 ? 1 : 0),
  };
  return [
    {
      who: "mossloth",
      arm: {
        from: { x: 505, y: 566 },
        bend: { x: mix(520, 532, out), y: mix(590, 512, out) },
        to,
      },
      turn: mix(1.9, 2.1, out),
      before: true,
    },
  ];
}
const reachesAt = (t: number): Reach[] => [
  ...(t >= BEATS.hidden ? huggingArms(t) : []),
  ...rappingArm(t),
];

function pyranda(t: number, speaks: Speaks): Acting {
  const wound = t >= BEATS.hidden;
  const [from, to] = BEATS.smiles;
  const smiles = t >= from && t < to;
  const fears = ease(t, 7.6, 9.4);
  return {
    facing: wound ? "down" : "left",
    mouth:
      speaks(t, "pyranda") ?? (smiles ? "forced" : fears > 0.5 ? "eek" : "own"),
    only: wound ? ["earFar", "legL", "legR"] : undefined,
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
  const points = ease(t, ...BEATS.points) * (1 - ease(t, ...BEATS.lowers));
  const raps = ease(t, 16.4, 17.15) * (1 - ease(t, 18.75, 19.45));
  return {
    facing: "right",
    mouth: speaks(t, "mossloth") ?? "own",
    // (The far arm is out on the lid: rappingArm.)
    only: rappingArm(t).length ? ONE_ARMED : undefined,
    act(s) {
      alive(s, t, 1.35, 1.1);
      const p = s.p;
      // It has not moved. It turns its ear to the box, long after the fact.
      const listens = ease(t, 18.8, 19.1) * (1 - ease(t, 20.1, 20.4));
      s.spin(0.05 * points + 0.06 * raps + 0.05 * listens);
      p.head.rotation += 0.06 * listens;
      p.head.y += 0.9 * effort(speaks, t, "mossloth");
      for (const arm of [p.armL, p.armR]) {
        arm.rotation += -mix(0, 1.62, points);
        arm.x += 2 * points;
        arm.y -= 4 * points;
      }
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
      staticAt,
      reachesAt,
      peekAt: (t) =>
        ease(t, BEATS.peeks, BEATS.peeks + 0.35) +
        0.4 * ease(t, reply1, reply1 + 0.12),
      snapsAt: (t) =>
        t < 12.9
          ? []
          : [-48, 48].map((x) => ({ x: HUNG + x, y: RAFTER.foot + 150 })),
      eyesShow: (t) => t > BEATS.lampOut && t < BEATS.ember + 1,
      eyesAt,
    }),
});
