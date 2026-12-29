import { describe, expect, it } from "vitest";
import {
  ARCADE_EVENTS,
  arcadeCourtFor,
} from "../../packages/shared/src/arcade";
import { CROWN, RULES, type MutatorId } from "../../packages/shared/src/index";
import { SPIRE_ZONES } from "../../packages/shared/src/spire";
import { STORY_ALLY } from "../../packages/shared/src/story/allies";
import {
  STORY_CHAPTERS,
  storyCatalogProblems,
  storyStage,
} from "../../packages/shared/src/story/catalog";
import {
  echoChampion,
  storyRoomPlan,
  storyStageRequestSchema,
} from "../../packages/shared/src/story/room-plan";
import { storySpireFloor } from "../../packages/shared/src/story/spire-floor";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { testStage } from "../helpers/story-room";

const stage = (id: string) => storyStage(id)!.stage;
const every = STORY_CHAPTERS.flatMap((c) => c.stages);

describe("story room plans", () => {
  it.each(every.map((s) => [s.id, s] as const))(
    "%s has a room, with only its own rules",
    (_id, s) => {
      // (The finale's stages are played once: they have no Encore.)
      for (const encore of s.encore ? [false, true] : [false]) {
        // (A pick, for a foe who is the player's own champion.)
        const plan = storyRoomPlan(s, encore, 7, "voltkit");
        expect(plan.stageId).toBe(s.id);
        const own = (s.rules ?? []).flatMap((r) =>
          r.kind === "mutator" ? [r.id] : [],
        );
        // Nothing of an arcade event's weekly mutators but Crown Chase's crown.
        for (const m of plan.mutators)
          expect(
            own.includes(m) || (m === "crown" && plan.arcade === "crown-chase"),
          ).toBe(true);
        expect(plan.foes.every((f) => f.champion)).toBe(true);
        if (encore)
          expect(plan.foes.map((f) => f.level)).toEqual(
            s.foes.map((f) => f.encore ?? s.encore),
          );
        expect(plan.allies.map((a) => a.champion)).toEqual(s.allies ?? []);
        expect(plan.allies.every((a) => a.level === STORY_ALLY.level)).toBe(
          true,
        );
      }
    },
  );

  it("plays chapter 1's stages in the rooms the design names", () => {
    expect(storyRoomPlan(stage("c1-t1"), false)).toMatchObject({
      room: "match",
      mode: "duel",
      court: "sandstorm-canyon",
      rounds: 2,
      mutators: [],
      noUltimate: false,
    });
    expect(storyRoomPlan(stage("c1-t2"), false)).toMatchObject({
      room: "match",
      mode: "ffa",
      court: "crystal-hollow",
      noUltimate: true,
    });
    expect(storyRoomPlan(stage("c1-t3"), false)).toMatchObject({
      room: "spire",
      mode: "raid",
      spireZone: 1,
      rounds: null,
    });
    // Rockfall: the arcade room on the stage's own court, two rounds, and
    // none of Meteor Mayhem's weekly Quick match and Orb rain.
    const t5 = storyRoomPlan(stage("c1-t5"), false);
    expect(ARCADE_EVENTS["meteor-mayhem"].mutators.length).toBeGreaterThan(0);
    expect(t5).toMatchObject({
      room: "arcade",
      arcade: "meteor-mayhem",
      court: "sandstorm-canyon",
      mutators: [],
      rounds: 2,
      mode: "teams",
    });
    expect(storyRoomPlan(stage("c1-t7"), false)).toMatchObject({
      room: "match",
      mode: "ffa",
      court: "classic",
      mutators: ["crown"],
      rounds: null,
    });
    expect(storyRoomPlan(stage("c1-t8"), false)).toMatchObject({
      room: "raid",
      boss: "grumblecrag",
      foes: [],
    });
  });

  it("keeps Crown Chase's crown, and nothing else of its week", () => {
    const s: StoryStage = {
      ...stage("c1-t4"),
      rules: [{ kind: "arcade", event: "crown-chase" }],
    };
    expect(storyRoomPlan(s, false)).toMatchObject({
      room: "arcade",
      arcade: "crown-chase",
      mutators: ["crown"],
    });
  });

  it("gives role-only Echoes a face from the zone's kin, turned by the seed", () => {
    const foe = { role: "front" as const, level: "easy" as const };
    const kin = SPIRE_ZONES[1].kin;
    const faces = new Set(
      [0, 1, 2].map((seed) => echoChampion(foe, 1, 0, seed)),
    );
    expect([...faces].sort()).toEqual([...kin].sort());
    expect(echoChampion({ ...foe, champion: "voltkit" }, 1, 0, 2)).toBe(
      "voltkit",
    );
    expect(echoChampion(foe, 1, 0, -5)).toBeTruthy();
    // Never an Echo of a champion beside you: T4 (Terradon your ally)
    // meets Wombolder's and Pangrove's, one each, whatever the seed.
    for (let seed = 0; seed < 12; seed++) {
      const t4 = storyRoomPlan(stage("c1-t4"), false, seed);
      expect(t4.foes.map((f) => f.champion).sort()).toEqual([
        "pangrove",
        "wombolder",
      ]);
    }
  });

  it("refuses rows that can't be played in their room", () => {
    const t1 = stage("c1-t1");
    expect(() => storyRoomPlan({ ...t1, foes: [] }, false)).toThrow(/someone/);
    expect(() => storyRoomPlan({ ...t1, allies: ["terradon"] }, false)).toThrow(
      /one against one/,
    );
    expect(() =>
      storyRoomPlan({ ...stage("c1-t4"), allies: [] }, false),
    ).toThrow(/same size/);
    expect(() =>
      storyRoomPlan({ ...stage("c1-t8"), place: { court: "classic" } }, false),
    ).toThrow(/raid/);
    expect(() =>
      storyRoomPlan({ ...stage("c1-t3"), place: { court: "classic" } }, false),
    ).toThrow(/Spire/);
  });
});

describe("rules chapters 2–7 need", () => {
  it("makes a foe the player's own champion, whoever they picked", () => {
    const mirror = testStage({ foes: [{ champion: "you", level: "hard" }] });
    for (const pick of ["tidefin", "lumoth"] as const)
      expect(storyRoomPlan(mirror, false, 3, pick).foes[0].champion).toBe(pick);
    expect(() => storyRoomPlan(mirror, false, 3)).toThrow(/pick/);
    expect(
      storyCatalogProblems([{ ...STORY_CHAPTERS[0]!, stages: [mirror] }]),
    ).not.toContainEqual(expect.stringMatching(/champion/));
  });

  it("plays an Encore at its level, and a foe that names its own at that", () => {
    const [first] = stage("c1-t1").foes;
    const levels = (encore: boolean, own?: "normal") =>
      storyRoomPlan(
        {
          ...stage("c1-t1"),
          kind: "ffa",
          foes: [first!, { ...first!, champion: "voltkit", encore: own }],
        },
        encore,
      ).foes.map((f) => f.level);
    expect(levels(true)).toEqual(["hard", "hard"]);
    expect(levels(true, "normal")).toEqual(["hard", "normal"]);
    // Only the Encore: the stage itself keeps the row's levels.
    expect(levels(false, "normal")).toEqual(levels(false));
  });

  it("gives a foe its own health in the stage, never in its Encore", () => {
    const [foe] = stage("c1-t1").foes;
    const plan = (health: number | undefined, encore = false) =>
      storyRoomPlan({ ...stage("c1-t1"), foes: [{ ...foe!, health }] }, encore)
        .foes[0]!;
    expect(plan(0.65).health).toBe(0.65);
    expect(plan(0.65, true)).not.toHaveProperty("health");
    expect(plan(undefined)).not.toHaveProperty("health");
    for (const wrong of [0, 0.39, 2.1, 65, NaN])
      expect(() => plan(wrong)).toThrow(/health is 0.4 to 2 times/);
  });

  it("gives a foe its Encore's own health there, never in the stage", () => {
    const [foe] = stage("c1-t1").foes;
    const plan = (own: Partial<typeof foe>, encore: boolean) =>
      storyRoomPlan({ ...stage("c1-t1"), foes: [{ ...foe!, ...own }] }, encore)
        .foes[0]!;
    expect(plan({ encoreHealth: 1.1 }, true).health).toBe(1.1);
    expect(plan({ encoreHealth: 1.1 }, false)).not.toHaveProperty("health");
    const both = { health: 0.65, encoreHealth: 1.1 };
    expect(plan(both, false).health).toBe(0.65);
    expect(plan(both, true).health).toBe(1.1);
    // Refused in either room, so a wrong row never waits for its Encore.
    for (const encore of [false, true])
      expect(() => plan({ encoreHealth: 2.1 }, encore)).toThrow(
        /health is 0.4 to 2 times/,
      );
  });

  it("has no Encore room for a stage without one", () => {
    const once = { ...stage("c1-t1"), encore: null };
    expect(storyRoomPlan(once, false).encore).toBe(false);
    expect(() => storyRoomPlan(once, true)).toThrow(/has no Encore/);
  });

  it("carries a captain into a match room, and refuses one in a Spire room", () => {
    const foes = [
      { champion: "voltkit", level: "normal", echo: true, captain: true },
      { champion: "auralynx", level: "normal", echo: true },
    ] as const;
    const teams = testStage({ kind: "teams", allies: ["coilemur"], foes });
    expect(storyRoomPlan(teams, false).foes.map((f) => f.captain)).toEqual([
      true,
      undefined,
    ]);
    const waves = testStage({ kind: "waves", place: { spireZone: 7 }, foes });
    expect(() => storyRoomPlan(waves, false)).toThrow(/captain/);
  });

  it("gives a Spire room the rules that change its fight, and refuses the rest", () => {
    const waves = (id: MutatorId) =>
      testStage({
        kind: "waves",
        place: { spireZone: 2 },
        rules: [{ kind: "mutator", id }],
      });
    for (const id of ["speed", "orbs", "turbo", "glass"] as const)
      expect(storyRoomPlan(waves(id), false).mutators).toEqual([id]);
    for (const id of ["rush", "crown", "quick", "random"] as const)
      expect(() => storyRoomPlan(waves(id), false)).toThrow(/does nothing/);
  });

  it("plays Crown Chase on the Sky Terrace, its hill clear of the court's edge", () => {
    const chase = testStage({
      kind: "ffa",
      place: { court: "sky-terrace" },
      rules: [{ kind: "arcade", event: "crown-chase" }],
    });
    expect(storyRoomPlan(chase, false)).toMatchObject({
      room: "arcade",
      court: "sky-terrace",
      mutators: ["crown"],
    });
    const path = arcadeCourtFor("crown-chase", "sky-terrace")!.hillPath!;
    expect(path.length).toBeGreaterThan(1);
    for (const { x, y } of path) {
      expect(Math.min(x, RULES.width - x)).toBeGreaterThan(CROWN.radius);
      expect(Math.min(y, RULES.height - y)).toBeGreaterThan(CROWN.radius);
    }
  });
});

describe("the story-stage request", () => {
  it("takes a stage, a fighter, a name and the app's content", () => {
    expect(
      storyStageRequestSchema.parse({
        stageId: "c1-t1",
        character: "terradon",
        name: "Ana",
        content: 1,
      }),
    ).toMatchObject({ stageId: "c1-t1", character: "terradon" });
  });
  it.each([
    [{ stageId: "C1 T1", character: "terradon", name: "Ana", content: 1 }],
    [{ stageId: "c1-t1", character: "nobody", name: "Ana", content: 1 }],
    [{ stageId: "c1-t1", character: "terradon", name: "", content: 1 }],
    [{ stageId: "c1-t1", character: "terradon", name: "Ana", content: -1 }],
    // A client never names its stars or a win.
    [
      {
        stageId: "c1-t1",
        character: "terradon",
        name: "Ana",
        content: 1,
        stars: 7,
      },
    ],
  ])("refuses %j", (bad) => {
    expect(storyStageRequestSchema.safeParse(bad).success).toBe(false);
  });
});

describe("a story stage as a Spire floor", () => {
  it("makes a wave stage the zone's first floor, its waves as the row's, each Echo at its level", () => {
    const t3 = storySpireFloor(storyRoomPlan(stage("c1-t3"), false));
    expect(t3.floor).toBe(1);
    expect(t3.def).toMatchObject({ kind: "wave", zone: 1, floor: 1 });
    expect(t3.def.waves.map((w) => w.length)).toEqual([1, 2, 3]);
    expect(t3.def.waves.flat().every((e) => e.level === "easy")).toBe(true);
    // Each Echo at its own level (a row like the S1 the trim cut).
    const mixed = {
      ...stage("c1-t3"),
      foes: [
        { role: "front", level: "easy", echo: true, wave: 0 },
        { role: "caster", level: "easy", echo: true, wave: 1 },
        { role: "front", level: "normal", echo: true, wave: 2 },
        { role: "caster", level: "normal", echo: true, wave: 2 },
      ],
    } as StoryStage;
    const waves = storySpireFloor(storyRoomPlan(mixed, false));
    expect(waves.def.waves.map((w) => w.map((e) => e.level))).toEqual([
      ["easy"],
      ["easy"],
      ["normal", "normal"],
    ]);
    // Its Encore: every Echo at Hard.
    const encore = storySpireFloor(storyRoomPlan(mixed, true));
    expect(encore.def.waves.flat().every((e) => e.level === "hard")).toBe(true);
  });

  it("makes an elite stage the zone's elite floor: the captain who borrows, the rest its escort", () => {
    const s2 = storySpireFloor(storyRoomPlan(stage("c1-s2"), false));
    expect(s2.floor).toBe(5);
    expect(s2.def.kind).toBe("elite");
    expect(s2.def.elite).toMatchObject({
      captain: { character: "wombolder", level: "normal" },
      mechanic: "eruption",
      name: "Echo Captain Wombolder",
      escorts: [{ character: "pangrove", level: "normal" }],
    });
  });

  it("refuses an elite without a captain, a wave stage with one, and waves that skip a number", () => {
    const s2 = stage("c1-s2"),
      t3 = stage("c1-t3");
    expect(() =>
      storyRoomPlan(
        { ...s2, foes: s2.foes.map((f) => ({ ...f, borrows: undefined })) },
        false,
      ),
    ).toThrow(/captain/);
    expect(() =>
      storyRoomPlan(
        { ...t3, foes: [{ ...t3.foes[0], borrows: "eruption" }] },
        false,
      ),
    ).toThrow(/captain/);
    expect(() =>
      storyRoomPlan(
        {
          ...t3,
          foes: t3.foes.map((f) => ({ ...f, wave: (f.wave ?? 0) * 2 })),
        },
        false,
      ),
    ).toThrow(/skip/);
  });
});
