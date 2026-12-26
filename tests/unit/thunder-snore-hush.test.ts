/**
 * Thunder Snore hurts the whole court but the Quiet Zone, and one wash from
 * wall to wall says so. Drawn anew, the attack once left it out: on Low, which
 * has no dark round the zone either, the court looked as safe as ever.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";

const low = vi.hoisted(() => ({ on: false }));
const drawn = vi.hoisted(
  () => [] as { piece: string; box: number[]; a: number }[],
);
vi.mock("../../apps/client/src/raid-map-atlas", async (original) => {
  const layer = {
    put: () => {},
    stretch: (piece: string, ...rest: unknown[]) =>
      drawn.push({
        piece,
        box: rest.slice(0, 4) as number[],
        a: (rest[4] as { a?: number } | undefined)?.a ?? 1,
      }),
  };
  return {
    ...(await original<object>()),
    mapAtlas: () => ({}),
    raidMapLow: () => low.on,
    beginMapFrame: () => ({ under: layer, over: layer, top: layer, lines: {} }),
  };
});
const { drawCloudDeck } =
  await import("../../apps/client/src/raid-somnara-art");

const START = 10,
  UNTIL = 14;
/** The wash `time` seconds into the raid. */
function hush(time: number) {
  drawn.length = 0;
  const state = {
    time,
    phase: "playing",
    players: [],
    raid: {
      ...{ boss: "somnara", warnings: [], phase: 1 },
      quietZone: {
        x: 470,
        y: 620,
        radius: 210,
        startedAt: START,
        until: UNTIL,
      },
    },
  } as unknown as Snapshot;
  drawCloudDeck(
    { scene: {} } as Parameters<typeof drawCloudDeck>[0],
    state,
    false,
  );
  return drawn.filter(({ piece }) => piece === "hush");
}
afterEach(() => {
  low.on = false;
});

describe("Thunder Snore's wash", () => {
  for (const level of ["High", "Low"])
    it(`covers the court wall to wall all through the snore on ${level}`, () => {
      low.on = level === "Low";
      for (const time of [10.5, 12, 13.7])
        expect(hush(time)).toEqual([
          { piece: "hush", box: [0, 0, 1600, 900], a: 1 },
        ]);
    });
  it("fades in and out, never blinks", () => {
    expect(hush(START)[0].a).toBe(0);
    expect(hush(START + 0.1)[0].a).toBeCloseTo(0.5);
    expect(hush(UNTIL - 0.1)[0].a).toBeCloseTo(0.5);
  });
});
