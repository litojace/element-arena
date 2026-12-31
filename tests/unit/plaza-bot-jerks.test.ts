import { describe, expect, it } from "vitest";
import { pitchAhead } from "../../apps/server/src/plaza-pitch-ahead";
import { PlazaBallView } from "../../apps/client/src/plaza/plaza-ball-view";
import { PLAZA, PLAZA_STEP_MS } from "../../packages/shared/src/plaza";
import {
  PITCH_HOLD,
  PITCH_WEIGHT,
  stepPitch,
  type PitchBot,
  type PitchMatch,
} from "../../packages/shared/src/plaza-pitch";
import { botJerks } from "../../scripts/perf/plaza-bot-jerks";
import { newMatch, seededDice } from "../../scripts/perf/plaza-bots-alone";
import { PlazaWorld } from "../../apps/server/src/plaza";

// The pitch bots walk and turn like bodies (owner, 25 Dec 2026: "di chuyển
// nhanh hoặc đổi vị trí nhanh quá").
describe("the pitch bots don't jerk", () => {
  it.each([
    // Before: 36, 56 and 42 times to and fro, 193, 194 and 147 jolts.
    [0, 6],
    [1, 12],
    [2, 12],
  ] as const)(
    "on your screen, with %i people playing",
    (people, shakes) => {
      const n = botJerks(people, 2);
      // Turned about face, and straight back again.
      expect(n.shakes).toBeLessThan(shakes);
      // A speed that jumps from one frame to the next.
      expect(n.jolts).toBeLessThan(8);
      // Drawn looking one way, then another, within 0.3 s.
      expect(n.flips).toBeLessThan(4);
      // More than before would be no walk either: over full speed.
      expect(n.slides).toBeLessThan(8);
    },
    60_000,
  );

  it("turn and gather speed no faster than a body, think after think", () => {
    const m = newMatch(seededDice(3)).match as PitchMatch;
    let was = m.bots.map((b) => ({ ...b.stick })),
      most = 0;
    for (let i = 0; i < 60_000 / PLAZA_STEP_MS; i++) {
      const goal = stepPitch(m, []);
      if (!goal && m.ball.lock <= 0)
        m.bots.forEach(({ stick }, k) => {
          most = Math.max(
            most,
            Math.hypot(stick.x - was[k].x, stick.y - was[k].y),
          );
        });
      was = m.bots.map((b) => ({ ...b.stick }));
    }
    expect(most).toBeGreaterThan(0.05);
    expect(most).toBeLessThanOrEqual((PITCH_WEIGHT.turn * 50) / 1000 + 1e-9);
  });
});

describe("apps that know the bots' older way of thinking", () => {
  const T0 = Date.parse("2026-11-02T21:16:00.000Z"),
    person = {
      name: "Ann",
      title: null,
      titleColor: null,
      level: null,
      character: "voltkit" as const,
      skin: null,
    };
  /** Two people looking on for a minute: app 1.2 (rules 2) and this build. */
  function lookOn(each: (old: Pitch, now: Pitch, m: PitchMatch) => void) {
    const world = new PlazaWorld(seededDice(5));
    world.join("old", "acc-old", person, T0, 2);
    world.join("new", "acc-new", person, T0, 3);
    for (const key of ["old", "new"])
      Object.assign(world.bodyOf(key)!, { x: 1950, y: 900 });
    for (let t = 50; t < 60_000; t += 50) {
      world.step(0.05, T0 + t);
      each(
        world.view("old")!.state.pitch!,
        world.view("new")!.state.pitch!,
        (
          world as unknown as {
            copies: Map<number, { pitch: { match: PitchMatch } }>;
          }
        ).copies.get(1)!.pitch.match,
      );
    }
  }
  type Pitch = NonNullable<
    NonNullable<ReturnType<PlazaWorld["view"]>>["state"]["pitch"]
  >;

  it("are told where each bot is going, and to think only when one shoots", () => {
    const off: number[] = [],
      /** Where the old app walks each bot to in the next 200 ms. */
      due: { x: number; y: number }[][] = [];
    let shots = 0,
      told = 0;
    lookOn((old, now, m) => {
      const real = due.length === 4 && due.shift();
      if (real)
        m.bots.forEach(({ body }, i) =>
          off.push(Math.hypot(body.x - real[i].x, body.y - real[i].y)),
        );
      const far = PLAZA.speed * 0.2;
      due.push(
        old.bots.map(([, , , x, y, dx, dy]) => ({
          x: x + dx * far,
          y: y + dy * far,
        })),
      );
      if (old.think < PITCH_HOLD) shots++;
      // This build thinks for itself, with what the server really has.
      expect(now.think).toBeCloseTo(m.think, 1);
      now.bots.forEach((b, i) =>
        expect(b[5]).toBeCloseTo(m.bots[i].stick.x, 2),
      );
      told++;
    });
    off.sort((a, b) => a - b);
    expect(off[Math.floor(off.length * 0.95)]).toBeLessThan(3);
    expect(shots).toBeGreaterThan(10);
    expect(shots).toBeLessThan(told / 2);
  });

  it("look ahead without touching the match itself", () => {
    const m = newMatch(seededDice(2)).match as PitchMatch;
    for (let i = 0; i < 500; i++) stepPitch(m, []);
    const was = structuredClone(m);
    pitchAhead(m, []);
    expect(m).toEqual(was);
  });
});

it("an older server's bots are walked on the way they go, not guessed", () => {
  const world = new PlazaWorld(seededDice(5)),
    now = Date.parse("2026-11-02T21:16:00.000Z");
  world.join(
    "ann",
    "acc-ann",
    {
      name: "Ann",
      title: null,
      titleColor: null,
      level: null,
      character: "voltkit",
      skin: null,
    },
    now,
    3,
  );
  Object.assign(world.bodyOf("ann")!, { x: 1950, y: 900 });
  for (let t = 50; t <= 4000; t += 50) world.step(0.05, now + t);
  const s = structuredClone(world.view("ann")!.state),
    view = new PlazaBallView();
  // As that server says it: no job, and a think that is due.
  s.pitch!.bots = s.pitch!.bots.map((b) => {
    const said = b.slice(0, 9) as (typeof s.pitch & object)["bots"][number];
    [said[5], said[6]] = [0.3, 0];
    return said;
  });
  s.pitch!.think = 0;
  s.ball = [2280, 700, 0, 0, 0, 0, 0];
  view.news(s, 0, 100, () => undefined);
  const field = view
    .bots()
    .filter((b) => !s.pitch!.bots.find((o) => o[0] === b.id)![8]);
  expect(field.length).toBe(2);
  for (const b of field) expect(b.vy).toBe(0);
});
