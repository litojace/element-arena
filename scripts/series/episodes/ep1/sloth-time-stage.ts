/** The slow fall, what the box does when it is down, and who comes running. */
import type { CharacterId } from "@arena/shared";
import {
  alive,
  blinks,
  effort,
  seated,
  stride,
  type Speaks,
} from "../../engine/acting";
import type { ArmPose } from "../../engine/arms";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import type { BoxPose } from "../../engine/studio";
import { bump, clamp, ease, jolt, mix } from "../../engine/time";
import { openWoods, type Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawSlowBubble } from "../../props/skills";
import { paintSprig } from "../../props/sprig";
import { SLOTH } from "./sloth-time";
import { LANDING, MOSSLOTH_AT, ROAD_Y } from "./the-road";

const TALL = tallAt(ROAD_Y);
const MOSSLOTH = { x: MOSSLOTH_AT.then, y: ROAD_Y } as const;

/** Voltkit had to get up first: it skids in after Pyranda. */
const LATE = 0.3;
/** Whoever turns round shows its front on the way. */
const TURNS_S = 0.17;
/** How far they still have to run, 1 to 0. */
const comesBack = (t: number, late: number) =>
  1 - clamp((t - SLOTH.gathers - late) / (SLOTH.here - SLOTH.gathers - LATE));
/** Running, and slowing down over the last steps. */
const slowing = (left: number) => left * (0.55 + 0.45 * left);
/** Where Voltkit stands, behind the box: high enough to show its chest. */
const VOLTKIT = { x: LANDING.x + 16, y: ROAD_Y - 50, tall: 200 } as const;
/** They come back up the road's far side, behind Mossloth and the box. */
const FAR_SIDE = ROAD_Y - 36;
const BACK_FROM = { voltkit: 340, pyranda: 450 } as const;
/** Pyranda goes on past the box, round its end, puts the bag down in front of
 *  its feet, turns round to the box and drops down by it. */
const PYRANDA_STOPS = LANDING.x - 144;
/** It was off first. */
const EARLY = 0.32;
const PUTS = { from: SLOTH.here - LATE - EARLY - 0.1, to: SLOTH.here - 0.36 };
const TURNS = { from: PUTS.to + 0.04, to: PUTS.to + 0.04 + TURNS_S };
const KNEELS = { from: TURNS.from + 0.05, to: SLOTH.here + 0.32 };
function pyrandaAt(t: number) {
  const x = PYRANDA_STOPS + BACK_FROM.pyranda * slowing(comesBack(t, -EARLY));
  const round = 1 - clamp((x - PYRANDA_STOPS) / 50);
  const y = mix(FAR_SIDE, ROAD_Y + 4, ease(round, 0, 1));
  return { x, y, tall: tallAt(y) };
}
/** The bag comes along in both arms, and is put down before it turns. */
function bagOf(t: number): Placed["holds"] {
  const at = pyrandaAt(t),
    down = ease(t, PUTS.from, PUTS.to);
  return {
    ...{ what: "chestnuts", x: 6, y: 7.5, squeezed: 0.05 * (1 - down) },
    ...(down < 1 && { hugged: true }),
    ...(down > 0 && { rests: { x: at.x - 40, y: at.y - 6, down } }),
  };
}
const here = (t: number) => t >= SLOTH.gathers - EARLY;
/** Whom the picture is in on, once it is: the others are out of it whole. */
const inOn = (t: number, id: CharacterId) =>
  t < SLOTH.toPyranda || id === (t < SLOTH.toVoltkit ? "pyranda" : "voltkit");
const placedAt = (t: number) => allAt(t).filter((p) => inOn(t, p.id));
const allAt = (t: number): Placed[] => [
  {
    id: "mossloth",
    ...MOSSLOTH,
    tall: TALL,
    shadow: true,
    arms: slowArms(t),
  },
  ...(here(t)
    ? ([
        {
          id: "voltkit",
          ...VOLTKIT,
          x: VOLTKIT.x + BACK_FROM.voltkit * slowing(comesBack(t, LATE)),
          shadow: true,
          arms: onHips(t),
        },
        {
          id: "pyranda",
          ...pyrandaAt(t),
          shadow: true,
          sits: ease(t, KNEELS.from, KNEELS.to),
          holds: bagOf(t),
          arms: overIt(t),
        },
      ] as const)
    : []),
];

/** Mossloth's arms, both, as if time were its own. */
function slowArms(t: number): ArmPose[] {
  const up =
    ease(t, SLOTH.raises, SLOTH.raises + 0.75) *
    (1 - ease(t, SLOTH.lands - 0.1, SLOTH.lands + 0.9));
  return [
    { arm: "armL", paw: { turn: mix(0.42, 1.36, up) }, elbow: 1 },
    { arm: "armR", paw: { turn: mix(0.1, 1.02, up) }, elbow: 1 },
  ];
}
/** Kneeling, Pyranda's paws come up beside the lid and dare not touch it:
 *  they shake, and go home when it answers. */
function overIt(t: number): ArmPose[] {
  if (t < TURNS.from) return [];
  if (t < TURNS.to)
    return [
      { arm: "armL", paw: { turn: 0.1 }, elbow: 1 },
      { arm: "armR", paw: { turn: -0.1 }, elbow: -1 },
    ];
  const up =
    ease(t, KNEELS.to - 0.1, KNEELS.to + 0.3) *
    (1 - ease(t, SLOTH.relief, SLOTH.relief + 0.4));
  const shakes = (seed: number) => 0.05 * Math.sin(t * 21 + seed) * up;
  return [
    { arm: "armL", paw: { turn: mix(0.5, 1.6, up) + shakes(0) }, elbow: 1 },
    {
      ...({ arm: "armR", layer: "over", elbow: 1 } as const),
      paw: { turn: mix(0.5, 1.45, up) + shakes(2) },
    },
  ];
}
/** Voltkit's paws go to its hips, elbows out. */
const boasts = (t: number) => ease(t, SLOTH.boasts - 0.3, SLOTH.boasts + 0.1);
function onHips(t: number): ArmPose[] {
  if (comesBack(t, LATE) > 0) return [];
  const proud = boasts(t);
  return ([-1, 1] as const).map((side) => ({
    arm: side < 0 ? "armL" : "armR",
    paw: { on: { x: side * mix(15, 11.5, proud), y: mix(-10, -14.5, proud) } },
    elbow: side < 0 ? 1 : -1,
  }));
}

function voltkit(t: number, speaks: Speaks): Acting {
  const running = comesBack(t, LATE);
  if (running > 0)
    return {
      facing: "left",
      mouth: "agape",
      act(s) {
        // Its last steps are a skid: heels down, leaning back.
        const skids = 1 - ease(running, 0.12, 0.34);
        stride(s, t, 6, (0.2 + 0.6 * running) * (1 - skids));
        s.p.legL.rotation -= 0.4 * skids;
        s.p.legR.rotation -= 0.25 * skids;
        s.spin(0.12 * running * (1 - skids) - 0.13 * skids);
        s.p.tail.rotation = 0.2 + 0.14 * Math.sin(t * 9);
      },
    };
  const says = effort(speaks, t, "voltkit"),
    pants = 1 - ease(t, SLOTH.here + 1, SLOTH.here + 3.6),
    proud = boasts(t);
  return {
    facing: "down",
    mouth:
      speaks(t, "voltkit") ??
      (t < SLOTH.here + 2 ? "small" : t < SLOTH.knock ? "shut" : "own"),
    act(s) {
      alive(s, t, mix(3, 9, pants), 1 + 0.6 * pants);
      // Chest out. (Its paws: onHips.)
      s.squash(1 + 0.03 * proud, 1 + (0.03 + 0.02 * says) * proud);
      s.p.head.y -= 2 * proud;
      s.p.head.rotation +=
        0.09 * bump(t, SLOTH.here, SLOTH.knock) * (1 - proud);
      s.p.tail.rotation = Math.sin(t * (2 + 3 * proud)) * 0.14;
      const start = jolt(t, SLOTH.knock, 30, 7);
      s.move(0, -5 * Math.max(0, start));
      s.shut(blinks(t, [7.6, 9.7, 11.9]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const comes = comesBack(t, -EARLY),
    bends = ease(t, PUTS.from, PUTS.to) * (1 - ease(t, PUTS.to, TURNS.to)),
    relief = ease(t, SLOTH.relief, SLOTH.relief + 0.5);
  return {
    facing: t < TURNS.from ? "left" : t < TURNS.to ? "down" : "right",
    mouth:
      speaks(t, "pyranda") ??
      (t < SLOTH.asks
        ? "agape"
        : t >= SLOTH.knock && t < SLOTH.relief
          ? "eek"
          : "own"),
    act(s) {
      if (comes > 0) stride(s, t, 5.4, 0.15 + 0.63 * comes);
      else {
        seated(s, "pyranda", ease(t, KNEELS.from, KNEELS.to));
        alive(s, t, mix(6, 2.6, relief), 1 + 0.5 * bump(t, 11.6, 12.8));
      }
      // Down to the ground with the bag, and up again.
      s.squash(1 + 0.05 * bends, 1 - 0.1 * bends);
      if (t < TURNS.from) s.spin(-0.24 * bends);
      // One look for each question.
      const { asks } = SLOTH;
      s.p.head.rotation +=
        0.08 * bump(t, asks, asks + 0.95) -
        0.08 * bump(t, asks + 1, asks + 2.2) +
        0.1 * bump(t, asks + 2.3, asks + 3.5) +
        0.08 * relief;
      s.p.head.y += 2 * relief;
      s.p.ears.rotation = 0.1 * (1 - relief) + 0.14 * relief;
      s.p.tail.rotation = Math.sin(t * 2.2) * 0.08;
      const start = jolt(t, SLOTH.knock + 0.03, 32, 7);
      s.move(-2 * Math.max(0, start), -5 * Math.max(0, start));
      s.shut(blinks(t, [8.1, 10.6, 13.9]));
    },
  };
}
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  act(s) {
    alive(s, t, 1.3, 1.1);
    // Not a hair of its face moves. (Its arms: slowArms.)
    const up =
      ease(t, SLOTH.raises, SLOTH.raises + 0.75) *
      (1 - ease(t, SLOTH.lands - 0.1, SLOTH.lands + 0.9));
    s.p.head.rotation -= 0.1 * up;
    s.shut(blinks(t, [2.4, 5, 8.4, 11.9, 14.4], 0.42));
  },
});

/** The top of its arc in this shot, over Mossloth. */
const CAUGHT = { x: MOSSLOTH.x - 26, y: 446 } as const;
/** Down so softly that only its lid jumps: up, and shut. */
const lidAt = (t: number) =>
  t < SLOTH.lands
    ? 0
    : 17 *
        Math.sin(
          Math.PI * clamp((t - SLOTH.lands) / (SLOTH.shuts - SLOTH.lands)),
        ) +
      2 * bump(t, SLOTH.shuts, SLOTH.shuts + 0.12);
/** One knock, and that board flies out and shivers home. The lid is still. */
const boardAt = (t: number) =>
  t < SLOTH.knock
    ? 0
    : ease(t, SLOTH.knock, SLOTH.knock + 0.06) *
      Math.exp(-Math.max(0, t - SLOTH.knock - 0.1) * 7) *
      (0.72 + 0.28 * Math.cos((t - SLOTH.knock - 0.06) * 38));
/** Until it lands, the box is behind whoever stands on the road. */
const IN_THE_AIR = 1;
function boxAt(t: number): BoxPose & { x: number; y: number; depth?: number } {
  const still = { hop: 0, tip: 0, lid: 0 };
  if (t < SLOTH.bubble) {
    const arrives = clamp(t / SLOTH.bubble);
    return {
      ...still,
      x: mix(CAUGHT.x + 190, CAUGHT.x, arrives),
      y: mix(300, CAUGHT.y, arrives ** 1.5),
      depth: IN_THE_AIR,
      turn: mix(1.9, 0.42, arrives),
    };
  }
  const k = clamp((t - SLOTH.bubble) / (SLOTH.lands - SLOTH.bubble)),
    settles = ease(k, 0, 1);
  const board = boardAt(t);
  return {
    ...still,
    x: mix(CAUGHT.x, LANDING.x, settles),
    y: mix(CAUGHT.y, LANDING.y, mix(k, settles, 0.5)),
    depth: k < 1 ? IN_THE_AIR : LANDING.y,
    turn: 0.42 * (1 - ease(k, 0.1, 0.95)) + 0.03 * Math.sin(t * 2) * (1 - k),
    lid: lidAt(t),
    side: board > 0.01 ? board : 0,
  };
}

/** A bit of green on its way from the lid's edge to the moss. */
const SLIPS = { from: SLOTH.lands + 0.1, to: SLOTH.lands + 0.82 } as const;

export const slothTimeFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const sprig = await paintSprig();
    const { c } = studio;
    const things = (t: number): Thing[] => {
      const box = boxAt(t);
      // In the air its shadow waits for it on the road.
      const near = clamp((box.y - 420) / (LANDING.y - 420));
      const out: Thing[] = [
        {
          y: t < SLOTH.lands ? IN_THE_AIR - 1 : LANDING.y - 0.5,
          draw: () =>
            studio.boxShadow(box.x, LANDING.y, 0.34 * near, 74 - 16 * near),
        },
      ];
      if (t < SLOTH.lands + 0.02) {
        // Round the box, and nothing comes between them.
        const bubble = { x: box.x, y: box.y - 34, round: 86 } as const;
        out.push({
          y: IN_THE_AIR + 0.1,
          is: {
            who: "the bubble",
            x: bubble.x,
            half: bubble.round,
            round: "the box",
          },
          draw: () =>
            drawSlowBubble(
              c,
              t,
              bubble.x,
              bubble.y,
              bubble.round,
              0.35 + 0.65 * ease(t, SLOTH.bubble - 0.15, SLOTH.bubble + 0.2),
              ease(t, SLOTH.bubble - 0.15, SLOTH.bubble) *
                (1 - ease(t, SLOTH.lands - 0.22, SLOTH.lands + 0.02)),
            ),
        });
      }
      if (t > SLIPS.from && t < SLIPS.to)
        out.push({
          y: LANDING.y - 0.2,
          draw() {
            const k = ease(t, SLIPS.from, SLIPS.to);
            const moss = sprig.where(
              studio,
              { id: "mossloth", ...MOSSLOTH, tall: TALL },
              "right",
            );
            c.save();
            c.translate(
              mix(LANDING.x + 20, moss.x, k),
              mix(LANDING.y - 70, moss.y, k) - 24 * Math.sin(Math.PI * k),
            );
            c.rotate(mix(1.1, moss.turn, k));
            sprig.alone(c, 1);
            c.restore();
          },
        });
      return out;
    };
    return openWoods(studio, script, {
      boxNumber: () => 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt,
      things,
      sprigAt: (t) => ({
        who: "mossloth",
        view: "right",
        shown: ease(t, SLIPS.to - 0.07, SLIPS.to + 0.05),
      }),
      lightAt: () => ({ night: [1, 0.975, 0.92], lights: [] }),
    });
  },
});
