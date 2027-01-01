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
const picture = (of: HTMLCanvasElement, steps: (() => Promise<void>)[]) => ({
  canvas: of,
  steps,
});
const groundPicture = vi.fn(() => picture(own, [step]));
vi.mock("../../apps/client/src/results/stage/ground", () => ({
  groundPicture,
  groundCanvas: () => canvas("copy"),
}));
const { groundFor, paintToLend, takeGroundBack } =
  await import("../../apps/client/src/results/stage/lent-ground");

const order = { name: "pit", size: { width: 10, height: 10, density: 1 } };
const s = {} as Snapshot;
/** A court lent by a briefing, in as many parts as asked. */
function lend(steps = [async () => {}]) {
  const lent = canvas("lent");
  groundPicture.mockReturnValueOnce(picture(lent, steps));
  const { painted } = paintToLend(order, s);
  groundPicture.mockClear();
  return { lent, painted };
}
const run = async (steps: (() => Promise<unknown>)[]) => {
  for (const each of steps) await each();
};

describe("a court's picture, lent", () => {
  beforeEach(() => {
    drawn.length = 0;
    vi.clearAllMocks();
  });

  it("is copied without asking for the court's pictures again", async () => {
    const { lent } = lend();
    await run(groundFor(order, s).steps);
    expect(drawn).toEqual([lent]);
    // (What asks loads them, and lets go only once it has painted them.)
    expect(groundPicture).not.toHaveBeenCalled();
    takeGroundBack(lent);
  });

  it("is painted here when the one lent is gone by then", async () => {
    const { lent } = lend();
    const { steps } = groundFor(order, s);
    takeGroundBack(lent);
    await run(steps);
    expect(step).toHaveBeenCalledOnce();
    expect(drawn).toEqual([own]);
  });

  it("is painted here for another court or another size", () => {
    const { lent } = lend();
    expect(groundFor({ ...order, name: "sky" }, s).canvas).toBe(own);
    takeGroundBack(lent);
  });

  it("stops being painted once it is taken back", async () => {
    const parts: string[] = [];
    const { lent, painted } = lend([
      async () => {
        parts.push("sky");
        // The briefing closes, or its screen gets another size.
        takeGroundBack(lent);
      },
      async () => void parts.push("floor"),
    ]);
    expect(await painted).toBe(false);
    expect(parts).toEqual(["sky"]);
  });

  it("stops being painted once another one is lent", async () => {
    const parts: string[] = [];
    const first = lend([async () => void parts.push("first")]);
    const second = lend([async () => void parts.push("second")]);
    expect(await first.painted).toBe(false);
    expect(await second.painted).toBe(true);
    expect(parts).toEqual(["second"]);
    takeGroundBack(second.lent);
  });
});
