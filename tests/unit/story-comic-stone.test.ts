import { describe, expect, it } from "vitest";
import { drawCrumbling } from "../../apps/client/src/story/comic/cast/stone-coat/crumbles";
import {
  GROUND,
  WIDE,
  type StoneArt,
} from "../../apps/client/src/story/comic/cast/stone-coat/frame";
import {
  PIECES,
  type Piece,
} from "../../apps/client/src/story/comic/cast/stone-coat/pieces";
import { CRUMBLES } from "../../apps/client/src/story/comic/cast/stone-coat/times";
import { CHAPTER_1_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-1-opening";
import {
  hasMoreOn,
  inItsStone,
  inOwnLook,
  poseKey,
} from "../../apps/client/src/story/comic/comic-actors";
import { orderFor } from "../../apps/client/src/story/comic/comic-stage";
import { motionEnds } from "../../apps/client/src/story/comic/comic-timing";
import { striking } from "../../apps/client/src/story/comic/comic-touch";

// Terradon asleep in stone (cast/stone-coat), chapter 1's opening. A plain
// boulder used to be swapped, off the page, for Terradon's head, and readers
// asked where the rock had gone (owner, 31 Dec).
const PANELS = CHAPTER_1_OPENING.pages.map(({ id, panels: [panel] }) => ({
  id,
  panel,
  terradon: panel.actors.find((a) => a.who === "terradon")!,
}));
const WAKE = PANELS.find(({ id }) => id === "wake")!;
const YOU = { champion: "voltkit", skin: null } as const;

describe("chapter 1's sleeping rock", () => {
  it("is the same sleeping Terradon on every page, from the first", () => {
    const same = PANELS.filter(({ terradon }) => terradon?.stone);
    expect(same.map(({ id }) => id).slice(0, 5)).toEqual([
      "road",
      "why",
      "wake",
      "burst",
      "reply",
    ]);
    for (const { id, terradon } of same) {
      const { pose, facing, at, asleep, mood } = terradon;
      expect({ pose, facing, at, asleep, mood }, id).toEqual({
        pose: "sit",
        facing: "left",
        at: 2,
        asleep: true,
        mood: "happy",
      });
    }
    // In its stone till it is poked, out of it after.
    expect(
      same.map(({ terradon: { stone } }) =>
        stone!.off ? "off" : stone!.wakes ? "wakes" : "stone",
      ),
    ).toEqual([
      "stone",
      "stone",
      "wakes",
      ...Array.from({ length: same.length - 3 }, () => "off"),
    ]);
  });

  it("is still a rock as its caption says so, and wakes at your poke", () => {
    const { panel, terradon } = WAKE;
    const { wakes } = terradon.stone!;
    expect(panel.captionAt ?? 0).toBeLessThan(wakes! - 1500);
    const you = panel.actors.find((a) => a.who === "you")!;
    const { pose, at } = panel.touch!.strikes!;
    const beat = you.beats!.find((b) => b.pose === pose)!;
    expect(Math.abs(beat.at + at * 1000 - wakes!)).toBeLessThan(60);
    // You are measured as you strike, and step back to where you stood.
    expect(striking(panel)).toMatchObject({ who: "you", pose, at });
    expect(you.legs!.at(-1)!.to).toEqual({ x: 0 });
    // Nobody reads on while it is still coming off.
    expect(motionEnds(panel)).toBeGreaterThanOrEqual(wakes! + CRUMBLES.ends);
  });

  it("is painted in its whole stone too, sized by Terradon alone", () => {
    const before = orderFor(inItsStone(WAKE.terradon)!, YOU),
      after = orderFor(WAKE.terradon, YOU);
    expect(poseKey(before)).not.toBe(poseKey(after));
    for (const order of [before, after]) expect(hasMoreOn(order)).toBe(true);
    expect(poseKey(inOwnLook(before))).toBe(poseKey(inOwnLook(after)));
    expect(inItsStone(PANELS[0].terradon)).toBeUndefined();
  });
});

/** Whether a point is in a piece's outline. */
const holds = ({ outline }: Piece, x: number, y: number) =>
  outline.reduce((inside, a, i) => {
    const b = outline[(i + 1) % outline.length];
    return a.y > y !== b.y > y &&
      x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x
      ? !inside
      : inside;
  }, false);

describe("the stone's pieces", () => {
  it("fill it with no gap and no overlap", () => {
    const wrong: string[] = [];
    for (let x = 3.7; x < WIDE; x += 11)
      for (let y = 3.3; y < GROUND + 20; y += 11) {
        const by = PIECES.filter((p) => holds(p, x, y)).length;
        if (by !== 1) wrong.push(`${x}, ${y}: ${by}`);
      }
    expect(wrong).toEqual([]);
  });

  /** What is drawn `t` ms after the poke: pictures of stone, and the rubble's share. */
  function drawnAt(t: number) {
    const art = { stone: "stone", grass: "grass", rubble: "rubble" };
    const drawn = { pictures: 0, rubble: [] as number[] };
    const g = (): CanvasRenderingContext2D => {
      const own = { globalAlpha: 1 } as Record<string, unknown>;
      const kept: number[] = [];
      own.save = () => kept.push(own.globalAlpha as number);
      own.restore = () => (own.globalAlpha = kept.pop());
      own.drawImage = (picture: string) => {
        if (picture === "rubble") drawn.rubble.push(own.globalAlpha as number);
        else if ((own.globalAlpha as number) > 0) drawn.pictures++;
      };
      return new Proxy(own, {
        get: (o, k: string) => (k in o ? o[k] : () => undefined),
      }) as unknown as CanvasRenderingContext2D;
    };
    (globalThis as { Path2D?: unknown }).Path2D ??= class {
      moveTo() {}
      lineTo() {}
    };
    drawCrumbling(
      g(),
      art as unknown as StoneArt,
      t,
      (draw) => draw(g()),
      false,
    );
    return drawn;
  }

  // Drawn as pieces, hairlines of the scene showed between them on the whole
  // stone, before it had a crack.
  it("are one whole picture until it breaks, then all rubble, none left in the air", () => {
    for (const t of [-1, 0, CRUMBLES.falls - 1])
      expect(drawnAt(t)).toEqual({ pictures: 1, rubble: [] });
    for (const t of [CRUMBLES.ends, Infinity])
      expect(drawnAt(t)).toEqual({ pictures: 0, rubble: [1, 1] });
  });
});
