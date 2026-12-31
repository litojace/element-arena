/** Where a tail's flame sits on its end, and that end itself: round, whole, and
 *  never beside the flame (scripts/series/engine/tail-end.ts). */
import { describe, expect, it } from "vitest";
import { CINDRAKE_TAIL } from "../../apps/client/src/champion-redesign/plush/cindrake";
import { PYRANDA_TAIL } from "../../apps/client/src/champion-redesign/plush/pyranda";
import { ribbon } from "../../apps/client/src/champion-redesign/kit";
import { strokesOf } from "../../scripts/series/engine/flame-art";
import {
  bellyOf,
  pointsAlong,
  reachOf,
  roundEnded,
  sitsBy,
} from "../../scripts/series/engine/tail-end";
import {
  chainOf,
  type Spine,
  type Station,
} from "../../scripts/series/engine/tail-chain";
import { sunkOn } from "../../scripts/series/props/sunk-tail";

/** As a scene that lays one down draws it: through each of its links. */
const linked = (chain: readonly Station[]): Spine =>
  chain.map(({ x, y, half }) => [x, y, half] as const);
const SPINES: Record<string, Spine> = {
  "Pyranda's from the front": linked(chainOf(PYRANDA_TAIL.front)),
  "Pyranda's from the side": linked(chainOf(PYRANDA_TAIL.side)),
  "Pyranda's, sunk": linked(sunkOn({ under: 20 }, 8)),
  "Cindrake's": linked(chainOf(CINDRAKE_TAIL)),
};
/** The sharpest turn of a tail's outline near its end, in degrees over a
 *  stretch of so many art units. */
function sharpest(spine: Spine) {
  const OVER = 1.2,
    [x, y, half] = spine[spine.length - 1],
    edge = pointsAlong(strokesOf(ribbon(spine))).filter(
      (p) => Math.hypot(p.x - x, p.y - y) < half * 2.5,
    ),
    /** The first point so far on from there. */
    from = (i: number, step: 1 | -1) => {
      let j = i;
      while (
        edge[j] &&
        Math.hypot(edge[j].x - edge[i].x, edge[j].y - edge[i].y) < OVER
      )
        j += step;
      return edge[j];
    };
  return Math.max(
    ...edge.map((_, i) => {
      const a = from(i, -1),
        b = from(i, 1);
      if (!a || !b) return 0;
      const into = Math.atan2(edge[i].y - a.y, edge[i].x - a.x),
        out = Math.atan2(b.y - edge[i].y, b.x - edge[i].x);
      return Math.abs(
        (Math.atan2(Math.sin(out - into), Math.cos(out - into)) * 180) /
          Math.PI,
      );
    }),
  );
}

describe("a tail's end with no flame on it", () => {
  it.each(Object.entries(SPINES))("%s is round", (_, spine) => {
    // (Cut straight across, as the game's is, it has two corners.)
    expect(sharpest(spine)).toBeGreaterThan(40);
    expect(sharpest(roundEnded(spine))).toBeLessThan(32);
    expect(reachOf(spine)).toBeLessThan(spine[spine.length - 1][2]);
  });
});

/** Pyranda's flame about its tail's last point, as the game draws it. */
const FLAME = {
  shapes: [
    {
      strokes: strokesOf(
        "M0 6Q-10 3 -8 -6Q-7 -11 -3 -13Q-3 -9 0 -9Q-2 -17 4 -22Q4 -15 8 -9Q12 2 0 6Z",
      ),
      ...{ fill: "#fff", pen: 1.7, ink: "#000", alpha: 1 },
    },
  ],
};
const AT = { x: 0, y: 0 };
describe("the flame on it", () => {
  const reach = reachOf(PYRANDA_TAIL.front),
    belly = bellyOf(FLAME);
  it("is where the game has it on an end that points up", () => {
    for (const heading of [90, 80, 72]) {
      const { x, y } = sitsBy(FLAME, AT, { heading, reach }, 1);
      expect(Math.hypot(x, y)).toBeLessThan(1e-9);
    }
  });
  it("is round the middle of an end that lies, whichever way", () => {
    for (const heading of [40, 10, 0, -30, 170]) {
      const { x, y } = sitsBy(FLAME, AT, { heading, reach }, 1);
      expect(Math.hypot(belly.x + x, belly.y + y)).toBeLessThan(1e-9);
      // (All of the end is behind it.)
      expect(belly.half).toBeGreaterThan(PYRANDA_TAIL.front.at(-1)![2] + 1);
    }
  });
  it("comes out to the very tip as it gets small, and never leaves it", () => {
    for (const heading of [90, 60, 20, 0, -30])
      for (const size of [0.7, 0.42, 0.2, 0.05]) {
        const { x, y } = sitsBy(FLAME, AT, { heading, reach }, size),
          way = (heading * Math.PI) / 180,
          tip = { x: reach * Math.cos(way), y: -reach * Math.sin(way) },
          middle = { x: size * belly.x + x, y: size * belly.y + y };
        expect(Math.hypot(middle.x - tip.x, middle.y - tip.y)).toBeLessThan(
          size * (belly.half + reach),
        );
      }
  });
  it("goes over from one to the other without a jump", () => {
    for (let heading = 90; heading > -30; heading--) {
      const [a, b] = [heading, heading - 1].map((it) =>
        sitsBy(FLAME, AT, { heading: it, reach }, 1),
      );
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.35);
    }
  });
});
