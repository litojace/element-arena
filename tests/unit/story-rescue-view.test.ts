// Chapter 2's Keeper phase on screen (apps/client/src/story/keepers/
// tidelotl.ts, tidelotl-fx.ts; boss-tidelotl.ts's pose): the bar reads
// PANICKING, the callout says whom to pop, the arrow points there after a
// lost go, your pips stand in the middle, and Tidelotl left on the sand is
// sad, never dizzy with its weak point open.
import { beforeEach, describe, expect, it } from "vitest";
import { raidHudView, resetRaidHud } from "../../apps/client/src/raid-hud";
import { resetHealthTrails } from "../../apps/client/src/raid-health-trail";
import { setLocale } from "../../apps/client/src/i18n";
import {
  tidelotlPose,
  type LotlCue,
} from "../../apps/client/src/boss-tidelotl";
import {
  keeperAnswer,
  keeperHeadroom,
} from "../../apps/client/src/story/keeper-phase";
import {
  KING_BUBBLE,
  pipOrder,
} from "../../apps/client/src/story/keepers/tidelotl-fx";
import {
  KING_HEADROOM,
  RESCUE_ARROW_AFTER,
  toPop,
} from "../../apps/client/src/story/keepers/tidelotl";
import { resetStoryLines } from "../../apps/client/src/story/story-lines";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import {
  NOBODY_LEAVES,
  type NobodyLeavesState,
} from "../../packages/shared/src/story/nobody-leaves";

/** A Tidelotl raid with the phase's state laid on it. */
function phase(tries = 0, king: NobodyLeavesState["king"] | null = null) {
  const a = createRaidArena("RESCUE", "tidewyrm");
  a.add("p0", "Raider", "cindrake");
  a.add("p1", "Friend", "tidefin");
  a.start();
  a.phase = "playing";
  a.raid.gilded = false;
  a.raid.message = STORY_LINES.c2TideOut;
  a.raid.story = {
    holding: true,
    tries,
    done: 0,
    of: 9,
    rescue: {
      you: "p0",
      sea: { out: true, at: a.time - 5 },
      king: king ?? { x: 800, y: 420, since: a.time, pips: {} },
    },
  };
  const seal = (x: number, y: number) =>
    (a.raid.prisons ??= []).push({
      playerId: "p1",
      x,
      y,
      hits: 0,
      presses: 0,
      startedAt: a.time,
      until: a.time + 9,
    } as never);
  const view = () => raidHudView(a.snapshot(), a.heroes()[0]);
  return { a, seal, view };
}

describe("Nobody Leaves on the HUD", () => {
  beforeEach(async () => {
    await setLocale("en");
    resetRaidHud();
    resetHealthTrails();
    resetStoryLines();
  });

  it("reads PANICKING and the phase's line, then whom to pop", () => {
    const { a, seal, view } = phase();
    seal(1200, 300);
    expect(view().title).toBe("TIDELOTL · PANICKING");
    expect(view().cue).toBe(STORY_LINES.c2TideOut);
    a.time += 3.1;
    expect(view().cue).toBe("Friend is trapped — pop the bubble: three hits!");
    a.raid.prisons = [];
    expect(view().cue).toBe("The king's bubble: three hits from each of you!");
    // Your three are lit: nothing more to tell you.
    a.raid.story!.rescue!.king!.pips.p0 = 3;
    expect(view().cue).toBe("");
  });

  it("never shows the raid's own English while it holds", () => {
    const { a, view } = phase();
    a.raid.message = "Friend is trapped! Pop the bubble: three hits.";
    a.raid.story!.rescue!.king = undefined;
    expect(view().cue).toBe("");
  });

  it("points the arrow at what to pop, after a lost go", () => {
    const from = { x: 700, y: 700, id: "p0" };
    const first = phase(RESCUE_ARROW_AFTER - 1);
    expect(keeperAnswer(first.a.raid, from)).toBeUndefined();
    const { a, seal } = phase(RESCUE_ARROW_AFTER);
    seal(1200, 300);
    expect(keeperAnswer(a.raid, from)).toEqual({ x: 1200, y: 300 });
    a.raid.prisons = [];
    expect(keeperAnswer(a.raid, from)).toEqual({ x: 800, y: 420 });
    a.raid.story!.rescue!.king!.pips.p0 = 3;
    expect(toPop(a.raid, from)).toBeUndefined();
  });
});

describe("the king's pips", () => {
  it("stand yours in the middle", () => {
    expect(pipOrder(["me", "a", "b"], "me")).toEqual(["a", "me", "b"]);
    expect(pipOrder(["a", "b"], "me")).toEqual(["a", "b"]);
  });

  it("fit in the room the camera keeps for them", () => {
    const { lift, pips } = KING_BUBBLE;
    const reach = lift + NOBODY_LEAVES.king.radius + pips.out + pips.r;
    expect(KING_HEADROOM).toBeGreaterThan(reach);
    expect(KING_HEADROOM).toBeLessThan(reach + 20);
  });

  it("stay in view with the foam line, from the ebb until the king is out", () => {
    const { a } = phase();
    const rescue = a.raid.story!.rescue!;
    const topAt = (y: number) => y - keeperHeadroom(a.raid);
    expect(topAt(420)).toBeLessThan(NOBODY_LEAVES.reefY);
    rescue.king!.y = 210;
    expect(topAt(210)).toBe(210 - KING_HEADROOM);
    rescue.king = undefined;
    expect(topAt(NOBODY_LEAVES.mosaic.y)).toBeLessThan(NOBODY_LEAVES.reefY);
    rescue.islandAt = a.time;
    expect(keeperHeadroom(a.raid)).toBe(0);
  });
});

describe("Tidelotl left on the sand", () => {
  const cue: LotlCue = {
    clock: 3,
    phase: 3,
    reduced: true,
    windup: 0,
    castAge: 99,
    stranded: false,
    stagger: false,
    hurt: 0,
    dead: false,
    rise: 1,
    deathSink: 0,
    roarAge: 99,
  };
  it("lies flat and sad, with no weak point and no stars", () => {
    const beached = tidelotlPose({ ...cue, beached: true });
    expect(beached).toMatchObject({ expr: "sad", tail: "flop", stars: 0 });
    expect(beached.exposed).toBe(0);
    // A stranding in the raid is what it was.
    const stranded = tidelotlPose({ ...cue, stranded: true });
    expect(stranded).toMatchObject({ expr: "dizzy", stars: 1, exposed: 1 });
  });
  it("still opens its mouth to blow a volley", () => {
    const spitting = tidelotlPose({
      ...cue,
      beached: true,
      windKind: "bubbles",
      windup: 0.5,
    });
    expect(spitting.mouth).toBe("open");
  });
});
