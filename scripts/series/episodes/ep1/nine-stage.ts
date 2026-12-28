/** The morning after: who shakes whom, and whose paws are clean. */
import { alive, asleep, blinks, effort, seated } from "../../engine/acting";
import type { Speaks } from "../../engine/acting";
import type { ArmPart, ArmPose } from "../../engine/arms";
import { hangingLegs } from "../../engine/legs";
import { ALL_PARTS } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import type { Studio } from "../../engine/studio";
import { bump, ease, mix } from "../../engine/time";
import { openWoods } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawDrool } from "../../props/drool";
import { drawGlint } from "../../props/glint";
import { MORNING, morningThings, sitting } from "./morning";
import { NINE, TOPPLED } from "./nine";
import { stumpBy } from "./road-things";
import { CAMP } from "./the-road";

/** All three sit up, from the cut to the box on. */
const together = (t: number) => t >= NINE.toBox;

/** Pyranda shakes, asks, and shakes again. */
const shaking = (t: number) =>
  Math.max(bump(t, 0.15, 1), bump(t, 3.35, 4.1)) * Math.sin(t * 25);
const woken = (t: number) => ease(t, NINE.wakes, NINE.wakes + 0.5);

/** Voltkit has toppled over in its sleep, its face to us; Pyranda stands
 *  behind it and leans over. Mossloth sleeps on, further off. */
function wakingCast(t: number): Placed[] {
  const tall = tallAt(CAMP.voltkit.y),
    rocks = shaking(t);
  const mossloth = sitting("mossloth");
  return [
    { ...mossloth, x: mossloth.x - 96 },
    {
      id: "voltkit",
      x: TOPPLED.x + 2.4 * rocks,
      // It lies on its cheek: its middle is a cheek's height off the ground.
      y: TOPPLED.y - TOPPLED.lies * tall + tall / 2,
      tall,
      turn: TOPPLED.turn + 0.03 * rocks,
      // Slept on; its tail on the ground, out of the face that leans over it.
      turned: { flame: 0.16, tail: 1.95 },
      arms: rubbingArm(t),
      legs: hangingLegs(0.1 * Math.sin(t * 1.3), 1.4),
    },
    {
      ...sitting("pyranda"),
      x: TOPPLED.x + 122,
      y: TOPPLED.y - 42,
      tall: tallAt(TOPPLED.y - 26),
      arms: shakingArms(t),
      armsAt: TOPPLED.y + 62,
    },
  ];
}
/** Both of Pyranda's paws on the arm that is uppermost; they stay there,
 *  still, once it wakes. */
function shakingArms(t: number): ArmPose[] {
  const home = woken(t),
    x = TOPPLED.x + 74 + 3 * shaking(t),
    y = TOPPLED.y - 74;
  return [
    {
      arm: "armL",
      paw: { x: x + 7, y: y + 5 * home },
      elbow: 1,
      layer: "over",
    },
    {
      arm: "armR",
      paw: { x: x + 47, y: y + 6 + 5 * home },
      elbow: -1,
      layer: "over",
    },
  ];
}
/** Voltkit's upper shoulder as it lies, in rig units from its foot. */
const SHOULDER = { x: 9.5, y: -24 } as const;
/** Its mitt goes round and round on the cheek it did not sleep on. */
const rubs = (t: number) =>
  ease(t, NINE.rubs - 0.1, NINE.rubs + 0.15) *
  (1 - ease(t, NINE.answers - 0.3, NINE.answers));
function rubbingArm(t: number): ArmPose[] {
  const up = rubs(t);
  // Round its shoulder, out from the body: never folded up on the way.
  const turn = mix(0.24, 2.23 + 0.13 * Math.cos(t * 19) * up, up),
    out = mix(12, 9.6 + 1.2 * Math.sin(t * 19), up);
  return [
    {
      arm: "armR",
      paw: {
        on: {
          x: SHOULDER.x + out * Math.sin(turn),
          y: SHOULDER.y + out * Math.cos(turn),
        },
      },
      elbow: -1,
      // (Out beside its cheek already when it comes over it.)
      layer: up > 0.45 ? "over" : "own",
    },
  ];
}

/** How far each pair of paws is held up to be looked at. */
const shown = (t: number, from: number, to: number, takes = 0.22) =>
  ease(t, from, from + takes) * (1 - ease(t, to, to + 0.3));
const ownUp = (t: number) => shown(t, NINE.own, NINE.pyrandas - 0.1);
const pyrandasUp = (t: number) => shown(t, NINE.pyrandas, NINE.sinks);
const mosslothsUp = (t: number) => shown(t, NINE.mossloths, NINE.sinks);
/** Mossloth's other one comes up by itself, in its own time. */
const otherUp = (t: number) =>
  shown(t, NINE.mossloths + 0.25, NINE.sinks, 0.55);

/** An arm at rest beside a lap, or `up` to where it is `turned`, its paw as
 *  far `out` as a share of its reach; `side` is the picture's: -1 the left. */
const arm = (
  side: 1 | -1,
  up: number,
  turned: number,
  out = 0.94,
): ArmPose => ({
  arm: side < 0 ? "armL" : "armR",
  paw: { turn: side * mix(0.42, turned, up), out: mix(0.92, out, up) },
  elbow: side < 0 ? 1 : -1,
});
/** Beside a cheek; and out to the next one's paw. */
const UP = 1.96,
  OUT = 1.72,
  LIFTS = 1.5;
/** Mossloth's own is bent more: its claws stay in the picture. */
const BENT = 0.7;
/** Voltkit looks at its own two; then lifts Pyranda's; then Mossloth's. */
function lookingCast(t: number): Placed[] {
  const own = ownUp(t),
    theirs = pyrandasUp(t),
    slow = mosslothsUp(t);
  const pyrandasLifted = theirs * (1 - slow);
  return [
    {
      ...sitting("mossloth"),
      arms: facesUs(t)
        ? [arm(-1, otherUp(t), 2.2, BENT), arm(1, slow, OUT)]
        : undefined,
    },
    {
      ...sitting("voltkit"),
      turned: { flame: 0.08 },
      arms: [
        arm(-1, Math.max(own, slow), mix(UP, LIFTS, slow)),
        arm(1, Math.max(own, pyrandasLifted), mix(UP, LIFTS, theirs)),
      ],
    },
    {
      ...sitting("pyranda"),
      arms: [arm(-1, theirs, mix(OUT, UP, slow)), arm(1, theirs, UP)],
    },
  ];
}
/** Mossloth is slow to turn to us, and as slow to turn away. */
const facesUs = (t: number) => together(t) && t < NINE.whispers + 0.25;
const placedAt = (t: number): Placed[] =>
  (together(t) ? lookingCast(t) : wakingCast(t)).filter(
    // (Then the picture is in on that one.)
    (p) => t < NINE.toPyranda || p.id === "pyranda",
  );

/** Not a grain of chalk on any of the six. */
const GLINTS: readonly {
  who: Placed["id"];
  arm: ArmPart;
  from: number;
}[] = [
  { who: "voltkit", arm: "armL", from: NINE.own + 0.25 },
  { who: "voltkit", arm: "armR", from: NINE.own + 0.35 },
  { who: "pyranda", arm: "armL", from: NINE.pyrandas + 0.3 },
  { who: "pyranda", arm: "armR", from: NINE.pyrandas + 0.4 },
  { who: "mossloth", arm: "armR", from: NINE.mossloths + 0.3 },
  { who: "mossloth", arm: "armL", from: NINE.mossloths + 0.6 },
];
function drawGlints(c: CanvasRenderingContext2D, t: number, studio: Studio) {
  if (!together(t)) return;
  for (const { who, arm, from } of GLINTS) {
    const bent = studio.armsDrawn.find(
      (it) => it.who === who && it.arm === arm,
    );
    if (bent) drawGlint(c, t, from, { x: bent.paw.x, y: bent.paw.y - 14 });
  }
}

function voltkit(t: number, speaks: Speaks): Acting {
  if (!together(t))
    return {
      facing: "down",
      mouth: speaks(t, "voltkit") ?? (t < NINE.wakes ? "small" : "own"),
      act(s) {
        const breath = Math.sin(t * 1.3);
        s.squash(1 - breath * 0.012, 1 + breath * 0.016);
        // Folded in, out of the face that leans over it.
        s.p.wings.rotation = 0;
        s.p.wings.scaleX *= 0.52;
        // Its cheek goes to its mitt.
        s.p.head.rotation += 0.05 * breath * (1 - woken(t)) + 0.12 * rubs(t);
        s.p.head.y += 1.6 * rubs(t);
        s.shut(t < NINE.wakes ? 1 : 1 - 0.72 * woken(t));
      },
    };
  const looksRight = pyrandasUp(t) * (1 - mosslothsUp(t)),
    looksLeft = mosslothsUp(t);
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? (t < NINE.sinks ? "eek" : "own"),
    act(s) {
      seated(s, "voltkit");
      alive(s, t, 5, 1);
      s.p.head.rotation += 0.1 * looksRight - 0.1 * looksLeft;
      // The whole of it leans over to lift a paw.
      s.move(2 * looksRight - 7 * looksLeft, 0);
      s.spin(0.06 * looksRight - 0.06 * looksLeft);
      s.p.ears.rotation = 0.04 * Math.sin(t * 9);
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
      facing: "down",
      mouth: speaks(t, "pyranda") ?? "eek",
      act(s) {
        alive(s, t, 4, 0.8);
        // Leans over it.
        s.spin(-0.05 - 0.02 * says + 0.03 * shaking(t));
        s.p.head.rotation -= 0.06;
        s.p.head.y -= 0.8 * says;
        s.p.tail.rotation = 0.06 * Math.sin(t * 6);
        s.shut(blinks(t, [2.95, 4.6]));
      },
    };
  const sunk = sinks(t);
  return {
    facing: "down",
    mouth: speaks(t, "pyranda") ?? "eek",
    // (Its tail: laid-tail.ts.)
    only: ALL_PARTS.filter((part) => part !== "tail"),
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
  facing: facesUs(t) ? "down" : "right",
  mouth: "own",
  act(s) {
    if (!together(t)) return asleep(s, "mossloth", t, 0.9);
    seated(s, "mossloth");
    alive(s, t, 1.3, 1);
    s.shut(
      blinks(t, [9.2, 11.4, 13.4], 0.42) ||
        // Shut while it turns.
        bump(t, NINE.whispers, NINE.whispers + 0.5),
    );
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
      things: (t) => [
        stump,
        ...morningThings(studio, together(t) ? sinks(t) : undefined),
        ...(together(t)
          ? []
          : [
              {
                y: TOPPLED.y - 27,
                draw: () =>
                  studio.contactShadow(TOPPLED.x, TOPPLED.y - 2, 108, 0.55),
              },
              {
                y: TOPPLED.y + 60,
                draw: (c: CanvasRenderingContext2D) =>
                  t < NINE.wakes && drawDrool(c, t, TOPPLED.drools),
              },
            ]),
      ],
      over: (c, t) => drawGlints(c, t, studio),
      sprigAt: (t) => ({
        who: "mossloth",
        view: facesUs(t) ? "front" : "right",
        shown: 1,
      }),
      lightAt: () => ({ night: MORNING, lights: [] }),
    });
  },
});
