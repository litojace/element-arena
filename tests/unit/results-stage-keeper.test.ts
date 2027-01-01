// The results' stage is made while a match loads and left alone in the
// fight: a raid's HUD asks for it with every snapshot
// (results/screen/stage-keeper.ts).
import { beforeEach, expect, it, vi } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";
import {
  finishedClimb,
  finishedMatch,
  finishedRaid,
} from "../helpers/finished-rooms";

const seen = vi.hoisted(() => ({
  prepared: 0,
  sizeReads: 0,
  width: 844,
  onState: undefined as ((s: unknown) => void) | undefined,
}));
vi.mock("../../apps/client/src/phaser-runtime", async () => ({
  phaser: () => ({}),
  kit: {
    groundKey: (await import("../../apps/client/src/results/stage/ground"))
      .groundKey,
    ResultsStage: class {
      prepare() {
        seen.prepared++;
      }
      show() {}
      hide() {}
      dispose() {}
    },
  },
}));
vi.mock("../../apps/client/src/app/app-state", () => ({
  myId: "me",
  state: undefined,
  onStateChange: (run: (s: unknown) => void) => (seen.onState = run),
}));
vi.mock("../../apps/client/src/app/identity", () => ({
  identityOf: (p: unknown) => p,
  skinOf: () => null,
}));
vi.mock("../../apps/client/src/viewport-size", () => ({
  viewportSize: () => {
    seen.sizeReads++;
    return { width: seen.width, height: 390 };
  },
}));
const { prepareStage, showStage } =
  await import("../../apps/client/src/results/screen/stage-keeper");

const raid = finishedRaid(true, [10, 20, 30, 40]);
const at = (phase: Snapshot["phase"]) => ({ ...raid, phase }) as Snapshot;

beforeEach(() => {
  seen.onState!(undefined);
  Object.assign(seen, { prepared: 0, sizeReads: 0, width: 844 });
});

it("works nothing out in the fight once the stage is made", () => {
  prepareStage(at("briefing"), "me");
  expect(seen).toMatchObject({ prepared: 1, sizeReads: 1 });
  // The phone's browser bar goes: no new ground is painted in the fight.
  seen.width = 852;
  for (let i = 0; i < 30; i++) prepareStage(at("playing"), "me");
  expect(seen).toMatchObject({ prepared: 1, sizeReads: 1 });
});
it("brings it up to date between rounds and at the end", () => {
  prepareStage(at("briefing"), "me");
  seen.width = 852;
  prepareStage(at("countdown"), "me");
  expect(seen.prepared).toBe(2);
  seen.width = 844;
  showStage(at("finished"), "me", {} as never, {} as never);
  expect(seen.prepared).toBe(3);
});
it("makes one for who comes into a fight under way", () => {
  prepareStage(at("playing"), "me");
  prepareStage(at("playing"), "me");
  expect(seen.prepared).toBe(1);
});
// The same people on another ground: for a day the plan alone was compared, and
// it doesn't name the ground.
it("makes the ground again when it is another, and only then", () => {
  const asks = (...rooms: Snapshot[]) => {
    seen.onState!(undefined);
    seen.prepared = 0;
    for (const room of rooms)
      prepareStage({ ...room, phase: "countdown" } as Snapshot, "me");
    return seen.prepared;
  };
  const duel = finishedMatch("duel", [3, 1]);
  const on = (arena: string) => ({ ...duel, arena }) as Snapshot;
  expect(asks(on("sandstorm-canyon"), on("crystal-hollow"))).toBe(2);
  expect(asks(on("sandstorm-canyon"), on("sandstorm-canyon"))).toBe(1);
  // Up the Spire: one ground for a modeled zone, its boss floor's another.
  const climb = finishedClimb(true, 10, 9);
  const floor = (floor: number, kind: string) =>
    ({
      ...climb,
      raid: {
        ...climb.raid,
        spire: { ...climb.raid!.spire, zone: 1, floor, kind },
      },
    }) as Snapshot;
  expect(asks(floor(8, "wave"), floor(9, "wave"))).toBe(1);
  expect(asks(floor(9, "wave"), floor(10, "boss"))).toBe(2);
});
