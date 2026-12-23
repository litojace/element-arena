// Knockout finishes (docs/knockout-finishes.md): whose plays and when, that
// every one ships with its art and sounds, stays in its bounds, comes in and
// out without a jump, and that the small version can't pass for a danger
// zone (no wide even disc or ring).
import { describe, expect, it, vi } from "vitest";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import {
  KEEPER_KNOCKOUT,
  STORY_KNOCKOUTS,
} from "../../packages/shared/src/journey";
import { RAID_SLOTS, WORN_SLOTS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { CHAPTER_1 } from "../../packages/shared/src/story/chapters/c1";
import {
  GROUND_DEPTH,
  KnockoutFinishes,
  finishFor,
  finishSounds,
} from "../../apps/client/src/battle/knockout-finish";
import { matchSounds } from "../../apps/client/src/battle-music";
import { laneOf } from "../../apps/client/src/audio";
import { eventSound } from "../../apps/client/src/battle-sounds";
import type { FinishSoundId } from "../../apps/client/src/sounds/sound-files";
import { circleRound } from "../../apps/client/src/animation/ink-circle";
import type { Fx } from "../../apps/client/src/fx-engine";
import {
  FINISH_RECIPES,
  finishCall,
} from "../../apps/client/src/sounds/knockout-sounds";
import {
  GROUND_REACH,
  USUAL,
} from "../../apps/client/src/skins/knockout/finish";
import { moon } from "../../apps/client/src/skins/knockout/shapes";
import {
  KNOCKOUT_FINISHES,
  drawThumbnail,
  finishLoop,
  heldPictures,
  knockoutPreview,
} from "../../apps/client/src/skins/knockout-fx";

interface Drawn {
  x: number;
  y: number;
  /** Half width and half height. */
  rx: number;
  ry: number;
  alpha: number;
  filled: boolean;
}
/** A Graphics that notes every shape's bounds. */
function recorder() {
  const drawn: Drawn[] = [];
  let fill = 1,
    line = 1;
  const add = (x: number, y: number, rx: number, ry: number, f: boolean) => {
    for (const n of [x, y, rx, ry, fill, line])
      if (!Number.isFinite(n)) throw new Error(`not finite: ${[x, y, rx, ry]}`);
    drawn.push({ x, y, rx, ry, alpha: f ? fill : line, filled: f });
  };
  const points = (pts: { x: number; y: number }[], f: boolean) => {
    const xs = pts.map((p) => p.x),
      ys = pts.map((p) => p.y);
    const [l, r] = [Math.min(...xs), Math.max(...xs)],
      [t, b] = [Math.min(...ys), Math.max(...ys)];
    add((l + r) / 2, (t + b) / 2, (r - l) / 2, (b - t) / 2, f);
  };
  const g: any = {
    fillStyle: (_: number, a = 1) => ((fill = a), g),
    lineStyle: (_w: number, _c: number, a = 1) => ((line = a), g),
    fillCircle: (x: number, y: number, r: number) => (add(x, y, r, r, true), g),
    strokeCircle: (x: number, y: number, r: number) => (
      add(x, y, r, r, false),
      g
    ),
    fillEllipse: (x: number, y: number, w: number, h: number) => (
      add(x, y, w / 2, h / 2, true),
      g
    ),
    strokeEllipse: (x: number, y: number, w: number, h: number) => (
      add(x, y, w / 2, h / 2, false),
      g
    ),
    fillPoints: (p: any) => (points(p, true), g),
    strokePoints: (p: any) => (points(p, false), g),
    lineBetween: (a: number, b: number, c: number, d: number) => (
      points(
        [
          { x: a, y: b },
          { x: c, y: d },
        ],
        false,
      ),
      g
    ),
    beginPath: () => g,
    arc: (x: number, y: number, r: number) => (add(x, y, r, r, false), g),
    strokePath: () => g,
  };
  return { g, drawn };
}
const FINISHES = Object.entries(KNOCKOUT_FINISHES);
const fighter = (id: string, knockout?: string) => ({
  id,
  raidLook: knockout ? { knockout } : undefined,
});
const ko = (over: object = {}) =>
  ({
    id: 1,
    kind: "hit",
    x: 100,
    y: 200,
    color: 0,
    ko: true,
    target: "b",
    source: "a",
    ...over,
  }) as any;
const state = (over: object = {}) =>
  ({
    phase: "intermission",
    players: [
      fighter("a", "royal-bubble-finish"),
      fighter("b", "woolly-boulder-finish"),
    ],
    ...over,
  }) as any;

describe("the finishes' items", () => {
  it("have a slot of their own, are Legendary, and are never on sale", () => {
    expect(RAID_SLOTS).toContain("knockout");
    expect(WORN_SLOTS).toContain("knockout");
    for (const item of STORY_KNOCKOUTS) {
      expect(item.slot).toBe("knockout");
      expect(cosmeticTier(item.id)).toBe("legendary");
      expect(LOOK_ITEMS.some((i) => i.id === item.id)).toBe(false);
    }
  });
  it("each have their art, and no art is without its item", () => {
    expect(FINISHES.map(([id]) => id).sort()).toEqual(
      STORY_KNOCKOUTS.map((i) => i.id).sort(),
    );
  });
  it("Cragmuff's comes with every star of chapter 1", () => {
    const last = CHAPTER_1.chests.at(-1)!;
    expect(last.stars).toBe(24);
    expect(last.reward.items?.map((i) => i.id)).toContain(
      KEEPER_KNOCKOUT.cragmuff.id,
    );
  });
});

describe("whose finish plays", () => {
  it("the one worn by whoever is credited, not the fallen one's", () => {
    expect(finishFor(ko(), state())).toBe(
      KNOCKOUT_FINISHES["royal-bubble-finish"],
    );
  });
  it.each([
    ["a hit that knocks no one out", ko({ ko: false }), state()],
    ["a knockout nobody is credited with", ko({ source: undefined }), state()],
    ["the closing ring", ko({ source: "ring" }), state()],
    ["your own doing", ko({ source: "b" }), state()],
    ["a raid or the Spire", ko(), state({ raid: {} })],
    ["none worn", ko(), state({ players: [fighter("a"), fighter("b")] })],
    [
      "one this app doesn't know",
      ko(),
      state({ players: [fighter("a", "later-finish")] }),
    ],
  ])("none for %s", (_, event, s) => {
    expect(finishFor(event, s)).toBeNull();
  });
});

describe("the recordings a match loads before it starts", () => {
  it.each(FINISHES)("every one %s plays, small version too", (id, finish) => {
    const loaded = matchSounds(state({ players: [fighter("a", id)] }));
    for (const cue of [...finish.cues, ...finish.groundCues])
      expect(loaded).toContain(cue.sound);
  });
  it("each once, whoever wears it, and only those worn", () => {
    const one = finishSounds(
      state({ players: [fighter("a", FINISHES[0][0])] }),
    );
    const two = finishSounds(
      state({
        players: [fighter("a", FINISHES[0][0]), fighter("b", FINISHES[0][0])],
      }),
    );
    expect(two).toEqual(one);
    expect(new Set(one).size).toBe(one.length);
    expect(finishSounds(state({ players: [fighter("a")] }))).toEqual([]);
  });
  it("none in raids and the Spire, where none plays", () => {
    expect(finishSounds(state({ raid: {} }))).toEqual([]);
  });
});

describe("playing one", () => {
  const at = {
    x: 400,
    y: 300,
    feetY: 330,
    scale: 0.7,
    depth: 2.03,
    hp: 0,
    rig: {
      character: "cindrake" as const,
      inkCircle: () => ({ x: 9, y: -8, r: 50 }),
      inkReach: (_: unknown, steps: number) =>
        Array.from({ length: steps }, () => 36),
      inkHead: () => ({
        x: 12,
        y: -6,
        r: 26,
        turn: 0.7,
        mouth: { x: 4, y: 8 },
      }),
      root: { list: [] } as never,
    },
    skin: null,
  };
  function stage(phase: string, reduced = false) {
    const layers: any[] = [];
    const fx = {
      reduced,
      lavish: !reduced,
      layer: (
        depth: number,
        x: number,
        y: number,
        scale: number,
        alpha = 1,
      ) => {
        const r = recorder();
        layers.push({ depth, x, y, scale, alpha, drawn: r.drawn });
        return r.g;
      },
    } as unknown as Fx;
    const play = vi.fn();
    const shows = new KnockoutFinishes(play);
    shows.note(ko(), state({ phase }), 1000);
    return { shows, fx, play, layers };
  }
  it("a round's end: the full show, sorted right at the fallen fighter", () => {
    const { shows, fx, play, layers } = stage("intermission");
    shows.draw(fx, "b", at, 1500);
    expect(layers).toHaveLength(2);
    for (const l of layers) {
      expect(l).toMatchObject({ x: 400, y: 330 });
      // Within one ground pixel: fighters in front stay in front.
      expect(Math.abs(l.depth - at.depth)).toBeLessThan(1 / 10_000);
    }
    expect(shows.lift("b", 1700, false)).toBeGreaterThan(10);
    expect(shows.lift("a", 1700, false)).toBe(0);
    shows.draw(fx, "b", at, 1800);
    expect(play.mock.calls.map((c) => c[0])).toEqual([
      "story-finish-bubble",
      "story-finish-pop",
    ]);
    // Over: nothing more is drawn or held.
    const before = layers.length;
    shows.draw(fx, "b", at, 3000);
    shows.draw(fx, "b", at, 1500);
    expect(layers).toHaveLength(before);
    expect(shows.lift("b", 1700, false)).toBe(0);
  });
  it("others still fighting: the small one, under the danger zones, and no lift", () => {
    const { shows, fx, layers } = stage("playing");
    shows.draw(fx, "b", at, 1300);
    expect(layers).toHaveLength(1);
    // Where they fell, not where they are now; zones are at depth 0.
    expect(layers[0]).toMatchObject({ depth: GROUND_DEPTH, x: 100, y: 230 });
    expect(GROUND_DEPTH).toBeLessThan(0);
    expect(shows.lift("b", 1300, false)).toBe(0);
  });
  it("Reduce motion: one held picture that fades in and out", () => {
    const { shows, fx, layers } = stage("intermission", true);
    for (const now of [1010, 1400, 1700, 2070]) shows.draw(fx, "b", at, now);
    const [a, , b, , c, , d] = layers;
    expect(b.drawn).toEqual(c.drawn);
    expect(a.alpha).toBeLessThan(0.1);
    expect(b.alpha).toBe(1);
    expect(d.alpha).toBeLessThan(0.2);
  });
  /** A show of `id` on "b", from 1000 ms. */
  function worn(id: string, phase = "intermission", reduced = false) {
    const s = stage(phase, reduced);
    s.shows.clear();
    s.shows.note(ko(), state({ phase, players: [fighter("a", id)] }), 1000);
    return s;
  }
  it("holds the fallen body solid until the finish fades, and lets it go", () => {
    const { shows } = worn("lights-out-finish");
    expect(shows.hold("b", 1500, false)).toEqual({ solid: 1 });
    expect(shows.hold("b", 2100, false)?.solid).toBeCloseTo(0);
    expect(shows.hold("a", 1500, false)).toBeUndefined();
    // Others still fight: they lie as they always do.
    const small = worn("lights-out-finish", "playing");
    expect(small.shows.hold("b", 1500, false)).toBeUndefined();
    // Cragmuff's and Tidelotl's leave the fighter as it falls.
    for (const id of ["woolly-boulder-finish", "royal-bubble-finish"])
      expect(worn(id).shows.hold("b", 1500, false), id).toBeUndefined();
  });
  it.each([false, true])(
    "Nap Time: they leave with it, and are back for the next round (Reduce motion: %s)",
    (reduced) => {
      const { shows, fx, layers } = worn("nap-time-finish", undefined, reduced);
      shows.draw(fx, "b", at, 1700);
      expect(shows.hold("b", 1700, reduced)).toMatchObject({
        asleep: 1,
        shown: 1,
      });
      const drawn = layers.length;
      // Still down under the break screen: gone, and nothing drawn.
      shows.draw(fx, "b", at, 5000);
      expect(shows.hold("b", 5000, reduced)?.shown).toBe(0);
      expect(layers).toHaveLength(drawn);
      shows.draw(fx, "b", { ...at, hp: 100 }, 9000);
      expect(shows.hold("b", 9000, reduced)).toBeUndefined();
    },
  );
  it("ends when the fallen fighter is up again (the next round)", () => {
    const { shows, fx, layers } = stage("intermission");
    shows.draw(fx, "b", { ...at, hp: 100 }, 1500);
    expect(layers).toHaveLength(0);
  });
});

describe.each(FINISHES)("%s", (id, finish) => {
  const times = (length: number) =>
    Array.from({ length: Math.ceil(length * 60) }, (_, i) => i / 60);
  it("is about a second long, its sounds inside it", () => {
    expect(finish.length).toBeLessThanOrEqual(1.6);
    expect(finish.groundLength).toBeLessThanOrEqual(1.2);
    for (const c of finish.cues) expect(c.at).toBeLessThan(finish.length);
    for (const c of finish.groundCues)
      expect(c.at).toBeLessThan(finish.groundLength);
    for (const c of [...finish.cues, ...finish.groundCues])
      expect(FINISH_RECIPES[c.sound]).toBeDefined();
  });
  it("draws finite shapes, with fewer at Low", () => {
    let rich = 0,
      low = 0;
    for (const t of times(finish.length)) {
      const a = recorder(),
        b = recorder();
      finish.full(a.g, a.g, t, true);
      finish.full(b.g, b.g, t, false);
      rich += a.drawn.length;
      low += b.drawn.length;
      expect(a.drawn.length, `${id} at ${t}`).toBeLessThan(260);
    }
    expect(low).toBeLessThan(rich);
  });
  it("leaves nothing standing at its end", () => {
    for (const draw of [
      (g: any) => finish.full(g, g, finish.length - 0.001, true),
      (g: any) => finish.ground(g, finish.groundLength - 0.001, true),
    ]) {
      const { g, drawn } = recorder();
      draw(g);
      for (const d of drawn)
        expect(d.alpha * Math.min(d.rx, d.ry)).toBeLessThan(1.5);
    }
    if (finish.lift) expect(finish.lift(finish.length)).toBeCloseTo(0);
  });
  it("holds the fallen fighter smoothly, never by a jump", () => {
    if (!finish.hold) return;
    for (const key of ["shown", "asleep", "nod"] as const)
      for (const t of times(finish.length)) {
        const step =
          (finish.hold(t + 1 / 60)[key] ?? 0) - (finish.hold(t)[key] ?? 0);
        expect(Math.abs(step), `${key} at ${t}`).toBeLessThan(0.3);
      }
    if (finish.leaves) expect(finish.hold(finish.length).shown).toBe(0);
  });
  it("keeps the small one inside the fallen fighter's footprint, of small pieces only", () => {
    for (const t of times(finish.groundLength)) {
      const { g, drawn } = recorder();
      finish.ground(g, t, true);
      for (const d of drawn) {
        expect(Math.abs(d.x) + d.rx, `${t}`).toBeLessThanOrEqual(GROUND_REACH);
        // A zone or a safe spot is one wide even shape.
        expect(d.rx, `${t}`).toBeLessThan(GROUND_REACH / 3);
      }
    }
  });
  it("fits its tile whole, with nothing cut", () => {
    const { g, drawn } = recorder();
    drawThumbnail(finish, g, g, finish.still);
    const seen = drawn.filter((d) => d.alpha > 0.05),
      { w, h, feet } = finish.reach;
    expect(Math.min(...seen.map((d) => d.x - d.rx))).toBeGreaterThan(-w / 2);
    expect(Math.max(...seen.map((d) => d.x + d.rx))).toBeLessThan(w / 2);
    expect(Math.min(...seen.map((d) => d.y - d.ry))).toBeGreaterThan(-h * feet);
    expect(Math.max(...seen.map((d) => d.y + d.ry))).toBeLessThan(
      h * (1 - feet),
    );
  });
  it("shows on the Wardrobe's stage, held still when paused", () => {
    expect(knockoutPreview(id, 0, false)).toMatchObject({
      down: false,
      at: null,
    });
    expect(knockoutPreview(id, 1, false)).toMatchObject({ down: true });
    expect(knockoutPreview(id, 0, true)).toMatchObject({
      down: true,
      at: finish.rest ?? finish.still,
    });
  });
});

describe("a finish's show", () => {
  it.each(FINISHES)("%s has said it all when the next screen comes", (_, f) => {
    // 1.1 s after the knockout, of which the hit's own freeze takes a tenth.
    for (const c of f.cues) expect(c.at).toBeLessThan(0.9);
    // Nothing is left in the air over where they lie.
    for (let t = 1.03; t < f.length; t += 0.02) {
      const { g, drawn } = recorder();
      f.full(g, g, t, true);
      for (const d of drawn) expect(d.y - d.ry, `${t}`).toBeGreaterThan(-45);
    }
  });
  it.each(FINISHES)(
    "%s: a thumbnail opens on its picture, then plays",
    (_, f) => {
      for (const t of [0, 1, 2.3]) expect(finishLoop(f, t)).toBe(f.still);
      expect(finishLoop(f, 2.5)).toBeCloseTo(f.still + 0.1);
      const seen = Array.from({ length: 400 }, (_, i) =>
        finishLoop(f, i / 100),
      );
      expect(Math.min(...seen)).toBeLessThan(0.02);
      expect(Math.max(...seen)).toBeLessThan(f.length);
    },
  );
  it("Cragmuff's boulder comes in at its full size, from above, faded in", () => {
    const boulder = KNOCKOUT_FINISHES["woolly-boulder-finish"];
    const stone = (t: number) => {
      const { g, drawn } = recorder();
      boulder.full(recorder().g, g, t, true);
      return drawn.reduce((a, b) => (b.rx > a.rx ? b : a));
    };
    expect(stone(0.01).rx).toBeCloseTo(stone(0.25).rx, 0);
    expect(stone(0.01).y).toBeLessThan(-180);
    expect(stone(0.01).alpha).toBeLessThan(0.3);
    expect(stone(0.1).alpha).toBe(1);
  });
  it("Reduce motion ends on the fighter in the nest, not under the boulder", () => {
    const boulder = KNOCKOUT_FINISHES["woolly-boulder-finish"];
    expect(heldPictures(boulder, 0.1)).toEqual([
      { at: boulder.still, alpha: 1 },
    ]);
    expect(heldPictures(boulder, 0.6)).toEqual([
      { at: boulder.rest, alpha: 1 },
    ]);
    const [stone, nest] = heldPictures(boulder, 0.38);
    expect(stone.alpha + nest.alpha).toBeCloseTo(1);
  });
  it("Tidelotl's bubble holds everything the fallen fighter draws", () => {
    const bubble = KNOCKOUT_FINISHES["royal-bubble-finish"];
    // The smallest champion, the biggest, and one in a winged costume.
    for (const body of [
      { x: 14, y: -34, r: 37 },
      { x: 18, y: -26, r: 56 },
      { x: -11, y: -40, r: 80 },
    ])
      for (let t = 0.25; t < 0.75; t += 0.02) {
        const { g, drawn } = recorder();
        bubble.full(recorder().g, g, t, true, { ...USUAL, ...body });
        // The water itself: the widest filled shape.
        const skin = drawn
          .filter((d) => d.filled)
          .reduce((a, b) => (b.rx > a.rx ? b : a));
        const y = body.y - bubble.lift!(t);
        const off = Math.hypot(skin.x - body.x, skin.y - y);
        expect(
          Math.min(skin.rx, skin.ry) - off,
          `${body.r} at ${t}`,
        ).toBeGreaterThan(body.r + 2);
      }
  });
  it("its crown comes once the last hit's number has all but faded", () => {
    const bubble = KNOCKOUT_FINISHES["royal-bubble-finish"];
    const above = (t: number) => {
      const { g, drawn } = recorder();
      bubble.full(recorder().g, g, t, true, { ...USUAL, x: 0, y: -30, r: 45 });
      const top = -30 - bubble.lift!(t) - 45 - 8;
      return drawn.some((d) => d.y + d.ry < top && d.alpha > 0.05);
    };
    expect(above(0.52)).toBe(false);
    expect(above(0.7)).toBe(true);
  });
});

describe("a finish's moon", () => {
  it.each([-0.4, 0, 2.6])(
    "is shaded inside its crescent only (turn %s)",
    (turn) => {
      const shapes: { x: number; y: number }[][] = [];
      const g: any = {
        fillStyle: () => g,
        lineStyle: () => g,
        strokePoints: () => g,
        fillPoints: (p: { x: number; y: number }[]) => (shapes.push(p), g),
      };
      moon(g, 0, 0, 10, { ink: 0, dark: 0, base: 0, light: 0 }, 1.8, turn);
      expect(shapes).toHaveLength(4);
      // All but its outline: inside its own round, outside the one cut from it.
      const cut = {
        x: Math.cos(turn - 0.35) * 4.2,
        y: Math.sin(turn - 0.35) * 4.2,
      };
      for (const p of shapes.slice(1).flat()) {
        expect(Math.hypot(p.x, p.y)).toBeLessThan(10.01);
        expect(Math.hypot(p.x - cut.x, p.y - cut.y)).toBeGreaterThan(7.79);
      }
    },
  );
});
describe("the circle round a posed fighter", () => {
  it("holds its parts, turned as they are", () => {
    const box = {
      x: 0,
      y: 0,
      left: -10,
      top: -30,
      width: 20,
      height: 60,
      turn: 0,
    };
    const up = circleRound([box]),
      lying = circleRound([{ ...box, turn: Math.PI / 2 }]);
    expect(up.r).toBeCloseTo(lying.r);
    expect(up.r).toBeGreaterThanOrEqual(30);
    expect(up.r).toBeLessThan(33);
    const two = circleRound([box, { ...box, x: 100 }]);
    expect(two.x).toBeCloseTo(50, 0);
    expect(two.r).toBeGreaterThan(58);
  });
  it("is nothing for a fighter that draws nothing", () => {
    expect(circleRound([])).toEqual({ x: 0, y: 0, r: 0 });
  });
});

it("a finish's sound: quieter while others fight, and from its side", () => {
  const spot = { x: 1400, y: 450 },
    ear = { me: "a", x: 400, y: 450 };
  const full = finishCall("story-finish-pop", spot, ear, false),
    small = finishCall("story-finish-pop", spot, ear, true);
  expect(small.volume).toBeLessThan(full.volume);
  expect(small.priority).toBe(1);
  expect(full.pan).toBeGreaterThan(0);
});
it("a finish's sounds are held down with the knockout they follow, never apart", () => {
  // An ultimate holds the small sounds down (mix-bus.ts) as its knockout
  // plays: the margin finish-sounds.spec.ts measures holds there too.
  const spot = { x: 700, y: 450 };
  const knockouts = ["a", "c"].map((me) =>
    eventSound(ko({ damage: 20, ...spot }), { me })!,
  );
  expect(
    knockouts.map((call) => call.recorded!.sounds.map((s) => s.part)),
  ).toEqual([["ko-yours"], ["ko-other"]]);
  for (const sound of Object.keys(FINISH_RECIPES) as FinishSoundId[])
    for (const small of [false, true])
      for (const knockout of knockouts)
        expect(laneOf(finishCall(sound, spot, {}, small)), sound).toBe(
          laneOf(knockout),
        );
});
