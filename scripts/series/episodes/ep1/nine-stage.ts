/** The morning after: who shakes whom, and whose paws are clean. */
import { CAMPS_VIEW } from "./box-views";
import type { MoveStage } from "../../../../apps/client/src/animation/champion-moves";
import { alive, asleep, blinks, effort, seated } from "../../engine/acting";
import type { Speaks } from "../../engine/acting";
import { FRONT, OFFERED_NUT } from "../../engine/arm-poses";
import { bendArm, type ArmPart, type ArmPose } from "../../engine/arms";
import { between } from "../../engine/skeleton";
import { ALL_PARTS } from "../../engine/parts-shown";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import type { Studio } from "../../engine/studio";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openWoods } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { topOfHeld } from "../../props/arms";
import { drawGlint } from "../../props/glint";
import { drawScent } from "../../props/scent";
import { MORNING, morningThings, sitting } from "./morning";
import { movedTail } from "../../engine/tail-moves";
import { NINE, NINE_IT_IS } from "./nine";
import { NINE_TAILS } from "./tails";
import { stumpBy } from "./road-things";
import { CAMP, CAMPS_PLACE, SITS } from "./the-road";
import { dozes, drawItsDrool, drawItsNose, itsNose } from "./voltkit-asleep";

/** Voltkit has turned round to us. Nobody does a thing while the picture is of
 *  the box alone: who was where still is when it is back on them. */
const turned = (t: number) => t >= NINE.turns;
/** All three of them, awake and sitting, from the picture that shows them. */
const together = (t: number) => t >= NINE.toBox;
/** Pyranda sits down again: how far down. */
const sitsDown = (t: number) => ease(t, ...NINE.sits);
const seatedAgain = (t: number) => sitsDown(t) >= 1;
/** From when its tail is drawn as it sinks (laid-tail.ts). */
const sinking = (t: number) => t >= NINE.silence;

/** Pyranda waves the nut a little, asks, and waves it again. */
const waving = (t: number) =>
  Math.max(bump(t, 0.15, 1), bump(t, 2.95, 3.7)) * Math.sin(t * 16);
/** Voltkit smells it: once in its sleep, then quicker, and it wakes. */
const SNIFFS = [1.5, 2.9, 3.2, 3.5, 3.72].map((from) => ({
  from,
  to: from + 0.24,
}));
const sniffs = (t: number) =>
  Math.max(...SNIFFS.map(({ from, to }) => bump(t, from, to)));
/** What hangs at its mouth goes on swinging after each. */
const swinging = (t: number) =>
  SNIFFS.filter(({ from }) => t >= from).reduce(
    (sum, { from }) =>
      sum + Math.exp(-(t - from) * 3) * Math.sin((t - from) * 11),
    0,
  );
const DROOL_SWINGS = 0.4;
/** It is in the air from its first wave, and gone before Pyranda hops back. */
const smells = (t: number) =>
  ease(t, 0.3, 0.8) * (1 - ease(t, NINE.wakes - 0.15, HOPS.from));
const woken = (t: number) => ease(t, NINE.wakes, NINE.wakes + 0.5);

/** How far its head is up; it sinks a little again while it thinks. */
const rises = (t: number) =>
  ease(t, NINE.wakes + 0.2, NINE.wakes + 0.9) * (1 - 0.2 * bump(t, 5, 5.6));

/** Voltkit sits asleep where the night left it; Pyranda is up, and stands
 *  by it. Mossloth sleeps on. */
const SLEEPER: Placed = { ...sitting("voltkit"), x: CAMP.voltkit.x + 17 };
/** How deep it sleeps by now: its head is half up, clear of Pyranda's. */
const DEEP = 0.35;
/** Pyranda stands where the nut in its paw is under that nose; once the eyes open it hops back,
 *  to have a clear look. */
const PYRANDA_STANDS = { x: SLEEPER.x + 175, y: CAMP.pyranda.y } as const,
  HOPS = { from: NINE.wakes + 0.1, to: NINE.wakes + 0.42, back: 12, high: 5 };
const hopped = (t: number) => ease(t, HOPS.from, HOPS.to);
const hops = (t: number) => HOPS.high * bump(t, HOPS.from, HOPS.to);
/** A little nearer to the others as it sits down. */
const pyrandaAt = (t: number) => ({
  x: mix(PYRANDA_STANDS.x + HOPS.back * hopped(t), SITS.pyranda.x, sitsDown(t)),
  y: PYRANDA_STANDS.y,
});
const voltkitX = (t: number) =>
  mix(SLEEPER.x, SITS.voltkit.x, ease(t, ...NINE.edges));
export const voltkitsTail = (t: number) =>
  movedTail(NINE_TAILS.voltkit, t, {
    sway: (then) => 3 * Math.sin(then * 1.9),
    cuts: NINE_IT_IS.cuts,
  });
/** (Mossloth sleeps on, past the picture's edge.) */
const wakingVoltkit = (t: number): Placed => ({
  ...SLEEPER,
  x: voltkitX(t),
  tail: voltkitsTail(t),
});
/** Up, with its nut; until it has put that away and sat down. */
const pyrandaUp = (t: number): Placed => {
  const { holds, ...sits } = sitting("pyranda");
  return {
    ...sits,
    ...pyrandaAt(t),
    sits: sitsDown(t),
    tall: tallAt(PYRANDA_STANDS.y),
    rise: hops(t),
    holds: holds && {
      ...holds,
      ...(t >= NINE.flies[0] && {
        tossed: {
          from: { arm: "armL", bones: LETS_GO },
          nut: OFFERED_NUT,
          flies: clamp(along(t, NINE.flies)),
          settles: clamp(along(t, NINE.settles)),
        },
      }),
    },
    arms: offeringArms(t),
    tail: pyrandasTail(t),
  };
};
const along = (t: number, [from, to]: readonly [number, number]) =>
  (t - from) / (to - from);
const pyrandasTail = (t: number) =>
  movedTail(NINE_TAILS.pyranda, t, {
    sway: (then) => 5 * Math.sin(then * 2.6),
    stands: pyrandaAt,
  });
/** A chestnut on its open paw, held out under Voltkit's nose; and kept, a
 *  little lower, once it wakes. The other arm hangs. (An arm is shorter than a
 *  head is wide: a paw on Voltkit would put one face over the other.) */
/** How far its forearm goes up and down with a wave, in degrees. */
const WAVES = 5;
/** Its paw dips before it throws; and how its arm is as the nut leaves it. */
const DIPPED = { upper: 62, fore: 66 } as const;
const LETS_GO = { upper: 66, fore: 106 } as const;
function offeringArm(t: number): ArmPose {
  const offers = between(FRONT.offers, FRONT.out, woken(t)),
    dips = between(offers, DIPPED, ease(t, ...NINE.dips)),
    throws = between(dips, LETS_GO, ease(t, ...NINE.throws)),
    { upper, fore } = between(throws, FRONT.hangs, ease(t, ...NINE.lowers));
  return {
    arm: "armL",
    bones: { upper, fore: fore + WAVES * waving(t) * (1 - woken(t)) },
    ...(t < NINE.flies[0] && { nut: OFFERED_NUT }),
  };
}
const offeringArms = (t: number): ArmPose[] => [
  offeringArm(t),
  { arm: "armR", bones: FRONT.hangs },
];
/** Its smell starts off the top of the nut. */
function drawItsSmell(studio: Studio, t: number) {
  const offers = bendArm(studio, pyrandaUp(t), offeringArm(t));
  drawScent(
    studio.c,
    t,
    topOfHeld(offers, OFFERED_NUT),
    itsNose(studio, SLEEPER),
    smells(t),
  );
}

/** How far each pair of paws is held up to be looked at. */
const shown = (t: number, from: number, to: number, takes = 0.22) =>
  ease(t, from, from + takes) * (1 - ease(t, to, to + 0.3));
const ownUp = (t: number) => shown(t, NINE.own, NINE.pyrandas - 0.1);
const pyrandasUp = (t: number) => shown(t, NINE.pyrandas, NINE.silence);
const mosslothsUp = (t: number) => shown(t, NINE.mossloths, NINE.sinks);
/** Mossloth's other one comes up by itself, in its own time. */
const otherUp = (t: number) =>
  shown(t, NINE.mossloths + 0.25, NINE.sinks, 0.55);

/** An arm beside the body, or so far `up` beside its head, or as high as
 *  `raised` says; `side` is the picture's: -1 the left. */
const arm = (
  side: 1 | -1,
  up: number,
  raised: ArmPose["bones"] = FRONT.up,
): ArmPose => ({
  arm: side < 0 ? "armL" : "armR",
  bones: between(FRONT.hangs, raised, up),
});
/** Voltkit's head goes with its eyes: to the second of them, to the third. */
const looksAtMossloth = (t: number) =>
  ease(t, NINE.toThird, NINE.toThird + 0.35);
const leansToSee = (t: number) => ease(t, NINE.silence, NINE.silence + 0.4);
const looksAtPyranda = (t: number) =>
  ease(t, NINE.turnsToSecond, NINE.turnsToSecond + 0.3) *
  (1 - looksAtMossloth(t));
/** Pyranda's too, a little after; and down again. */
const pyrandaLooks = (t: number) =>
  ease(t, NINE.toThird + 0.2, NINE.toThird + 0.45) *
  (1 - ease(t, NINE.sinks, NINE.sinks + 0.3));
/** Mossloth is slow to turn to us, and as slow to turn away. */
const facesUs = (t: number) => together(t) && t < NINE.whispers + 0.25;
/** Each holds up its own two: Voltkit, then Pyranda, then Mossloth: one
 *  paw stays low, under all that grows there, and one comes up a little. */
const lookingMossloth = (t: number): Placed => ({
  ...sitting("mossloth"),
  arms: facesUs(t)
    ? [arm(-1, otherUp(t), FRONT.shows), arm(1, mosslothsUp(t), FRONT.shrugs)]
    : undefined,
});
/** So far his goggles are askew, in radians, from his fright on. */
export const GOGGLES_TURNED = 0.08;
const lookingVoltkit = (t: number): Placed => ({
  ...sitting("voltkit"),
  x: voltkitX(t),
  turned: { flame: GOGGLES_TURNED },
  tail: voltkitsTail(t),
  arms: heldUp(t, ownUp(t)),
});
const lookingPyranda = (t: number): Placed => ({
  ...sitting("pyranda"),
  arms: heldUp(t, pyrandasUp(t)),
  ...(!sinking(t) && { tail: pyrandasTail(t) }),
});
const bothUp = (k: number) => [arm(-1, k), arm(1, k)];
/** Two paws, held up to be looked at. While the picture is on the third they
 *  come down on the lap (every-arm.ts), and lie there in the next scene too. */
const heldUp = (t: number, up: number) =>
  t < NINE.silence ? bothUp(up) : undefined;
/** The first two answer, then the third, alone: whoever does not is past the
 *  picture's edge. */
export const placedAt = (t: number): Placed[] => {
  // (Mossloth sleeps on past the edge of the first picture.)
  return [
    lookingMossloth(t),
    turned(t) ? lookingVoltkit(t) : wakingVoltkit(t),
    seatedAgain(t) ? lookingPyranda(t) : pyrandaUp(t),
  ];
};

/** Not a grain of chalk on any of them. */
const GLINTS: readonly {
  who: "voltkit" | "pyranda" | "mossloth";
  arm: ArmPart;
  from: number;
  /** So much further down: off a cheek beside it. */
  down?: number;
}[] = [
  { who: "voltkit", arm: "armL", from: NINE.own + 0.25 },
  { who: "voltkit", arm: "armR", from: NINE.own + 0.35, down: 9 },
  { who: "pyranda", arm: "armL", from: NINE.pyrandas + 0.3 },
  { who: "pyranda", arm: "armR", from: NINE.pyrandas + 0.4 },
  { who: "mossloth", arm: "armL", from: NINE.mossloths + 0.6 },
];
/** How far past the paw, against the forearm: off the mitt, off the claws. */
const PAST: Record<(typeof GLINTS)[number]["who"], number> = {
  voltkit: 1.95,
  pyranda: 1.95,
  mossloth: 2.5,
};
function drawGlints(c: CanvasRenderingContext2D, t: number, studio: Studio) {
  if (!turned(t)) return;
  for (const { who, arm, from, down = 0 } of GLINTS) {
    const bent = studio.armsDrawn.find(
      (it) => it.who === who && it.arm === arm,
    );
    // (Past the paw, off its cheek.)
    if (bent)
      drawGlint(c, t, from, {
        x: mix(bent.elbow.x, bent.paw.x, PAST[who]),
        y: mix(bent.elbow.y, bent.paw.y, PAST[who]) + down,
      });
  }
}

/** No: its head goes to and fro, so far to each side, in radians. */
const SHAKEN = 0.11;
function shakesHead(s: MoveStage, who: keyof typeof NINE.shakes, t: number) {
  const { at, times, takes } = NINE.shakes[who],
    k = clamp((t - at) / takes);
  s.p.head.rotation +=
    SHAKEN * Math.sin(k * times * 2 * Math.PI) * Math.sin(k * Math.PI);
}
/** Where Pyranda's head is turned with its eyes: to the number, by its feet,
 *  and up to Voltkit, 0 to 1. */
const atNumber = (t: number) =>
  NINE.glances.reduce(
    (k, [across, down]) =>
      k - ease(t, across, across + 0.25) + ease(t, down, down + 0.25),
    1,
  );

/** How each breathes here, awake. */
const PACES = {
  voltkit: 5,
  pyranda: (t: number) => mix(4.6, 2.4, sinks(t)),
  mossloth: 1.3,
} as const;
/** Voltkit breathes, and looks from one of them to the other. */
function voltkitLooks(s: MoveStage, t: number, much = 1) {
  // (His eyes go there first; the rest of him once that one has answered.)
  const left = looksAtMossloth(t) * leansToSee(t) * much,
    right = looksAtPyranda(t) * much;
  alive(s, t, PACES.voltkit, much);
  s.p.head.rotation += 0.05 * right - 0.1 * left;
  // The whole of it leans over to lift a paw. (Less to Pyranda's side: an
  // ear of its own is there.)
  s.move(-4 * left, 0);
  s.spin(0.03 * right - 0.06 * left);
  s.p.ears.rotation = mix(s.p.ears.rotation, 0.04 * Math.sin(t * 9), much);
}
/** The next scene goes on in the same picture (the-eye-stage.ts): how each
 *  still holds himself at `t` of this one's clock, `much` of it. */
export const STILL: Record<
  keyof typeof PACES,
  (s: MoveStage, t: number, much: number) => void
> = {
  voltkit: voltkitLooks,
  pyranda: (s, t, much) => alive(s, t, PACES.pyranda, much),
  mossloth: (s, t, much) => alive(s, t, PACES.mossloth, much),
};

function voltkit(t: number, speaks: Speaks): Acting {
  if (!turned(t))
    return {
      facing: "right",
      mouth: speaks(t, "voltkit") ?? (t < NINE.wakes ? "small" : "own"),
      act(s) {
        dozes(s, t, DEEP * (1 - rises(t)));
        // Its nose goes up after the smell.
        s.p.head.rotation -= 0.05 * s.side * sniffs(t);
        s.p.head.y -= 0.7 * sniffs(t);
        s.shut(
          t < NINE.wakes
            ? 1
            : Math.max(1 - 0.78 * woken(t), blinks(t, [4.85, 6.1, NINE.turns])),
        );
      },
    };
  return {
    facing: "down",
    mouth: speaks(t, "voltkit") ?? (t < NINE.sinks ? "eek" : "own"),
    act(s) {
      seated(s, "voltkit");
      voltkitLooks(s, t);
      shakesHead(s, "voltkit", t);
      s.shut(blinks(t, [NINE.turns, 10.35, 12.4]));
    },
  };
}
/** Cut in on it, it has the number before it; and it looks up from it. */
const reads = (t: number) =>
  ease(t, NINE.reads[0], NINE.reads[0] + 0.35) *
  (1 - ease(t, NINE.reads[1], NINE.reads[1] + 0.35));
/** Its courage sinks, and with it its tail: hardly a flame is left on it. */
const sinks = (t: number) => ease(t, NINE.sinks, NINE.sinks + 0.8);
const tailSinks = (t: number) => ease(t, ...NINE.tailSinks);
/** (Its tail as it sinks: laid-tail.ts.) */
const BUT_ITS_TAIL = ALL_PARTS.filter((part) => part !== "tail");
function pyranda(t: number, speaks: Speaks): Acting {
  const says = effort(speaks, t, "pyranda");
  if (!seatedAgain(t))
    return {
      // (From the side its paw would be under its own chin.)
      facing: "down",
      mouth: speaks(t, "pyranda") ?? "eek",
      // (Its chestnut is the one on its paw.)
      empty: true,
      act(s) {
        alive(s, t, 4, 0.8);
        seated(s, "pyranda", sitsDown(t));
        s.move(0, -hops(t));
        // Its face goes down to the number, and up to who may know.
        // And with the nut it throws, into the bag and up again.
        const follows = ease(t, ...NINE.flies);
        s.p.head.rotation -= mix(0.05, 0.11, atNumber(t)) * (1 - follows);
        s.p.head.y +=
          (1.6 * atNumber(t) + 0.8 * follows) * (1 - sitsDown(t)) - 0.8 * says;
        s.shut(blinks(t, [2.95, 4.6]));
      },
    };
  const sunk = sinks(t);
  return {
    facing: "down",
    mouth: speaks(t, "pyranda") ?? "eek",
    empty: true,
    only: sinking(t) ? BUT_ITS_TAIL : ALL_PARTS,
    act(s) {
      seated(s, "pyranda");
      alive(s, t, PACES.pyranda, 1);
      s.p.head.rotation +=
        -0.08 * pyrandaLooks(t) - 0.05 * sunk - 0.1 * reads(t);
      s.p.head.y += 2.2 * sunk + 1.8 * reads(t) - 0.6 * says;
      shakesHead(s, "pyranda", t);
      s.p.ears.rotation = 0.16 * sunk;
      s.shut(blinks(t, [8.7, 12.1, 14.9]));
    },
  };
}
const mossloth = (t: number): Acting => ({
  facing: facesUs(t) ? "down" : "right",
  mouth: "own",
  act(s) {
    if (!together(t)) return asleep(s, "mossloth", t, 0.9);
    seated(s, "mossloth");
    alive(s, t, PACES.mossloth, 1);
    shakesHead(s, "mossloth", t);
    s.shut(
      blinks(t, [11.55, 12.65], 0.42) ||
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
      where: () => CAMPS_PLACE,
      boxNumber: () => 9,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt: () => ({ ...CAMP.box, hop: 0, tip: 0, lid: 0, view: CAMPS_VIEW }),
      things: (t) => [
        stump,
        ...morningThings(
          studio,
          sinking(t)
            ? { pose: pyrandasTail(t), sinks: tailSinks(t) }
            : undefined,
        ),
        ...(turned(t)
          ? []
          : [
              {
                y: SLEEPER.y + 0.1,
                draw() {
                  drawItsDrool(studio, SLEEPER, t, {
                    k: 1 - ease(t, NINE.wakes - 0.12, NINE.wakes + 0.1),
                    swing: DROOL_SWINGS * swinging(t),
                  });
                  drawItsNose(studio, SLEEPER, sniffs(t));
                  drawItsSmell(studio, t);
                },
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
