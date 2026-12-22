import { existsSync, readFileSync, readdirSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { partyStateSchema } from "../../packages/shared/src/accounts";
import {
  DEN_KEEPER_IDS,
  denKeepersOf,
  keepersBefriended,
  MOVE_IN_UNTIL,
  moveKeeper,
  settleKeepers,
} from "../../packages/shared/src/den-keepers";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { HABITS } from "../../apps/client/src/story/den-keepers/habits";
import { SHEETS } from "../../apps/client/src/story/den-keepers/painted/sheets";
import { bubbleSpot } from "../../apps/client/src/story/den-keepers/bubble-spot";
import {
  STIR_AT_ONCE,
  stirring,
} from "../../apps/client/src/story/den-keepers/stirs";
import {
  HIT,
  middleOf,
  placeOf,
  stageShape,
} from "../../apps/client/src/story/den-keepers/spots";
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
      home: ["tidewyrm", "toString"],
    });
    expect(k).toEqual({
      friends: ["grumblecrag", "tidewyrm"],
      home: ["tidewyrm"],
      waiting: [],
    });
    for (const nothing of [null, undefined, 3, { friends: "x" }])
      expect(denKeepersOf(nothing)).toEqual({
        friends: [],
        home: [],
        waiting: [],
      });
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

describe("who is in the den", () => {
  const none = { home: [], met: [] };
  const first = (n: number) => DEN_KEEPER_IDS.slice(0, n);

  it("fills by itself up to three, and a later friend waits", () => {
    for (let n = 0; n <= DEN_KEEPER_IDS.length; n++)
      expect(settleKeepers(first(n), none)).toEqual({
        friends: first(n),
        home: first(Math.min(n, MOVE_IN_UNTIL)),
        waiting: DEN_KEEPER_IDS.slice(MOVE_IN_UNTIL, n),
      });
  });

  it("stays as the player last chose it: nobody steps in for one sent out", () => {
    const four = settleKeepers(first(4), none);
    const chose = moveKeeper(four, "tidewyrm", false);
    expect(chose.home).toEqual(["grumblecrag", "gloomshade"]);
    expect(chose.waiting).toEqual([]);
    expect(
      settleKeepers(first(4), { home: chose.home, met: chose.friends }),
    ).toEqual(chose);
  });

  it("after a choice, a new friend takes a free place, or waits at three", () => {
    const met = first(3);
    expect(
      settleKeepers(first(4), { home: ["grumblecrag"], met }).home,
    ).toEqual(["grumblecrag", "somnara"]);
    const full = settleKeepers(first(4), { home: met, met });
    expect(full.home).toEqual(met);
    expect(full.waiting).toEqual(["somnara"]);
    // Sent out once and called in again: all seven may be in.
    const all = DEN_KEEPER_IDS.reduce(
      (k, id) => moveKeeper(k, id, true),
      settleKeepers(DEN_KEEPER_IDS, none),
    );
    expect(all.home).toEqual([...DEN_KEEPER_IDS]);
  });

  it("never holds one who is no friend, whatever was saved", () => {
    expect(
      settleKeepers(["grumblecrag"], {
        home: ["prismatail", "grumblecrag", "x"],
        met: ["prismatail", "grumblecrag"],
      }).home,
    ).toEqual(["grumblecrag"]);
  });
});

describe("where they live", () => {
  it("knows a long phone, a phone or desktop, and a tablet by their shape", () => {
    for (const [w, h, shape] of [
      [667, 375, "phone"],
      [1440, 900, "phone"],
      [1920, 1080, "phone"],
      [844, 390, "long"],
      [852, 393, "long"],
      [1024, 768, "tablet"],
      [1180, 820, "tablet"],
      [1133, 744, "tablet"],
    ] as const)
      expect(stageShape(w, h), `${w}x${h}`).toBe(shape);
  });

  it("keeps a place for more fighters until a later one, the shape's own first", () => {
    const x = (n: number, shape: "phone" | "tablet") =>
      placeOf("club", "prismatail", n, shape).x;
    expect(x(2, "phone")).toBe(x(3, "phone"));
    expect(x(4, "phone")).not.toBe(x(3, "phone"));
    expect(x(2, "tablet")).not.toBe(x(2, "phone"));
    // A shape without its own keeps everyone's.
    expect(placeOf("club", "gloomshade", 4, "tablet")).toBe(
      placeOf("club", "gloomshade", 1, "phone"),
    );
  });

  const STAGES = (["phone", "long", "tablet"] as const).flatMap((shape) =>
    [1, 2, 3, 4].map((fighters) => ({ shape, fighters })),
  );
  it.each(DEN_IDS)(
    "%s: a finger on the middle of one never takes another",
    (den) => {
      for (const { shape, fighters } of STAGES)
        for (const id of DEN_KEEPER_IDS)
          for (const other of DEN_KEEPER_IDS) {
            if (other === id) continue;
            const a = middleOf(placeOf(den, id, fighters, shape)),
              b = middleOf(placeOf(den, other, fighters, shape));
            expect(
              Math.abs(a.x - b.x) > HIT.w / 2 ||
                Math.abs(a.y - b.y) > HIT.h / 2,
              `${id} under ${other}, ${shape}, ${fighters} on the stage`,
            ).toBe(true);
          }
    },
  );
});

describe("who stirs", () => {
  afterEach(() => vi.useRealTimers());

  it("is two at a time, each in its turn, and none while resting", async () => {
    vi.useFakeTimers();
    const now = new Set<string>(),
      had = new Set<string>();
    let most = 0,
      resting = false;
    const den = DEN_KEEPER_IDS.map((id) => ({
      classList: {
        contains: () => now.has(id),
        remove: () => now.delete(id),
        add: () => {
          now.add(id);
          had.add(id);
          most = Math.max(most, now.size);
        },
      },
      // A turn: 5 s of its loops.
      getAnimations: () => [
        { finished: new Promise((done) => setTimeout(done, 5000)) },
      ],
    })) as unknown as HTMLElement[];
    const stop = stirring(
      () => den,
      () => resting,
    );
    await vi.advanceTimersByTimeAsync(24_000);
    expect(most).toBe(STIR_AT_ONCE);
    expect([...had].sort()).toEqual([...DEN_KEEPER_IDS].sort());
    resting = true;
    await vi.advanceTimersByTimeAsync(6_000);
    had.clear();
    await vi.advanceTimersByTimeAsync(20_000);
    expect([...now, ...had]).toEqual([]);
    stop();
  });
});

describe("a Keeper's line", () => {
  const stage = { left: 0, top: 0, right: 600, bottom: 300 },
    at = (x: number, y: number) => ({
      left: x - 22,
      top: y - 22,
      right: x + 22,
      bottom: y + 22,
    }),
    size = { w: 160, h: 40 };

  it("is beside the Keeper, its tail at its middle", () => {
    expect(bubbleSpot(at(100, 150), size, stage, [], [])).toEqual({
      side: "right",
      left: 128,
      top: 130,
      tail: 0,
    });
    expect(bubbleSpot(at(560, 150), size, stage, [], []).side).toBe("left");
  });

  it("covers a face rather than a control, and neither when it can", () => {
    const control = { left: 130, top: 100, right: 300, bottom: 200 };
    const spot = bubbleSpot(at(100, 150), size, stage, [control], []);
    expect(spot.side).toBe("over");
    // It slid off the control as far as the stage goes, and its tail still
    // points at the Keeper.
    expect(spot).toMatchObject({ left: 0, tail: 20 });
    expect(
      bubbleSpot(
        at(30, 150),
        size,
        stage,
        [control, { left: 0, top: 180, right: 200, bottom: 300 }],
        [{ left: 0, top: 60, right: 60, bottom: 120 }],
      ).side,
    ).toBe("over");
  });

  it("stays on the stage, the tail clear of its corners", () => {
    const spot = bubbleSpot(at(300, 10), size, stage, [], []);
    expect(spot.top).toBe(0);
    expect(Math.abs(spot.tail)).toBeLessThanOrEqual(size.h / 2 - 16);
  });
});

describe("the painted Keepers", () => {
  const RUN =
    "npx playwright test --config scripts/keeper-paint/playwright.config.ts";

  it("are of the drawings as they are now", () => {
    const noted = JSON.parse(readFileSync(PAINTED_DIR + "inputs.json", "utf8"));
    expect(
      noted.inputs,
      `A Keeper's pose, perch or boss art changed: paint them again with \`${RUN}\` and commit story/den-keepers/painted/`,
    ).toBe(inputsHash());
  });

  it.each(DEN_KEEPER_IDS)("%s has every part its moves name", (id) => {
    expect(existsSync(`${PAINTED_DIR}keeper-${id}.webp`)).toBe(true);
    const painted = SHEETS[id].parts.map((p) => p.name),
      h = HABITS[id];
    // Its shade on the wall is no part of it (place.ts).
    expect([...h.groups.flatMap((g) => g.parts), "shade"].sort()).toEqual(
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

  it("have every piece of furniture their places name", () => {
    const pieces = SHEETS.perches.parts.map((p) => p.name);
    for (const den of DEN_IDS)
      for (const id of DEN_KEEPER_IDS)
        for (const shape of ["phone", "long", "tablet"] as const)
          for (const fighters of [1, 2, 3, 4]) {
            const { behind = [], front = [] } = placeOf(
              den,
              id,
              fighters,
              shape,
            );
            for (const piece of [...behind, ...front])
              expect(pieces, `${den}, ${id}`).toContain(piece);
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
