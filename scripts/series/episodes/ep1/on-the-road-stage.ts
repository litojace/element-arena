/** On the road: who steps, who glides, who runs, and who trips. */
import { inWoods, onHead, thrown, turnOnHead } from "./box-views";
import {
  alive,
  blinks,
  effort,
  onItsWay,
  seated,
  type Speaks,
} from "../../engine/acting";
import type { ArmPose } from "../../engine/arms";
import { arm, atRest, SIDE, strides, turning } from "../../engine/arm-poses";
import { HUGGED } from "../../engine/holding";
import { between } from "../../engine/skeleton";
import { onCrown } from "../../props/on-crown";
import { cameraAt } from "../../engine/camera";
import {
  gaitAt,
  gaitRound,
  pushesOf,
  runOver,
  stepsOver,
  type Gait,
  type Way,
} from "../../engine/gait";
import {
  hangingLegs,
  legsBetween,
  sittingLegs,
  tuckedLegs,
} from "../../engine/legs";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL, type BoxPose, type Studio } from "../../engine/studio";
import { drawFlyingShadow } from "../../props/flying-shadow";
import { movedTail } from "../../engine/tail-moves";
import { ON_THE_ROAD_TAILS } from "./tails";
import { bounce, drawnOut, pressed } from "../../engine/give";
import { bump, clamp, ease, mix, swings, unsure } from "../../engine/time";
import { isTurning, turnedAt } from "../../engine/turn-round";
import { openWoods, type Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import { drawStaticTrail } from "../../props/skills";
import { drawPuffs, PUFF_LASTS } from "../../props/step-dust";
import { ASKS, balancing, balancingToUs, flungToUs } from "./balancing";
import {
  AT_TURN,
  ON_THE_ROAD,
  ROAD,
  RUNS_LEANING,
  TOSSED,
  TURNS,
} from "./on-the-road";
import { puddles, rootOver } from "./road-things";
import { byPuddle } from "../../props/rain-puddle";
import { CAUGHT_X, MOSSLOTH_AT, ROAD_Y, ROOT_X } from "./the-road";
import {
  boxGoes,
  glidesTo,
  goesOver,
  HITS,
  RUNS_REACH,
  shadeInFlight,
  tumble,
} from "./the-trip";

type Shot = "steps" | "glides" | "both";
const shotAt = (t: number): Shot =>
  t < ROAD.glides ? "steps" : t < ROAD.backwards ? "glides" : "both";
const TALL = tallAt(ROAD_Y);
const cameraX = (t: number) => cameraAt(t, ON_THE_ROAD.camera).x;

/** Past Mossloth it goes by on the near side of the road. */
const NEAR_SIDE = ROAD_Y + 26;
/** Where Voltkit's feet are while it glides, in the shot that shows it. */
function gliderAt(t: number, shot = shotAt(t)) {
  if (shot === "steps")
    return {
      x: MOSSLOTH_AT.then - 330 + 1000 * (t - ROAD.whoosh + 0.05),
      y: NEAR_SIDE,
    };
  if (shot === "glides")
    return { x: cameraX(t) - 24 + 18 * Math.sin(t * 1.1), y: ROAD_Y };
  return { x: glidesTo(t), y: ROAD_Y };
}
/** On from the speed the two of them go at, over `seconds`, to that spot. */
function coasts(from: number, to: number, k: number, seconds: number) {
  const slows = (ROAD.speed * seconds) / (to - from) - 1;
  return mix(from, to, k * (1 + slows * (1 - k)));
}
/** How far down on its seat it is. */
const lands = (t: number) => ease(t, ROAD.flies + 0.52, ROAD.flies + 0.72);
/** Which way Voltkit faces: back at the others while it runs backwards, and
 *  the way it came once it has turned over. */
const facesLeft = (t: number) =>
  t < ROAD.trip ? looks(t).chest < 0 : tumble(t) >= TWISTS.to;
/** Which way each part of it looks: -1 back at the others, 1 ahead. */
const looks = (t: number) =>
  turnedAt(t < TURNS.on.from ? TURNS.back : TURNS.on, t);
/** The box is heavy: round with that head, it goes on a little and comes back,
 *  in radians. */
const wobbles = (t: number) =>
  Object.values(TURNS).reduce(
    (sum, { from, to, toward }) =>
      sum + toward * 0.07 * swings(t, mix(from, to, 0.5), 15, 6),
    0,
  );
/** On its head it twists round: from here to there it is toward us. */
const TWISTS = { from: 0.38, to: 0.56 } as const;
const twists = (t: number) =>
  t >= ROAD.trip && tumble(t) >= TWISTS.from && !facesLeft(t);
/** Pyranda, on its last steps before the two of them stop dead. */
const STOPS = { at: ROAD.trip + 0.5, x: ROOT_X - 178 } as const;
/** It turns round after the box that goes back over it, its eyes on that all
 *  the way. */
const LOOKS_BACK = {
  ...{ from: ROAD.over - 0.1, to: ROAD.over + 0.27 },
  toward: -1,
} as const;
const follows = (t: number) => turnedAt(LOOKS_BACK, t);
/** Its head goes up to the box, whichever way it faces, in radians. */
const looksUp = (t: number) =>
  -0.24 * follows(t).head * ease(t, STOPS.at - 0.2, STOPS.at + 0.3);
const SLOWS_S = STOPS.at - ROAD.turns;
const stillRuns = (t: number) => clamp((STOPS.at - t) / SLOWS_S);
const behindAt = (t: number) => cameraX(t) - 143 + 4 * Math.sin(t * 1.3);
const runnerX = (t: number) =>
  t < ROAD.turns
    ? behindAt(t)
    : coasts(behindAt(ROAD.turns), STOPS.x, 1 - stillRuns(t), SLOWS_S);

const SIZE = TALL / RIG_TALL;
/** Voltkit on its static: long bounds, off one foot and on to the other, and
 *  how far such a foot is down, in rig units. */
const BOUNDS = { size: SIZE, step: 27, reach: RUNS_REACH, rises: 3.2 } as const;
/** Past Mossloth it hardly touches the road. */
const PAST = runOver({
  ...{ from: MOSSLOTH_AT.then - 700, to: MOSSLOTH_AT.then + 900 },
  ...{ ...BOUNDS, size: tallAt(NEAR_SIDE) / RIG_TALL, step: 110 },
});
const ALONG = runOver({ from: 1400, to: 2400, ...BOUNDS });
/** Backwards; round over its left foot; and it bounds on: its next foot but one
 *  comes down under the root. */
const TURNS_X = glidesTo(ROAD.turns),
  REACH = BOUNDS.reach * SIZE,
  STEP = BOUNDS.step * SIZE;
const BACKWARDS = runOver({
  ...{ ...BOUNDS, from: AT_TURN - 600, backwards: true },
  to: TURNS_X - (2 * BOUNDS.reach + BOUNDS.step) * SIZE,
});
/** All of the way of the two of them. His far foot is told as he looks ahead:
 *  backwards it is the near one. */
const TO_THE_ROOT: Way = {
  ...BACKWARDS,
  prints: [
    ...BACKWARDS.prints.map((it) => ({ ...it, far: !it.far })),
    // (Round past us as he turns, and down as the other one goes up.)
    { at: TURNS_X + 1.45 * REACH, far: false },
    { at: CAUGHT_X + REACH - 1.9 * STEP, far: true },
    { at: CAUGHT_X + REACH - STEP, far: false },
    { at: CAUGHT_X + REACH, far: true },
  ],
};
/** The way Voltkit is on. */
function wayAt(t: number, shot = shotAt(t)): Way {
  if (shot === "steps") return PAST;
  if (shot === "glides") return ALONG;
  return TO_THE_ROOT;
}
const gliderGait = (t: number): Gait => {
  const { x, y } = gliderAt(t);
  return gaitRound(
    wayAt(t),
    { x, y, size: tallAt(y) / RIG_TALL },
    t < ROAD.trip ? looks(t).hips : 1,
    1,
  );
};
/** Pyranda after it: short legs, quick steps, shorter and shorter at the end. */
const AFTER_IT = runOver({
  ...{ from: AT_TURN - 800, to: STOPS.x, stops: true },
  ...{ size: SIZE, step: 18, reach: 6.5 },
});
const runnerGait = (t: number) =>
  gaitAt(AFTER_IT, { x: runnerX(t), y: ROAD_Y - 1, size: SIZE }, "right");
/** Mossloth's one step takes it on by just that. */
const ONE_STEP = stepsOver({
  ...{ from: MOSSLOTH_AT.first, to: MOSSLOTH_AT.then },
  ...{ size: SIZE, lifts: 4 },
});
const mosslothX = (t: number) =>
  mix(MOSSLOTH_AT.first, MOSSLOTH_AT.then, ease(t, ROAD.lifts, ROAD.steps));
const mosslothGait = (t: number) =>
  gaitAt(ONE_STEP, { x: mosslothX(t), y: ROAD_Y, size: SIZE }, "right");

const fromTheSide = (t: number, swing: number) =>
  balancing(swing, {
    wave: waves(t),
    waved: Math.sin(t * 13),
    flung: ease(t, ROAD.trip, ROAD.trip + 0.12),
    down: lands(t),
  });
/** Its tail does so for longer. */
const tailComesRound = (t: number) =>
  t < ROAD.trip && (isTurning(looks(t)) || Math.abs(looks(t).tail) < 1);
/** Between the game's own pictures of it, as it goes round. */
function roundAt(t: number): Placed["round"] {
  const looking = looks(t);
  if (t >= ROAD.trip || !isTurning(looking)) return undefined;
  const [far, near] = fromTheSide(t, gliderGait(t).swing);
  return {
    ...looking,
    fromTheSide: { far: far.bones, near: near.bones },
  };
}
function voltkitsArms(t: number, swing: number): ArmPose[] {
  if (roundAt(t)) return balancingToUs();
  if (twists(t)) return flungToUs();
  const sits = fromTheSide(t, swing);
  return turning(sits, ASKS, ease(t, ROAD.asksWhere, ROAD.asksWhere + 0.2));
}
const VOLTKITS_TAIL = ON_THE_ROAD_TAILS.voltkit,
  PYRANDAS_TAIL = ON_THE_ROAD_TAILS.pyranda(STOPS.at, ROAD.seeks);
const voltkitsSway = (t: number) =>
  t < ROAD.trip ? 9 * gliderGait(t).swing : 5 * lands(t) * Math.sin(t * 2.1);
const pyrandasSway = (t: number) =>
  mix(4 * Math.sin(t * 2.3), 10 * runnerGait(t).swing, stillRuns(t));
/** With the box between its ears, until it is up past them: so long after that
 *  head throws it, seconds. */
const PAST_THE_EARS = 0.24;
const hasBoxOn = (t: number) => t < TOSSED + PAST_THE_EARS;
/** Its ears are beside the box, and come back up as that goes. */
const crownedAt = (t: number): Placed["crowned"] =>
  hasBoxOn(t) && {
    by: 1 - ease(t, TOSSED, TOSSED + PAST_THE_EARS),
    turn: turnOnHead(looks(t).worn),
  };
function placedAt(t: number): Placed[] {
  const shot = shotAt(t);
  const glider = gliderAt(t),
    { legs, rise, swing } = gliderGait(t);
  const voltkit: Placed = {
    id: "voltkit",
    ...glider,
    tall: tallAt(glider.y),
    shadow: true,
    legs,
    rise,
    round: roundAt(t),
    arms: voltkitsArms(t, swing),
    crowned: crownedAt(t),
    tail: {
      ...movedTail(VOLTKITS_TAIL, t, {
        sway: voltkitsSway,
        cuts: ON_THE_ROAD.cuts,
      }),
      ...(tailComesRound(t) && { round: looks(t).tail }),
    },
  };
  if (shot === "steps")
    return [
      {
        id: "mossloth",
        x: mosslothX(t),
        y: ROAD_Y,
        tall: TALL,
        shadow: true,
        legs: mosslothGait(t).legs,
        arms: turning(
          atRest("mossloth", { fromUs: false }),
          strides("mossloth", 1),
          0.6 * lifted(t),
        ),
      },
      ...(t > ROAD.whoosh - 0.3 ? [voltkit] : []),
    ];
  if (shot === "glides") return [voltkit];
  const runs = runnerGait(t);
  const pyranda: Placed = {
    id: "pyranda",
    x: runnerX(t),
    y: ROAD_Y - 1,
    tall: TALL,
    shadow: true,
    holds: {
      // Under the near arm: the other is free to point.
      what: "chestnuts",
      x: mix(HUGGED.side.x, LOWERED.x, points(t)),
      // (The road shakes as Voltkit comes down on it.)
      y:
        mix(HUGGED.side.y, LOWERED.y, points(t)) -
        1.3 * bump(t, HITS + 0.03, HITS + 0.22),
      squeezed: 0.05 + 0.07 * points(t),
      hugged: true,
    },
    arms: pyrandaTurns(t)
      ? atRest("pyranda", { fromUs: true, hugs: true })
      : t < LOOKS_BACK.from
        ? pyrandasArms(t)
        : undefined,
    round: pyrandasRound(t),
    tail: {
      ...movedTail(PYRANDAS_TAIL, t, {
        sway: pyrandasSway,
        cuts: ON_THE_ROAD.cuts,
        stands: (then) => ({ x: runnerX(then), y: ROAD_Y - 1 }),
      }),
      ...(pyrandasTailComesRound(t) && { round: follows(t).tail }),
    },
    // (Once it has stopped, the rig's own two stand.)
    ...(stillRuns(t) > 0 && { legs: runs.legs, rise: runs.rise }),
    ...(pyrandaTurns(t) && { legs: standsRound(t) }),
  };
  if (t < ROAD.trip) return [pyranda, voltkit];
  // By the toe; then off its feet, over, and down on its seat.
  const falls = tumble(t),
    bounces = bounce(t, HITS);
  return [
    pyranda,
    {
      ...voltkit,
      ...goesOver(t, TALL, REACH),
      shadow: falls === 0 || falls === 1,
      legs:
        falls === 0
          ? legs
          : twists(t)
            ? hangingLegs(0, 1)
            : // (Seated, they go up and down with the body.)
              legsBetween(
                legsBetween(
                  legs,
                  tuckedLegs(facesLeft(t) ? "left" : "right"),
                  ease(t, ROAD.flies, ROAD.flies + 0.13),
                ),
                sittingLegs("left", 1),
                lands(t),
              ),
      ...(falls === 1 && { rise: bounces }),
      depth: ROAD_Y,
    },
  ];
}

const pyrandaTurns = (t: number) => t >= ROAD.trip && isTurning(follows(t));
/** Its tail does so for longer. */
const pyrandasTailComesRound = (t: number) =>
  pyrandaTurns(t) || Math.abs(follows(t).tail) < 1;
function pyrandasRound(t: number): Placed["round"] {
  if (!pyrandaTurns(t)) return undefined;
  const { holds, farHolds } = SIDE;
  return { ...follows(t), fromTheSide: { far: farHolds, near: holds } };
}
/** On the spot, its feet come round under it. */
const standsRound = (t: number) =>
  gaitRound(
    AFTER_IT,
    { x: runnerX(t), y: ROAD_Y - 1, size: SIZE },
    follows(t).hips,
    1,
  ).legs.map(({ sinks: _, ...leg }) => ({ ...leg, near: false }));

/** It shows off: a wave, and one eye shut. */
const WAVE = { from: 5.45, to: 7.3 } as const;
const waves = (t: number) =>
  ease(t, WAVE.from, WAVE.from + 0.2) * (1 - ease(t, WAVE.to - 0.2, WAVE.to));
/** Pyranda's far paw goes out at what is on the ground behind that heel, under
 *  its chin; the near arm holds the bag lower. All of it leans after. */
const points = (t: number) =>
  ease(t, ROAD.sees, ROAD.sees + 0.18) *
  (1 - ease(t, ROAD.trip + 0.1, STOPS.at + 0.1));
/** The bag then, clear of that arm, and the near one round it. */
const LOWERED = { x: 5, y: 17.5 } as const,
  ROUND_LOW = { upper: -14, fore: 52 } as const;
/** Straight out, over the chestnuts. */
const POINTS = { upper: 80, fore: 96 } as const;
function pyrandasArms(t: number): ArmPose[] {
  const point = points(t),
    hangs = 3 * unsure(t) * point,
    { upper, fore } = between(SIDE.farHolds, POINTS, point);
  return [
    arm("armL", { upper: upper + hangs, fore: fore + hangs }),
    arm("armR", between(SIDE.holds, ROUND_LOW, point)),
  ];
}

/** Up, and slowly along the sky, each a little after the other. */
const looksFor = (t: number, later: number) =>
  0.24 + 0.1 * Math.sin((t - ROAD.seeks - later) * 3.2);
function voltkit(t: number, speaks: Speaks): Acting {
  const shot = shotAt(t);
  const says = effort(speaks, t, "voltkit"),
    { rise } = gliderGait(t);
  if (t < ROAD.trip)
    return {
      facing: roundAt(t) ? "down" : facesLeft(t) ? "left" : "right",
      mouth: speaks(t, "voltkit") ?? (shot === "steps" ? "open" : "own"),
      act(s) {
        alive(s, t, 4, 0.3);
        s.spin(RUNS_LEANING);
        s.move(0, -rise);
        s.p.head.y -= says;
        // (Seen from the side, one eye shut is a wink.)
        if (shot === "both") s.shut(bump(t, 5.95, 6.45));
      },
    };
  return {
    // (It turns round while it is over its own head.)
    facing: twists(t) ? "down" : facesLeft(t) ? "left" : "right",
    mouth: speaks(t, "voltkit") ?? (t < ROAD.seeks ? "agape" : "eek"),
    act(s) {
      // Its toe stops and it goes on as it was: its head a moment later, its
      // ears and wings later still.
      const hung = 1 - ease(t, ROAD.flies, ROAD.flies + 0.3);
      s.spin(RUNS_LEANING * hung);
      s.move(0, -rise * hung);
      s.p.head.rotation -=
        0.08 * bump(t, ROAD.trip, ROAD.trip + 0.1) -
        0.2 * bump(t, ROAD.trip + 0.06, ROAD.trip + 0.4);
      const after = swings(t, ROAD.trip + 0.05);
      s.p.ears.rotation -= 0.24 * after;
      s.p.wings.rotation -= 0.3 * after;
      if (t < ROAD.flies) return;
      const down = lands(t);
      seated(s, "voltkit", down);
      alive(s, t, 3, 0.8 * down);
      drawnOut(s, t, {
        from: ROAD.flies + 0.02,
        to: ROAD.flies + 0.3,
        by: 0.1,
      });
      pressed(s, t, HITS);
      s.move(0, -bounce(t, HITS));
      // (Its ears and wings come after the rest of it.)
      const late = swings(t, HITS + 0.05);
      s.p.ears.rotation += 0.3 * late;
      s.p.wings.rotation += 0.24 * late;
      // Its head goes after the box; then up and about, where it might be.
      const looks = ease(t, ROAD.seeks, ROAD.seeks + 0.3);
      s.p.head.rotation += 0.24 * down * (1 - looks) + looksFor(t, 0) * looks;
      s.p.head.y -= 1.2 * bump(t, ROAD.asksWhere, ROAD.asksWhere + 0.5);
      s.p.ears.rotation -= 0.1 * down;
      s.shut(blinks(t, [11.1]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const runs = stillRuns(t),
    gait = runnerGait(t);
  const turned = t >= ROAD.trip && follows(t).head < 0;
  const says = effort(speaks, t, "pyranda");
  return {
    // Stops dead, and round after what flies back over it.
    facing: pyrandaTurns(t) ? "down" : turned ? "left" : "right",
    mouth:
      speaks(t, "pyranda") ??
      // (Shut again for Voltkit's words: only the one who speaks has it open.)
      (t < ROAD.sees || t >= ROAD.ow
        ? "small"
        : t < ROAD.trip
          ? "small"
          : "agape"),
    act(s) {
      if (runs > 0) {
        onItsWay(s, gait);
        s.spin(0.12 * Math.min(1, 6 * runs) + 0.12 * points(t));
      } else alive(s, t, 4, 1.1);
      // (Forward as long as it goes on; back only as it stops.)
      s.spin(-0.1 * bump(t, STOPS.at - 0.04, STOPS.at + 0.34));
      s.p.head.rotation += mix(
        looksUp(t),
        looksFor(t, 0.5),
        ease(t, ROAD.seeks + 0.2, ROAD.seeks + 0.6),
      );
      s.p.ears.rotation = -0.14 * runs + 0.08 * gait.swing * runs;
      s.p.head.y -= 0.8 * says;
      s.shut(blinks(t, [6.1]));
    },
  };
}
/** How far Mossloth's foot is up: one step, and it takes its time. */
const lifted = (t: number) =>
  ease(t, ROAD.lifts, 1.05) * (1 - ease(t, 1.2, ROAD.steps - 0.2));
function mossloth(t: number): Acting {
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      alive(s, t, 1.3, 1.1);
      const lifts = lifted(t);
      s.move(0, -mosslothGait(t).rise);
      s.spin(0.05 * lifts);
      // What goes by takes the leaf on its head along a little.
      const blown = bump(t, ROAD.whoosh + 0.02, ROAD.whoosh + 0.65);
      s.p.flame.rotation = 0.35 * blown;
      s.spin(0.03 * blown);
      s.shut(blinks(t, [2.3], 0.42));
    },
  };
}

/** On a head, and then not. */
function boxAt(
  t: number,
): (BoxPose & { x: number; y: number; depth?: number }) | undefined {
  const still = { hop: 0, tip: 0, lid: 0 };
  const shot = shotAt(t);
  if (shot === "steps" && t < ROAD.whoosh - 0.3) return undefined;
  if (t < ROAD.trip) {
    const { x, y } = gliderAt(t),
      tall = tallAt(y),
      { rise, swing } = gliderGait(t),
      { chest: leans, worn } = looks(t);
    const box = onCrown(
      { x, y: y - (rise * tall) / RIG_TALL, tall },
      leans * RUNS_LEANING,
    );
    return {
      ...still,
      ...box,
      view: onHead(box, worn),
      depth: y + 1,
      tip: leans * (0.1 + 0.05 * swing) + wobbles(t),
      // (It hops a little as each foot takes the weight.)
      hop: 1.1 * Math.max(0, -rise / BOUNDS.rises),
    };
  }
  // Forward with that head; then up, over, and back where they came from.
  const goes = boxGoes(t);
  return (
    goes && { ...still, ...goes, view: thrown(goes, t - TOSSED), depth: 2000 }
  );
}

/** How the camera sees the road there. */
const onRoad = (x: number) => inWoods({ x, y: ROAD_Y }, 0);
/** What nothing holds up has its shadow on the road under it: the box from the
 *  moment that head throws it, and Voltkit from his toe to his seat. */
function drawShadowsOfFlight(studio: Studio, t: number) {
  const falls = tumble(t);
  if (falls > 0 && falls < 1)
    studio.contactShadow(
      ...([goesOver(t, TALL, REACH).x, ROAD_Y] as const),
      ...([SIZE * 34 * (1 - 0.3 * highest(falls))] as const),
      0.5 * (1 - 0.5 * highest(falls)),
    );
  const box = t > TOSSED && boxAt(t);
  if (box)
    drawFlyingShadow(
      ...([studio, box, { y: ROAD_Y, view: onRoad(box.x) }] as const),
      shadeInFlight(t),
    );
}
/** Up and down again, in the middle of it the highest. */
const highest = (falls: number) => Math.sin(Math.PI * falls);

export const onTheRoadFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const { c } = studio;
    const root = await rootOver(c);
    const things = (t: number): Thing[] => {
      const shot = shotAt(t);
      return [
        puddles(c, 1, placedAt(t).map(byPuddle)),
        { y: 1.2, draw: () => drawShadowsOfFlight(studio, t) },
        ...(shot === "both" ? root : []),
        {
          y: 0,
          draw: () =>
            drawStaticTrail(c, t, (at) =>
              at < ROAD.whoosh - 0.3 || at > ROAD.trip || shotAt(at) !== shot
                ? undefined
                : { ...gliderAt(at, shot), from: gliderGait(at).behind },
            ),
        },
        ...(shot === "both"
          ? [
              {
                y: ROAD_Y - 2,
                draw: () =>
                  drawPuffs(
                    c,
                    pushesOf(AFTER_IT, t, PUFF_LASTS, (at) =>
                      at > ROAD.backwards ? runnerX(at) : undefined,
                    ).map((it) => ({ ...it, y: ROAD_Y })),
                  ),
              },
            ]
          : []),
      ];
    };
    return openWoods(studio, script, {
      where: (t) => (t < ROAD.backwards ? "bend" : "pastTheBend"),
      boxNumber: () => 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt,
      things,
      lightAt: () => ({ night: [1, 0.975, 0.92], lights: [] }),
    });
  },
});
