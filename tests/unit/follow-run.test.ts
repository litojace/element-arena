import { describe, expect, it } from "vitest";
import { CHARACTERS, type Ability, type CharacterId } from "@arena/shared";
import { RUN_LATE, followRun } from "../../apps/client/src/fx-bits/run";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { FxKit } from "../../apps/client/src/fx-kits";
import { INTERPOLATION } from "../../apps/client/src/networking/interpolation";
import { shellRicochet } from "../../apps/client/src/skill-fx/terradon/shell-ricochet";
import { burrowRush } from "../../apps/client/src/skill-fx/wombolder/burrow-rush";
import { landslideRuns } from "../../apps/client/src/ultimate-fx/landslide";
import { fakeScene } from "./ultimate-scene";

/** Effects that go with a dash follow it to where it ends (fx-bits/run.ts). */
const skill = (champion: CharacterId, id: string): Ability =>
  CHARACTERS[champion].skills.find((a) => a.id === id)!;
const every = (step: number, until = 1.6) =>
  Array.from({ length: Math.ceil(until / step) }, (_, i) => i * step);
const { min, max } = INTERPOLATION;

describe("following a run", () => {
  const dash = skill("tidefin", "river-dash"),
    runs = dash.range / dash.speed;
  /** Where the run is said to be in each frame, for a fighter at `x(t)`. */
  const followed = (frames: number[], x: (t: number) => number) => {
    let now = 0;
    const run = followRun(dash, { x: 0, y: 0 }, 0, (() => ({
      x: x(now),
      y: 0,
    })) as Parameters<typeof followRun>[3]);
    return frames.map((t) => {
      now = t;
      return { t, ...run(t) };
    });
  };

  it("goes on after they come off a wall late in the run", () => {
    // Off a wall between two frames, just past the run's time: back where
    // they were a frame ago.
    const late = 0.15,
      wall = runs + 0.05,
      far = (t: number) => Math.min(Math.max(0, t - late), runs) * dash.speed,
      x = (t: number) => (t < wall ? far(t) : 2 * far(wall - 1 / 120) - far(t)),
      last = followed(every(1 / 60), x).at(-1)!;
    expect(last.end.x).toBeCloseTo(x(9), 0);
  });

  it("ends however far they are carried on", () => {
    // Knocked on by someone else as fast as they ran.
    const last = followed(every(1 / 60), (t) => t * dash.speed).at(-1)!;
    expect(last.after).toBeGreaterThan(0);
    expect(last.end.x).toBeLessThan((runs + RUN_LATE + 0.05) * dash.speed);
  });
});

describe("an opponent drawn behind their cast", () => {
  const moves: [string, Ability, FxKit["cast"][string]][] = [
    ["Landslide", skill("wombolder", "landslide"), landslideRuns],
    ["Burrow Rush", skill("wombolder", "burrow-rush"), burrowRush.cast!],
    [
      "Shell Ricochet",
      skill("terradon", "shell-ricochet"),
      shellRicochet.cast!,
    ],
  ];
  /** How far right it is ever drawn, cast to the right by one drawn `late`. */
  const reach = (a: Ability, cast: FxKit["cast"][string], late: number) => {
    const { scene, outlines } = fakeScene(),
      fx = fxFor(scene),
      me = { x: 0, y: 300 };
    fx.setFighters(new Map([["me", me]]));
    cast(
      scene,
      a,
      0,
      300,
      0,
      0x9a7b5a,
      (ms, draw) => {
        for (const t of every(1 / 30, ms / 1000)) {
          me.x = Math.min(a.range, Math.max(0, t - late) * a.speed);
          draw((t * 1000) / ms);
        }
      },
      fx.follow("me"),
    );
    return Math.max(...outlines.flat().map((p) => p.x));
  };
  it.each(moves)("%s goes as far as they do", (_name, a, cast) => {
    const own = reach(a, cast, 0);
    expect(own).toBeGreaterThan(a.range - 25);
    for (const late of [min, max])
      expect(Math.abs(reach(a, cast, late) - own)).toBeLessThan(20);
  });
});
