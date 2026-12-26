import { afterEach, expect, it, vi } from "vitest";

// Telling the battle prepaint which fighters to paint is part of a fighter
// switch in the Lobby (lobby/menu.ts syncFighterArt, in the tap). Building
// a look's rig layers there held the tap up (about 18 ms on a 4× slowed
// CPU, 15 Dec 2026): they are built in the painting pass, after its delay.
const built: string[] = [];
vi.mock("../../apps/client/src/animation/assets", () => ({
  fightAssets: (character: string) => {
    built.push(character);
    return [];
  },
  skinSuffix: () => "",
}));
vi.mock("../../apps/client/src/svg-raster", () => ({
  idle: () => Promise.resolve(),
  sizedSvg: (text: string) => text,
}));
// The pass's delay, on the fake clock (looked up when called).
vi.stubGlobal("window", {
  setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
});

afterEach(() => vi.useRealTimers());

it("plans a switch without building its rig layers; the quiet pass builds them", async () => {
  vi.useFakeTimers();
  const { syncFighterPrepaint, FIGHTER_PREPAINT_DELAY_MS } =
    await import("../../apps/client/src/fighter-prepaint");
  syncFighterPrepaint([{ character: "voltkit" }]);
  syncFighterPrepaint([{ character: "cindrake" }]);
  expect(built).toEqual([]);
  await vi.advanceTimersByTimeAsync(FIGHTER_PREPAINT_DELAY_MS + 10);
  // Only the look still wanted when the pass runs.
  expect(built).toEqual(["cindrake"]);
});
