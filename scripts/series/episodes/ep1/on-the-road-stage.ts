/** On the road: who steps, who glides, who runs, and who trips. */
import {
  alive,
  blinks,
  effort,
  seated,
  stride,
  type Speaks,
} from "../../engine/acting";
import { cameraAt } from "../../engine/camera";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import type { BoxPose } from "../../engine/studio";
import { bump, clamp, ease, mix } from "../../engine/time";
import { openWoods, type Thing } from "../../places/woods";
import { tallAt } from "../../places/woods-ground";
import type { Reach } from "../../props/reach";
import { drawStaticTrail } from "../../props/skills";
import { ON_THE_ROAD, ROAD } from "./on-the-road";
import { stumpBy } from "./road-things";
import { MOSSLOTH_AT, ROAD_Y, ROOT_X } from "./the-road";

type Shot = "steps" | "glides" | "backwards" | "root";
const shotAt = (t: number): Shot =>
  t < ROAD.glides
    ? "steps"
    : t < ROAD.backwards
      ? "glides"
      : t < ROAD.toRoot
        ? "backwards"
        : "root";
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
  if (shot === "backwards")
    return { x: cameraX(t) + 102 + 8 * Math.sin(t * 1.6), y: ROAD_Y };
  // The heel meets the root on the beat.
  return { x: ROOT_X + 16 - 150 * (ROAD.trip - t), y: ROAD_Y };
}
/** Where it sits down after its somersault. */
const SEAT_X = ROOT_X + 118;
const TUMBLES_S = 0.66;
const tumble = (t: number) => clamp((t - ROAD.trip) / TUMBLES_S);
/** Pyranda, on its last steps before the two of them stop dead. */
const STOPS = { at: ROAD.trip + 0.5, x: ROOT_X - 104 } as const;
const stillRuns = (t: number) =>
  shotAt(t) === "backwards" ? 1 : clamp((STOPS.at - t) / 1.25);
function runnerX(t: number) {
  if (shotAt(t) === "backwards")
    return cameraX(t) - 100 + 6 * Math.sin(t * 1.3);
  const left = stillRuns(t);
  return STOPS.x - 210 * left * (0.5 + 0.5 * left);
}

function placedAt(t: number): Placed[] {
  const shot = shotAt(t);
  const glider = gliderAt(t);
  const voltkit: Placed = {
    id: "voltkit",
    ...glider,
    tall: tallAt(glider.y),
    shadow: true,
  };
  if (shot === "steps")
    return [
      {
        id: "mossloth",
        x: mix(
          MOSSLOTH_AT.first,
          MOSSLOTH_AT.then,
          ease(t, ROAD.lifts, ROAD.steps),
        ),
        y: ROAD_Y,
        tall: TALL,
        shadow: true,
      },
      ...(t > ROAD.whoosh - 0.3 ? [voltkit] : []),
    ];
  if (shot === "glides") return [voltkit];
  const pyranda: Placed = {
    id: "pyranda",
    x: runnerX(t),
    y: ROAD_Y - 1,
    tall: TALL,
    shadow: true,
    holds: {
      ...{ what: "chestnuts", x: 9, y: 6, turn: 0.08 },
      squeezed: 0.05,
      under: ["armR"],
    },
  };
  if (shot === "backwards") return [pyranda, voltkit];
  // Off its feet, over, and down on its seat.
  const falls = tumble(t);
  return [
    pyranda,
    {
      ...voltkit,
      x: t < ROAD.trip ? glider.x : mix(ROOT_X + 16, SEAT_X, ease(falls, 0, 1)),
      y: ROAD_Y - 62 * Math.sin(Math.PI * falls),
      turn: Math.PI * 2 * ease(falls, 0, 1),
      shadow: falls === 0 || falls === 1,
    },
  ];
}

/** It shows off: a wave, and one eye shut. */
const WAVE = { from: 5.45, to: 7 } as const;
const waves = (t: number) =>
  ease(t, WAVE.from, WAVE.from + 0.2) * (1 - ease(t, WAVE.to - 0.2, WAVE.to));
/** Pyranda's arm goes out at what is behind that heel. */
const points = (t: number) =>
  ease(t, ROAD.sees, ROAD.sees + 0.18) *
  (1 - ease(t, ROAD.trip + 0.1, ROAD.trip + 0.5));
function reachesAt(t: number): (Reach & { depth: number })[] {
  const out: (Reach & { depth: number })[] = [];
  const wave = shotAt(t) === "backwards" ? waves(t) : 0;
  if (wave > 0.02) {
    const { x, y } = gliderAt(t),
      swings = Math.sin(t * 13) * 7;
    out.push({
      who: "voltkit",
      arm: {
        from: { x: x - 20, y: y - 96 },
        bend: { x: x - 74, y: y - 104 },
        to: { x: x - 50 - 34 * wave + swings, y: y - 100 - 92 * wave },
      },
      turn: -0.2 + swings * 0.03,
      size: 1.15,
      // Behind its head, out past its nose.
      depth: y - 0.5,
    });
  }
  const point = points(t);
  if (point > 0.02) {
    const x = runnerX(t),
      y = ROAD_Y - 1,
      shakes = Math.sin(t * 24) * 3 * point;
    out.push({
      who: "pyranda",
      arm: {
        from: { x: x + 24, y: y - 64 },
        bend: { x: x + 60, y: y - 50 },
        to: { x: x + 44 + 58 * point, y: y - 56 - 10 * point + shakes },
      },
      turn: 1.7,
      size: 1.15,
      depth: y + 0.5,
    });
  }
  return out;
}

function voltkit(t: number, speaks: Speaks): Acting {
  const shot = shotAt(t);
  const falls = tumble(t);
  const says = effort(speaks, t, "voltkit");
  if (t < ROAD.trip)
    return {
      // Round to face the others, and on backwards.
      facing:
        shot === "steps" || shot === "glides"
          ? "right"
          : t < ROAD.looksBack
            ? "left"
            : "right",
      mouth:
        speaks(t, "voltkit") ??
        (t >= ROAD.looksBack ? "eek" : shot === "steps" ? "open" : "own"),
      act(s) {
        alive(s, t, 4, 0.6);
        s.spin(0.13);
        s.p.legL.rotation = -0.34;
        s.p.legR.rotation = 0.3;
        s.p.armL.rotation = -2.3 + 0.05 * Math.sin(t * 9);
        s.p.armR.rotation = -2.3 - 0.05 * Math.sin(t * 9);
        s.p.tail.rotation = 0.25 + Math.sin(t * 7) * 0.12;
        s.move(0, -2 + 1.4 * Math.sin(t * 5.2));
        s.p.head.y -= says;
        // (Seen from the side, one eye shut is a wink.)
        if (shot === "backwards") s.shut(bump(t, 5.95, 6.45));
      },
    };
  return {
    facing: "left",
    mouth: "agape",
    act(s) {
      if (falls < 1) {
        s.p.armL.rotation = -1.4;
        s.p.armR.rotation = 1.2;
        s.p.legL.rotation = -0.5 * (1 - falls);
        s.p.legR.rotation = 0.5 * (1 - falls);
      }
      const down = ease(t, ROAD.trip + 0.52, ROAD.trip + 0.72);
      seated(s, "voltkit", down);
      alive(s, t, 3, 0.8 * down);
      // Its head goes after the box.
      s.p.head.rotation += 0.24 * down;
      s.p.ears.rotation -= 0.1 * down;
      s.shut(blinks(t, [11.1]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const runs = stillRuns(t);
  const turned = t > STOPS.at + 0.12;
  const says = effort(speaks, t, "pyranda");
  return {
    // Stops dead, and round after what flies back over it.
    facing: turned ? "left" : "right",
    mouth:
      speaks(t, "pyranda") ??
      (t >= ROAD.trip ? "agape" : t >= ROAD.sees ? "eek" : "small"),
    act(s) {
      if (runs > 0) {
        stride(s, t, 5.4, 0.12 + 0.66 * runs);
        s.spin(0.12 * runs - 0.1 * bump(t, STOPS.at - 0.4, STOPS.at));
      } else alive(s, t, 4, 1.1);
      if (turned) s.p.head.rotation += 0.24 * ease(t, STOPS.at, STOPS.at + 0.4);
      // Hugs the bag as it goes.
      s.p.armR.rotation = turned ? 0.6 : -0.7;
      s.p.armL.rotation = turned ? 0.7 : -0.6;
      s.p.ears.rotation = -0.14 * runs + 0.08 * Math.sin(t * 17) * runs;
      s.p.tail.rotation = 0.16 + 0.16 * Math.sin(t * 8.5) * runs;
      s.p.head.y -= 0.8 * says;
      s.shut(blinks(t, [6.1, 11.3]));
    },
  };
}
function mossloth(t: number): Acting {
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      alive(s, t, 1.3, 1.1);
      // One step. It takes its time.
      const lifts =
        ease(t, ROAD.lifts, 1.05) * (1 - ease(t, 1.2, ROAD.steps - 0.2));
      s.p.legR.rotation -= 0.62 * lifts;
      s.p.legR.y -= 3 * lifts;
      s.p.legL.rotation += 0.2 * lifts;
      s.p.armL.rotation += 0.24 * lifts;
      s.p.armR.rotation -= 0.24 * lifts;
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
      side = shot === "steps" || shot === "glides" ? 1 : -1;
    return {
      ...still,
      x: x + side * TALL * 0.12,
      y: y - tallAt(y) * 0.86 - 2 * Math.sin(t * 5.2),
      depth: y + 1,
      tip: side * (0.1 + 0.05 * Math.sin(t * 4.1)),
      lid: 0.8 * Math.max(0, Math.sin(t * 10.4)),
    };
  }
  // Up, over, and back where they came from.
  const k = t - ROAD.trip;
  if (k > 1.3) return undefined;
  return {
    ...still,
    x: ROOT_X - 12 - 250 * k,
    y: ROAD_Y - TALL * 0.86 - 330 * k + 95 * k * k,
    depth: 2000,
    turn: -0.1 - 4.6 * k,
  };
}

export const onTheRoadFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const { c } = studio;
    const stump = await stumpBy(c);
    const things = (t: number): Thing[] => {
      const shot = shotAt(t);
      return [
        ...(shot === "root" ? [stump] : []),
        {
          y: 0,
          draw: () =>
            drawStaticTrail(c, t, (at) =>
              at < ROAD.whoosh - 0.3 || at > ROAD.trip || shotAt(at) !== shot
                ? undefined
                : gliderAt(at, shot),
            ),
        },
      ];
    };
    return openWoods(studio, script, {
      boxNumber: () => 10,
      placedAt,
      poseAt: playedBy(script, { voltkit, pyranda, mossloth }),
      boxAt,
      things,
      reachesAt,
      lightAt: () => ({ night: [1, 0.975, 0.92], lights: [] }),
    });
  },
});
