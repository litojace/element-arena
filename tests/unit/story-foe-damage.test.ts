// How hard a story stage's foes hit (packages/shared/src/story/foe-damage.ts):
// one number a stage, read once by every hit of a foe on the player's side,
// and by nothing else: what the player deals, the court, foes among
// themselves, an Encore and every room outside the story stay as they are.
import { describe, expect, it } from "vitest";
import { CHARACTERS, type Fighter } from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  foeDamageOf,
  STORY_FOE_DAMAGE,
  STORY_LOST_GO,
} from "../../packages/shared/src/story/foe-damage";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { RaidArena } from "../../apps/server/src/raid";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { Arena } from "../../apps/server/src/simulation";
import { LostGoes } from "../../apps/server/src/story/lost-goes";
import type { StoryRoom } from "../../apps/server/src/story/story-room";
import { openStage } from "../helpers/story-room";

const SHARE = 0.5;

describe("the table", () => {
  const stages = STORY_CHAPTERS.flatMap((c) => c.stages.map((s) => s.id));

  it("has a line for every chapter, and no line for a stage that isn't there", () => {
    expect(Object.keys(STORY_FOE_DAMAGE)).toEqual(
      STORY_CHAPTERS.map((c) => c.id),
    );
    for (const [id, chapter] of Object.entries(STORY_FOE_DAMAGE))
      for (const stage of Object.keys(chapter.stages ?? {})) {
        expect(stages).toContain(stage);
        expect(stage.split("-")[0]).toBe(id);
      }
  });

  it("never makes a stage harder than its foes are, and eases the first chapter most", () => {
    const shares = STORY_CHAPTERS.map((c) => STORY_FOE_DAMAGE[c.id]!.share);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    for (const id of stages) {
      expect(foeDamageOf(id, false)).toBeGreaterThanOrEqual(
        STORY_LOST_GO.least,
      );
      expect(foeDamageOf(id, false)).toBeLessThanOrEqual(1);
    }
  });

  it("leaves every Encore at full strength, however often it was lost", () => {
    for (const id of stages)
      for (const lost of [0, 1, 9]) expect(foeDamageOf(id, true, lost)).toBe(1);
  });

  it("eases a little for each lost go, a step or two and never under the floor", () => {
    for (const id of stages) {
      const goes = [0, 1, 2, 3, 50].map((n) => foeDamageOf(id, false, n));
      expect(goes[1]).toBeLessThan(goes[0]!);
      expect(goes).toEqual([...goes].sort((a, b) => b - a));
      expect(goes[4]).toBe(goes[STORY_LOST_GO.most]);
      expect(goes[4]).toBeGreaterThanOrEqual(STORY_LOST_GO.least);
    }
  });

  it("is in the plan of every stage that can be built", () => {
    for (const chapter of STORY_CHAPTERS)
      for (const stage of chapter.stages) {
        const plan = (encore: boolean, lost: number) =>
          storyRoomPlan(stage, encore, 0, "voltkit", lost).foeDamage;
        expect(plan(false, 0)).toBe(foeDamageOf(stage.id, false));
        expect(plan(false, 1)).toBe(foeDamageOf(stage.id, false, 1));
        if (stage.encore) expect(plan(true, 1)).toBe(1);
      }
  });
});

/** A room whose foes deal `share`, everyone still. */
function room(over: Partial<StoryStage>, share: number) {
  const opened = openStage(over);
  opened.plan.foeDamage = share;
  opened.stand();
  return opened;
}
/** What `hurt` takes off a fighter; a Keeper has its own full health. */
function taken(p: Fighter, hurt: () => void) {
  const from = p.raidBoss ? p.hp : 100;
  p.hp = from;
  p.statuses = [];
  hurt();
  return from - p.hp;
}
/** The same hit with today's foes and with this share of it. */
function both(
  over: Partial<StoryStage>,
  hit: (arena: StoryRoom, me: Fighter, foe: Fighter, ally?: Fighter) => number,
) {
  return [1, SHARE].map((share) => {
    const { arena, me, run } = room(over, share);
    const foe =
      arena.players.find((p) => run.foeIds.has(p.id)) ??
      arena.players.find((p) => p.raidBoss)!;
    const ally = arena.players.find((p) => run.allyIds.includes(p.id));
    return hit(arena, me, foe, ally);
  }) as [number, number];
}
const TEAMS: Partial<StoryStage> = {
  kind: "teams",
  foes: [
    { champion: "pyranda", level: "easy" },
    { champion: "wombolder", level: "easy" },
  ],
  allies: ["terradon"],
};
const KEEPER: Partial<StoryStage> = {
  kind: "keeper",
  place: { raid: "grumblecrag" },
  foes: [],
  allies: ["wombolder"],
};
const halved = ([whole, eased]: [number, number]) => {
  expect(whole).toBeGreaterThan(0);
  expect(eased).toBeCloseTo(whole * SHARE);
};
const whole = ([before, now]: [number, number]) => {
  expect(before).toBeGreaterThan(0);
  expect(now).toBeCloseTo(before);
};

describe("a foe's hit on the player's side", () => {
  it("is the share of a basic attack, a skill and an ultimate, in every room", () => {
    for (const over of [{}, TEAMS, KEEPER]) {
      const kit = CHARACTERS.wombolder;
      for (const a of [kit.basic, ...kit.skills])
        halved(
          both(over, (arena, me, foe) =>
            taken(me, () =>
              arena.damage(me, 20, foe.id, { ...a, status: undefined }),
            ),
          ),
        );
    }
  });

  it("reaches an ally the same way", () => {
    for (const over of [TEAMS, KEEPER])
      halved(
        both(over, (arena, _me, foe, ally) =>
          taken(ally!, () => arena.damage(ally!, 20, foe.id)),
        ),
      );
  });

  it("is the share of a burn, tick by tick", () => {
    halved(
      both({}, (arena, me, foe) =>
        taken(me, () => {
          arena.status(me, "burn", 3, foe.id);
          for (let i = 0; i < 90; i++) arena.tick();
        }),
      ),
    );
  });

  it("is the share of the player's own shot, thrown back by a foe's guard", () => {
    halved(
      both({}, (arena, me, foe) =>
        taken(me, () => arena.reflectDamage(me, foe, 20)),
      ),
    );
    // A raid throws it back as a hit of its own: eased once, not twice.
    halved(
      both(KEEPER, (arena, me, foe) =>
        taken(me, () => arena.reflectDamage(me, foe, 20)),
      ),
    );
  });

  it("is a Keeper's in its phase too", () => {
    halved(
      both(KEEPER, (arena, me, foe) => {
        (arena as unknown as RaidArena).raid.story = {
          holding: true,
          tries: 0,
        };
        return taken(me, () => arena.damage(me, 20, foe.id));
      }),
    );
  });
});

describe("what stays whole", () => {
  it("is all the player and the allies deal, their guard's answer too", () => {
    for (const over of [{}, TEAMS, KEEPER])
      whole(
        both(over, (arena, me, foe) =>
          taken(foe, () => arena.damage(foe, 20, me.id)),
        ),
      );
    whole(
      both(TEAMS, (arena, _me, foe, ally) =>
        taken(foe, () => arena.damage(foe, 20, ally!.id)),
      ),
    );
    // Facet Guard answers the whole hit, not what reached the player.
    whole(
      both({}, (arena, me, foe) => {
        foe.hp = 100;
        me.hp = 100;
        arena.status(me, "counter", 2, me.id);
        arena.damage(me, 20, foe.id, {
          ...CHARACTERS.voltkit.basic,
          kind: "projectile",
          status: undefined,
        });
        return 100 - foe.hp;
      }),
    );
  });

  it("is the court's own hit, and a free-for-all's foes on each other", () => {
    whole(both({}, (arena, me) => taken(me, () => arena.damage(me, 20, ""))));
    whole(
      both(
        {
          kind: "ffa",
          foes: [
            { champion: "pyranda", level: "easy" },
            { champion: "wombolder", level: "easy" },
          ],
        },
        (arena, me, foe) => {
          const other = arena.players.find((p) => p !== me && p !== foe)!;
          return taken(other, () => arena.damage(other, 20, foe.id));
        },
      ),
    );
  });

  it("is overtime's drain: it ends a round for both alike", () => {
    whole(
      both({}, (arena, me, foe) => {
        arena.overtime = true;
        Object.assign(me, { x: 700, y: 450, hp: 100 });
        Object.assign(foe, { x: 900, y: 450, hp: 100 });
        for (let i = 0; i < 90; i++) arena.tick();
        expect(me.hp).toBeCloseTo(foe.hp);
        return 100 - me.hp;
      }),
    );
  });

  it("is every hit outside the story", () => {
    const duel = new Arena("D");
    const raid = createRaidArena("R", "grumblecrag");
    for (const arena of [duel, raid]) {
      arena.add("a", "A", "voltkit");
      arena.add("b", "B", "wombolder");
      const rooms = arena as unknown as {
        hitShare: (target: Fighter, owner: string) => number;
      };
      for (const p of arena.players)
        for (const q of arena.players) expect(rooms.hitShare(p, q.id)).toBe(1);
    }
  });
});

describe("a player's lost goes of a stage", () => {
  it("are counted in a row, per player and stage, until a win", () => {
    const goes = new LostGoes();
    expect(goes.of("ana", "c1-t1")).toBe(0);
    expect([goes.add("ana", "c1-t1"), goes.add("ana", "c1-t1")]).toEqual([
      1, 2,
    ]);
    expect(goes.of("ana", "c1-t2")).toBe(0);
    expect(goes.of("bo", "c1-t1")).toBe(0);
    goes.clear("ana", "c1-t1");
    expect(goes.of("ana", "c1-t1")).toBe(0);
  });

  it("are forgotten some hours after the last one", () => {
    let now = 0;
    const goes = new LostGoes(10, () => now);
    goes.add("ana", "c1-t1");
    now += 3_600_000;
    expect(goes.add("ana", "c1-t1")).toBe(2);
    now += 24 * 3_600_000;
    expect(goes.of("ana", "c1-t1")).toBe(0);
    expect(goes.add("ana", "c1-t1")).toBe(1);
  });

  it("are forgotten longest-ago first past the number it remembers", () => {
    const goes = new LostGoes(2);
    goes.add("ana", "c1-t1");
    goes.add("bo", "c1-t1");
    goes.add("ana", "c1-t1");
    goes.add("cy", "c1-t1");
    expect(["ana", "bo", "cy"].map((id) => goes.of(id, "c1-t1"))).toEqual([
      2, 0, 1,
    ]);
  });
});
