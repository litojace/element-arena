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
  type LegPose,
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
  t < ROAD.trip
    ? shotAt(t) === "both" && t < ROAD.turned
    : tumble(t) >= TWISTS.to;
/** The box begins to go round so long before the head's drawing looks at us,
 *  and is round so long after: their turns are never far apart, in seconds. */
const BOX_ROUND = 0.12;
/** Which way it looks: -1 back at the others, 1 ahead, 0 at us. */
const looksAhead = (t: number) =>
  shotAt(t) === "both"
    ? 1 -
      2 *
        ease(t, ROAD.backwards - BOX_ROUND, ROAD.turnedBack + BOX_ROUND) *
        (1 - ease(t, ROAD.turns - BOX_ROUND, ROAD.turned + BOX_ROUND))
    : 1;
/** On its way round it is toward us. */
const turnsRound = (t: number) =>
  (t >= ROAD.backwards && t < ROAD.turnedBack) ||
  (t >= ROAD.turns && t < ROAD.turned);
/** On its head it twists round: from here to there it is toward us. */
const TWISTS = { from: 0.38, to: 0.56 } as const;
const twists = (t: number) =>
  t >= ROAD.trip && tumble(t) >= TWISTS.from && !facesLeft(t);
/** Those legs under a body that is so high up. */
const raised = (legs: readonly LegPose[], up: number) =>
  legs.map((leg) => ({
    ...leg,
    hip: { ...leg.hip, y: leg.hip.y - up },
    foot: { ...leg.foot, y: leg.foot.y - up },
  }));
/** Pyranda, on its last steps before the two of them stop dead. */
const STOPS = { at: ROAD.trip + 0.5, x: ROOT_X - 178 } as const;
/** It turns round to the box over it by way of us. */
const ROUND = { from: ROAD.over, to: ROAD.over + 0.12 } as const;
const turnsBack = (t: number) => t >= ROUND.from;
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
/** Backwards; and from its last push that way it goes round in the air, and
 *  bounds on: its next foot but one comes down under the root. */
const TURNS_X = glidesTo(ROAD.turns),
  REACH = BOUNDS.reach * SIZE,
  STEP = BOUNDS.step * SIZE;
const BACKWARDS = runOver({
  ...{ ...BOUNDS, from: AT_TURN - 600, backwards: true },
  to: TURNS_X - (2 * BOUNDS.reach + BOUNDS.step) * SIZE,
});
const TO_THE_ROOT: Way = {
  ...{ goes: 1, reach: REACH, rises: BOUNDS.rises, lifts: 3 },
  prints: [
    { at: TURNS_X - REACH - 40, far: true },
    { at: TURNS_X - REACH, far: false },
    { at: CAUGHT_X + REACH - 1.9 * STEP, far: true },
    { at: CAUGHT_X + REACH - STEP, far: false },
    { at: CAUGHT_X + REACH, far: true },
  ],
};
/** The way Voltkit is on. */
function wayAt(t: number, shot = shotAt(t)): Way {
  if (shot === "steps") return PAST;
  if (shot === "glides") return ALONG;
  return t < ROAD.turns ? BACKWARDS : TO_THE_ROOT;
}
const gliderGait = (t: number): Gait => {
  const { x, y } = gliderAt(t);
  return gaitAt(
    wayAt(t),
    { x, y, size: tallAt(y) / RIG_TALL },
    t < ROAD.trip && facesLeft(t) ? "left" : "right",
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

function voltkitsArms(t: number, swing: number): ArmPose[] {
  if (turnsRound(t)) return balancingToUs();
  if (twists(t)) return flungToUs();
  const sits = balancing(swing, {
    wave: waves(t),
    waved: Math.sin(t * 13),
    flung: ease(t, ROAD.trip, ROAD.trip + 0.12),
    down: lands(t),
  });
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
    turn: turnOnHead(looksAhead(t)),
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
    // (It turns round in the air.)
    legs: turnsRound(t) ? raised(hangingLegs(0, 1), rise) : legs,
    rise,
    arms: voltkitsArms(t, swing),
    crowned: crownedAt(t),
    tail: movedTail(VOLTKITS_TAIL, t, {
      sway: voltkitsSway,
      cuts: ON_THE_ROAD.cuts,
    }),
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
    arms: turnsBack(t) ? undefined : pyrandasArms(t),
    tail: movedTail(PYRANDAS_TAIL, t, {
      sway: pyrandasSway,
      cuts: ON_THE_ROAD.cuts,
      stands: (then) => ({ x: runnerX(then), y: ROAD_Y - 1 }),
    }),
    // (Once it has stopped, the rig's own two stand.)
    ...(stillRuns(t) > 0 && { legs: runs.legs, rise: runs.rise }),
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
      facing: turnsRound(t) ? "down" : facesLeft(t) ? "left" : "right",
      mouth: speaks(t, "voltkit") ?? (shot === "steps" ? "open" : "own"),
      act(s) {
        alive(s, t, 4, 0.3);
        s.spin(turnsRound(t) ? 0.03 : RUNS_LEANING);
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
  const turned = t >= ROUND.to;
  const says = effort(speaks, t, "pyranda");
  return {
    // Stops dead, and round after what flies back over it.
    facing: turned ? "left" : turnsBack(t) ? "down" : "right",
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
      if (turned)
        s.p.head.rotation += mix(
          0.24 * ease(t, STOPS.at, STOPS.at + 0.4),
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
      side = facesLeft(t)
        ? mix(
            1,
            -1,
            clamp((t - ROAD.backwards) / (ROAD.turnedBack - ROAD.backwards)) -
              clamp((t - ROAD.turns) / (ROAD.turned - ROAD.turns)),
          )
        : 1;
    const box = onCrown(
      { x, y: y - (rise * tall) / RIG_TALL, tall },
      side * RUNS_LEANING,
    );
    return {
      ...still,
      ...box,
      view: onHead(box, looksAhead(t)),
      depth: y + 1,
      tip: side * (0.1 + 0.05 * swing),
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
      ease(t, TOSSED, TOSSED + 0.16),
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
