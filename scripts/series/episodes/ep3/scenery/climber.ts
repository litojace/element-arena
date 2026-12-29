/**
 * Voltkit on the stairs, seen through a landing's window from the chest up, the
 * box on its head: it climbs to one side, on the next floor to the other, and
 * on the last it stops and lets its breath out.
 */
import { alive, blinks } from "../../../engine/acting";
import { both, FRONT } from "../../../engine/arm-poses";
import { bump, ease, mix } from "../../../engine/time";
import { createRoofActors, SHEET, type Actor } from "../cast/roof-actors";
import { facing } from "../roof/views";
import { facesOf } from "../shots/shot";
import { BREATHES_OUT, LANDINGS_AT, STAIR_STEPS } from "../plan/moments";
import { UPSTAIRS } from "./stairs-inside";

/** Draws it on the `k`th landing: in cm about the middle of the window's foot,
 *  up is less. */
export type Climber = (
  c: CanvasRenderingContext2D,
  t: number,
  k: number,
) => void;

/** It is so many cm high from its feet to its own ears, and its feet are so
 *  far under the sill. */
const TALL = 178,
  UNDER = 45;
/** Where it comes in and how far it goes, across the window, by landing: it
 *  stays on the last. */
const WAYS = [
  { from: 100, to: -112 },
  { from: -100, to: 112 },
  { from: 100, to: -4 },
] as const;
/** How far it sinks into a heavy step, and for how long. */
const SINKS = { deep: 5, long: 0.26 } as const;

const VOLTKIT: Actor = {
  ...{ id: "voltkit", facing: "down", at: { x: 0, y: 0, up: 0 } },
  ...{ box: { onHead: true }, arms: both(FRONT.balances), plain: true },
};
const LOOKS: readonly Partial<Actor>[] = [
  { mood: "worried", mouth: "small" },
  { mood: "worried", mouth: "open" },
  { mood: "worried", mouth: "agape" },
];
/** How far its eyes are shut with tiredness, by landing: all the way only as
 *  it breathes out. */
const HEAVY_LIDS = [0.25, 0.35, 0.42] as const;
/** Up a stair with each step: how many it has climbed there. */
const climbed = (t: number, steps: readonly number[]) =>
  steps.reduce((sum, at) => sum + ease(t, at - 0.17, at + 0.06), 0);

export async function paintClimber(): Promise<Climber> {
  const posed = LOOKS.map((look): Actor => ({ ...VOLTKIT, ...look })),
    actors = await createRoofActors(["voltkit"], {
      voltkit: posed.flatMap((it) => facesOf([it]).voltkit ?? []),
    }),
    lens = facing(0, 4);
  actors.settle([posed[0]]);
  return (c, t, k) => {
    const steps = STAIR_STEPS[k],
      { from, to } = WAYS[k],
      up = climbed(t, steps),
      // Between two steps it is still on its way: never quite at a stand.
      last = k === WAYS.length - 1,
      walks = last
        ? up / steps.length
        : mix(
            up / steps.length,
            (t - LANDINGS_AT[k]) / (LANDINGS_AT[1] - LANDINGS_AT[0]),
            0.45,
          ),
      weighs = (n: number) =>
        n < steps.length
          ? bump(t, steps[n] - 0.04, steps[n] - 0.04 + SINKS.long)
          : 0,
      onLeft = weighs(0) + weighs(2),
      onRight = weighs(1),
      out = last ? ease(t, BREATHES_OUT.from, BREATHES_OUT.until) : 0,
      breathesIn = last
        ? bump(t, BREATHES_OUT.from - 0.3, BREATHES_OUT.from + 0.12)
        : 0;
    const it: Actor = {
      ...posed[k],
      ...(last && t < BREATHES_OUT.from - 0.2
        ? { mouth: "open" as const }
        : {}),
      act(s) {
        alive(s, t, 5, 0.8);
        s.shut(Math.max(HEAVY_LIDS[k], out, blinks(t, [0.5, 1.4])));
        s.squash(
          1 - 0.02 * breathesIn + 0.03 * out,
          1 + 0.03 * breathesIn - 0.05 * out,
        );
      },
      box: { onHead: true, tip: 3 * (onRight - onLeft) - 4 * out },
    };
    const way = Math.sign(to - from),
      // (The sheet is drawn once a call: it is this landing's now.)
      figure = actors.stand([it], t).on(lens)[1].art as CanvasImageSource,
      wall = c.getTransform(),
      { rise, foot } = UPSTAIRS,
      size = TALL / SHEET.dense;
    c.save();
    c.translate(
      mix(from, to, walks),
      UNDER - foot - rise * up + SINKS.deep * (onLeft + onRight) + 5 * out,
    );
    c.rotate(
      ((way * 4 + 3 * (onRight - onLeft) - way * 9 * out) * Math.PI) / 180,
    );
    // The wall is seen from below, and so flatter; it stands and stays itself.
    c.scale(wall.d / wall.a, 1);
    c.drawImage(
      figure,
      ...([(-SHEET.wide / 2) * TALL, -SHEET.foot * TALL] as const),
      ...([
        SHEET.wide * SHEET.dense * size,
        SHEET.high * SHEET.dense * size,
      ] as const),
    );
    c.restore();
  };
}
