/** The morning after: who shakes whom, and whose paws are clean. */
import { alive, asleep, blinks, effort, seated } from "../../engine/acting";
import type { Speaks } from "../../engine/acting";
import type { ArmPart, ArmPose } from "../../engine/arms";
import { ALL_PARTS } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL, type Studio } from "../../engine/studio";
import { bump, ease, mix } from "../../engine/time";
import { openWoods } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawGlint } from "../../props/glint";
import { MORNING, morningThings, SITS, sitting } from "./morning";
import { NINE } from "./nine";
import { stumpBy } from "./road-things";
import { CAMP } from "./the-road";
import { dozes, drawItsDrool } from "./voltkit-asleep";

/** All three sit up, from the cut to the box on. */
const together = (t: number) => t >= NINE.toBox;

/** Pyranda shakes, asks, and shakes again. */
const shaking = (t: number) =>
  Math.max(bump(t, 0.15, 1), bump(t, 3.35, 4.1)) * Math.sin(t * 25);
const woken = (t: number) => ease(t, NINE.wakes, NINE.wakes + 0.5);

/** How far its head is up; it sinks a little again while it thinks. */
const rises = (t: number) =>
  ease(t, NINE.wakes + 0.2, NINE.wakes + 0.9) * (1 - 0.2 * bump(t, 5, 5.6));

/** Voltkit sits asleep where the night left it; Pyranda is up, and stands
 *  by it. Mossloth sleeps on. */
const SLEEPER: Placed = { ...sitting("voltkit"), x: SITS.voltkit.x + 12 };
/** How deep it sleeps by now: its head is half up, clear of Pyranda's. */
const DEEP = 0.35;
/** Pyranda stands where the nut in its paw is under that nose; once the eyes open it hops back,
 *  to have a clear look. */
const PYRANDA_STANDS = { x: SLEEPER.x + 140, y: CAMP.pyranda.y } as const,
  HOPS = { from: NINE.wakes + 0.1, to: NINE.wakes + 0.42, back: 20, high: 5 };
const hopped = (t: number) => ease(t, HOPS.from, HOPS.to);
const hops = (t: number) => HOPS.high * bump(t, HOPS.from, HOPS.to);
const pyrandaAt = (t: number) => ({
  x: PYRANDA_STANDS.x + HOPS.back * hopped(t),
  y: PYRANDA_STANDS.y,
});
/** Its bag, nearer to us here: its feet are seen. */
const BAG_BY_IT: Placed["holds"] = {
  ...{ what: "chestnuts", x: 0, y: 0 },
  rests: { x: CAMP.bag.x + 14, y: CAMP.bag.y + 6 },
};
const wakingCast = (t: number): Placed[] => [
  sitting("mossloth"),
  SLEEPER,
  {
    ...sitting("pyranda"),
    ...pyrandaAt(t),
    sits: 0,
    tall: tallAt(PYRANDA_STANDS.y),
    rise: hops(t),
    holds: BAG_BY_IT,
    arms: offeringArms(t),
  },
];
/** A chestnut held out under Voltkit's nose, and shaken; the other paw at its
 *  own chest, and both there once it wakes. (An arm is shorter than a head is
 *  wide: a paw on Voltkit would put one face over the other.) */
const SIZE = tallAt(PYRANDA_STANDS.y) / RIG_TALL;
function offeringArms(t: number): ArmPose[] {
  const home = woken(t),
    own = (x: number, y: number) => ({
      x: pyrandaAt(t).x + x,
      y: pyrandaAt(t).y + y - hops(t) * SIZE,
    }),
    offered = own(-46, -44),
    held = own(-30, -33);
  return [
    {
      arm: "armL",
      paw: {
        x: mix(offered.x + shaking(t), held.x, home),
        y: mix(offered.y + 1.8 * shaking(t), held.y, home),
      },
      nut: true,
      ...({ elbow: 1, layer: "over" } as const),
    },
    {
      arm: "armR",
      paw: own(-14, -32),
      ...({ elbow: -1, layer: "over" } as const),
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
      facing: "right",
      mouth: speaks(t, "voltkit") ?? (t < NINE.wakes ? "small" : "own"),
      act(s) {
        dozes(s, t, DEEP * (1 - rises(t)));
        s.spin(0.03 * shaking(t));
        s.shut(
          t < NINE.wakes
            ? 1
            : Math.max(1 - 0.78 * woken(t), blinks(t, [4.85, 6.1])),
        );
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
        // Holds its face well away from it.
        s.move(0, -hops(t));
        s.spin(0.06 - 0.01 * says + 0.015 * shaking(t));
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
                y: SLEEPER.y + 0.1,
                draw: () =>
                  drawItsDrool(
                    studio,
                    SLEEPER,
                    t,
                    1 - ease(t, NINE.wakes - 0.3, NINE.wakes),
                  ),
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
