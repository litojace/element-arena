import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { COURTS_AHEAD_MS } from "../../apps/client/src/courts/court-ahead";
import { modelsOf } from "../../apps/client/src/courts/model-ids";

vi.mock("../../apps/client/src/courts/modeled-pictures", () => ({
  modeledNames: () => [
    "bamboo-dojo-floor",
    "raid-lagoon-floor",
    "raid-lagoon-around",
    "sandstorm-canyon-cover",
    "sandstorm-canyon-floor",
    "spire-zone-2-around",
  ],
  modeledUrl: (name: string) => `/assets/court-${name}.webp`,
}));

// (Only its event's name is asked for: story-in-front.ts.)
vi.mock("../../apps/client/src/ui/hub-panel", () => ({
  PANEL_EVENT: "ea:panel",
}));

/** What has been asked for, in order; each answered at once. */
let asked: string[];
let fighting: boolean, saveData: boolean, offline: boolean;
/** The story's map or a comic is up. */
let story: boolean;
/** Each picture takes this long to come (ms); the ones cut off on the way. */
let slow: number, cut: string[];
const run = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
/** The module anew: a visit of its own. */
const visit = async () => {
  vi.resetModules();
  return (await import("../../apps/client/src/courts/court-ahead")).courtsAhead;
};
const DUELS = [
  "bamboo-dojo-floor",
  "sandstorm-canyon-cover",
  "sandstorm-canyon-floor",
];
const LAGOON = { arena: "lagoon", raid: {}, phase: "lobby" } as never;
/** A duel's room still shows the last match's court. */
const DUEL = { arena: "bamboo-dojo", phase: "lobby" };

beforeEach(() => {
  vi.useFakeTimers();
  asked = [];
  cut = [];
  slow = 0;
  fighting = saveData = offline = story = false;
  vi.stubGlobal("document", {
    body: { classList: { contains: () => fighting } },
    querySelector: () => (story ? {} : null),
  });
  vi.stubGlobal("navigator", {
    get connection() {
      return { saveData };
    },
  });
  vi.stubGlobal("fetch", (url: string, { signal }: RequestInit) => {
    if (offline) return Promise.reject(new TypeError("Failed to fetch"));
    const name = /court-(.+)\.webp/.exec(url)![1];
    asked.push(name);
    if (!slow) return Promise.resolve(new Response("webp"));
    return new Promise((come, fail) => {
      const stop = () => {
        cut.push(name);
        fail(signal!.reason);
      };
      setTimeout(() => {
        signal!.removeEventListener("abort", stop);
        come(new Response("webp"));
      }, slow);
      signal!.addEventListener("abort", stop);
    });
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("the hub fetches the duel courts, after its own pictures, once", async () => {
  const courtsAhead = await visit();
  void courtsAhead();
  void courtsAhead();
  await run(COURTS_AHEAD_MS - 1);
  expect(asked).toEqual([]);
  await run(1);
  expect(asked).toEqual(DUELS);
  void courtsAhead();
  await run(COURTS_AHEAD_MS);
  expect(asked).toEqual(DUELS);
});

it("a raid's ground comes at once, before the duel courts", async () => {
  const courtsAhead = await visit();
  void courtsAhead();
  await run(1000);
  void courtsAhead(LAGOON);
  await run();
  expect(asked).toEqual(["raid-lagoon-floor", "raid-lagoon-around", ...DUELS]);
  await run(COURTS_AHEAD_MS);
  expect(asked).toHaveLength(5);
});

it.each([
  ["a match is found", { ...DUEL, pickLeft: 20 }],
  ["a private room's match begins", { ...DUEL, phase: "countdown" }],
])("%s: everything stops, the picture on its way too", async (_, room) => {
  const said = vi.spyOn(console, "warn").mockImplementation(() => {});
  const courtsAhead = await visit();
  slow = 5_000;
  void courtsAhead(DUEL as never);
  await run(slow + 1_000);
  expect(asked).toEqual(DUELS.slice(0, 2));
  void courtsAhead(room as never);
  await run(60_000);
  expect(asked).toEqual(DUELS.slice(0, 2));
  expect(cut).toEqual([DUELS[1]]);
  expect(said).not.toHaveBeenCalled();
  // Back in the hub: on with what hasn't come.
  void courtsAhead();
  await run(60_000);
  expect(asked).toEqual([DUELS[0], DUELS[1], DUELS[1], DUELS[2]]);
});

it("never during a fight, nor for a player who saves data", async () => {
  const courtsAhead = await visit();
  fighting = true;
  void courtsAhead(LAGOON);
  await run(60_000);
  expect(asked).toEqual([]);
  fighting = false;
  await run(1000);
  expect(asked).toHaveLength(5);
  asked = [];
  saveData = true;
  const saving = await visit();
  void saving(LAGOON);
  await run(60_000);
  expect(asked).toEqual([]);
});

it("leaves the line to the story while that is in front, never a room's own", async () => {
  const courtsAhead = await visit();
  story = true;
  void courtsAhead();
  await run(60_000);
  expect(asked).toEqual([]);
  story = false;
  await run(1000);
  expect(asked).toEqual(DUELS);
  story = true;
  void courtsAhead(LAGOON);
  await run();
  expect(asked.slice(3)).toEqual(["raid-lagoon-floor", "raid-lagoon-around"]);
});

it("offline it stops, and the next room asks again", async () => {
  const said = vi.spyOn(console, "warn").mockImplementation(() => {});
  const courtsAhead = await visit();
  offline = true;
  void courtsAhead();
  await run(COURTS_AHEAD_MS);
  expect(said.mock.calls[0][0]).toContain('"bamboo-dojo-floor" didn\'t come');
  offline = false;
  void courtsAhead(LAGOON);
  await run();
  expect(asked).toHaveLength(5);
});

it.each([
  [{ arena: "sandstorm-canyon" }, ["sandstorm-canyon"]],
  [{ arena: "lagoon", raid: {} }, ["raid-lagoon"]],
  // The room's own word for Cragmuff's coliseum.
  [{ arena: "classic", raid: {} }, ["raid-coliseum"]],
  [
    { arena: "lagoon", raid: { spire: { floor: 20 } } },
    ["spire-zone-2", "raid-lagoon"],
  ],
  [{}, []],
])("%o stands on %o", (room, models) => {
  expect(modelsOf(room as never)).toEqual(models);
});
