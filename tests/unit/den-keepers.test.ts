import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { partyStateSchema } from "../../packages/shared/src/accounts";
import {
  DEN_KEEPER_IDS,
  denKeepersOf,
  keepersBefriended,
  MOVE_IN_UNTIL,
  moveKeeper,
  settleKeepers,
} from "../../packages/shared/src/den-keepers";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  faceMove,
  HABITS,
  momentsOf,
  WHOLE,
  within,
  type KeeperAct,
} from "../../apps/client/src/story/den-keepers/habits";
import { SHEETS } from "../../apps/client/src/story/den-keepers/painted/sheets";
import { bubbleSpot } from "../../apps/client/src/story/den-keepers/bubble-spot";
import { viewsMarkup } from "../../apps/client/src/story/den-keepers/views";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import { bringsKeeper } from "../../apps/client/src/story/story-result-events";
import {
  KEEPERS_DIR,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/keeper-paint/inputs.mjs";
import { BODY_IDS } from "./helpers/den-lives";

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

  it("covers an ear rather than eyes, though more of it", () => {
    const beside = { left: 130, top: 120, right: 250, bottom: 180 },
      above = { left: -100, top: -200, right: 470, bottom: 125 },
      under = { left: 0, top: 176, right: 300, bottom: 400 };
    expect(
      bubbleSpot(at(100, 150), size, stage, [under], [beside, above]).side,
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

  const VIEWS = ["rest", "wall", "peek", "bubble"] as const;
  /** The ways it looks at rest somewhere. */
  const restsAs = (id: BodyId) =>
    VIEWS.filter((v) => viewsMarkup(id).includes(`data-view="${v}"`));

  it.each(BODY_IDS)("%s has every part its views and moves name", (id) => {
    expect(existsSync(`${PAINTED_DIR}keeper-${id}.webp`)).toBe(true);
    const painted = SHEETS[id].parts.map((p) => p.name),
      h = HABITS[id],
      // What an act may move: a part, or a group of them.
      moved = [...painted, ...h.groups.flatMap((g) => g.name ?? [])];
    expect(new Set(moved).size).toBe(moved.length);
    // Each once: a part is found by its name.
    expect(new Set(painted).size).toBe(painted.length);
    expect(painted).toEqual(
      expect.arrayContaining([
        ...h.groups.flatMap((g) => [...g.parts]),
        ...Object.values(h.over ?? {}).flatMap((o) => [...(o ?? [])]),
        ...(h.seat?.stays ?? []),
      ]),
    );
    // Each part of one in a tub or on a cloud is the place's or its own.
    if (h.seat) {
      expect(moved).toEqual(expect.arrayContaining([...h.seat.rises]));
      const groups = h.groups.flatMap((g) =>
        g.name && h.seat!.rises.includes(g.name) ? [] : [...g.parts],
      );
      expect(
        groups.filter(
          (p) => !h.seat!.stays.includes(p) && !h.seat!.rises.includes(p),
        ),
      ).toEqual(id === "somnara" ? ["zz"] : []);
      if (h.seat.up) expect(h.acts[h.seat.up].cue).toBe(true);
    }
    for (const view of restsAs(id)) {
      const { blinks, tap, acts } = momentsOf(id, view);
      for (const { face, moves } of [
        { face: { parts: tap.face }, moves: tap.moves },
        ...Object.values(acts),
      ])
        for (const name of [
          ...blinks,
          ...(face?.parts ?? []),
          ...moves.flatMap((m) => (m.parts === WHOLE ? [] : [...m.parts])),
        ])
          expect(moved, `${view}: ${name}`).toContain(name);
    }
    for (const name of [
      ...Object.keys(h.loops ?? {}),
      ...Object.keys(h.pivots ?? {}),
    ])
      expect(moved).toContain(name);
  });

  // One animation a move: a head once turned with each face over it too.
  it.each(BODY_IDS)("%s: what lies over a part goes with it", (id) => {
    const over = Object.values(HABITS[id].over ?? {}).flatMap((o) => o ?? []);
    for (const view of restsAs(id)) {
      const { tap, acts } = momentsOf(id, view);
      for (const { moves } of [tap, ...Object.values(acts)])
        for (const { parts, frames } of moves)
          if (parts !== WHOLE && parts.some((p) => over.includes(p)))
            for (const f of frames) expect(f).not.toHaveProperty("transform");
    }
  });

  // An act's moves are played over its whole length (habits/kit.ts within):
  // a second one of the same part would hide the first.
  it.each(BODY_IDS)("%s: no two moves of an act pull at one part", (id) => {
    for (const view of restsAs(id)) {
      const { tap, acts } = momentsOf(id, view),
        doings: [string, KeeperAct][] = [
          ["tap", { moves: tap.moves, face: { parts: tap.face, ms: 1000 } }],
          ...Object.entries(acts),
        ];
      for (const [name, { moves, face }] of doings) {
        const pulls = [...moves, ...(face ? [faceMove(face)] : [])].flatMap(
          ({ parts, frames }) =>
            (parts === WHOLE ? [WHOLE] : [...parts]).map(
              (p) => `${p} ${"transform" in frames[1] ? "moves" : "shows"}`,
            ),
        );
        expect(new Set(pulls).size, `${view}, ${name}: ${pulls}`).toBe(
          pulls.length,
        );
      }
    }
  });

  it("a move keeps its moments inside a longer act, at rest around them", () => {
    const frames = [
      { offset: 0, opacity: 0 },
      { offset: 0.5, opacity: 1 },
      { offset: 1, opacity: 0 },
    ];
    expect(within(frames, { at: 500, ms: 1000 }, 2000)).toEqual([
      { offset: 0, opacity: 0 },
      { offset: 0.25, opacity: 0 },
      { offset: 0.5, opacity: 1 },
      { offset: 0.75, opacity: 0 },
      { offset: 1, opacity: 0 },
    ]);
    expect(within(frames, { ms: 1000 }, 1000)).toEqual(frames);
  });

  it("each answers a tap with a move wherever it rests, and has a few things to do", () => {
    for (const id of BODY_IDS)
      for (const view of restsAs(id)) {
        const { tap, acts, greets } = momentsOf(id, view),
          own = Object.values(acts).filter((a) => !a.cue);
        expect(tap.moves.length, `${id}, ${view}`).toBeGreaterThan(0);
        expect(own.length, `${id}, ${view}`).toBeGreaterThan(1);
        expect(Object.keys(acts)).toContain(greets);
      }
  });

  it("each move starts and ends as it stood, in order", () => {
    for (const id of BODY_IDS)
      for (const view of restsAs(id)) {
        const { tap, acts } = momentsOf(id, view);
        for (const { frames } of [
          ...tap.moves,
          ...Object.values(acts).flatMap((a) => [...a.moves]),
        ]) {
          const at = frames.map((f) => f.offset as number);
          expect(at, id).toEqual([...at].sort((a, b) => a - b));
          expect([at[0], at.at(-1)]).toEqual([0, 1]);
          expect(frames[0].opacity).toBe(frames.at(-1)!.opacity);
        }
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
