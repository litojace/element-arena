import { describe, expect, it } from "vitest";
import { blankInput } from "../../packages/shared/src/index";
import { Footwork } from "../../scripts/instagram/reels-2-0/footwork";
import { calm, countTurns } from "../../scripts/instagram/reels-2-0/turns";

const PLACE: [number, number] = [100, 100];
const OPENS = { steps: 0, fire: 0 };
const everywhere = () => true;
/** A bot as they are: it shuffles left and right, and swings all the time. */
const shuffle = (tick: number) => ({
  ...blankInput(),
  dx: tick % 2 ? 1 : -1,
  basic: true,
  aimX: 100,
  aimY: 0,
});
const walk = (feet: Footwork, ticks: number) =>
  Array.from({ length: ticks }, (_, t) =>
    feet.move(shuffle(t), { x: 100, y: 100 }, t),
  );
const moves = ({ dx, dy }: { dx: number; dy: number }) =>
  Math.hypot(dx, dy) > 0;

describe("a filmed fighter's footwork", () => {
  it("makes one clear step of a bot's shuffling, and stands between", () => {
    const moved = walk(new Footwork(PLACE, everywhere, OPENS), 60).map(moves);
    const starts = moved.filter((m, t) => m && !moved[t - 1]).length;
    expect(starts).toBe(1);
    expect(moved.filter(Boolean).length).toBeGreaterThanOrEqual(8);
  });

  it("never swings while it walks: that would turn it halfway", () => {
    const inputs = walk(new Footwork(PLACE, everywhere, OPENS), 200);
    expect(inputs.some((i) => i.basic)).toBe(true);
    expect(inputs.filter((i) => i.basic && moves(i))).toEqual([]);
  });

  it("takes no step where none is free", () => {
    const inputs = walk(new Footwork(PLACE, () => false, OPENS), 200);
    expect(inputs.some(moves)).toBe(false);
  });

  it("says where its step ends while it is on its way, for the others", () => {
    const feet = new Footwork(PLACE, everywhere, OPENS);
    walk(feet, 3);
    expect(feet.heads).toBeDefined();
    const still = new Footwork(PLACE, () => false, OPENS);
    walk(still, 3);
    expect(still.heads).toBeUndefined();
  });

  it("stands and holds its fire till the scene opens", () => {
    const feet = new Footwork(PLACE, everywhere, { steps: 90, fire: 30 });
    const inputs = walk(feet, 120);
    expect(inputs.findIndex((i) => i.basic)).toBe(30);
    expect(inputs.findIndex(moves)).toBeGreaterThanOrEqual(90);
  });

  it("holds its swing before its own cue, which would fall away", () => {
    const feet = new Footwork(PLACE, everywhere, OPENS);
    const at = { x: 100, y: 100 };
    expect(feet.move(shuffle(0), at, 0, { cueIn: 5 })).toMatchObject({
      basic: false,
      skill: -1,
    });
  });

  it("keeps its facing while its aim hovers over an edge", () => {
    const feet = new Footwork(PLACE, () => false, OPENS);
    const aims = [0.7, 0.82, 0.75, 0.85].map((a, t) => {
      const aim = {
        ...blankInput(),
        aimX: 100 + 50 * Math.cos(a),
        aimY: 100 + 50 * Math.sin(a),
      };
      const { aimX, aimY } = feet.move(aim, { x: 100, y: 100 }, t);
      return Math.abs(aimX - 100) > Math.abs(aimY - 100);
    });
    expect(aims).toEqual([true, true, true, true]);
  });
});

describe("a filmed fighter's eyes", () => {
  it("do not spin round after a foe that whips past and back", () => {
    const feet = new Footwork(PLACE, () => false, OPENS);
    const looksUp = [-50, 50, 50, 50, -50, -50].map((dy, t) => {
      const aim = { ...blankInput(), aimX: 100, aimY: 100 + dy };
      return feet.move(aim, { x: 100, y: 100 }, t).aimY < 100;
    });
    const turns = looksUp.filter((up, i) => i && up !== looksUp[i - 1]);
    expect(turns.length).toBeLessThanOrEqual(1);
  });
});

describe("the check on how a fighter turns", () => {
  const row = (...parts: [string, number][]) =>
    parts.flatMap(([way, frames]) => Array<string>(frames).fill(way));

  it("passes one that turns to walk, then back to its foe", () => {
    const turns = countTurns(row(["up", 30], ["left", 12], ["up", 30]));
    expect(calm({ ...turns, reversals: 0 })).toBe(true);
  });

  it("refuses one that turns every other frame", () => {
    const jerky = Array.from({ length: 60 }, (_, i) => (i % 2 ? "up" : "left"));
    const turns = countTurns(jerky);
    expect(turns.rate).toBeGreaterThan(25);
    expect(calm({ ...turns, reversals: 0 })).toBe(false);
  });
});
