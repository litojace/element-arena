// A court's picture, painted for the briefing and copied for the results
// (apps/client/src/results/stage/lent-ground.ts).
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";

const drawn: unknown[] = [];
const canvas = (name: string) =>
  ({
    name,
    width: 10,
    height: 10,
    getContext: () => ({ drawImage: (from: unknown) => drawn.push(from) }),
  }) as unknown as HTMLCanvasElement;
const step = vi.fn(async () => {});
const own = canvas("own");
const groundPicture = vi.fn(() => ({ canvas: own, steps: [step] }));
vi.mock("../../apps/client/src/results/stage/ground", () => ({
  groundPicture,
  groundCanvas: () => canvas("copy"),
}));
const { groundFor, lendGround, takeGroundBack } =
  await import("../../apps/client/src/results/stage/lent-ground");

const order = { name: "pit", size: { width: 10, height: 10, density: 1 } };
const s = {} as Snapshot;
const run = async (steps: (() => Promise<unknown>)[]) => {
  for (const each of steps) await each();
};

describe("a court's picture, lent", () => {
  beforeEach(() => {
    drawn.length = 0;
    vi.clearAllMocks();
  });

  it("is copied without asking for the court's pictures again", async () => {
    const lent = canvas("lent");
    lendGround(order, lent, Promise.resolve(true));
    await run(groundFor(order, s).steps);
    expect(drawn).toEqual([lent]);
    // (What asks loads them, and lets go only once it has painted them.)
    expect(groundPicture).not.toHaveBeenCalled();
    takeGroundBack(lent);
  });

  it("is painted here when the one lent is gone by then", async () => {
    const lent = canvas("lent");
    lendGround(order, lent, Promise.resolve(true));
    const { steps } = groundFor(order, s);
    takeGroundBack(lent);
    await run(steps);
    expect(step).toHaveBeenCalledOnce();
    expect(drawn).toEqual([own]);
  });

  it("is painted here for another court or another size", () => {
    const lent = canvas("lent");
    lendGround(order, lent, Promise.resolve(true));
    expect(groundFor({ ...order, name: "sky" }, s).canvas).toBe(own);
    takeGroundBack(lent);
  });
});
