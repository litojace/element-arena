import { expect, it } from "vitest";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { MENDED_PLATE } from "../../apps/client/src/skins/mythic-moments/mended-plate";
import { MOON_JAR } from "../../apps/client/src/skins/mythic-moments/moon-jar";
import { VOID_GATE } from "../../apps/client/src/skins/mythic-moments/void-gate";
import { VOID_SWORD } from "../../apps/client/src/skins/mythic-moments/void-sword";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

/** A Graphics stand-in that counts its drawing calls. */
function graphics() {
  const count = { n: 0 };
  const g: any = new Proxy(
    {},
    {
      get: (_, method) =>
        method === "then" ? undefined : () => (count.n++, g),
    },
  );
  return { g, count };
}
const ctx = (
  g: any,
  under: any,
  now: number,
  extra: Partial<FxContext> = {},
): FxContext => ({
  g,
  under,
  emit: () => {},
  chance: () => false,
  x: 200,
  y: 174,
  headX: 200,
  headY: 120,
  sc: 1,
  now,
  dt: 0.05,
  angle: 0,
  moving: false,
  dashing: false,
  hurt: false,
  defeated: false,
  greeting: false,
  celebrating: false,
  knockedOut: false,
  ultimate: false,
  ambient: false,
  ...extra,
});
const knights = CHAMPION_SKINS.filter((s) => s.collection === "void");
const goldmends = CHAMPION_SKINS.filter((s) => s.collection === "goldmend");

/** Past the end of the longest of them. */
const MOMENT_MS =
  1000 *
    Math.max(
      ...[VOID_GATE, VOID_SWORD, MOON_JAR, MENDED_PLATE].map((s) => s.length),
    ) +
  300;
/** Draw calls in each frame after a moment starts, 50 ms apart. */
function moment(skin: string, stage: number, start: Partial<FxContext>) {
  const front = graphics(),
    back = graphics();
  const calls: number[] = [];
  for (let t = 0; t <= MOMENT_MS; t += 50) {
    const before = front.count.n + back.count.n;
    drawSkinFx(
      ctx(front.g, back.g, 10_000 + t, t === 0 ? start : {}),
      SKIN_ART[skin],
      stage,
    );
    calls.push(front.count.n + back.count.n - before);
  }
  return calls;
}

it("plays every Void Knight's entrance, victory and stage III ultimate, then stops", () => {
  expect(knights).toHaveLength(18);
  for (const { id } of knights) {
    // The resting frame's own drawing (the stage's ambient effects).
    const idle = moment(id, 3, {});
    for (const [start, ms] of [
      [{ greeting: true }, VOID_GATE.length * 1000],
      [{ celebrating: true }, VOID_SWORD.length * 1000],
      [{ ultimate: true }, 750],
    ] as const) {
      const calls = moment(id, 3, start);
      // While the moment plays it draws more than the resting frame...
      expect(calls[4], `${id} ${Object.keys(start)[0]}`).toBeGreaterThan(
        idle[4],
      );
      // ...and once it is over, the frame is back to rest.
      const after = Math.ceil(ms / 50) + 2;
      expect(calls[after], `${id} after`).toBe(idle[after]);
    }
  }
});

// The Goldmends' moments (goldmend-fx.ts): their entrance, victory and
// stage III ultimate play, then the frame is back to rest.
it("plays every Goldmend's entrance, victory and stage III ultimate, then stops", () => {
  expect(goldmends).toHaveLength(18);
  for (const { id } of goldmends) {
    const idle = moment(id, 3, {});
    for (const [start, ms] of [
      [{ greeting: true }, MOON_JAR.length * 1000],
      [{ celebrating: true }, MENDED_PLATE.length * 1000],
      [{ ultimate: true }, 1000],
    ] as const) {
      const calls = moment(id, 3, start);
      // While it plays the frame is the moment's (the entrance and victory
      // draw the halo their own way, so it can draw less than at rest)...
      expect(calls[4], `${id} ${Object.keys(start)[0]}`).not.toBe(idle[4]);
      // ...and once it is over, the frame is back to rest.
      const after = Math.ceil(ms / 50) + 2;
      expect(calls[after], `${id} after`).toBe(idle[after]);
    }
  }
});

it("keeps the signature ultimate for stage III", () => {
  for (const { id } of knights) {
    const stage2 = moment(id, 2, { ultimate: true });
    const idle2 = moment(id, 2, {})[5];
    expect(stage2[4], id).toBe(idle2);
  }
});
