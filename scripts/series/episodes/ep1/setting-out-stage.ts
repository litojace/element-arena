/** Setting out: Voltkit first, the box on its head; Pyranda after; Mossloth
 *  one step off the porch. */
import { alive, stride } from "../../engine/acting";
import { runningLegs } from "../../engine/legs";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { ease } from "../../engine/time";
import { openLongRoad } from "../../places/long-road";
import { tallAt } from "../../places/long-road-ground";
import { balancing } from "./balancing";

/** Where each is at first, and how far it gets in a second. */
const WALKS = {
  voltkit: { x: 846, y: 1548, goes: 34, up: -13 },
  pyranda: { x: 690, y: 1572, goes: 27, up: 0 },
  mossloth: { x: 540, y: 1552, goes: 0, up: 0 },
} as const;
const STEPS = { voltkit: 3.6, pyranda: 4.4 } as const;
/** The box is as big beside them as it is on the road. */
const ROAD_TALL = 228;

const at = (id: keyof typeof WALKS, t: number) => {
  const { x, y, goes, up } = WALKS[id];
  return { x: x + goes * t, y: y + up * t };
};
const placed = (id: keyof typeof WALKS, t: number): Placed => {
  const spot = at(id, t);
  return { id, ...spot, tall: tallAt(spot.y), shadow: true };
};
const placedAt = (t: number): Placed[] => [
  {
    ...placed("voltkit", t),
    arms: balancing(t, 1),
    legs: runningLegs("right", Math.PI * STEPS.voltkit * t, 0.75),
  },
  placed("mossloth", t),
  {
    ...placed("pyranda", t),
    legs: runningLegs("right", Math.PI * STEPS.pyranda * t, 0.7),
    holds: { what: "chestnuts", x: -4, y: 8, squeezed: 0.05, under: ["armR"] },
  },
];
const bobs = (t: number) =>
  Math.abs(Math.cos(t * Math.PI * STEPS.voltkit)) * 1.8;

const voltkit = (t: number): Acting => ({
  facing: "right",
  mouth: "open",
  act(s) {
    stride(s, t, STEPS.voltkit, 0.46);
    s.p.tail.rotation = 0.2 + 0.12 * Math.sin(t * 8);
  },
});
const pyranda = (t: number): Acting => ({
  facing: "right",
  mouth: "small",
  act(s) {
    stride(s, t, STEPS.pyranda, 0.42);
    s.p.armR.rotation = -0.7;
    s.p.armL.rotation = -0.6;
    s.p.tail.rotation = 0.12 + 0.1 * Math.sin(t * 7);
    s.p.ears.rotation = 0.05 * Math.sin(t * 9);
  },
});
const mossloth = (t: number): Acting => ({
  facing: "right",
  mouth: "own",
  act(s) {
    alive(s, t, 1.3, 1.1);
    // It lifts a foot. It will come down in the next picture.
    const lifts = ease(t, 0.5, 2.1);
    s.p.legR.rotation -= 0.34 * lifts;
    s.p.legR.y -= 1.6 * lifts;
    s.p.armL.rotation += 0.14 * lifts;
  },
});

export const settingOutFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openLongRoad(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, {
        voltkit,
        pyranda,
        mossloth,
      }),
      boxAt(t) {
        const { x, y } = at("voltkit", t),
          tall = tallAt(y);
        return {
          x: x + tall * 0.12,
          y: y - tall * 0.86 - bobs(t),
          size: tall / ROAD_TALL,
          hop: 0,
          tip: 0.08 + 0.04 * Math.sin(t * 5),
          lid: 0,
        };
      },
      night: [1, 0.975, 0.92],
    }),
});
