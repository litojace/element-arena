/** On the road: who runs, who trips, and what falls very slowly. */
import {
  alive,
  blinks,
  effort,
  seated,
  stride,
  type Speaks,
} from "../../engine/acting";
import { cameraAt } from "../../engine/camera";
import { put, paintProp, type Picture } from "../../engine/paint";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import type { BoxPose } from "../../engine/studio";
import { bump, clamp, ease, jolt, mix } from "../../engine/time";
import { openWoods, type Thing } from "../../places/woods";
import { groundAt, tallAt } from "../../places/woods-ground";
import { K, thinInk } from "../../../../apps/client/src/lobby-dens/kit";
import { BOX } from "../../props/box";
import { paintSprig } from "../../props/sprig";
import { drawSlowBubble, drawStaticTrail } from "../../props/skills";
import { HILL, ON_THE_ROAD, ROAD, ROAD_Y } from "./on-the-road";

type Shot =
  "glide" | "runs" | "steps" | "looksBack" | "watch" | "fall" | "gathers";
const shotAt = (t: number): Shot =>
  t < ROAD.runs
    ? "glide"
    : t < ROAD.steps
      ? "runs"
      : t < ROAD.looksBack
        ? "steps"
        : t < ROAD.watch
          ? "looksBack"
          : t < ROAD.fall
            ? "watch"
            : t < ROAD.gathers
              ? "fall"
              : "gathers";
const HILLY: Record<Shot, boolean> = {
  glide: true,
  runs: true,
  steps: false,
  looksBack: true,
  watch: true,
  fall: false,
  gathers: false,
};
const TALL = tallAt(ROAD_Y);
const cameraX = (t: number) => cameraAt(t, ON_THE_ROAD.camera).x;
const onHill = (x: number) => groundAt(ROAD_Y, x, HILL);

/** Where Voltkit's feet are while it glides. */
const gliderX = (t: number) =>
  t < ROAD.runs
    ? cameraX(t) - 24 + 18 * Math.sin(t * 1.1)
    : cameraX(t) - 40 + 50 * ease(t, ROAD.looksBack, ROAD.trip);
const TRIP_X = gliderX(ROAD.trip);
/** Where it sits down after its somersault. */
const SEAT_X = TRIP_X + 74;
const runnerX = (t: number) => SEAT_X - 186 - 270 * slowing(runsUp(t));
const ROOT = { x: TRIP_X + 26, y: onHill(TRIP_X + 26) + 5 } as const;
/** How far Pyranda still has to run, 1 to 0, to where the other one sat down;
 *  and the two of them back to the box. */
const runsUp = (t: number) => 1 - clamp((t - ROAD.watch) / 1);
const comesBack = (t: number, late: number) =>
  1 - clamp((t - ROAD.gathers - late) / (ROAD.here - ROAD.gathers - LATE));
/** Voltkit had to get up first: it skids in after Pyranda. */
const LATE = 0.3;
/** Running, and slowing down over the last steps. */
const slowing = (left: number) => left * (0.55 + 0.45 * left);
/** Where Mossloth stands when the box comes down, and where it lands. */
const MOSSLOTH = { x: 1538, y: ROAD_Y } as const;
const LANDING = { x: 1416, y: ROAD_Y + 6 } as const;
/** They come back up the road's far side, behind Mossloth and the box. */
const FAR_SIDE = ROAD_Y - 36;
const BACK_FROM = { voltkit: 340, pyranda: 450 } as const;
/** Pyranda goes on past the box, round its end, and turns to it. */
const PYRANDA_STOPS = 1300;
function pyrandaComes(t: number) {
  const x = PYRANDA_STOPS + BACK_FROM.pyranda * slowing(comesBack(t, 0));
  const round = 1 - clamp((x - PYRANDA_STOPS) / 50);
  const y = mix(FAR_SIDE, ROAD_Y + 1, ease(round, 0, 1));
  return { x, y, tall: tallAt(y) };
}
/** Whoever turns round shows its front on the way. */
const TURNS_S = 0.12;
/** The box in the air over Mossloth: the top of its arc in that shot. */
const CAUGHT = { x: 1512, y: 446 } as const;

function placedAt(t: number): Placed[] {
  const shot = shotAt(t);
  if (shot === "glide")
    return [
      {
        id: "voltkit",
        x: gliderX(t),
        y: onHill(gliderX(t)),
        tall: TALL,
        shadow: true,
      },
    ];
  if (shot === "runs") {
    const x = cameraX(t) + 4;
    return [{ id: "pyranda", x, y: onHill(x), tall: TALL, shadow: true }];
  }
  if (shot === "steps")
    return [
      {
        id: "mossloth",
        x: 1352 + 24 * ease(t, 6.2, 7),
        y: ROAD_Y,
        tall: TALL,
        shadow: true,
      },
    ];
  if (shot === "looksBack") {
    // Off its feet, over, and down on its seat.
    const falls = clamp((t - ROAD.trip) / 0.62);
    const x =
      t < ROAD.trip ? gliderX(t) : mix(TRIP_X, SEAT_X, ease(falls, 0, 1));
    return [
      {
        id: "voltkit",
        x,
        y: onHill(x) - 46 * Math.sin(Math.PI * falls),
        tall: TALL,
        turn: Math.PI * 2 * ease(falls, 0, 1),
        shadow: falls === 0 || falls === 1,
      },
    ];
  }
  if (shot === "watch")
    return [
      { id: "voltkit", x: SEAT_X, y: onHill(SEAT_X), tall: TALL, shadow: true },
      {
        id: "pyranda",
        x: runnerX(t),
        y: onHill(runnerX(t)),
        tall: TALL,
        shadow: true,
      },
    ];
  if (shot === "fall")
    return [{ id: "mossloth", ...MOSSLOTH, tall: TALL, shadow: true }];
  return [
    { id: "mossloth", ...MOSSLOTH, tall: TALL, shadow: true },
    {
      id: "voltkit",
      x: 1424 + BACK_FROM.voltkit * slowing(comesBack(t, LATE)),
      y: FAR_SIDE,
      tall: tallAt(ROAD_Y - 22),
      shadow: true,
    },
    { id: "pyranda", ...pyrandaComes(t), shadow: true },
  ];
}
function voltkit(t: number, speaks: Speaks): Acting {
  const shot = shotAt(t);
  const carries = t < ROAD.trip;
  const says = effort(speaks, t, "voltkit");
  const mouth = speaks(t, "voltkit");
  if (carries && shot !== "gathers")
    return {
      // Looks back over the slope to show off.
      facing: t < ROAD.looksBack + 0.4 ? "right" : "left",
      mouth: mouth ?? "own",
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
      },
    };
  if (shot === "looksBack")
    return {
      facing: "left",
      mouth: mouth ?? "eek",
      act(s) {
        const falls = clamp((t - ROAD.trip) / 0.62);
        s.p.armL.rotation = -1.4;
        s.p.armR.rotation = 1.2;
        s.p.legL.rotation = -0.5 * (1 - falls);
        s.p.legR.rotation = 0.5 * (1 - falls);
        if (falls === 1) seated(s, "voltkit", ease(t, 9.72, 9.95));
      },
    };
  if (shot === "watch")
    return {
      facing: "left",
      mouth: "eek",
      act(s) {
        seated(s, "voltkit");
        alive(s, t, 3, 0.8);
        const up = 0.26 - 0.1 * ease(t, 10.3, 11.8);
        s.p.head.rotation += up;
        s.p.armL.rotation -= 0.5;
        s.p.ears.rotation -= 0.1;
        s.shut(blinks(t, [11.2]));
      },
    };
  const running = comesBack(t, LATE);
  if (running > 0)
    return {
      facing: "left",
      mouth: "eek",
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
  return {
    facing: "down",
    mouth: mouth ?? "shut",
    act(s) {
      alive(s, t, 3, 1);
      const proud = ease(t, 23.9, 24.4);
      s.p.armL.rotation = 0.14 + proud * (0.5 + 0.25 * says);
      s.p.armR.rotation = -0.14 - proud * (0.5 + 0.25 * says);
      s.p.head.rotation += 0.09 * bump(t, 18.6, 22.8);
      s.p.tail.rotation = Math.sin(t * (2 + 3 * proud)) * 0.14;
      const start = jolt(t, ROAD.knock, 30, 7);
      s.move(0, -5 * Math.max(0, start));
      s.shut(blinks(t, [19.4, 21.7, 23.8]));
    },
  };
}
function pyranda(t: number, speaks: Speaks): Acting {
  const shot = shotAt(t);
  const says = effort(speaks, t, "pyranda");
  if (shot === "watch")
    return {
      facing: "right",
      mouth: "eek",
      act(s) {
        const running = runsUp(t),
          there = 1 - running;
        if (running > 0) stride(s, t, 5.4, 0.15 + 0.63 * running);
        else alive(s, t, 4, 1.1);
        s.spin(0.12 * running);
        const looksUp = ease(t, ROAD.watch + 0.5, ROAD.watch + 1);
        s.p.head.rotation -= looksUp * (0.24 - 0.08 * ease(t, 11.1, 11.8));
        s.p.armL.rotation -= 0.5 + 0.6 * there;
        s.p.armR.rotation -= 1.3 * there;
        s.p.ears.rotation += 0.1;
        s.shut(blinks(t, [11.4]));
      },
    };
  const comes = comesBack(t, 0),
    turned = ROAD.here - LATE + TURNS_S;
  if (shot === "gathers")
    return {
      facing: comes > 0 ? "left" : t < turned ? "down" : "right",
      mouth: speaks(t, "pyranda") ?? (t > ROAD.knock && t < 23 ? "eek" : "own"),
      act(s) {
        if (comes > 0) stride(s, t, 5.4, 0.15 + 0.63 * comes);
        else alive(s, t, 3.4, 1);
        const asks = ease(t, 18.6, 19.1) * (1 - ease(t, 22.4, 23));
        s.spin(0.1 * asks);
        // One look for each question.
        s.p.head.rotation +=
          0.08 * bump(t, 18.7, 19.6) -
          0.08 * bump(t, 19.6, 20.6) +
          0.1 * bump(t, 20.5, 21.6);
        s.p.armL.rotation -= 0.7 * asks + 0.2 * says;
        s.p.armR.rotation -= 0.9 * asks;
        s.p.tail.rotation = Math.sin(t * 2.2) * 0.08;
        const start = jolt(t, ROAD.knock + 0.03, 32, 7);
        s.move(-2 * Math.max(0, start), -6 * Math.max(0, start));
        s.shut(blinks(t, [20.2, 22.7, 25.3]));
      },
    };
  return {
    facing: "right",
    mouth: speaks(t, "pyranda") ?? "open",
    act(s) {
      stride(s, t, 5.4, 0.78);
      s.spin(0.12);
      s.p.armL.rotation -= 0.5;
      s.p.ears.rotation = -0.14 + 0.08 * Math.sin(t * 17);
      s.p.tail.rotation = 0.2 + 0.18 * Math.sin(t * 8.5);
      s.p.head.y -= 0.8 * says;
      s.shut(blinks(t, [4.7]));
    },
  };
}
function mossloth(t: number): Acting {
  const shot = shotAt(t);
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      alive(s, t, 1.3, 1.1);
      if (shot === "steps") {
        // One step. It takes its time.
        const lifts = ease(t, 6, 6.5) * (1 - ease(t, 6.6, 6.95));
        const shifts = ease(t, 6.1, 7);
        s.p.legR.rotation -= 0.62 * lifts;
        s.p.legR.y -= 3 * lifts;
        s.p.legL.rotation += 0.2 * lifts;
        s.p.armL.rotation += 0.24 * lifts;
        s.p.armR.rotation -= 0.24 * lifts;
        s.spin(0.05 * lifts);
        s.move(0, -1.4 * bump(shifts, 0, 1));
        s.shut(blinks(t, [7.15], 0.42));
        return;
      }
      if (shot === "fall") {
        // Looks up, and lifts one arm, as if time were its own.
        const up = ease(t, 12, 12.65) * (1 - ease(t, 15.6, 16.6));
        s.p.armL.rotation -= 2.1 * up;
        s.p.armR.rotation -= 2.1 * up;
        s.p.head.rotation -= 0.12 * up;
        s.shut(blinks(t, [13.7, 16.2], 0.42));
        return;
      }
      s.p.head.rotation -= 0.05 * bump(t, 23.3, 25);
      s.shut(blinks(t, [19.8, 22.4, 26], 0.42));
    },
  };
}

/** The box: on a head, in the air, and down again without a scratch. */
function boxAt(
  t: number,
): (BoxPose & { x: number; y: number; depth?: number }) | undefined {
  const shot = shotAt(t);
  const still = { hop: 0, tip: 0, lid: 0 };
  if (shot === "glide" || (shot === "looksBack" && t < ROAD.trip)) {
    const x = gliderX(t);
    return {
      ...still,
      x: x + TALL * 0.12,
      y: onHill(x) - TALL * 0.86 - 2 * Math.sin(t * 5.2),
      depth: onHill(x) + 1,
      tip: 0.1 + 0.05 * Math.sin(t * 4.1),
      lid: 0.8 * Math.max(0, Math.sin(t * 10.4)),
    };
  }
  if (shot === "looksBack") {
    // Up and away over its head, out of the picture.
    const k = t - ROAD.trip;
    return {
      ...still,
      x: TRIP_X + TALL * 0.12 - 60 * k,
      y: onHill(TRIP_X) - TALL * 0.86 - 760 * k + 180 * k * k,
      depth: 2000,
      turn: 0.1 - 4.2 * k,
    };
  }
  if (shot === "watch") {
    const k = (t - ROAD.watch) / (ROAD.fall - ROAD.watch);
    return {
      ...still,
      x: SEAT_X - 6 - 120 * k,
      y: onHill(SEAT_X - 67) - 322 - 60 * Math.sin(Math.PI * (0.25 + 0.6 * k)),
      depth: 0,
      turn: -0.5 - 1.6 * k,
    };
  }
  if (shot === "fall") {
    const arrives = clamp((t - ROAD.fall) / (ROAD.bubble - ROAD.fall));
    if (t < ROAD.bubble)
      return {
        ...still,
        x: mix(1690, CAUGHT.x, arrives),
        y: mix(330, CAUGHT.y, arrives ** 1.5),
        depth: 0,
        turn: mix(1.7, 0.42, arrives),
      };
    const k = clamp((t - ROAD.bubble) / (ROAD.lands - ROAD.bubble));
    const settles = ease(k, 0, 1);
    return {
      x: mix(CAUGHT.x, LANDING.x, settles),
      y: mix(CAUGHT.y, LANDING.y, mix(k, settles, 0.5)),
      depth: k < 1 ? 0 : LANDING.y,
      hop: 0,
      tip: 0,
      turn: 0.42 * (1 - ease(k, 0.1, 0.95)) + 0.03 * Math.sin(t * 2) * (1 - k),
      lid: lidAt(t),
    };
  }
  if (shot === "gathers")
    return {
      ...still,
      ...shivering(0.026 * Math.abs(jolt(t, ROAD.knock, 46, 10))),
      depth: LANDING.y,
    };
  return undefined;
}
/** Knocked at from Mossloth's side: that side lifts by `by` radians, all in
 *  one piece, lid shut, while its other foot stays where it stands. */
const shivering = (by: number) => ({
  x: LANDING.x - 35 * by,
  y: LANDING.y - BOX.half * by,
  turn: -by,
});
/** It lands so softly that only its lid jumps: up, and shut. */
const lidAt = (t: number) =>
  t < ROAD.lands
    ? 0
    : 17 *
        Math.sin(
          Math.PI * clamp((t - ROAD.lands) / (ROAD.shuts - ROAD.lands)),
        ) +
      2 * bump(t, ROAD.shuts, ROAD.shuts + 0.12);

/** A bit of green on its way from the lid's edge to the moss. */
const SLIPS = { from: ROAD.lands + 0.12, to: ROAD.shuts - 0.02 } as const;
const rootArt = `<path d="M-46 8C-40 -4 -30 -10 -18 -12C-4 -15 8 -14 18 -8C28 -3 36 2 48 8Z" fill="#7d5231" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-32 2C-20 -6 2 -9 22 0M-8 5C2 1 14 2 26 5" fill="none" ${K} stroke-width="2" stroke-opacity=".5" stroke-linecap="round"/><path d="M-34 -2C-24 -9 -8 -11 6 -10" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`;

export const onTheRoadFilm = (script: SceneScript): SceneFilm => ({
  script,
  async open(studio) {
    const root: Picture = await paintProp("root", thinInk(rootArt), 6);
    const sprig = await paintSprig();
    const { c } = studio;
    const things = (t: number): Thing[] => {
      const shot = shotAt(t);
      const out: Thing[] = [];
      if (shot === "glide" || shot === "looksBack")
        out.push({
          y: 0,
          draw: () =>
            drawStaticTrail(c, t, (at) =>
              at < 0 || at > ROAD.trip || shotAt(at) !== shot
                ? undefined
                : { x: gliderX(at), y: onHill(gliderX(at)) },
            ),
        });
      if (shot === "looksBack" || shot === "watch")
        out.push({
          y: 1,
          draw() {
            c.save();
            c.translate(ROOT.x, ROOT.y);
            c.rotate(HILL);
            put(c, root);
            c.restore();
          },
        });
      const box = boxAt(t);
      if (shot === "fall" && box)
        out.push({
          y: 2,
          draw() {
            // Its shadow waits for it on the road.
            const near = clamp((box.y - 420) / (LANDING.y - 420));
            studio.boxShadow(box.x, LANDING.y, 0.34 * near, 74 - 16 * near);
          },
        });
      if (shot === "gathers")
        out.push({
          y: LANDING.y - 0.5,
          draw: () => studio.boxShadow(LANDING.x, LANDING.y),
        });
      if (t > SLIPS.from && t < SLIPS.to)
        out.push({
          y: LANDING.y - 0.2,
          draw() {
            const k = (t - SLIPS.from) / (SLIPS.to - SLIPS.from);
            c.save();
            const moss = sprig.where(
              studio,
              { id: "mossloth", ...MOSSLOTH, tall: TALL },
              "right",
            );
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
      land: "road",
      slopeAt: (t) => (HILLY[shotAt(t)] ? HILL : 0),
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
      over(c, t) {
        const box = boxAt(t);
        if (shotAt(t) !== "fall" || !box) return;
        drawSlowBubble(
          c,
          t,
          box.x,
          box.y - 34,
          86,
          0.35 + 0.65 * ease(t, ROAD.bubble - 0.15, ROAD.bubble + 0.2),
          ease(t, ROAD.bubble - 0.15, ROAD.bubble) *
            (1 - ease(t, ROAD.lands - 0.22, ROAD.lands + 0.02)),
        );
      },
    });
  },
});
