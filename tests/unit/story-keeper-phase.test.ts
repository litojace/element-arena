// A story Keeper's phase on screen (story/keeper-phase.ts, story-lines.ts,
// keepers/cragmuff-dust-fx.ts; docs/story/03-chapter-1.md on claude/story-design,
// "T8"): the boss bar reads Holding, the circle lights the boss's own pip,
// the green arrow points at the circle after two goes without you, the
// phase's lines are in your language, and the dust fades, never pops.
import { shownBossWords } from "../../packages/shared/src/boss-shown-names";
import { beforeEach, describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { raidHudView, resetRaidHud } from "../../apps/client/src/raid-hud";
import { resetHealthTrails } from "../../apps/client/src/raid-health-trail";
import {
  keeperAnswer,
  sharePipsLit,
} from "../../apps/client/src/story/keeper-phase";
import {
  KEEPER_ARROW_AFTER,
  keeperCircle,
} from "../../apps/client/src/story/keepers/cragmuff";
import { storyLine } from "../../apps/client/src/story/story-lines";
import { dustFade } from "../../apps/client/src/story/keepers/cragmuff-dust-fx";
import { setLocale } from "../../apps/client/src/i18n";
import esWords from "../../apps/client/src/i18n/areas/story/c1-es";
import viWords from "../../apps/client/src/i18n/areas/story/c1-vi";
import {
  STORY_LINES,
  storyLineKey,
} from "../../packages/shared/src/story/lines";
import type { RaidState, RaidWarning } from "../../packages/shared/src/raid";

const circle = (over: Partial<RaidWarning> = {}): RaidWarning => ({
  id: 7,
  kind: "share",
  x: 800,
  y: 150,
  tx: 800,
  ty: 150,
  radius: 250,
  at: 8,
  targetId: "boss",
  sharers: 2,
  ...over,
});
const raid = (story: RaidState["story"], warnings: RaidWarning[]) =>
  ({
    boss: "grumblecrag",
    bossId: "boss",
    story,
    warnings,
  }) as unknown as RaidState;

describe("the phase's circle", () => {
  it("is the Shared Meteor on the boss, only while it holds", () => {
    const w = circle();
    expect(keeperCircle(raid({ holding: true, tries: 0 }, [w]))).toBe(w);
    expect(
      keeperCircle(raid({ holding: false, tries: 0 }, [w])),
    ).toBeUndefined();
    expect(keeperCircle(raid(undefined, [w]))).toBeUndefined();
    // A Shared Meteor on a raider is the raid's own.
    expect(
      keeperCircle(
        raid({ holding: true, tries: 0 }, [circle({ targetId: "p1" })]),
      ),
    ).toBeUndefined();
  });

  it("lights the boss's own pip with the raiders in it, and no other meteor's", () => {
    const w = circle({ sharers: 2 });
    expect(sharePipsLit(raid({ holding: true, tries: 0 }, [w]), w)).toBe(3);
    // In a raid: one pip per raider, as before.
    expect(sharePipsLit(raid(undefined, [w]), w)).toBe(2);
    const other = circle({ targetId: "p1", sharers: 1 });
    expect(
      sharePipsLit(raid({ holding: true, tries: 0 }, [other]), other),
    ).toBe(1);
  });
});

describe("the answer arrow", () => {
  const outside = { x: 1400, y: 800 };
  it(`points at the circle after ${KEEPER_ARROW_AFTER} goes without you, while you are outside it`, () => {
    const w = circle();
    expect(
      keeperAnswer(raid({ holding: true, tries: 1 }, [w]), outside),
    ).toBeUndefined();
    expect(
      keeperAnswer(raid({ holding: true, tries: 2 }, [w]), outside),
    ).toEqual({ x: 800, y: 150 });
    expect(
      keeperAnswer(raid({ holding: true, tries: 5 }, [w]), outside),
    ).toEqual({ x: 800, y: 150 });
    // Inside as the server counts it (your edge over the circle's): gone.
    expect(
      keeperAnswer(raid({ holding: true, tries: 2 }, [w]), {
        x: 800,
        y: 150 + 260,
      }),
    ).toBeUndefined();
    // Between goes (no circle) and in a raid: nothing.
    expect(
      keeperAnswer(raid({ holding: true, tries: 2 }, []), outside),
    ).toBeUndefined();
    expect(keeperAnswer(raid(undefined, [w]), outside)).toBeUndefined();
  });
});

describe("the phase's lines", () => {
  beforeEach(async () => await setLocale("en"));
  it("are known by their words, and shown in the player's language", async () => {
    for (const [key, words] of Object.entries(STORY_LINES)) {
      expect(storyLineKey(words)).toBe(key);
      expect(storyLine(words)).toBe(shownBossWords(words));
    }
    // Its own words in each language, not the English it is known by.
    expect(viWords["story.line.sitsDown"]).not.toBe(STORY_LINES.sitsDown);
    expect(esWords["story.line.notLooking"]).not.toBe(STORY_LINES.notLooking);
    await setLocale("vi");
    expect(storyLine(STORY_LINES.sitsDown)).toBe(
      viWords["story.line.sitsDown"],
    );
    await setLocale("es");
    expect(storyLine(STORY_LINES.notLooking)).toBe(
      esWords["story.line.notLooking"],
    );
    // Any other message shows as it was sent.
    expect(storyLine("Wake the mountain")).toBe("Wake the mountain");
  });
});

describe("the boss bar while it holds", () => {
  beforeEach(async () => {
    await setLocale("en");
    resetRaidHud();
    resetHealthTrails();
  });
  it("reads HOLDING, with the phase's line as the callout", () => {
    const a = createRaidArena("HUD", "grumblecrag");
    a.add("p0", "Raider", "cindrake");
    a.start();
    a.phase = "playing";
    a.raid.gilded = false;
    a.raid.story = { holding: true, tries: 0 };
    a.raid.message = STORY_LINES.notLooking;
    const view = raidHudView(a.snapshot(), a.heroes()[0]);
    expect(view.title).toBe("CRAGMUFF · HOLDING");
    expect(view.cue).toBe(STORY_LINES.notLooking);
    // Before the phase: the raid's own title and cue.
    a.raid.story = { holding: false, tries: 0 };
    a.raid.message = "Wake the mountain";
    const before = raidHudView(a.snapshot(), a.heroes()[0]);
    expect(before.title).toBe("CRAGMUFF");
    expect(before.cue).not.toBe("Wake the mountain");
  });
});

describe("the dust", () => {
  it("fades in and out, never jumping between frames", () => {
    expect(dustFade(0)).toBe(0);
    expect(dustFade(1)).toBe(0);
    // A landing's ring (1.6 s) at 60 frames a second: each step small.
    const frames = 96;
    let last = 0,
      most = 0;
    for (let i = 1; i <= frames; i++) {
      const now = dustFade(i / frames);
      most = Math.max(most, Math.abs(now - last));
      last = now;
    }
    expect(most).toBeLessThan(0.07);
    expect(
      Math.max(...Array.from({ length: 11 }, (_, i) => dustFade(i / 10))),
    ).toBe(1);
  });
});
