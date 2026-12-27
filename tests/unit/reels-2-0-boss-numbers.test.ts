/** The numbers on a filmed raid boss (boss-numbers.ts): apart, three at most. */
import { readFileSync } from "node:fs";
import { transform } from "esbuild";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hitStrength } from "../../apps/client/src/game-feel";
import { unpackSnapshot } from "../../packages/shared/src/index";
import { SEATS } from "../../scripts/app-store/preview/battle-sim";
import {
  AT_ONCE,
  BIG,
  RISES,
  TAKES_OVER,
  onTheBoss,
} from "../../scripts/instagram/launch-reel/boss-numbers";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

const BOSS = "raid-boss",
  [A, B, C, D] = SEATS;

it("sets each one's numbers on a raid boss aside, and nobody else's", async () => {
  const patches = onTheBoss({ [B]: [70, 20] });
  // As the client is served: each anchor is there once, in turn.
  let { code } = await transform(
    readFileSync("apps/client/src/battle/scene-events.ts", "utf8"),
    { loader: "ts" },
  );
  for (const [from, to, what] of patches) {
    expect(code.split(from), what).toHaveLength(2);
    code = code.replace(from, to);
  }
  const at = (source: string, target: string) =>
    new Function("event", "kit", `${patches[0][1]} 0); return [label, down];`)(
      { x: 100, y: 200, source, target },
      { addBattleText: (_: unknown, x: number, y: number) => [x, y] },
    );
  expect(at(B, BOSS)).toEqual([[170, 175], 20]);
  expect(at(A, BOSS)).toEqual([[100, 155], 0]);
  expect(at(B, A)).toEqual([[100, 155], 0]);
  // The second of two bosses has them on its other side.
  expect(at(B, "raid-crackle")).toEqual([[30, 175], 20]);
});

/** A number as the patch knows it, 60 by 30 round where its hit is, and its
 * scene's tweens. Everybody hits far from the others, unless `x` says. */
const labelOf = (x: number) => ({
  active: true,
  shown: true,
  going: false,
  x,
  setVisible(on: boolean) {
    this.shown = on;
  },
  getBounds() {
    return { x: this.x - 30, y: -15, width: 60, height: 30 };
  },
});
type Label = ReturnType<typeof labelOf>;
const comesUp = new Function("event", "label", "right", TAKES_OVER);
function hit(
  source: string,
  value: number,
  target = BOSS,
  x = 100 * SEATS.indexOf(target === BOSS ? source : target),
) {
  const label = labelOf(x);
  const scene = {
    tweens: {
      killTweensOf: () => {},
      add: ({ targets }: { targets: Label }) => (targets.going = true),
    },
  };
  comesUp.call(scene, { source, value, target, x }, label, 0);
  return label;
}

describe("as they come up", () => {
  beforeEach(() => vi.stubGlobal("window", {}));

  it("one takes over from the same one's last, and from the oldest of three", () => {
    const first = hit(A, 13),
      again = hit(A, 13);
    expect([first.going, again.going]).toEqual([true, false]);
    const rest = [hit(B, 22), hit(C, 26)];
    expect(again.going).toBe(false);
    const newest = hit(D, 15);
    expect(again.going).toBe(true);
    expect([...rest, newest].map((l) => l.going)).toEqual(
      Array(AT_ONCE).fill(false),
    );
  });

  it("one shot through both twins leaves its number on each", () => {
    const on = [hit(A, 25), hit(A, 25, "raid-crackle", 300)];
    expect(on.map(({ going, shown }) => [going, shown])).toEqual([
      [false, true],
      [false, true],
    ]);
  });

  it("a big one stays, and no small one of the same fighter lies on it", () => {
    const big = hit(A, BIG);
    const small = hit(A, 15);
    for (const who of [B, C, D, B, C]) hit(who, 13);
    expect(big.going).toBe(false);
    expect(small.shown).toBe(false);
    big.active = false;
    expect(hit(A, 15).shown).toBe(true);
  });

  it("one gives way to another that comes up on it, wherever the boss went", () => {
    const old = hit(A, 13, BOSS, 0),
      clear = hit(B, 13, BOSS, 200);
    hit(C, 13, BOSS, 40);
    expect([old.going, clear.going]).toEqual([true, false]);
  });

  it("what a fighter itself lost stands, and none lies on it", () => {
    const hurt = hit(BOSS, 28, A, 0);
    const on = hit(B, 13, BOSS, 40),
      off = hit(C, 13, BOSS, 200);
    expect(hurt.going).toBe(false);
    expect([on.shown, off.shown]).toEqual([false, true]);
    // And it takes the place of a number already there.
    const small = hit(D, 13, BOSS, 400);
    hit(BOSS, 28, B, 390);
    expect(small.going).toBe(true);
  });
});

/** A number's half width and half height (world units, its ink edge too), as the
 * game draws its two figures and the minus. */
const SIZE = { weak: [25, 13], strong: [31, 15], critical: [37, 18] } as const;
it.each(["cragmuff-pillars", "tidelotl-island"])(
  "%s: no two fighters' numbers touch",
  (film) => {
    const { aside, seed } = SCENES[film];
    const most: Record<string, readonly [number, number]> = {};
    for (const snap of play(film, seed!).snaps.map(unpackSnapshot))
      for (const e of snap.events) {
        if (e.kind !== "hit" || e.target !== BOSS || !e.source) continue;
        const size = SIZE[hitStrength(e.value ?? 0, e.ko)];
        if (size[0] > (most[e.source]?.[0] ?? 0)) most[e.source] = size;
      }
    const seats = Object.keys(most);
    expect(seats).toHaveLength(4);
    for (const a of seats)
      for (const b of seats.filter((s) => s > a)) {
        const across = Math.abs(aside![a][0] - aside![b][0]),
          down = Math.abs(aside![a][1] - aside![b][1]);
        expect(
          across >= most[a][0] + most[b][0] ||
            down >= most[a][1] + most[b][1] + RISES,
          `${a} and ${b}`,
        ).toBe(true);
      }
  },
);
