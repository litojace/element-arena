/** Where everyone stands in the first knock, and what they do. */
import type { CharacterId } from "@arena/shared";
import type { MoveStage } from "../../../../apps/client/src/animation/champion-moves";
import type { FigurePose } from "../../engine/figures";
import type { Placed, Stage } from "../../engine/stage";
import { mouthAt } from "../../engine/speech";
import { bump, ease, jolt, mix } from "../../engine/time";
import { RAFTER, TABLE } from "../../props/furniture";
import type { Mouth } from "../../engine/talking-heads";
import type { VoiceStyle } from "../../engine/voice-style";
import { BEATS, firstKnock } from "./first-knock";

const FEET = 612;
const [rap1, rap2] = BEATS.raps;
const [answer1, answer2] = BEATS.answers;

function placedAt(t: number): Placed[] {
  const dark = t >= BEATS.hidden;
  const shy = 2 * ease(t, BEATS.knock - 0.9, BEATS.knock - 0.1);
  return [
    dark
      ? {
          id: "voltkit",
          x: 702,
          y: RAFTER.foot + 1,
          depth: 578,
          hangs: true,
          before: false,
          shadow: false,
        }
      : {
          // On a stump behind the table, to see over the box.
          id: "voltkit",
          x: 603,
          y: TABLE.top - 30,
          depth: 578,
          before: false,
          shadow: false,
        },
    {
      id: "mossloth",
      x: 488,
      y: FEET,
      depth: FEET,
      before: true,
      shadow: true,
    },
    {
      id: "pyranda",
      x: dark ? 704 : 715 - shy,
      y: FEET,
      depth: FEET,
      wound: dark,
      before: true,
      shadow: true,
    },
  ];
}

/** Everyone breathes, each at their own pace, and never quite stands still. */
const alive = (s: MoveStage, t: number, pace: number, deep: number) => {
  const breath = Math.sin(t * pace);
  s.p.body.y += breath * 0.5 * deep;
  s.p.head.y += breath * 0.9 * deep;
  s.p.head.rotation += Math.sin(t * pace * 0.43 + 1) * 0.03 * deep;
  s.squash(1 - breath * 0.006 * deep, 1 + breath * 0.008 * deep);
};
/** Eyes shut for a moment at each of `at`. */
const blinks = (t: number, at: readonly number[], slow = 0.16) =>
  Math.max(0, ...at.map((b) => bump(t, b, b + slow)));

/** The mouth a speaker's lines give it at a moment, if any. */
type Speaks = (t: number, id: CharacterId) => Mouth | undefined;
/** How hard they are speaking, 0 to 1, for the body to follow: it swells and
 *  settles over a few frames where the mouth snaps. */
const effort = (speaks: Speaks, t: number, id: CharacterId) => {
  const around = [-0.1, -0.07, -0.035, 0, 0.035, 0.07, 0.1];
  return around.filter((d) => speaks(t + d, id)).length / around.length;
};

function voltkit(t: number, speaks: Speaks): FigurePose {
  const hanging = t >= BEATS.hidden;
  const waits = ease(t, 8.6, 10.6) * (t < BEATS.knock ? 1 : 0);
  const mouth = speaks(t, "voltkit");
  return {
    facing: "down",
    mood: "normal",
    mouth: mouth ?? (hanging || t >= BEATS.knock ? "eek" : "shut"),
    act(s) {
      alive(s, t, hanging ? 6.2 : 3.1, 1);
      const p = s.p;
      if (hanging) {
        // Stiff with fright: a fine tremble, arms flung wide, looking about.
        const shiver = Math.sin(t * 41) * 0.35;
        s.move(shiver, 0);
        const spread = 0.95 + Math.sin(t * 5.2) * 0.1;
        p.armL.rotation = spread;
        p.armR.rotation = -spread;
        p.head.rotation = Math.sin(t * 2.1) * 0.1;
        p.ears.rotation = Math.sin(t * 13) * 0.05;
        p.tail.rotation = 0.3 + Math.sin(t * 9) * 0.08;
        s.shut(blinks(t, [16.6, 18.9]));
        const cry = effort(speaks, t, "voltkit");
        s.squash(1 - cry * 0.03, 1 + cry * 0.05);
        return;
      }
      // Restless until it knocks: looks to whoever speaks, then at the box.
      const toPyranda = bump(t, 2.3, 5.6),
        toMossloth = bump(t, 6.3, 9.6);
      p.head.rotation += toPyranda * 0.09 - toMossloth * 0.09;
      p.head.y += 1.6 * waits;
      s.spin(toPyranda * 0.05 - toMossloth * 0.05);
      p.ears.rotation = Math.sin(t * 2.6) * 0.05 + waits * 0.1;
      p.tail.rotation = Math.sin(t * 4.4) * 0.16 * (1 - waits * 0.8);
      p.armL.rotation = 0.12 + waits * 0.24;
      p.armR.rotation = -0.12 - waits * 0.24;
      s.shut(blinks(t, [1.4, 4.3, 7.6, 11.6]));
      const start = jolt(t, BEATS.knock, 30, 7);
      s.move(0, -7 * Math.max(0, start));
      s.squash(1 - 0.06 * start, 1 + 0.09 * start);
    },
  };
}

function pyranda(t: number, speaks: Speaks): FigurePose {
  const wound = t >= BEATS.hidden;
  const talks = speaks(t, "pyranda");
  const fears = ease(t, 8.8, 10.7);
  return {
    facing: wound ? "down" : "left",
    mood: "normal",
    mouth: talks ?? (fears > 0.5 ? "eek" : "own"),
    only: wound ? ["earFar", "legL", "legR"] : undefined,
    act(s) {
      const p = s.p;
      if (wound) {
        // Only the ears show, and they shake.
        p.ears.rotation = Math.sin(t * 34) * 0.035 + Math.sin(t * 2.2) * 0.05;
        p.head.y = -1 + Math.sin(t * 34) * 0.25;
        return;
      }
      alive(s, t, 3.7, 0.9);
      // Leans in to ask, draws back from the answer.
      const asks = ease(t, 2, 2.9) * (1 - ease(t, 4.6, 6));
      const hears = ease(t, 8, 9.2);
      s.spin(-0.09 * asks + 0.07 * hears + 0.05 * fears);
      s.move(-1.5 * asks + 2 * hears, 0);
      p.head.rotation += -0.05 * asks + 0.05 * hears;
      p.head.y += 1.4 * fears;
      p.ears.rotation = 0.05 * Math.sin(t * 2) + 0.16 * fears;
      p.tail.rotation = Math.sin(t * 1.9) * 0.08 + 0.12 * fears;
      p.armL.rotation += 0.08 * asks;
      s.shut(blinks(t, [1.1, 5.1, 7.9, 9.7]));
      const start = jolt(t, BEATS.knock + 0.03, 32, 7);
      s.move(3 * Math.max(0, start), -6 * Math.max(0, start));
      s.squash(1 - 0.05 * start, 1 + 0.08 * start);
    },
  };
}

function mossloth(t: number, speaks: Speaks): FigurePose {
  const mouth = speaks(t, "mossloth");
  // Up to the side of the box, and down again after the raps.
  const raised = ease(t, 21.1, 21.7) * (1 - ease(t, 22.55, 23.2));
  // Draws back from the box, then strikes it on the beat.
  const drawn = Math.max(...[rap1, rap2].map((at) => bump(t, at - 0.27, at)));
  return {
    facing: "right",
    mood: "normal",
    mouth: mouth ?? "own",
    act(s) {
      alive(s, t, 1.35, 1.1);
      const p = s.p;
      // It has not moved. It turns its ear to the box, long after the fact.
      const listens = ease(t, 23.3, 23.7) * (1 - ease(t, 24.9, 25.6));
      s.spin(0.1 * raised - 0.03 * drawn + 0.05 * listens);
      s.move(4 * raised, 0);
      p.head.x -= 3 * raised;
      p.head.rotation += 0.06 * listens + 0.03 * bump(t, 6.6, 9);
      p.head.y += 0.9 * effort(speaks, t, "mossloth");
      for (const arm of [p.armL, p.armR]) {
        arm.rotation += -mix(0, 1.78, raised) - 0.34 * drawn;
        arm.x += 2.5 * raised - 7 * drawn;
        arm.y -= 5 * raised;
      }
      p.tail.rotation = Math.sin(t * 0.9) * 0.05;
      const nod = bump(t, 26.9, 27.7);
      p.head.y += 2 * nod;
      s.shut(blinks(t, [3.2, 9.2, 13.6, 15.6, 21.2, 24.8, 27.2], 0.42));
    },
  };
}

type Actor = (t: number, speaks: Speaks) => FigurePose;
const ACTORS: Partial<Record<CharacterId, Actor>> = {
  voltkit,
  pyranda,
  mossloth,
};
function actorOf(id: CharacterId): Actor {
  const actor = ACTORS[id];
  if (!actor) throw new Error(`First knock: nobody plays ${id}`);
  return actor;
}

/** The box: how far it has jumped, how it tips, and how its lid stands up. */
function boxAt(t: number) {
  const hits = [
    { at: BEATS.knock, k: 1 },
    { at: answer1, k: 0.55 },
    { at: answer2, k: 0.5 },
  ];
  let hop = 0,
    tip = 0,
    lid = 0;
  for (const { at, k } of hits) {
    hop += 5 * k * bump(t, at, at + 0.15);
    tip += 0.035 * k * jolt(t, at, 46, 10) * (t > at + 0.02 ? 1 : 0);
    lid +=
      4.5 * k * bump(t, at, at + 0.12) +
      1.6 * k * bump(t, at + 0.13, at + 0.22);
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
  ease(t, BEATS.ember, BEATS.ember + 1.5) *
  (1 + 0.05 * Math.sin(t * 3.1) + 0.03 * Math.sin(t * 7.7));
/** The static that holds Voltkit up lights them: it wavers, never flashes. */
const staticAt = (t: number) =>
  ease(t, 15.2, 16.4) *
  (0.9 + 0.07 * Math.sin(t * 6.1) + 0.05 * Math.sin(t * 10.3));
/** The eyes in the dark: from when, to when, and where each pair goes. */
function eyesAt(t: number, id: CharacterId) {
  const shown =
    ease(t, BEATS.lampOut + 0.06, BEATS.lampOut + 0.2) *
    (1 - ease(t, BEATS.ember + 0.2, BEATS.ember + 1));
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

export function stageFor(style: VoiceStyle): Stage {
  const script = firstKnock(style);
  const speaks: Speaks = (t, id) =>
    mouthAt(t, id, script.lines) ?? mouthAt(t, id, script.screams);
  return {
    script,
    boxNumber: 10,
    placedAt,
    poseAt: (t, id) => actorOf(id)(t, speaks),
    boxAt,
    lampAt,
    emberAt,
    staticAt,
    eyesShow: (t) => t > BEATS.lampOut && t < BEATS.ember + 1,
    eyesAt,
  };
}
