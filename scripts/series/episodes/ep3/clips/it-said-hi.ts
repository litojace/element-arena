/** Shots 42 to 46: Mossloth sits down, the box knocks, and one after another
 *  they stay. */
import { alive, blinks } from "../../../engine/acting";
import { arm, both, FRONT, posesOf, SIDE } from "../../../engine/arm-poses";
import type { ArmPose, HeldNut } from "../../../engine/arms";
import { faceAt, type FaceMark } from "../../../engine/faces";
import { gaitAt, stepsOver } from "../../../engine/gait";
import { sittingLegsToUs } from "../../../engine/legs";
import { between } from "../../../engine/skeleton";
import { RIG_TALL } from "../../../engine/studio";
import type { TailPose } from "../../../engine/tail-chain";
import { swung, tailBetween as poseBetween } from "../../../engine/tail-moves";
import { TAILS, swaying } from "../../../engine/tail-poses";
import { bump, clamp, ease, mix } from "../../../engine/time";
import { bows, tilts } from "../../ep2/cast/leaning";
import { CM } from "../../ep2/kitchen/surfaces";
import { stridesClear } from "../cast/clawed";
import { offTheLap } from "../cast/off-the-lap";
import type { Actor } from "../cast/roof-actors";
import { FOOT_TAPS, KNOCKS } from "../plan/moments";
import { armInCoat } from "../props/arm-in-coat";
import { waved } from "../props/coil-moves";
import { QUILT_TALL } from "../props/folded-quilt";
import { hatOn, SLIPPED } from "../props/hat-on";
import { HEAD_PARTS, raisedHead } from "../props/raised-head";
import { slidOut } from "../props/tail-slides";
import {
  CAMP,
  chinOnLid,
  KNEELS,
  LEANS,
  quiltUnder,
  TUCKED,
} from "../shots/by-the-flame";
import {
  boxBetween,
  HELD_OUT,
  HOLDS_OUT,
  IT_SAID_HI_SHOTS,
  OUT,
  PAIR,
  TO_ITS_FEET,
} from "../shots/it-said-hi";
import { LOOKS_UP, TIP_AT_RIGHT, tailAtRest } from "../shots/tail-at-rest";
import { changed } from "./changed";
import { shotOf, type Clip } from "./clip";
import { byFlame } from "./flickers";
import { lineIn, saying } from "./lines";
import { tailBetween } from "./tail-between";
import { putBehind, turnsRound, UP_BEHIND } from "./turns-round";

/** Voltkit scratches under its hat, and its tail's tip the floor. Then it makes
 *  room: up, and three small steps to the side, to us all the way. */
const SCRATCHES = { until: 0.62, pace: 24 } as const,
  UP_AGAIN = [0.62, 0.86] as const,
  WADDLES = { from: 0.82, until: 1.34, steps: 3 } as const;
/** It goes a little further than its place, and once the other sits it moves
 *  back up to it: so far, in units. */
const MAKES_ROOM = { by: 0.27, back: [1.84, 2.12] } as const,
  /** Its tail goes up behind its back, off the other's way. */
  TAIL_UP = [0.66, 1.1] as const;
/** Mossloth goes by behind it, turns to us and sits. */
const WALKS = { from: 0.5, until: 1.5 } as const,
  /** By then it is on Voltkit's other side. */
  PASSED = 1.2,
  /** Nearer than Voltkit from here on, as a share of its way: the two are clear
   *  of each other only then. */
  CLEAR = 0.88,
  SITS = [1.62, 1.98] as const;
/** Only then does Coilemur lift its chin from the lid. It pushes the box aside,
 *  for that one to sit by, and moves up with its quilt; and its tail's tip goes
 *  round behind it, and looks out at that side too. */
const LIFTS = [1.3, 1.62] as const,
  PUSHES = [1.66, 2.16] as const,
  TIP_GOES = [1.36, 1.72] as const,
  TIP_LOOKS = [1.74, 2.3] as const;
const PUSHING = { upper: 68, fore: 62 } as const;
/** The box it has before it, in cm from its feet, on the floor there and where
 *  the next shot has it. */
const BOX_FROM = { x: 0, up: -QUILT_TALL - 3, turn: 0, above: 6 },
  BOX_TO = { x: -61, up: -QUILT_TALL - 4, turn: -18, above: 7 };
const boxPushed = (k: number, raised: number) => ({
  ...{ x: mix(BOX_FROM.x, BOX_TO.x, k) },
  up: mix(BOX_FROM.up, BOX_TO.up, k) - raised,
  view: {
    turn: mix(BOX_FROM.turn, BOX_TO.turn, k),
    above: mix(BOX_FROM.above, BOX_TO.above, k),
  },
  before: k < 0.9,
});
/** Side steps, `steps` of them: how far of the way, how high, and how far over
 *  to one foot and then the other. */
function waddle(t: number, { from, until, steps }: typeof WADDLES) {
  const at = clamp((t - from) / (until - from)) * steps,
    step = Math.min(steps - 1, Math.floor(at)),
    k = at - step;
  return {
    far: (step + ease(k, 0.1, 0.9)) / steps,
    high: bump(k, 0, 1),
    over: (step % 2 ? -1 : 1) * bump(k, 0, 1),
  };
}
const SITS_DOWN: Clip = {
  shot: shotOf(IT_SAID_HI_SHOTS, 42),
  seconds: 2.2,
  faces: {
    voltkit: [
      { from: 0, mood: "ashamed", gaze: "down" },
      // (After it, as it goes by.)
      { from: PASSED, mood: "ashamed", gaze: "right" },
    ],
    coilemur: [
      { from: 0, mood: "sad", gaze: "down" },
      { from: 1.4, mood: "sad", gaze: "left" },
    ],
  },
  moves(t, { who, lights }, { hat, metal }) {
    const placeOf = (id: Actor["id"]) => who.find((it) => it.id === id)!.at,
      to = placeOf("mossloth"),
      size = 1 / RIG_TALL,
      way = stepsOver({ from: CAMP.mossloth.x, to: to.x, size }),
      gone = clamp((t - WALKS.from) / (WALKS.until - WALKS.from)),
      walking = gone > 0 && gone < 1,
      at = {
        ...to,
        x: mix(CAMP.mossloth.x, to.x, gone),
        // (Behind Voltkit, and only then up into the row.)
        y: mix(CAMP.mossloth.y, to.y, ease(gone, CLEAR, 1)),
      },
      gait = gaitAt(way, { x: at.x, y: 0, size }, "right"),
      turn = turnsRound(t, WALKS.until, -1),
      down = ease(t, ...SITS);
    const scratch =
        Math.sin(t * SCRATCHES.pace) *
        (ease(t, 0, 0.12) - ease(t, SCRATCHES.until - 0.15, SCRATCHES.until)),
      scratching = 1 - ease(t, SCRATCHES.until - 0.1, SCRATCHES.until + 0.16),
      side = waddle(t, WADDLES),
      stands = placeOf("voltkit");
    const lifts = ease(t, ...LIFTS),
      pushed = ease(t, ...PUSHES),
      raised = KNEELS * (1 - lifts),
      seat = mix(CAMP.coilemur.x, placeOf("coilemur").x, pushed),
      leans = bump(t, PUSHES[0] - 0.1, PUSHES[1] + 0.14);
    return {
      box: undefined,
      things: [quiltUnder(seat)],
      lights: byFlame(lights, t),
      who: changed(who, {
        mossloth: {
          ...{ facing: turn.turned ? "down" : "right", at },
          ...{ sits: down, legs: down > 0 ? sittingLegsToUs() : undefined },
          layer: gone < CLEAR ? -1 : 2,
          before: turn.before,
          ...(walking
            ? { legs: gait.legs, arms: stridesClear("mossloth", gait.swing) }
            : {}),
          act(s) {
            alive(s, t, 1.1, 0.9);
            turn.act(s);
            if (walking) s.move(0, -gait.rise);
            // It gives in the knees before it goes, and where it sits.
            const gives =
              0.5 * bump(t, WALKS.from - 0.3, WALKS.from) +
              bump(t, SITS[1] - 0.12, SITS[1] + 0.16);
            s.squash(1 + 0.025 * gives, 1 - 0.03 * gives);
          },
        },
        voltkit: {
          at: {
            x:
              mix(CAMP.voltkit.x, stands.x - MAKES_ROOM.by, side.far) +
              MAKES_ROOM.by * ease(t, ...MAKES_ROOM.back),
            y: mix(CAMP.voltkit.y, stands.y, side.far),
            up: 0.035 * (side.high + bump(t, ...MAKES_ROOM.back)),
          },
          sits: 1 - ease(t, ...UP_AGAIN),
          legs: t < UP_AGAIN[1] ? sittingLegsToUs() : undefined,
          layer: gone < CLEAR ? 0 : -1,
          ...{ mood: "ashamed", mouth: "flat" },
          gaze: t < PASSED ? "down" : "right",
          arms: offTheLap([
            arm("armL", between(FRONT.lap, FRONT.hangs, ease(t, ...UP_AGAIN))),
            arm(
              "armR",
              between(
                FRONT.hangs,
                { ...FRONT.up, fore: FRONT.up.fore + 7 * scratch },
                scratching,
              ),
            ),
          ]),
          before: [hatOn(hat, SLIPPED - 0.9 * Math.abs(scratch))],
          tail: putBehind(
            swung(TAILS.low, 20 * scratch),
            UP_BEHIND,
            ease(t, ...TAIL_UP),
          ),
          act(s) {
            alive(s, t, 3.2, 0.7);
            tilts(s, 1.2 * scratch + 3.5 * side.over);
            s.shut(blinks(t, [0.78]));
          },
        },
        coilemur: {
          ...chinOnLid(metal, TUCKED, 6),
          at: {
            ...placeOf("coilemur"),
            x: seat,
            up: (QUILT_TALL + raised) / CM,
          },
          behind: tailAtRest(metal, {
            loop: mix(TIP_AT_RIGHT, 1, ease(t, ...TIP_GOES)),
            end:
              t < TIP_LOOKS[0]
                ? undefined
                : slidOut(LOOKS_UP, mix(0.3, 1, ease(t, ...TIP_LOOKS))),
          }),
          box: boxPushed(pushed, raised),
          before: [raisedHead(-7 * leans, 4 * (1 - lifts))],
          layer: 1,
          gaze: t < LIFTS[0] + 0.1 ? "down" : "left",
          arms: both(
            between(
              between(LEANS, PUSHING, ease(t, PUSHES[0], PUSHES[1])),
              FRONT.lap,
              ease(t, PUSHES[1], PUSHES[1] + 0.2),
            ),
            between(LEANS, FRONT.lap, ease(t, LIFTS[1], PUSHES[1])),
          ),
          act(s) {
            alive(s, t, 2, 0.6);
            tilts(s, -7 * leans);
            s.shut(blinks(t, [LIFTS[0] + 0.08]));
          },
        },
        pyranda: {
          // (Its flame bows as that one goes by.)
          tail: swaying(TAILS.pleased, t, 5),
          act: (s) => alive(s, t, 4, 0.8),
        },
      }),
    };
  },
};

const LEANS_IN = -9,
  HEAD_LEANS = { turn: -27, down: 7 } as const;
/** Coilemur `k` of the way down to the lid with its ear. */
const earDown = (k: number) => ({
  without: ["tail" as const, ...HEAD_PARTS],
  before: [raisedHead(HEAD_LEANS.turn * k, HEAD_LEANS.down * k)],
});
/** At each knock: it starts, and its ears and its tail's tip jump with it. */
const jumpsAt = (t: number) =>
  KNOCKS.reduce((sum, at, i) => {
    const late = at + 0.05;
    return sum + (i === 0 ? 1 : 0.6) * bump(t, late, late + 0.24);
  }, 0);
const KNOCK: Clip = {
  shot: shotOf(IT_SAID_HI_SHOTS, 43),
  seconds: 1.9,
  faces: { coilemur: [{ from: 0, mood: "sad", gaze: "left" }] },
  moves(t, { who, lights }, { metal }) {
    const out = Math.max(...KNOCKS.map((at) => bump(t, at - 0.03, at + 0.12))),
      hears = t >= KNOCKS[0] + 0.12,
      jumps = jumpsAt(t);
    return {
      lights: byFlame(lights, t),
      box: boxBetween(1.1 * out),
      who: changed(who, {
        mossloth: {
          act(s) {
            alive(s, t, 1.1, 0.9);
            s.shut(blinks(t, [1.5], 0.3));
          },
        },
        coilemur: {
          ...earDown(0.4 * ease(t, 1.35, 1.8)),
          mood: hears ? "normal" : "sad",
          mouth: hears ? "small" : "shut",
          behind: tailAtRest(metal, {
            end: waved(
              LOOKS_UP,
              (share) => share * (26 * jumps + 4 * Math.sin(t * 1.9)),
            ),
          }),
          act(s) {
            alive(s, t, 2, 0.6);
            s.move(0, -2.2 * jumps);
            s.p.ears.rotation += 0.16 * jumps;
            tilts(s, 0.4 * LEANS_IN * ease(t, 1.35, 1.8));
          },
        },
      }),
    };
  },
};

const SAY_HI = lineIn(44, "ep3-18-coilemur"),
  IT_DOES = lineIn(44, "ep3-19-mossloth"),
  /** Its ear comes down on the wood, stays, and it sits up with what it has
   *  heard there. */
  LISTENS = [0, 0.5] as const,
  SITS_UP = [2.3, 2.9] as const,
  /** One pat on the lid. */
  PATS = { reaches: 2.55, down: 3.1, back: 3.35 } as const,
  /** Round the box's foot, slowly: it stops before it touches. */
  CREEPS = { down: [0.3, 1.1], on: [0.8, 3.5] } as const;
const LAP = posesOf("mossloth").front.lap;
const IT_DOES_THAT: Clip = {
  shot: shotOf(IT_SAID_HI_SHOTS, 44),
  seconds: 4,
  goesOnAfter: KNOCK.seconds,
  moves(t, { who, lights }, { metal }) {
    // (Breath and flame go on where shot 43 has them.)
    const on = KNOCK.seconds + t,
      leans = mix(0.4, 1, ease(t, ...LISTENS)) * (1 - ease(t, ...SITS_UP)),
      reaches = ease(t, PATS.reaches, PATS.reaches + 0.35),
      pats = ease(t, PATS.down - 0.14, PATS.down),
      over = reaches * (1 - ease(t, PATS.back, PATS.back + 0.35));
    return {
      lights: byFlame(lights, on),
      who: changed(who, {
        mossloth: {
          mouth: saying(IT_DOES, t, "shut" as const, "gentle"),
          arms: [
            arm("armL", LAP),
            arm(
              "armR",
              between(LAP, { upper: 72, fore: mix(112, 84, pats) }, over),
            ),
          ],
          act(s) {
            alive(s, on, 1.1, 0.9);
            // A shrug with its eyes: shut slowly, and open again.
            s.shut(blinks(t, [0.9, 2.1, 3.5], 0.34));
            tilts(s, 3 * over);
          },
        },
        coilemur: {
          ...earDown(leans),
          mouth: saying(SAY_HI, t, "small" as const),
          arms: both(FRONT.lap),
          behind: tailAtRest(metal, {
            end: tailBetween(
              LOOKS_UP,
              slidOut(
                TO_ITS_FEET[44],
                mix(OUT.edge, OUT.corner, ease(t, ...CREEPS.on)),
              ),
              ease(t, ...CREEPS.down),
            ),
          }),
          act(s) {
            alive(s, on, 2, 0.6);
            tilts(s, LEANS_IN * leans);
            s.shut(blinks(t, [1.9, 3.3]));
          },
        },
      }),
    };
  },
};

/** The biggest one, out of the front of its coat: its mitt goes in under the
 *  far half, comes back from there with the nut, and brings it round before
 *  itself; weighed in its mitts, drawn back a little, and then held out. */
const IN_COAT = { upper: 30, fore: 104 } as const,
  OUT_OF_COAT = { upper: -66, fore: 70 } as const,
  REACHES_IN = [0.04, 0.24] as const,
  TAKES_OUT = [0.3, 0.5] as const,
  BRINGS = [0.5, 0.72] as const,
  WEIGHS = [0.72, 0.9, 1.06] as const,
  /** Bent more than 90 degrees all the time it weighs the nut and draws it
   *  back: at about 88 the edge of a sleeve (props/sleeve.ts) goes over from
   *  one cut to the other, and back again in the next picture. */
  HUGS = { upper: 22, fore: 121 } as const,
  DRAWS_BACK = [1.02, 1.26] as const,
  GIVES = [1.34, 1.7] as const,
  SEES_NUT = 1.5,
  LOOKS_AT_BOX = 0.2,
  SCOOTS = [0.06, 0.4] as const;
const LONG_GOODBYE: readonly FaceMark[] = [
  // The box has just knocked beside it; it comes all the same.
  { from: 0, mood: "worried", gaze: "down-left" },
  { from: LOOKS_AT_BOX, mood: "worried", gaze: "down" },
  { from: GIVES[0], mood: "gentle" },
];
/** Coilemur's eyes go down to the chestnut as it is held out, and stay on it. */
const IS_GIVEN: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "right" },
  { from: SEES_NUT, mood: "normal", gaze: "down-right" },
];
/** Wound tight while it is hard, and glad after. */
const WOUND: TailPose = { bends: [-20, -10, 6, 66, 116] },
  GLAD: TailPose = { ...TAILS.pleased, fire: 1.15 };
export const nutArm = (t: number, gives: number) => {
  const weighs = WEIGHS.slice(0, 2).reduce(
      (sum, at, i) => sum + bump(t, at, WEIGHS[i + 1]),
      0,
    ),
    back = ease(t, ...DRAWS_BACK);
  return between(
    between(
      between(
        between(SIDE.hangs, IN_COAT, ease(t, ...REACHES_IN)),
        OUT_OF_COAT,
        ease(t, ...TAKES_OUT),
      ),
      {
        upper: HUGS.upper - 16 * back,
        fore: HUGS.fore - 9 * weighs - 3 * back,
      },
      ease(t, ...BRINGS),
    ),
    HOLDS_OUT.near,
    gives,
  );
};
/** In its fist until it is out of the coat; then at its fingers' ends. */
const IN_FIST = 54;
const nutInPaw = (t: number): HeldNut => ({
  ...HELD_OUT,
  out: mix(-IN_FIST, HELD_OUT.out, ease(t, ...BRINGS)),
});
/** Until the nut is out of its coat that arm is half in it. */
const nearArm = (t: number, gives: number): Pick<Actor, "arms" | "before"> => {
  const pose: ArmPose = {
    ...arm("armR", nutArm(t, gives)),
    ...(t >= REACHES_IN[1] ? { nut: nutInPaw(t) } : {}),
    layer: "over",
  };
  return t < TAKES_OUT[1]
    ? { before: [armInCoat(pose, "left")] }
    : { arms: [pose] };
};
/** It looks up at who sits higher than it, in radians and rig units. */
const CHIN_UP = { turns: 0.3, by: 5.5 } as const;
const HOLDS_OUT_NUT: Clip = {
  shot: shotOf(IT_SAID_HI_SHOTS, 45),
  seconds: 2,
  faces: { pyranda: LONG_GOODBYE, coilemur: IS_GIVEN },
  moves(t, { who, lights }, { metal }) {
    const { face, shut } = faceAt(t, LONG_GOODBYE),
      gives = ease(t, ...GIVES),
      near = nearArm(t, gives),
      { at } = who.find(({ id }) => id === "pyranda")!;
    return {
      lights: byFlame(lights, t),
      who: changed(who, {
        coilemur: {
          gaze: faceAt(t, IS_GIVEN).face.gaze,
          // For me? Its tip comes up, turns once, and stops itself.
          behind: tailAtRest(metal, {
            end: waved(
              LOOKS_UP,
              (share) =>
                share *
                (24 * ease(t, SEES_NUT, SEES_NUT + 0.3) -
                  16 * bump(t, SEES_NUT - 0.25, SEES_NUT + 0.1)),
            ),
          }),
          act(s) {
            alive(s, t, 2, 0.7);
            tilts(s, 8 * ease(t, SEES_NUT - 0.05, SEES_NUT + 0.25));
            s.shut(blinks(t, [0.5, SEES_NUT - 0.02]));
          },
        },
        pyranda: {
          at: {
            ...at,
            x: mix(PAIR.pyranda, at.x, ease(t, ...SCOOTS)),
          },
          ...{ mood: face.mood, gaze: face.gaze },
          tail: poseBetween(WOUND, GLAD, ease(t, GIVES[0], GIVES[1] + 0.15)),
          arms: [
            arm("armL", between(SIDE.farHangs, HOLDS_OUT.far, gives)),
            ...(near.arms ?? []),
          ],
          ...(near.before ? { before: near.before, without: ["armR"] } : {}),
          act(s) {
            alive(s, t, 4, 0.7);
            s.move(0, -2 * bump(t, ...SCOOTS));
            // It shrinks from that a little.
            s.squash(1, 1 - 0.03 * bump(t, 0, SCOOTS[1]));
            // Its head on it once more before it goes.
            bows(s, 7 * bump(t, 0.6, 1.36) + 5 * gives);
            // (Its chin goes up, out of the way of what it holds out.)
            s.p.head.rotation += CHIN_UP.turns * gives;
            s.p.head.y -= CHIN_UP.by * gives;
            s.shut(
              Math.max(
                shut,
                ease(t, DRAWS_BACK[0], DRAWS_BACK[0] + 0.1) *
                  (1 - ease(t, DRAWS_BACK[1], DRAWS_BACK[1] + 0.1)),
              ),
            );
          },
        },
      }),
    };
  },
};

const STAY = lineIn(46, "ep3-n6-coilemur-stay-0"),
  FIVE_MINUTES = lineIn(46, "ep3-n7-voltkit-fine-five-0"),
  /** Its eyes come up at the end of what it asks. */
  ASKS_UP = 2.25,
  SEES_TAIL = 2.34,
  SIGHS = [2.46, 3.1] as const,
  /** On "Five" it is on its way down already. */
  GIVES_IN = [3.3, 3.72] as const,
  /** Along the floor, and down on those feet like a blanket. */
  TIP_COMES = [4.15, 5.35] as const;
/** The stairs; the tail, that lies still; the one who asked. */
const VOLTKIT_LOOKS: readonly FaceMark[] = [
  { from: 0, mood: "normal", gaze: "left" },
  { from: SEES_TAIL, mood: "normal", gaze: "down-right" },
  { from: 3.15, mood: "normal", gaze: "right" },
  { from: 4.95, mood: "gentle", gaze: "down" },
];
const ASKS: readonly FaceMark[] = [
  { from: 0, mood: "worried", gaze: "down" },
  { from: ASKS_UP, mood: "worried", gaze: "left" },
  { from: 3.55, mood: "normal", gaze: "left" },
];
const STAYS: Clip = {
  shot: shotOf(IT_SAID_HI_SHOTS, 46),
  seconds: 5.8,
  faces: { voltkit: VOLTKIT_LOOKS, coilemur: ASKS },
  moves(t, { who, lights }, { metal }) {
    const volt = faceAt(t, VOLTKIT_LOOKS),
      coil = faceAt(t, ASKS),
      taps = Math.max(...FOOT_TAPS.map((at) => bump(t, at - 0.24, at))),
      sighs = bump(t, ...SIGHS),
      sits = ease(t, ...GIVES_IN),
      lands = bump(t, GIVES_IN[1] - 0.06, GIVES_IN[1] + 0.26);
    return {
      lights: byFlame(lights, t),
      who: changed(who, {
        voltkit: {
          ...{ mood: volt.face.mood, gaze: volt.face.gaze },
          mouth: saying(FIVE_MINUTES, t, sighs > 0.2 ? "small" : "flat"),
          sits,
          ...(sits > 0.35 && { legs: sittingLegsToUs() }),
          arms: both(between(FRONT.hangs, FRONT.lap, sits)),
          tail: swaying(TAILS.low, t, 5),
          act(s) {
            alive(s, t, 3.2, 0.7);
            s.p.legR.y -= 2.4 * taps;
            s.squash(
              1 + 0.03 * sighs + 0.03 * lands,
              1 - 0.045 * sighs - 0.04 * lands,
            );
            s.p.head.y += 1.6 * ease(t, SIGHS[0] + 0.1, SIGHS[1]);
            // (Its still has it lean over; it sits upright.)
            tilts(s, -5 * sits);
            s.shut(Math.max(volt.shut, 0.9 * bump(t, 2.62, 3.05)));
          },
        },
        mossloth: {
          act(s) {
            alive(s, t, 1.1, 0.9);
            s.shut(blinks(t, [1.3, 4.3], 0.34));
          },
        },
        coilemur: {
          ...{ mood: coil.face.mood, gaze: coil.face.gaze },
          mouth: saying(
            STAY,
            t,
            t < 0.4 ? "shut" : t < 3.6 ? ("small" as const) : "shut",
            "worried",
          ),
          behind: tailAtRest(metal, {
            end: slidOut(
              TO_ITS_FEET[46],
              mix(OUT.corner, 1, ease(t, ...TIP_COMES)),
            ),
          }),
          act(s) {
            alive(s, t, 2, 0.7);
            tilts(s, -4 * ease(t, ASKS_UP, ASKS_UP + 0.4));
            s.shut(Math.max(coil.shut, blinks(t, [1.1, 4.7])));
          },
        },
        pyranda: {
          // (It wags once at "Fine".)
          tail: swung(
            swaying(TAILS.pleased, t, 4),
            24 * bump(t, 2.75, 3.1) - 14 * bump(t, 3.05, 3.4),
          ),
          mood: t > 3.5 ? "happy" : "gentle",
          mouth: "shut",
          act(s) {
            alive(s, t, 4, 0.8);
            s.shut(blinks(t, [2.0, 4.1]));
          },
        },
      }),
    };
  },
};

export const IT_SAID_HI: readonly Clip[] = [
  SITS_DOWN,
  KNOCK,
  IT_DOES_THAT,
  HOLDS_OUT_NUT,
  STAYS,
];
