/** The morning after: who shakes whom, and whose paws are clean. */
import { alive, asleep, blinks, effort, seated } from "../../engine/acting";
import type { Speaks } from "../../engine/acting";
import {
  ALL_PARTS,
  ARMLESS,
  LEFT_AWAY,
  RIGHT_AWAY,
} from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { SceneFilm } from "../../engine/stage";
import { bump, ease, mix } from "../../engine/time";
import { openWoods } from "../../places/woods";
import { drawDrool } from "../../props/drool";
import { drawGlint } from "../../props/glint";
import type { Reach } from "../../props/reach";
import { MORNING, morningCast, morningThings, SITS } from "./morning";
import { NINE } from "./nine";
import { stumpBy } from "./road-things";
import { CAMP } from "./the-road";

type Deep = Reach & { depth: number };
const ARM = 1.15;
const together = (t: number) => t >= NINE.all;

const { voltkit: V, pyranda: P, mossloth: M } = SITS;
/** While it shakes Voltkit awake it leaves room for that one's nose. */
const apart = (t: number) => (together(t) ? 0 : 17);
const pyrandaX = (t: number) => P.x + apart(t);
const placedAt = (t: number) => morningCast(apart(t));

/** Pyranda shakes, asks, and shakes again. */
const shaking = (t: number) =>
  Math.max(bump(t, 0.15, 1), bump(t, 3.35, 4.1)) * Math.sin(t * 25);
function shakingArms(t: number): Deep[] {
  const home = ease(t, NINE.wakes, NINE.wakes + 0.5);
  if (home >= 1) return [];
  const pulls = 5 * shaking(t),
    x = pyrandaX(t);
  return ([0, 1] as const).map((near) => ({
    who: "pyranda",
    arm: {
      from: { x: x - 20, y: P.y - 46 + 4 * near },
      bend: { x: x - 62 + 20 * home, y: P.y - 26 - 10 * (1 - near) },
      to: {
        x: mix(V.x + (near ? 24 : 40), x - 34, home) + pulls,
        y: V.y - 38 + (near ? 6 : -3),
      },
    },
    turn: -1.35,
    size: ARM,
    depth: near ? P.y + 1 : V.y - 0.5,
  }));
}
/** The corner of a sleeping mouth. */
const DROOLS = { x: V.x + 57, y: V.y - 53 } as const;
/** Its mitt goes round and round on the eye that is not open yet. */
const rubs = (t: number) =>
  ease(t, NINE.rubs - 0.1, NINE.rubs + 0.15) *
  (1 - ease(t, NINE.answers - 0.3, NINE.answers));
function rubbingArm(t: number): Deep[] {
  const up = rubs(t);
  if (up < 0.02) return [];
  return [
    {
      who: "voltkit",
      arm: {
        from: { x: V.x + 4, y: V.y - 52 },
        bend: { x: V.x + 34, y: V.y - 44 },
        to: {
          x: V.x + 22 + 10 * up + 4 * Math.cos(t * 19) * up,
          y: V.y - 50 - 50 * up + 4 * Math.sin(t * 19) * up,
        },
      },
      turn: 0.1,
      size: ARM,
      depth: V.y + 1,
    },
  ];
}

/** How far each pair of paws is held up to be looked at. */
const shown = (t: number, from: number, to: number) =>
  ease(t, from, from + 0.22) * (1 - ease(t, to, to + 0.3));
const ownUp = (t: number) => shown(t, NINE.own, NINE.pyrandas - 0.1);
const pyrandasUp = (t: number) => shown(t, NINE.pyrandas, NINE.sinks);
const mosslothsUp = (t: number) => shown(t, NINE.mossloths, NINE.sinks);
/** Both paws up, their clean palms to whoever looks. */
const pawsUp = (
  who: "voltkit" | "pyranda",
  at: { x: number; y: number },
  up: number,
): Deep[] =>
  ([-1, 1] as const).map((side) => ({
    who,
    arm: {
      from: { x: at.x + side * 18, y: at.y - 50 },
      bend: { x: at.x + side * 62, y: at.y - 34 },
      to: { x: at.x + side * (38 + 24 * up), y: at.y - 44 - 32 * up },
    },
    turn: side * 0.2,
    size: ARM,
    depth: M.y + 1,
  }));
const otherUp = (t: number) => shown(t, NINE.mossloths + 0.35, NINE.sinks);
const slowArm = (x: number, y: number, near: 0 | 1): Deep => ({
  who: "mossloth",
  arm: {
    from: { x: M.x - 6 + 10 * near, y: M.y - 50 },
    bend: { x: x - 8, y: M.y - 26 },
    to: { x, y },
  },
  turn: 0.1,
  size: 1.25,
  depth: M.y + 1 + near,
});
/** Voltkit's mitt goes to whichever paw is next, and lifts it. */
function pawsAt(t: number): Deep[] {
  const out: Deep[] = [];
  const own = ownUp(t),
    theirs = pyrandasUp(t),
    slow = mosslothsUp(t);
  if (own > 0.02) out.push(...pawsUp("voltkit", V, own));
  if (theirs > 0.02) {
    const [left, right] = pawsUp("pyranda", P, theirs);
    out.push(left, right, {
      who: "voltkit",
      arm: {
        from: { x: V.x + 18, y: V.y - 50 },
        bend: { x: V.x + 48, y: V.y - 34 },
        to: {
          x: mix(V.x + 34, left.arm.to.x - 9, theirs),
          y: left.arm.to.y + 9,
        },
      },
      turn: 1.1,
      size: ARM,
      depth: M.y + 2,
    });
  }
  if (slow > 0.02) {
    const paw = { x: M.x + 32 + 14 * slow, y: M.y - 40 - 26 * slow };
    out.push(
      // The other comes up by itself, in its own time.
      slowArm(paw.x - 34, paw.y - 4 + 34 * (1 - otherUp(t)), 0),
      slowArm(paw.x, paw.y, 1),
      {
        who: "voltkit",
        arm: {
          from: { x: V.x - 18, y: V.y - 50 },
          bend: { x: V.x - 44, y: V.y - 32 },
          to: { x: mix(V.x - 34, paw.x + 9, slow), y: paw.y + 10 },
        },
        turn: -1.1,
        size: ARM,
        depth: M.y + 3,
      },
    );
  }
  return out;
}
/** Not a grain of chalk on any of the six. */
function drawGlints(c: CanvasRenderingContext2D, t: number) {
  const spots = [
    { from: NINE.own + 0.25, x: V.x - 62, y: V.y - 88 },
    { from: NINE.own + 0.35, x: V.x + 62, y: V.y - 88 },
    { from: NINE.pyrandas + 0.3, x: P.x - 62, y: P.y - 88 },
    { from: NINE.pyrandas + 0.4, x: P.x + 62, y: P.y - 88 },
    { from: NINE.mossloths + 0.3, x: M.x + 50, y: M.y - 78 },
    { from: NINE.mossloths + 0.6, x: M.x + 16, y: M.y - 82 },
  ];
  for (const { from, x, y } of spots) drawGlint(c, t, from, { x, y });
}
const reachesAt = (t: number) =>
  together(t) ? pawsAt(t) : [...shakingArms(t), ...rubbingArm(t)];

function voltkit(t: number, speaks: Speaks): Acting {
  if (!together(t)) {
    const woken = ease(t, NINE.wakes, NINE.wakes + 0.5);
    return {
      facing: "right",
      mouth: speaks(t, "voltkit") ?? (t < NINE.wakes ? "small" : "own"),
      only: rubs(t) > 0.02 ? ARMLESS : undefined,
      act(s) {
        if (t < NINE.wakes) asleep(s, "voltkit", t, 1.3);
        else {
          seated(s, "voltkit");
          alive(s, t, 2, 1);
          s.p.head.rotation += 0.12 * (1 - woken) - 0.04 * woken;
          s.p.head.y += 3 * (1 - woken);
          s.shut(1 - 0.75 * woken);
        }
        s.spin(0.05 * shaking(t));
        s.move(1.6 * shaking(t), 0);
        // Slept on: its goggles sit askew.
        s.p.flame.rotation += 0.13;
      },
    };
  }
  const looksRight = pyrandasUp(t) * (1 - mosslothsUp(t)),
    looksLeft = mosslothsUp(t);
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? (t < NINE.sinks ? "eek" : "own"),
    only:
      ownUp(t) > 0.02 || (looksRight > 0.02 && looksLeft > 0.02)
        ? ARMLESS
        : looksRight > 0.02
          ? RIGHT_AWAY
          : looksLeft > 0.02
            ? LEFT_AWAY
            : undefined,
    act(s) {
      seated(s, "voltkit");
      alive(s, t, 5, 1);
      s.p.head.rotation += 0.1 * looksRight - 0.12 * looksLeft;
      s.spin(0.05 * looksRight - 0.06 * looksLeft);
      s.p.ears.rotation = 0.04 * Math.sin(t * 9);
      s.p.flame.rotation += 0.06;
      s.shut(blinks(t, [9.6, 10.55, 12.2, 13.6]));
    },
  };
}
/** The tail goes down, and there is hardly a flame on it. */
const sinks = (t: number) => ease(t, NINE.sinks, NINE.sinks + 0.8);
function pyranda(t: number, speaks: Speaks): Acting {
  const says = effort(speaks, t, "pyranda");
  if (!together(t))
    return {
      facing: "left",
      mouth: speaks(t, "pyranda") ?? "eek",
      only: t < NINE.wakes + 0.5 ? ARMLESS : undefined,
      act(s) {
        seated(s, "pyranda");
        alive(s, t, 4, 0.8);
        // Leans right in.
        s.spin(-0.05 - 0.02 * says + 0.03 * shaking(t));
        s.p.head.y -= 0.8 * says;
        s.p.tail.rotation = 0.06 * Math.sin(t * 6);
        s.shut(blinks(t, [2.95, 5.6]));
      },
    };
  const sunk = sinks(t);
  return {
    facing: "down",
    mouth: speaks(t, "pyranda") ?? "eek",
    // (Its tail: sinking-tail.ts.)
    only: (pyrandasUp(t) > 0.02 ? ARMLESS : ALL_PARTS).filter(
      (part) => part !== "tail",
    ),
    act(s) {
      seated(s, "pyranda");
      alive(s, t, mix(4.6, 2.4, sunk), 1);
      s.p.head.rotation += -0.08 * mosslothsUp(t) - 0.05 * sunk;
      s.p.head.y += 2.2 * sunk - 0.6 * says;
      s.p.ears.rotation = 0.16 * sunk;
      s.shut(blinks(t, [9.3, 11.1, 14.2]));
    },
  };
}
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  only: together(t) && mosslothsUp(t) > 0.02 ? ARMLESS : undefined,
  act(s) {
    if (!together(t)) return asleep(s, "mossloth", t, 0.9);
    seated(s, "mossloth");
    alive(s, t, 1.3, 1);
    s.shut(blinks(t, [9.2, 11.4, 13.4], 0.42));
  },
});

export const nineFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const stump = await stumpBy(studio.c);
    return openWoods(studio, script, {
      boxNumber: () => 9,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ ...CAMP.box, hop: 0, tip: 0, lid: 0 }),
      reachesAt,
      things: (t) => [
        stump,
        ...morningThings(studio, together(t) ? sinks(t) : undefined),
        {
          y: V.y + 0.5,
          draw: (c) => t < NINE.wakes && drawDrool(c, t, DROOLS),
        },
      ],
      over: drawGlints,
      sprigAt: () => ({ who: "mossloth", view: "right", shown: 1 }),
      lightAt: () => ({ night: MORNING, lights: [] }),
    });
  },
});
