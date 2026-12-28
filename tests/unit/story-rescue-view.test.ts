// Chapter 2's Keeper phase on screen (apps/client/src/story/keepers/
// tidelotl.ts, tidelotl-fx.ts; boss-tidelotl.ts's pose): the bar reads
// PANICKING, the callout says whom to pop, the arrow points there after a
// lost go, your pips stand in the middle, and Tidelotl left on the sand is
// sad, never dizzy with its weak point open.
import { beforeEach, describe, expect, it } from "vitest";
import { PlateSides } from "../../apps/client/src/battle/plate-sides";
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
  keeperPlate,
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
import { edgeAt } from "../../apps/client/src/story/keepers/tidelotl-shore";
import { FLOOD } from "../../apps/client/src/raid-lagoon-pieces";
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

/** Where the plate's fighter is drawn: a sealed friend's doesn't ask. */
const DRAWN = { fighter: { x: 0, y: 0 }, px: 1 };

describe("Nobody Leaves on the HUD", () => {
  beforeEach(async () => {
    await setLocale("en");
    resetRaidHud();
    resetHealthTrails();
    resetStoryLines();
  });

  // The bar went on reading PANICKING over a king at peace.
  it("reads SAFE AND SOUND once the king sits on the fifth island", () => {
    const { a, view } = phase();
    a.raid.story!.rescue!.king = undefined;
    expect(view().title).toBe("TIDELOTL · PANICKING");
    a.raid.story!.rescue!.islandAt = a.time;
    expect(view().title).toBe("TIDELOTL · SAFE AND SOUND");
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

describe("a sealed friend's name", () => {
  const { spots } = NOBODY_LEAVES.friends;
  /** How much of p1's name shows, sealed at (x, y) for `since` seconds. */
  const shows = (x: number, y: number, since: number, other?: number) => {
    const { a, seal } = phase();
    seal(x, y);
    if (other !== undefined)
      a.raid.prisons!.push({
        ...a.raid.prisons![0],
        playerId: "p2",
        x: other,
      });
    a.time += since;
    return keeperPlate(a.snapshot(), "p1", DRAWN);
  };

  it("fades out as the bubble closes, and back in at its spot", () => {
    expect(shows(1200, 180, 0)).toBe(1);
    expect(shows(1200, 180, 0.1)).toBeCloseTo(0.5, 1);
    expect(shows(1200, 180, 0.3)).toBe(0);
    expect(shows(spots[1].x + 45, spots[1].y, 1)).toBeCloseTo(0.5, 1);
    expect(shows(spots[1].x, spots[1].y, 2)).toBe(1);
  });

  it("waits while the other friend's bubble is beside it", () => {
    expect(shows(spots[1].x, spots[1].y, 2, spots[1].x - 40)).toBe(0);
    expect(shows(spots[1].x, spots[1].y, 2, spots[0].x)).toBe(1);
  });

  it("shows on screen as much as the phase asks, over the head", () => {
    const { a, seal } = phase();
    const drawn = () => new PlateSides().inPhase(a.snapshot(), "p1", 0, DRAWN);
    expect(drawn()).toEqual({ below: false, shown: 1 });
    seal(1200, 180);
    a.time += 0.1;
    expect(drawn().shown).toBeCloseTo(0.5, 1);
    a.time += 0.2;
    expect(drawn()).toEqual({ below: false, shown: 0 });
  });

  it("is always there for a friend who isn't sealed", () => {
    const { a } = phase();
    expect(keeperPlate(a.snapshot(), "p1", DRAWN)).toBe(1);
  });

  it("go once the fifth island is up, and yours stays", () => {
    const { a } = phase();
    const rescue = a.raid.story!.rescue!;
    a.raid.prisons = [];
    const plate = (id: string) => keeperPlate(a.snapshot(), id, DRAWN);
    expect(plate("p1")).toBe(1);
    rescue.king = undefined;
    rescue.islandAt = a.time;
    expect(plate("p1")).toBe(1);
    a.time += 0.2;
    expect(plate("p1")).toBeCloseTo(0.5);
    a.time += 1;
    expect(plate("p1")).toBe(0);
    expect(plate(rescue.you)).toBe(1);
  });
});

describe("the water's edge", () => {
  const along = Array.from({ length: FLOOD.w / 4 }, (_, i) => edgeAt(i * 4));

  it("keeps to the line the king must not cross", () => {
    for (const y of along)
      expect(Math.abs(FLOOD.y + y - NOBODY_LEAVES.reefY)).toBeLessThan(22);
  });

  it("is uneven, and no stretch of it comes again", () => {
    expect(Math.max(...along) - Math.min(...along)).toBeGreaterThan(12);
    const piece = 40;
    const off = (shift: number) =>
      along
        .slice(0, piece)
        .reduce((sum, y, i) => sum + Math.abs(y - along[i + shift]), 0) / piece;
    for (let shift = piece; shift + piece < along.length; shift++)
      expect(
        off(shift),
        `like the start again at ${shift * 4}`,
      ).toBeGreaterThan(0.8);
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
