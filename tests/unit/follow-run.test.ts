import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  CHARACTERS,
  OBSTACLES,
  useObstacles,
  type Ability,
  type CharacterId,
} from "@arena/shared";
import { RUN_LATE, followRun } from "../../apps/client/src/fx-bits/run";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { FxKit } from "../../apps/client/src/fx-kits";
import { INTERPOLATION } from "../../apps/client/src/networking/interpolation";
import { shellRicochet } from "../../apps/client/src/skill-fx/terradon/shell-ricochet";
import { burrowRush } from "../../apps/client/src/skill-fx/wombolder/burrow-rush";
import {
  landslideBreaks,
  landslideRuns,
} from "../../apps/client/src/ultimate-fx/landslide";
import { fakeScene } from "./ultimate-scene";

/** Effects that go with a dash follow it to where it ends (fx-bits/run.ts). */
const skill = (champion: CharacterId, id: string): Ability =>
  CHARACTERS[champion].skills.find((a) => a.id === id)!;
const every = (step: number, until = 1.6) =>
  Array.from({ length: Math.ceil(until / step) }, (_, i) => i * step);
const { min, max } = INTERPOLATION;

/** Where the casters below start, clear of the court's edge. */
const START = { x: 100, y: 300 };
/** One by one: a run's points are too many to hand over in one call. */
const furthestRight = (outlines: { x: number }[][]) =>
  outlines.flat().reduce((far, p) => Math.max(far, p.x), -Infinity) - START.x;

// An open court: they run straight.
beforeAll(() => useObstacles([]));
afterAll(() => useObstacles(OBSTACLES));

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

  it("goes on after a hit-stop held them still for a few frames", () => {
    const late = 0.15,
      held = runs + 0.03,
      go = (t: number) => Math.min(Math.max(0, t - late), runs) * dash.speed,
      last = followed(every(1 / 60), (t) =>
        go(t > held && t < held + 0.08 ? held : t),
      ).at(-1)!;
    expect(last.end.x).toBeCloseTo(dash.range, 0);
    expect(last.after).toBeGreaterThan(0.5);
  });

  it("stays where the run ended though they walk on", () => {
    const last = followed(
      every(1 / 60),
      (t) => Math.min(t, runs) * dash.speed + Math.max(0, t - runs) * 260,
    ).at(-1)!;
    // A frame's walk at most.
    expect(last.end.x - dash.range).toBeLessThan(6);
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
  const reach = (
    a: Ability,
    cast: FxKit["cast"][string],
    late: number,
    fps = 60,
  ) => {
    const { scene, outlines } = fakeScene(),
      fx = fxFor(scene),
      me = { ...START };
    fx.setFighters(new Map([["me", me]]));
    cast(
      scene,
      a,
      START.x,
      START.y,
      0,
      0x9a7b5a,
      (ms, draw) => {
        for (const t of every(1 / fps, ms / 1000)) {
          me.x = START.x + Math.min(a.range, Math.max(0, t - late) * a.speed);
          draw((t * 1000) / ms);
        }
      },
      fx.follow("me"),
    );
    return furthestRight(outlines);
  };
  it.each(moves)("%s goes as far as they do", (_name, a, cast) => {
    const own = reach(a, cast, 0);
    expect(own).toBeGreaterThan(a.range - 25);
    for (const fps of [60, 30, 20])
      for (const late of [0, 0.07, min, max])
        expect(
          Math.abs(reach(a, cast, late, fps) - own),
          `${fps} fps, drawn ${late} s late`,
        ).toBeLessThan(18);
  });
});

describe("an opponent drawn behind their cast who runs into someone", () => {
  beforeEach(() => void vi.useFakeTimers({ now: 1000 }));
  afterEach(() => void vi.useRealTimers());

  const RAN = 200,
    // Whoever they hit stands a body ahead.
    MET = RAN + 54;
  /** How far right its trail lies a moment after they, drawn `late`, stopped. */
  const trail = (
    a: Ability,
    cast: FxKit["cast"][string],
    blow: FxKit["impact"][string],
    { late, fps }: { late: number; fps: number },
  ) => {
    const { scene, outlines } = fakeScene(),
      fx = fxFor(scene),
      me = { ...START },
      drawn: { ms: number; frame: (k: number) => void }[] = [],
      began = Date.now();
    fx.setFighters(new Map([["me", me]]));
    cast(
      scene,
      a,
      START.x,
      START.y,
      0,
      0x9a7b5a,
      (ms, frame) => void drawn.push({ ms, frame }),
      fx.follow("me"),
    );
    let hit = false;
    for (const t of every(1 / fps, RAN / a.speed + late + 0.3)) {
      vi.setSystemTime(began + t * 1000);
      me.x = START.x + Math.min(RAN, Math.max(0, t - late) * a.speed);
      if (!hit && t >= RAN / a.speed) {
        hit = true;
        // The blow's own drawing is left out.
        blow(scene, a, START.x + MET, START.y, 0x9a7b5a, () => undefined);
      }
      outlines.length = 0;
      drawn[0].frame((t * 1000) / drawn[0].ms);
    }
    return furthestRight(outlines);
  };
  const burrow = skill("wombolder", "burrow-rush"),
    slide = skill("wombolder", "landslide");
  it.each([
    ["Burrow Rush", burrow, burrowRush.cast!, burrowRush.impact!, RAN],
    // Its blast buries the end of the furrow.
    [
      "Landslide",
      slide,
      landslideRuns,
      landslideBreaks,
      MET - slide.explosion!,
    ],
  ] as const)("%s's trail reaches the blow", (_name, a, cast, blow, to) => {
    const own = trail(a, cast, blow, { late: 0, fps: 60 });
    expect(own).toBeGreaterThan(to - 20);
    for (const fps of [60, 30, 20])
      for (const late of [0, min, max])
        expect(
          Math.abs(trail(a, cast, blow, { late, fps }) - own),
          `${fps} fps, drawn ${late} s late`,
        ).toBeLessThan(6);
  });
});
