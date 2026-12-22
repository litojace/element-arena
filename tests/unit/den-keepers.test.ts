import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { partyStateSchema } from "../../packages/shared/src/accounts";
import {
  DEN_KEEPER_IDS,
  denKeepersOf,
  keepersBefriended,
  keepersHome,
} from "../../packages/shared/src/den-keepers";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { HABITS } from "../../apps/client/src/lobby-dens/keepers/habits";
import { SHEETS } from "../../apps/client/src/lobby-dens/keepers/painted/sheets";
import {
  DEN_SPOTS,
  FLOATERS,
  HIT,
  ROW_ENDS,
} from "../../apps/client/src/lobby-dens/keepers/spots";
import { bringsKeeper } from "../../apps/client/src/story/story-result-events";
import {
  KEEPERS_DIR,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/keeper-paint/inputs.mjs";

// The small Keepers in the Lobby's den (docs/den-keepers.md).
describe("who lives in a den", () => {
  it("names every raid boss once", () => {
    expect([...DEN_KEEPER_IDS].sort()).toEqual(Object.keys(RAID_BOSSES).sort());
  });

  it("is the Keeper of each chapter whose finale you won, and no other stage", () => {
    for (const chapter of STORY_CHAPTERS) {
      expect(keepersBefriended([chapter.finale])).toEqual(
        chapter.keeper ? [chapter.keeper] : [],
      );
      const rest = chapter.stages
        .map((s) => s.id)
        .filter((id) => id !== chapter.finale);
      expect(keepersBefriended(rest)).toEqual([]);
    }
  });

  it("reads an answer safely: unknown ids dropped, each once, in the story's order", () => {
    const k = denKeepersOf({
      friends: ["tidewyrm", "attic", "grumblecrag", "tidewyrm", 3],
      away: ["tidewyrm"],
    });
    expect(k).toEqual({
      friends: ["grumblecrag", "tidewyrm"],
      away: ["tidewyrm"],
    });
    expect(keepersHome(k)).toEqual(["grumblecrag"]);
    for (const nothing of [null, undefined, 3, { friends: "x" }])
      expect(denKeepersOf(nothing)).toEqual({ friends: [], away: [] });
  });

  it("reaches a party whose app doesn't know a newer Keeper", () => {
    const party = partyStateSchema.parse({
      code: "PARTY9",
      leader: "44444444-4444-4444-8444-444444444444",
      members: [
        {
          id: "44444444-4444-4444-8444-444444444444",
          name: "Leader",
          character: "tidefin",
          keepers: ["grumblecrag", "fawnfare"],
        },
      ],
    });
    expect(party.members[0].keepers).toEqual(["grumblecrag"]);
  });

  it("is read again after a saved win of a Keeper stage, and only then", () => {
    const { finale, stages } = STORY_CHAPTERS[0];
    const result = { encore: false, stars: 1, seconds: 60 };
    expect(bringsKeeper({ ...result, stageId: finale, status: "saved" })).toBe(
      true,
    );
    expect(bringsKeeper({ ...result, stageId: finale, status: "saving" })).toBe(
      false,
    );
    expect(
      bringsKeeper({ ...result, stageId: stages[0].id, status: "saved" }),
    ).toBe(false);
    expect(bringsKeeper("nonsense")).toBe(false);
  });
});

describe("where they stand", () => {
  it.each(DEN_IDS)(
    "%s: inside the row, no finger's box over the next",
    (den) => {
      const row = DEN_KEEPER_IDS.map((id) => DEN_SPOTS[den].at[id]).sort(
        (a, b) => a.x - b.x,
      );
      expect(row[0].x - HIT.w / 2).toBeGreaterThanOrEqual(ROW_ENDS.left);
      expect(row.at(-1)!.x + HIT.w / 2).toBeLessThanOrEqual(ROW_ENDS.right);
      row.slice(1).forEach((spot, i) => {
        expect(spot.x - row[i].x).toBeGreaterThanOrEqual(HIT.w);
      });
    },
  );
});

describe("the painted Keepers", () => {
  const RUN =
    "npx playwright test --config scripts/keeper-paint/playwright.config.ts";

  it("are of the drawings as they are now", () => {
    const noted = JSON.parse(readFileSync(PAINTED_DIR + "inputs.json", "utf8"));
    expect(
      noted.inputs,
      `A Keeper's pose, perch or boss art changed: paint them again with \`${RUN}\` and commit lobby-dens/keepers/painted/`,
    ).toBe(inputsHash());
  });

  it.each(DEN_KEEPER_IDS)("%s has every part its moves name", (id) => {
    expect(existsSync(`${PAINTED_DIR}keeper-${id}.webp`)).toBe(true);
    const painted = SHEETS[id].parts.map((p) => p.name),
      h = HABITS[id];
    expect(h.groups.flatMap((g) => g.parts).sort()).toEqual(
      [...painted].sort(),
    );
    for (const name of [
      ...h.blinks,
      ...h.faces,
      ...Object.keys(h.loops ?? {}),
      ...Object.keys(h.pivots ?? {}),
      ...[...h.habit, ...h.tap].flatMap((act) => act.parts),
    ])
      expect(painted).toContain(name);
    // A face to answer a tap with, and something it does by itself.
    expect(h.faces.length).toBeGreaterThan(0);
    expect(h.habit.length).toBeGreaterThan(0);
  });

  it("have a seat in every den for those that don't float", () => {
    expect(FLOATERS.size).toBeLessThan(DEN_KEEPER_IDS.length);
    const seats = SHEETS.perches.parts.map((p) => p.name);
    for (const den of DEN_IDS) {
      expect(seats).toContain(DEN_SPOTS[den].perch);
      for (const spot of Object.values(DEN_SPOTS[den].at))
        if (spot.perch) expect(seats).toContain(spot.perch);
    }
  });

  it("the game never paints one itself: the painter stays with the script", () => {
    for (const file of readdirSync(KEEPERS_DIR).filter((f) =>
      f.endsWith(".ts"),
    ))
      expect(readFileSync(KEEPERS_DIR + file, "utf8"), file).not.toMatch(
        /from "\.\/paint\//,
      );
  });
});
