import { describe, expect, it, vi } from "vitest";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import {
  JOURNEY_ITEM_BY_ID,
  SEASON_THEMES,
} from "../../packages/shared/src/journey";
import { SEASON_DRAWN_ENTRANCES } from "../../apps/client/src/skins/season-entrance-fx";

vi.mock("phaser", () => ({ default: {} }));

/**
 * A season's entrance (tier 20 of its road) lies on the ground under the
 * fighter (LEAD review, 17 Dec 2026: its ring sat at belly height, the
 * whole ellipse over the body, from the feet line's origin instead of the
 * ground point). Its ring is centred on the ground point, its far half
 * behind the fighter and only its near half in front, and all of it fades
 * in and out.
 */

type Op = { layer: string; op: string; alpha: number; pts: number[] };
/** A Graphics stand-in that records each drawing call and its alpha. */
function layer(name: string, ops: Op[]) {
  let alpha = 1;
  const g: Record<string, (...a: number[]) => unknown> = {};
  const record = (op: string, pts: number[]) =>
    ops.push({ layer: name, op, alpha, pts });
  g.lineStyle = (_w, _c, a = 1) => ((alpha = a), g);
  g.fillStyle = (_c, a = 1) => ((alpha = a), g);
  g.beginPath = () => g;
  g.strokePath = () => g;
  g.moveTo = (x, y) => (record("path", [x, y]), g);
  g.lineTo = (x, y) => (record("path", [x, y]), g);
  g.fillCircle = (x, y) => (record("fill", [x, y]), g);
  g.fillTriangle = (...p) => (record("fill", p), g);
  g.lineBetween = (...p) => (record("line", p), g);
  return g;
}
function frame(id: string, t: number, y = 0, sc = 1) {
  const ops: Op[] = [];
  const under = layer("under", ops),
    front = layer("front", ops);
  const d = SEASON_DRAWN_ENTRANCES[id];
  type G = Parameters<typeof d.draw>[0];
  d.draw(under as unknown as G, 0, y, sc, t, front as unknown as G);
  return ops;
}
const ids = Object.keys(SEASON_THEMES).map((s) => `season-${s}-entrance`);

describe("season entrances", () => {
  it("are one for every season, each a tier-20 entrance in the shared data", () => {
    expect(Object.keys(SEASON_DRAWN_ENTRANCES).sort()).toEqual(ids.sort());
    for (const id of ids)
      expect(JOURNEY_ITEM_BY_ID[id]?.slot, id).toBe("entrance");
  });

  it("lay their ring on the ground point, centred under the fighter", () => {
    for (const id of ids)
      for (const [y, sc] of [
        [0, 1],
        [300, 1.6],
      ]) {
        const ground = y + WORLD_ART.fighterFeet * sc;
        const ring = frame(id, 0.8, y, sc).filter((o) => o.op === "path");
        expect(ring.length, id).toBeGreaterThan(20);
        const ys = ring.map((o) => o.pts[1]),
          xs = ring.map((o) => o.pts[0]);
        const mid = (Math.min(...ys) + Math.max(...ys)) / 2;
        expect(Math.abs(mid - ground), id).toBeLessThan(0.5);
        expect(
          Math.abs((Math.min(...xs) + Math.max(...xs)) / 2),
          id,
        ).toBeLessThan(0.5);
      }
  });

  it("draw the ring's far half behind the fighter and only its near half in front", () => {
    for (const id of ids)
      for (const t of [0.5, 0.8, 1.2]) {
        const ground = WORLD_ART.fighterFeet;
        const ring = frame(id, t).filter((o) => o.op === "path");
        const behind = ring.filter((o) => o.layer === "under"),
          inFront = ring.filter((o) => o.layer === "front");
        expect(behind.length, id).toBeGreaterThan(0);
        expect(inFront.length, id).toBeGreaterThan(0);
        for (const o of behind)
          expect(o.pts[1], id).toBeLessThanOrEqual(ground + 1e-6);
        for (const o of inFront)
          expect(o.pts[1], id).toBeGreaterThanOrEqual(ground - 1e-6);
      }
  });

  it("fall in front of the fighter only out past its sides, never across its face", () => {
    for (const id of ids) {
      const { length } = SEASON_DRAWN_ENTRANCES[id];
      const ground = WORLD_ART.fighterFeet;
      let seen = 0;
      for (let t = 0; t <= length; t += 1 / 60)
        for (const o of frame(id, t))
          // A star's glow (a circle at its centre), in front and above the
          // hips: well clear of the body's middle.
          if (o.layer === "front" && o.op === "fill" && o.pts.length === 2)
            if (o.pts[1] < ground - 20) {
              seen++;
              expect(
                Math.abs(o.pts[0]),
                `${id} at ${t.toFixed(2)} s`,
              ).toBeGreaterThanOrEqual(40);
            }
      expect(seen, id).toBeGreaterThan(0);
    }
  });

  it("fade in from nothing and out to nothing, never popping", () => {
    for (const id of ids) {
      const { length } = SEASON_DRAWN_ENTRANCES[id];
      const strongest = (t: number) =>
        Math.max(0, ...frame(id, t).map((o) => o.alpha));
      expect(strongest(0), id).toBeLessThan(0.05);
      expect(strongest(length - 1 / 60), id).toBeLessThan(0.1);
      expect(frame(id, length + 0.01).length, id).toBe(0);
      // The ring at 60 fps: its alpha climbs and falls a step at a time.
      let last = 0;
      for (let t = 0; t <= length; t += 1 / 60) {
        const ring = frame(id, t).filter((o) => o.op === "path");
        const a = Math.max(0, ...ring.map((o) => o.alpha));
        expect(Math.abs(a - last), `${id} at ${t.toFixed(2)} s`).toBeLessThan(
          0.2,
        );
        last = a;
      }
    }
  });
});
