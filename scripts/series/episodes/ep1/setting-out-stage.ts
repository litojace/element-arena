/** Setting out: Mossloth has gone first, and has got one step ahead; then
 *  Voltkit, the box on its head; then Pyranda. */
import { alive, onItsWay } from "../../engine/acting";
import { gaitAt, runOver } from "../../engine/gait";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { RIG_TALL } from "../../engine/studio";
import { ease } from "../../engine/time";
import { LANDS_AT, openMorningDrop } from "../../places/morning-drop";
import { LYING } from "../../places/puddle";
import { createRingWipe } from "../../props/ring-wipe";
import { openLongRoad } from "../../places/long-road";
import { roadAt, tallAt } from "../../places/long-road-ground";
import { balancing } from "./balancing";
import { DROP } from "./last-drop";
import { OPENS, SETTING_OUT } from "./setting-out";

/** Where each is at first, on the stretch of road that runs across the
 *  picture; how far it gets in a second; and its steps, in rig units. */
const WALKS = {
  voltkit: { x: 560, off: -14, goes: 46, step: 12.4, reach: 7.2, rises: 1.5 },
  pyranda: { x: 436, off: 2, goes: 38, step: 9.6, reach: 5.7, rises: 0.9 },
} as const;
type Walker = keyof typeof WALKS;
const MOSSLOTH = { x: 790, y: roadAt(790) - 8 } as const;
/** The box is as big beside them as it is on the road. */
const ROAD_TALL = 228;

const spotOf = (id: Walker, t: number) => {
  const { x, off, goes } = WALKS[id],
    at = x + goes * t,
    y = roadAt(at) + off;
  return { x: at, y, tall: tallAt(y) };
};
const wayOf = (id: Walker) => {
  const { x, off, goes, step, reach, rises } = WALKS[id];
  return runOver({
    ...{
      from: x + goes * OPENS,
      to: x + goes * SETTING_OUT.seconds,
      step,
      reach,
      rises,
    },
    size: spotOf(id, 0).tall / RIG_TALL,
    ground: (x) => roadAt(x) + off,
  });
};
const WAYS = { voltkit: wayOf("voltkit"), pyranda: wayOf("pyranda") } as const;
const gaitOf = (id: Walker, t: number) => {
  const { tall, ...at } = spotOf(id, t);
  return gaitAt(WAYS[id], { ...at, size: tall / RIG_TALL }, "right");
};
const walker = (id: Walker, t: number): Placed => ({
  ...{ id, ...spotOf(id, t), shadow: true },
  legs: gaitOf(id, t).legs,
});
const placedAt = (t: number): Placed[] => [
  {
    ...walker("voltkit", t),
    arms: balancing(gaitOf("voltkit", t).swing, 1),
  },
  { id: "mossloth", ...MOSSLOTH, tall: tallAt(MOSSLOTH.y), shadow: true },
  {
    ...walker("pyranda", t),
    holds: { what: "chestnuts", x: 6, y: 7.5, squeezed: 0.05, hugged: true },
  },
];

const voltkit = (t: number): Acting => {
  const gait = gaitOf("voltkit", t);
  return {
    facing: "right",
    mouth: "open",
    act(s) {
      onItsWay(s, gait, 0.46);
      s.p.tail.rotation = 0.2 + 0.14 * gait.swing;
    },
  };
};
const pyranda = (t: number): Acting => {
  const gait = gaitOf("pyranda", t);
  return {
    facing: "right",
    mouth: "own",
    act(s) {
      onItsWay(s, gait, 0.42);
      s.p.armR.rotation = -0.7;
      s.p.armL.rotation = -0.6;
      s.p.tail.rotation = 0.12 + 0.1 * gait.swing;
      s.p.ears.rotation = 0.05 * gait.swing;
    },
  };
};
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
  async open(studio) {
    const { c } = studio;
    const drawDrop = await openMorningDrop(c, DROP);
    const wipe = createRingWipe({ at: LANDS_AT, lying: LYING });
    const road = await openLongRoad(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, {
        voltkit,
        pyranda,
        mossloth,
      }),
      boxAt(t) {
        const { x, y, tall } = spotOf("voltkit", t),
          { rise, swing } = gaitOf("voltkit", t);
        return {
          x: x + tall * 0.12,
          y: y - tall * 0.86 - (rise * tall) / RIG_TALL,
          size: tall / ROAD_TALL,
          hop: 0,
          tip: 0.08 + 0.04 * swing,
          lid: 0,
        };
      },
      night: [1, 0.975, 0.92],
    });
    return {
      ...road,
      draw(t) {
        road.draw(t);
        // The water of the scene before goes on round it.
        wipe(c, 1 - t / OPENS, () => drawDrop(DROP.seconds + t - OPENS));
      },
    };
  },
});
