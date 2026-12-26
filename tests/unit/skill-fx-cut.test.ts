import { afterEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import type { Follow } from "../../apps/client/src/fx-kits";
import { BandShape } from "../../apps/client/src/graphics-list/band-shape";
import { convexPath } from "../../apps/client/src/graphics-list/convex-path";
import { STRIDE } from "../../apps/client/src/graphics-list/path-points";
import { CHAMPION_FX } from "../../apps/client/src/skill-fx";
import { fakeScene } from "./ultimate-scene";

type Pt = { x: number; y: number };
/** Whether filling this outline means cutting it into triangles first. */
function isCut(outline: Pt[]) {
  const xyw = new Float64Array(outline.length * STRIDE);
  outline.forEach((p, i) => xyw.set([p.x, p.y], i * STRIDE));
  return !convexPath(xyw, 0, outline.length);
}
const ME = { x: 200, y: 300 },
  at: Follow = Object.assign(() => ME, {
    id: "me",
    part: (_part: string, ax: number, ay: number) => ({
      x: ME.x + (ax - 100) * 0.35,
      y: ME.y + (ay - 118) * 0.35,
    }),
  });
/** Points a frame may have cut. A long bent shape is a BandShape instead. */
const MOST = 60;

const lasting = (Object.keys(CHARACTERS) as CharacterId[]).flatMap((id) =>
  Object.entries(CHAMPION_FX[id]).flatMap(([move, { lasting }]) =>
    lasting ? [[move, lasting] as const] : [],
  ),
);

const channels = (Object.keys(CHARACTERS) as CharacterId[]).flatMap((id) =>
  Object.entries(CHAMPION_FX[id]).flatMap(([move, { channel }]) =>
    channel ? [[move, id, channel] as const] : [],
  ),
);

describe("a move drawn every frame for as long as it lasts", () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(lasting)("%s has next to nothing cut up anew", (_move, draw) => {
    // A band is filled station by station: nothing of it is cut.
    vi.spyOn(BandShape.prototype, "fill").mockReturnValue(undefined);
    const { scene, outlines } = fakeScene(),
      other = { x: 330, y: 320 };
    fxFor(scene).time = 5000;
    draw(scene, { id: "me", ...ME, other, color: 0x88aaff, at });
    const cut = outlines.filter(isCut).reduce((n, o) => n + o.length, 0);
    expect(cut).toBeLessThanOrEqual(MOST);
  });

  it.each(channels)("%s has next to nothing cut up anew", (move, id, draw) => {
    vi.spyOn(BandShape.prototype, "fill").mockReturnValue(undefined);
    const made = fakeScene(),
      a = CHARACTERS[id].skills.find((s) => s.id === move)!;
    // Well into it: all it ever draws at once is there.
    for (const time of [5000, 5900]) {
      fxFor(made.scene).time = time;
      made.outlines.length = 0;
      draw(made.graphics(), a, ME.x, ME.y, 0.4, 0x88aaff, time, at);
    }
    const cut = made.outlines.filter(isCut).reduce((n, o) => n + o.length, 0);
    expect(cut).toBeLessThanOrEqual(MOST);
  });
});
