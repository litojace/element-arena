/** The slow fall, what the box does when it is down, and who comes running. */
import { movedTail } from "../../engine/tail-moves";
import { SLOTH_TIME_TAILS } from "./tails";
import type { CharacterId } from "@arena/shared";
import {
  alive,
  blinks,
  effort,
  onItsWay,
  seated,
  type Speaks,
} from "../../engine/acting";
import {
  atRest,
  both,
  FRONT,
  SIDE,
  strides,
  turning,
} from "../../engine/arm-poses";
import type { ArmPose } from "../../engine/arms";
import { HUGGED } from "../../engine/holding";
import { between } from "../../engine/skeleton";
import {
  gaitAt,
  pushesOf,
  runOver,
  skiddingLegs,
  type Gait,
} from "../../engine/gait";
import { legsBetween } from "../../engine/legs";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL, type BoxPose } from "../../engine/studio";
import { bump, clamp, ease, mix, startle, unsure } from "../../engine/time";
import { openWoods, type Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawSlowBubble } from "../../props/skills";
import { drawPuffs, PUFF_LASTS } from "../../props/step-dust";
import { paintSprig } from "../../props/sprig";
import { SLOTH, SLOTH_TIME } from "./sloth-time";
import { puddles } from "./road-things";
import { byPuddle, type ByPuddle } from "../../props/rain-puddle";
import { LANDING, MOSSLOTH_AT, PULLED_BACK, ROAD_Y } from "./the-road";
import { PAWS_ON_LID, pawsOnLid, type OffLid } from "./paws-on-lid";
import { falling } from "./box-views";
import type { BoxView } from "../../props/box-view";
import { drawFlyingShadow } from "../../props/flying-shadow";

const TALL = tallAt(ROAD_Y);
const MOSSLOTH = { x: MOSSLOTH_AT.then, y: ROAD_Y } as const;

/** Voltkit had to get up first: it skids in after Pyranda. */
const LATE = 0.14;
/** Whoever turns round shows its front on the way. */
const TURNS_S = 0.17;
/** How far they still have to run, 1 to 0, and how long that takes. */
const RUNS_S = SLOTH.here - SLOTH.gathers - LATE;
const comesBack = (t: number, late: number, takes = RUNS_S) =>
  1 - clamp((t - SLOTH.gathers - late) / takes);
/** Voltkit is out of breath when it gets there, and gets it back. */
const pantsAt = (t: number) => 1 - ease(t, SLOTH.here + 1, SLOTH.here + 3.6);
/** Pyranda after the knock: nothing is broken. */
const relievedAt = (t: number) => ease(t, SLOTH.relief, SLOTH.relief + 0.5);
/** Running, and slowing down over the last steps. */
const slowing = (left: number) => left * (0.3 + 0.7 * left);
/** Where Voltkit stands, behind the box: high enough to show its chest. */
const VOLTKIT = { x: LANDING.x + 16, y: ROAD_Y - 50, tall: 200 } as const;
/** They come back up the road's far side, behind Mossloth and the box. */
const FAR_SIDE = ROAD_Y - 36;
const BACK_FROM = { voltkit: 340, pyranda: 450 + PULLED_BACK } as const;
/** Pyranda goes on past the box, round its end, puts the bag down in front of
 *  its feet, turns round to the box and drops down by it. */
const PYRANDA_STOPS = LANDING.x - PULLED_BACK - 144;
/** It was off first; not before the lid has long been still again. */
const EARLY = 0.3;
const pyrandasLeft = (t: number) =>
  comesBack(t, -EARLY, SLOTH.pyrandaStops - SLOTH.gathers + EARLY);
const PUTS = { from: SLOTH.pyrandaStops - 0.08, to: SLOTH.pyrandaStops + 0.24 };
const TURNS = { from: PUTS.to + 0.04, to: PUTS.to + 0.04 + TURNS_S };
const KNEELS = { from: TURNS.from + 0.05, to: SLOTH.pyrandaStops + 0.77 };
function pyrandaAt(t: number) {
  const x = PYRANDA_STOPS + BACK_FROM.pyranda * slowing(pyrandasLeft(t)),
    y = roundTheEnd(x);
  return { x, y, tall: tallAt(y) };
}
/** Along the road's far side, and to this one round the box's end. */
const roundTheEnd = (x: number) =>
  mix(ROAD_Y + 4, FAR_SIDE, ease((x - PYRANDA_STOPS) / 190, 0, 1));
/** Quick steps, shorter and shorter, until it stands there. */
const PYRANDAS_WAY = runOver({
  ...{ from: PYRANDA_STOPS + BACK_FROM.pyranda + 200, to: PYRANDA_STOPS },
  ...{ size: TALL / RIG_TALL, step: 27, reach: 7, rises: 2.6, stops: true },
  ground: roundTheEnd,
});
const pyrandasGait = (t: number) => {
  const { x, y, tall } = pyrandaAt(t);
  return gaitAt(PYRANDAS_WAY, { x, y, size: tall / RIG_TALL }, "left");
};
/** How far he has pulled the box back, and himself with it. */
const pulledBack = (t: number) => PULLED_BACK * ease(t, ...SLOTH.pulls);
const voltkitsX = (t: number) =>
  VOLTKIT.x + BACK_FROM.voltkit * slowing(comesBack(t, LATE)) - pulledBack(t);
/** The last of its way it slides, heels ahead of it. */
const SKIDS_FROM = VOLTKIT.x + 62;
const skids = (t: number) =>
  ease((SKIDS_FROM - voltkitsX(t)) / 14, 0, 1) *
  (comesBack(t, LATE) > 0 ? 1 : 0);
const VOLTKITS_WAY = runOver({
  ...{ from: VOLTKIT.x + BACK_FROM.voltkit + 200, to: SKIDS_FROM - 60 },
  ...{ size: VOLTKIT.tall / RIG_TALL, step: 27, reach: 7.6, rises: 3 },
});
function voltkitsGait(t: number): Gait {
  const at = { x: voltkitsX(t), y: VOLTKIT.y, size: VOLTKIT.tall / RIG_TALL },
    gait = gaitAt(VOLTKITS_WAY, at, "left"),
    k = skids(t);
  if (!k) return gait;
  return {
    ...gait,
    rise: gait.rise * (1 - k),
    swing: gait.swing * (1 - k),
    legs: legsBetween(gait.legs, skiddingLegs("left"), k),
  };
}
/** The bag comes along in both arms, and is put down before it turns. */
function bagOf(t: number): Placed["holds"] {
  const at = pyrandaAt(t),
    down = ease(t, PUTS.from, PUTS.to);
  return {
    ...{ what: "chestnuts", ...HUGGED.side, squeezed: 0.05 * (1 - down) },
    ...(down < 1 && { hugged: true }),
    ...(down > 0 && { rests: { x: at.x - 40, y: at.y - 6, down } }),
  };
}
const VOLTKITS_TAIL = SLOTH_TIME_TAILS.voltkit(SLOTH.gathers + 0.5),
  PYRANDAS_TAIL = SLOTH_TIME_TAILS.pyranda(PUTS.from, KNEELS.from);
/** His steps swing it; at the end he is proud. */
const voltkitsSway = (t: number) =>
  comesBack(t, LATE) > 0
    ? 9 * voltkitsGait(t).swing
    : mix(5 * Math.sin(t * 2), 9 * Math.sin(t * 4), boasts(t));
const here = (t: number) => t >= SLOTH.gathers - EARLY;
/** In on the two at the box Mossloth is past the picture's edge; in on Voltkit
 *  both others are out of it whole. */
const inOn = (t: number, id: CharacterId) =>
  t < SLOTH.toPyranda ||
  id === "voltkit" ||
  (id === "pyranda" && t < SLOTH.toVoltkit);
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
          x: voltkitsX(t),
          shadow: true,
          ...(comesBack(t, LATE) > 0 && {
            legs: voltkitsGait(t).legs,
            rise: voltkitsGait(t).rise,
            skids: skids(t) > 0,
          }),
          arms: voltkitsArms(t),
          tail: movedTail(VOLTKITS_TAIL, t, {
            sway: voltkitsSway,
            cuts: SLOTH_TIME.cuts,
          }),
        },
        {
          id: "pyranda",
          ...pyrandaAt(t),
          shadow: true,
          ...(t < TURNS.from && {
            legs: pyrandasGait(t).legs,
            rise: pyrandasGait(t).rise,
          }),
          sits: sitsDown(t),
          holds: bagOf(t),
          arms: pyrandasArms(t),
          tail: movedTail(PYRANDAS_TAIL, t, {
            sway: (then) =>
              then < TURNS.from
                ? 9 * pyrandasGait(then).swing
                : 5 * Math.sin(then * 2.2),
            cuts: SLOTH_TIME.cuts,
            stands: pyrandaAt,
          }),
        },
      ] as const)
    : []),
];

/** How far Mossloth's arms are up at the box, as if time were its own. */
const raised = (t: number) =>
  ease(t, SLOTH.raises, SLOTH.raises + 0.75) *
  (1 - ease(t, SLOTH.lands - 0.1, SLOTH.lands + 0.9));
const HOLDS_BACK = both(SIDE.farReaches, SIDE.reaches);
const slowArms = (t: number) =>
  turning(atRest("mossloth", { fromUs: false }), HOLDS_BACK, raised(t));

/** Pyranda's paws, out toward the box: they hang there, and dare not touch it. */
const OVER_IT = both({ upper: 73, fore: 86 }, { upper: 60, fore: 91 });
/** Kneeling, it leans in to ask; one knock, and it is back; and then it sits. */
const asksIt = (t: number) =>
  ease(t, KNEELS.to - 0.1, KNEELS.to + 0.3) *
  (1 - ease(t, SLOTH.knock, SLOTH.knock + 0.12));
const sitsDown = (t: number) => ease(t, KNEELS.from, KNEELS.to);
function pyrandasArms(t: number): ArmPose[] | undefined {
  // (With the bag in them they go round it: every-arm.ts.)
  if (t < PUTS.to) return undefined;
  if (t < TURNS.from) return atRest("pyranda", { fromUs: false });
  if (t < TURNS.to) return both(FRONT.hangs);
  const lap = atRest("pyranda", { fromUs: false, sits: sitsDown(t) }),
    out = OVER_IT.map((it, i) => moved(it, 3 * unsure(t, 2 * i)));
  return turning(lap, out, asksIt(t));
}
const moved = ({ bones, ...it }: ArmPose, by: number): ArmPose => ({
  ...it,
  ...(bones && { bones: { upper: bones.upper + by, fore: bones.fore + by } }),
});
/** Voltkit runs, and thrusts both ahead as it slides; then its paws go to its
 *  hips, elbows out. */
const boasts = (t: number) => ease(t, SLOTH.boasts - 0.3, SLOTH.boasts + 0.1);
const voltkitsArms = (t: number): ArmPose[] =>
  comesBack(t, LATE) > 0
    ? turning(
        strides("voltkit", voltkitsGait(t).swing),
        both(SIDE.points, SIDE.ahead),
        skids(t),
      )
    : holdsIt(t) > 0
      ? pullsIt(t)
      : both(between(FRONT.hangs, FRONT.hip, boasts(t)));
/** Both paws on its lid, from when he is there; and off it once he sees that it
 *  is whole. */
const LETS_GO = [SLOTH.toPyranda + 0.25, SLOTH.toPyranda + 0.6] as const;
const holdsIt = (t: number) => 1 - ease(t, ...LETS_GO);
function pullsIt(t: number): ArmPose[] {
  const { x, y, view } = boxAt(t),
    off: OffLid = { to: FRONT.hangs, much: 1 - holdsIt(t) };
  return pawsOnLid({ x, y }, view, PAWS_ON_LID.table)(off, off);
}

function voltkit(t: number, speaks: Speaks): Acting {
  const running = comesBack(t, LATE);
  if (running > 0)
    return {
      facing: "left",
      mouth: "agape",
      act(s) {
        // Its last steps are a skid: heels down, leaning back.
        const slides = skids(t),
          gait = voltkitsGait(t);
        onItsWay(s, gait);
        s.spin(-0.12 * (1 - slides) + 0.16 * slides * ease(running, 0, 0.12));
      },
    };
  const says = effort(speaks, t, "voltkit"),
    pants = pantsAt(t),
    proud = boasts(t);
  return {
    facing: "down",
    mouth:
      speaks(t, "voltkit") ??
      (t < SLOTH.here + 2 ? "small" : t < SLOTH.knock ? "shut" : "own"),
    act(s) {
      alive(s, t, (at) => mix(3, 9, pantsAt(at)), 1 + 0.6 * pants);
      // Chest out. (Its paws: voltkitsArms.)
      s.squash(1 + 0.03 * proud, 1 + (0.03 + 0.02 * says) * proud);
      s.p.head.y -= 2 * proud;
      s.p.head.rotation +=
        0.09 * bump(t, SLOTH.here, SLOTH.knock) * (1 - proud);
      const start = startle(t, SLOTH.knock);
      s.move(0, -5 * Math.max(0, start));
      s.spin(-0.11 * bump(t, SLOTH.pulls[0] - 0.05, SLOTH.pulls[1] + 0.03));
      s.shut(blinks(t, [7.6, 9.7, 11.9]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const comes = pyrandasLeft(t),
    bends = ease(t, PUTS.from, PUTS.to) * (1 - ease(t, PUTS.to, TURNS.to)),
    relief = relievedAt(t);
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
      if (comes > 0) {
        onItsWay(s, pyrandasGait(t));
        s.spin(-0.12 * Math.min(1, 7 * comes));
      } else {
        seated(s, "pyranda", sitsDown(t));
        alive(
          s,
          t,
          (at) => mix(6, 2.6, relievedAt(at)),
          1 + 0.5 * bump(t, 11.6, 12.8),
        );
      }
      // Down to the ground with the bag, and up again.
      s.squash(1 + 0.05 * bends, 1 - 0.1 * bends);
      if (t < TURNS.from) s.spin(-0.24 * bends);
      // All of it leans in to ask, ears up; and back from the knock.
      s.spin(
        0.09 * asksIt(t) - 0.08 * bump(t, SLOTH.knock, SLOTH.relief + 0.3),
      );
      // One look for each question.
      const { asks } = SLOTH;
      s.p.head.rotation +=
        0.08 * bump(t, asks, asks + 0.95) -
        0.08 * bump(t, asks + 1, asks + 2.2) +
        0.1 * bump(t, asks + 2.3, asks + 3.5) +
        0.08 * relief;
      s.p.head.y += 2 * relief;
      s.p.ears.rotation = mix(0.1, 0.14, relief) - 0.2 * asksIt(t);
      const start = startle(t, SLOTH.knock + 0.03);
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
    s.p.head.rotation -= 0.1 * raised(t);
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
function boxAt(
  t: number,
): BoxPose & { x: number; y: number; view: BoxView; depth?: number } {
  const still = { hop: 0, tip: 0, lid: 0 };
  if (t < SLOTH.bubble) {
    const arrives = clamp(t / SLOTH.bubble);
    const at = {
      x: mix(CAUGHT.x + 190, CAUGHT.x, arrives),
      y: mix(300, CAUGHT.y, arrives ** 1.5),
    };
    return {
      ...still,
      ...at,
      view: falling(at, arrives, 0),
      depth: IN_THE_AIR,
      turn: mix(1.9, 0.42, arrives),
    };
  }
  const k = clamp((t - SLOTH.bubble) / (SLOTH.lands - SLOTH.bubble)),
    settles = ease(k, 0, 1);
  const board = boardAt(t);
  const at = {
    x: mix(CAUGHT.x, LANDING.x, settles) - pulledBack(t),
    y: mix(CAUGHT.y, LANDING.y, mix(k, settles, 0.5)),
  };
  return {
    ...still,
    ...at,
    view: falling(at, 1, settles),
    depth: k < 1 ? IN_THE_AIR : LANDING.y,
    turn: 0.42 * (1 - ease(k, 0.1, 0.95)) + 0.03 * Math.sin(t * 2) * (1 - k),
    lid: lidAt(t),
    side: board > 0.01 ? board : 0,
  };
}

/** As it stands on the road. */
const ON_ROAD = falling(LANDING, 1, 1);

/** A puff at its heels every so often while it slides, left behind. */
function slideDust(t: number) {
  const EVERY = 0.05;
  return Array.from(
    { length: Math.ceil(PUFF_LASTS / EVERY) },
    (_, i) => (Math.floor(t / EVERY) - i) * EVERY,
  )
    .filter((at) => skids(at) > 0.5)
    .map((at) => ({ x: voltkitsX(at) - 14, y: VOLTKIT.y + 2, age: t - at }));
}
/** And the box's own, from under its end while it is pulled. */
const dragDust = (t: number) =>
  [0.08, 0.16, 0.24, 0.32]
    .map((after) => SLOTH.pulls[0] + after)
    .filter((at) => t >= at)
    .map((at) => ({ x: boxAt(at).x + 54, y: LANDING.y + 2, age: t - at }));
/** A bit of green on its way from the lid's edge to the moss. */
const SLIPS = { from: SLOTH.lands + 0.1, to: SLOTH.lands + 0.82 } as const;

/** The box where it was put down, for the puddle before it. */
const boxByPuddle = (t: number): ByPuddle => ({
  ...LANDING,
  x: boxAt(t).x,
  colors: [{ color: "#8d7763", up: 24, wide: 40, high: 42 }],
});

export const slothTimeFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const sprig = await paintSprig();
    const { c } = studio;
    /** What their feet raise, and what Voltkit's slide does. */
    const dust = (t: number) => [
      ...pushesOf(PYRANDAS_WAY, t, PUFF_LASTS, (at) =>
        here(at) ? pyrandaAt(at).x : undefined,
      ),
      ...pushesOf(VOLTKITS_WAY, t, PUFF_LASTS, (at) =>
        here(at) && !skids(at) ? voltkitsX(at) : undefined,
      ).map((it) => ({ ...it, y: VOLTKIT.y })),
      ...slideDust(t),
      ...dragDust(t),
    ];
    const things = (t: number): Thing[] => {
      const box = boxAt(t);
      const out: Thing[] = [
        // (The sun has been at them.)
        puddles(c, 0.62, [
          ...placedAt(t).map(byPuddle),
          ...(t < SLOTH.lands ? [] : [boxByPuddle(t)]),
        ]),
        { y: FAR_SIDE - 20, draw: () => drawPuffs(c, dust(t)) },
        {
          y: t < SLOTH.lands ? IN_THE_AIR - 1 : LANDING.y - 0.5,
          draw: () =>
            drawFlyingShadow(studio, box, { y: LANDING.y, view: ON_ROAD }),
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
              mix(LANDING.x + 40, moss.x, k),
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
