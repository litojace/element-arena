import { describe, expect, it } from "vitest";
import {
  DRAWN_ENTRANCES,
  ENTRANCE_FRAME,
  entranceReach,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import { SIGNATURE_ENTRANCES } from "../../apps/client/src/skins/signature";
import { rigEntrance } from "../../apps/client/src/skins/rig-piece-fx";
import {
  stepParticle,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";

/**
 * Every entrance's thumbnail (cosmetic-fx-preview.ts) frames the burst in
 * entranceReach(id). Owner, 4 Dec 2026: Skyfall's tile cut off its top —
 * its column of light, 144 units tall, ran out of the 75 units the usual
 * frame keeps above the feet, so the tile's top edge sliced it flat.
 *
 * What must show whole: a column of light (a beam: it stands its whole
 * life at one height), and at the still a catalogue tile draws (0.2 s,
 * FROZEN_AT) every shockwave, ring and falling ribbon, and the Gift box's
 * lid and bow. Sparks, stars, leaves, confetti and steam may fly out of the
 * tile: that is a burst.
 */
const STILL = 0.2;
const STEP = 0.05;
type P = FxParticle & { age: number };

/** The box a particle's drawing covers (skin-fx.ts drawFxParticle). */
function extent(p: P) {
  const s = p.size;
  if (p.shape === "beam") {
    // Its glow is 3.2 sizes wide (at its start) and 9 tall, over an
    // ellipse at its foot.
    return {
      x0: p.x - 2.5 * s,
      x1: p.x + 2.5 * s,
      y0: p.y - 9 * s,
      y1: p.y + 0.8 * s,
    };
  }
  if (p.shape === "shock") {
    // Its flat ring (2 by 0.75 radii, a 2.6-unit line); the faint glow
    // round it may brush the edge.
    const r = s * (1 + p.age * 9);
    return {
      x0: p.x - r - 1.3,
      x1: p.x + r + 1.3,
      y0: p.y - 0.375 * r - 1.3,
      y1: p.y + 0.375 * r + 1.3,
    };
  }
  if (p.shape === "ring") {
    const r = s * (1 + p.age * 6) + 1.5;
    return { x0: p.x - r, x1: p.x + r, y0: p.y - r, y1: p.y + r };
  }
  // A ribbon (ray): its head, where it has fallen to.
  return { x0: p.x, x1: p.x, y0: p.y, y1: p.y };
}

const entrances = [
  ...new Set([
    ...LOOK_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
    ...Object.entries(RAID_COSMETICS)
      .filter(([, v]) => v.slot === "entrance")
      .map(([id]) => id),
    ...REWARD_ITEMS.filter((i) => i.slot === "entrance").map((i) => i.id),
  ]),
];

/** The burst as a thumbnail plays it, from the start to `until` seconds. */
function play(id: string, until: number) {
  let ps: P[] = [];
  const emit = (p: FxParticle) => ps.push({ ...p, age: 0 });
  if (!playCollectionEntrance(emit, id, 0, 0, 1)) rigEntrance(emit, id, 0, 0);
  const started = [...ps];
  for (let t = 0; t < until - 1e-6; t += STEP) {
    for (const p of ps) stepParticle(p, STEP);
    ps = ps.filter((p) => p.age < p.life);
  }
  return { started, now: ps };
}

describe("entrance thumbnails", () => {
  it("cover every entrance sold or earned", () => {
    expect(entrances.length).toBeGreaterThanOrEqual(20);
    for (const id of entrances) {
      // A signature entrance is all drawn (drawn-entrance.test.ts frames it).
      if (id in SIGNATURE_ENTRANCES) continue;
      const { started } = play(id, 0);
      expect(started.length, id).toBeGreaterThan(0);
    }
  });

  it("show each column of light whole, and its rings and ribbons at the still", () => {
    for (const id of entrances) {
      const reach = entranceReach(id);
      const top = -reach.h * reach.feet,
        bottom = reach.h * (1 - reach.feet),
        side = reach.w / 2;
      // Random spreads: a few plays catch the widest.
      for (let run = 0; run < 12; run++) {
        const { started, now } = play(id, STILL);
        const shown = [
          ...started.filter((p) => p.shape === "beam"),
          ...now.filter((p) =>
            ["beam", "shock", "ring", "ray"].includes(p.shape),
          ),
        ];
        for (const p of shown) {
          const e = extent(p);
          const what = `${id}: ${p.shape} at ${p.x.toFixed(0)},${p.y.toFixed(0)}`;
          expect(e.y0, what).toBeGreaterThanOrEqual(top);
          expect(e.y1, what).toBeLessThanOrEqual(bottom);
          expect(e.x0, what).toBeGreaterThanOrEqual(-side);
          expect(e.x1, what).toBeLessThanOrEqual(side);
        }
      }
    }
  });

  it("show the Gift box's lid and bow whole as they pop off", () => {
    // The box stands at the still (collection-fx.ts candy-entrance); its
    // lid and bow fly up off it, and its confetti may fly out of the tile.
    const reach = entranceReach("candy-entrance");
    const top = -reach.h * reach.feet;
    for (let run = 0; run < 12; run++)
      for (const p of play("candy-entrance", STILL).now)
        if (p.shape !== "confetti")
          expect(
            p.y - p.size,
            `${p.shape} at ${p.x.toFixed(0)},${p.y.toFixed(0)}`,
          ).toBeGreaterThanOrEqual(top);
  });

  it("keep the usual frame unless a burst needs more, and never shrink it", () => {
    for (const id of entrances) {
      const r = entranceReach(id);
      if (DRAWN_ENTRANCES[id]) expect(r, id).toBe(DRAWN_ENTRANCES[id].reach);
      // Room above and below the feet, and across, at least the usual.
      expect(r.h * r.feet, id).toBeGreaterThanOrEqual(
        ENTRANCE_FRAME.h * ENTRANCE_FRAME.feet - 1e-9,
      );
      expect(r.w, id).toBeGreaterThanOrEqual(ENTRANCE_FRAME.w);
    }
    // Skyfall shows its drapes whole, from the sky to the floor.
    const sky = entranceReach("borealis-entrance");
    expect(sky.h * sky.feet).toBeGreaterThanOrEqual(163);
    expect(entranceReach("garden-entrance")).toBe(ENTRANCE_FRAME);
  });
});
