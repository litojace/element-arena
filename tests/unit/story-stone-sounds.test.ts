// Terradon's stone is heard as it breaks (owner, 31 Dec: "lúc rùa rả đá xuống
// hiện ra có âm thanh rã đất đá nữa ... dài đúng thời gian cái chi tiết đó
// diễn ra"). The times here are read off what is drawn, never off the table
// the sounds are made from: if the two ever part, this fails.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { drawCrumbling } from "../../apps/client/src/story/comic/cast/stone-coat/crumbles";
import {
  GROUND,
  type StoneArt,
} from "../../apps/client/src/story/comic/cast/stone-coat/frame";
import { drawPebbles } from "../../apps/client/src/story/comic/cast/stone-coat/pebbles";
import { PIECES } from "../../apps/client/src/story/comic/cast/stone-coat/pieces";
import { CHAPTER_1_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-1-opening";
import {
  ComicCues,
  panelCues,
} from "../../apps/client/src/story/comic/comic-cues";
import type { ComicAudio } from "../../apps/client/src/story/comic/comic-sounds";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { STONE_CUES } from "../../apps/client/src/story/comic/cues/stone";
import { stoneSounds } from "../../apps/client/src/story/comic/stone-sounds";

/** Two frames of the picture, ms. */
const TWO_FRAMES = 34;
const WAKE = CHAPTER_1_OPENING.pages.find(({ id }) => id === "wake")!.panels[0];
const POKED = WAKE.actors.find(({ stone }) => stone?.wakes !== undefined)!
  .stone!.wakes!;
const heardAt = (cue: keyof typeof STONE_CUES) =>
  stoneSounds(WAKE)
    .filter((sound) => sound.cue === cue)
    .map(({ at }) => at - POKED)
    .sort((a, b) => a - b);

/** The length of every line drawn into a path, px. */
class Lines {
  long = 0;
  private from = { x: 0, y: 0 };
  moveTo(x: number, y: number) {
    this.from = { x, y };
  }
  lineTo(x: number, y: number) {
    this.long += Math.hypot(x - this.from.x, y - this.from.y);
    this.from = { x, y };
  }
}

/** What is drawn `t` ms after the poke: how much crack, how many pictures of
 *  stone at full strength, and where each pebble is. */
function drawnAt(t: number) {
  const seen = { crack: 0, solid: 0, pebbles: [] as number[] };
  const canvas = (): CanvasRenderingContext2D => {
    const own = {
      globalAlpha: 1,
      drawImage: (picture: string) => {
        if (picture === "stone" && own.globalAlpha > 0.99) seen.solid++;
      },
      stroke: (path?: unknown) => {
        if (path instanceof Lines) seen.crack = Math.max(seen.crack, path.long);
      },
    };
    return new Proxy(own, {
      get: (o, k) => (k in o ? o[k as keyof typeof o] : () => undefined),
    }) as unknown as CanvasRenderingContext2D;
  };
  const art = { stone: "stone", grass: "grass", rubble: "rubble" };
  drawCrumbling(
    canvas(),
    art as unknown as StoneArt,
    t,
    (draw) => draw(canvas()),
    false,
  );
  const pebbles = new Proxy(
    {},
    {
      get: (_, k) =>
        k === "translate"
          ? (_x: number, y: number) => seen.pebbles.push(y)
          : () => undefined,
    },
  );
  drawPebbles(pebbles as CanvasRenderingContext2D, t);
  return seen;
}

describe("the breaking stone's sound", () => {
  const path = globalThis.Path2D;
  const EVERY_MS = Array.from({ length: 3600 }, (_, t) => t);
  let seen: ReturnType<typeof drawnAt>[];
  beforeEach(() => {
    (globalThis as { Path2D?: unknown }).Path2D = Lines;
    seen ??= EVERY_MS.map(drawnAt);
  });
  afterEach(() => {
    globalThis.Path2D = path;
  });
  /** The first ms, and the last, that `is` true of the picture. */
  const first = (is: (t: number) => boolean) => EVERY_MS.findIndex(is);
  const last = (is: (t: number) => boolean) => EVERY_MS.findLastIndex(is);
  const near = (heard: number, drawn: number) =>
    expect(Math.abs(heard - drawn)).toBeLessThan(TWO_FRAMES);

  it("has pebbles only while pebbles fall", () => {
    const taps = heardAt("stonePebble");
    near(
      taps[0],
      first((t) => seen[t].pebbles.length > 0),
    );
    const falling = (t: number) =>
      t > 0 &&
      seen[t].pebbles.some(
        (y) => y < GROUND - 20 || !seen[t - 1].pebbles.length,
      );
    near(taps.at(-1)!, last(falling));
  });

  it("cracks once for each burst of lines, as it appears", () => {
    const cracks = heardAt("stoneCrack");
    expect(cracks.length).toBeGreaterThanOrEqual(4);
    // (Small cracks, each its own, not one long noise.)
    cracks.slice(1).forEach((at, i) => {
      expect(at - cracks[i]).toBeGreaterThan(50);
    });
    for (const at of cracks) {
      const before = seen[Math.round(at) - TWO_FRAMES].crack,
        after = seen[Math.round(at) + TWO_FRAMES].crack;
      expect(after, `new lines about ${Math.round(at)} ms`).toBeGreaterThan(
        before + 100,
      );
    }
  });

  it("crumbles from the first piece that leaves to the last that lands", () => {
    const loose = heardAt("stoneLoose"),
      knocks = heardAt("stoneKnock");
    expect(loose).toHaveLength(PIECES.length);
    expect(knocks).toHaveLength(PIECES.length);
    near(
      loose[0],
      first((t) => seen[t].solid !== 1),
    );
    near(
      knocks.at(-1)!,
      last((t) => seen[t].solid > 0),
    );
    // Nothing of it before the first leaves; after the last, its dust alone.
    const all = stoneSounds(WAKE).map(({ at }) => at - POKED);
    expect(Math.max(...all)).toBe(heardAt("stoneDust")[0]);
    expect(heardAt("stoneDust")).toEqual([knocks.at(-1)]);
    expect(Math.min(...knocks)).toBeGreaterThan(loose[0]);
  });

  it("never asks for more sounds at once than the game plays", () => {
    // (audio.ts SFX_VOICES, 14; the longest of these lasts 0.42 s.)
    const all = stoneSounds(WAKE).map(({ at }) => at);
    for (const from of all)
      expect(
        all.filter((at) => at >= from && at < from + 420).length,
      ).toBeLessThanOrEqual(13);
  });
});

describe("where the breaking stone is heard", () => {
  const isStone = (cue: string) => cue in STONE_CUES;
  const stoneIn = (how: Parameters<typeof panelCues>[1]) =>
    panelCues(WAKE, how).filter(([, cue]) => isStone(cue)).length;

  it("is the one page it breaks on", () => {
    const pages = COMICS.flatMap(({ id, pages }) =>
      pages
        .filter(({ panels }) => panels.some((p) => stoneSounds(p).length))
        .map((page) => `${id}/${page.id}`),
    );
    expect(pages).toEqual(["ch1.opening/wake"]);
    expect(stoneIn({})).toBe(stoneSounds(WAKE).length);
  });

  it("is not where the picture shows no breaking: Reduce motion and Low", () => {
    for (const how of [{ moving: false }, { live: false }]) {
      expect(stoneIn(how)).toBe(0);
      const cues = panelCues(WAKE, how).map(([at, cue]) => [at, cue]);
      // Terradon still snores, before and after.
      expect(cues).toContainEqual([500, "snore"]);
      expect(cues).toContainEqual([5700, "snore"]);
    }
  });

  it("lets the snore go before it and come back after", () => {
    const snores = (WAKE.cues ?? []).filter(({ cue }) => cue === "snore");
    const crumbling = stoneSounds(WAKE)
      .filter(({ cue }) => cue !== "stonePebble")
      .map(({ at }) => at);
    // (The snore lasts 1.9 s, the dust 0.65 s.)
    expect(snores[0].at + 1900).toBeLessThan(Math.min(...crumbling));
    expect(snores[1].at).toBeGreaterThan(Math.max(...crumbling) + 650);
  });

  it("stops with a tap, a page turned or the comic closed", () => {
    vi.useFakeTimers();
    try {
      const played: string[] = [];
      const cues = new ComicCues({
        unlock: () => {},
        sfx: (call) => call && played.push(call.key),
        holdMusic: () => {},
        prepareSounds: async () => {},
        releaseSounds: () => {},
        beds: { play: () => {}, level: () => {} },
      } as ComicAudio);
      const crumbling = POKED + heardAt("stoneLoose")[4];
      const silent = (stop: () => void) => {
        cues.play(WAKE);
        vi.advanceTimersByTime(crumbling);
        expect(played.at(-1)).toBe("comic:stoneLoose");
        stop();
        played.length = 0;
        vi.advanceTimersByTime(8000);
        expect(played.filter((key) => isStone(key.slice(6)))).toEqual([]);
        played.length = 0;
      };
      silent(() => cues.stop());
      silent(() => cues.play(CHAPTER_1_OPENING.pages[0].panels[0]));
      silent(() => cues.close());
    } finally {
      vi.useRealTimers();
    }
  });
});
