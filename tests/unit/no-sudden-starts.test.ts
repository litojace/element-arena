import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT, type CharacterId } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  runOn,
  CRYSTAL_CAGE,
} from "../../apps/client/src/ultimate-fx/crystal-cage";
import * as crystals from "../../apps/client/src/ultimate-fx/crystal";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import * as lightning from "../../apps/client/src/ultimate-fx/lightning";
import * as solids from "../../apps/client/src/ultimate-fx/solids";
import { thundercloud } from "../../apps/client/src/ultimate-fx/thundercloud";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import { whiteout } from "../../apps/client/src/ultimate-fx/whiteout";
import { WRAITH_HUNT } from "../../apps/client/src/ultimate-fx/wraith-hunt";
import * as scythes from "../../apps/client/src/ultimate-fx/wraith-scythe";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/ultimate-fx/crystal", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/lightning", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/solids", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/wraith-scythe", { spy: true });

/*
 * Found on the films of 26 Dec, frame by frame: what an ultimate draws begins
 * from nothing where it grows, and what it ends with is not cut off.
 */
type Pt = { x: number; y: number };
const FRAME = 16;
const zoneOf = (id: CharacterId, more = {}) => {
  const ability = CHARACTERS[id].skills[ULT_SLOT];
  return {
    ...{ id: 7, owner: "me", x: 500, y: 400, radius: ability.radius },
    ...{ born: 0, until: ability.duration, nextTick: 0, ability },
    ...{ color: CHARACTERS[id].color, ...more },
  };
};
const apart = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

describe("an ultimate's parts, as they begin and end", () => {
  it("run Glacelle's frost out from the middle, from nothing", () => {
    const { scene, graphics } = fakeScene({ held: true }),
      z = zoneOf("glacelle"),
      { tickDelay = 0.3, duration } = z.ability;
    whiteout(graphics(), z, 0);
    // The frame after its first gust.
    fxFor(scene).time += tickDelay * 1000 + 2;
    vi.mocked(solids.leaf).mockClear();
    whiteout(graphics(), z, (tickDelay + 0.002) / duration);
    // Sharp at both ends: no other leaf there is.
    const needles = vi
      .mocked(solids.leaf)
      .mock.calls.filter((c) => c[6] === 0)
      .map(([, a, b]) => apart(a, b));
    expect(needles.length).toBe(7);
    expect(Math.max(...needles)).toBeLessThan(12);
  });

  it("stand Voltkit's feelers on the floor, and end them in a point", () => {
    const foot = { x: 40, y: 200 },
      tip = { x: 60, y: 90 },
      line = lightning.feeler(foot, tip, 3);
    expect(line[0].a).toEqual(foot);
    expect(line.at(-1)!.b).toEqual(tip);
    expect(line[0].wide).toBeGreaterThan(0.85);
    expect(line.at(-1)!.wide).toBeLessThan(0.25);
  });

  it("keep Voltkit's mark for a moment under the bolt that hits it", () => {
    const { scene, graphics, outlines, runFrame } = fakeScene({ held: true }),
      z = zoneOf("voltkit", { radius: 90 }),
      // The four prongs that close on the mark have four corners each.
      prongs = () => outlines.splice(0).filter((o) => o.length === 4).length;
    fxFor(scene).time = 1000;
    THUNDERSTORM.zone(graphics(), z, 0.2);
    const warned = prongs();
    expect(warned).toBeGreaterThanOrEqual(4);
    THUNDERSTORM.zone(graphics(), z, 1);
    outlines.length = 0;
    runFrame(FRAME);
    expect(prongs()).toBeGreaterThanOrEqual(4);
  });

  it("thin Voltkit's bolt out whole: solid, with round joints, to nothing", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      drawn = vi.mocked(lightning.strokePieces);
    fxFor(scene).time = 1000;
    THUNDERSTORM.zone(graphics(), zoneOf("voltkit", { radius: 90 }), 1);
    const wide: number[] = [];
    for (let i = 0; i < 24; i++) {
      drawn.mockClear();
      runFrame(FRAME);
      // Its ink comes first; a feeler has fewer pieces, the burn lies elsewhere.
      const ink = drawn.mock.calls.find(
        ([, all]) => all.length >= 8 && all[0].a.y < 300 && all[0].a.x > 300,
      );
      if (!ink) break;
      expect(ink[4]).toBe(1);
      wide.push(ink[2]);
    }
    expect(wide[0]).toBeGreaterThan(20);
    expect(wide.length * FRAME).toBeGreaterThan(200);
    // Little is left of it as it goes, and it only ever thins.
    expect(wide.at(-1)).toBeLessThan(4);
    wide.slice(1).forEach((w, i) => expect(w).toBeLessThanOrEqual(wide[i]));
  });

  it("hide the bellies of Voltkit's billows behind the cloud's flat base", () => {
    for (const heap of [0.3, 0.55, 0.8, 1]) {
      const { graphics, ellipses } = fakeScene({ held: true });
      thundercloud(graphics(), 0, 0, {
        ...{ wide: 100, heap, charge: 0, apart: 0, alpha: 1, time: 0 },
      });
      const base = ellipses.at(-1)!,
        low = ([, y, , high]: number[]) => y + high / 2;
      // Those in the middle: its ends round up, as a cloud's do.
      const bellies = ellipses.filter(
        ([x, , w, h]) => Math.abs(x) < 20 && w < h * 1.3,
      );
      expect(bellies.length).toBeGreaterThan(5);
      expect(Math.max(...bellies.map(low)), `${heap}`).toBeLessThan(
        low(base) + 4,
      );
    }
  });

  it("run a crack on from its first bend, not in one piece", () => {
    const line = [0, 10, 20, 30].map((x) => ({ x, y: 0 }));
    expect(runOn(line, 0.01).at(-1)!.x).toBeCloseTo(0.3);
    expect(runOn(line, 0.5).map((p) => p.x)).toEqual([0, 10, 15]);
    expect(runOn(line, 1)).toEqual(line);
  });

  it("bring the pieces of Auralynx's points in as the points go", () => {
    const { scene, graphics, runFrame } = fakeScene({ held: true }),
      shards = vi.mocked(crystals.crystalShard),
      strong = (ms: number) => {
        shards.mockClear();
        runFrame(ms);
        return Math.max(...shards.mock.calls.map((c) => c[6]));
      };
    CRYSTAL_CAGE.zone(graphics(), zoneOf("auralynx"), 0.98, 2000);
    fxFor(scene).time += 200;
    drawLetGo(scene);
    expect(strong(1)).toBeLessThan(0.2);
    expect(strong(100)).toBe(1);
  });

  it("bring Duskveil's scythe in with a fade", () => {
    const { graphics } = fakeScene({ held: true }),
      z = zoneOf("duskveil"),
      strong = (t: number) => {
        vi.mocked(scythes.scythe).mockClear();
        WRAITH_HUNT.zone(graphics(), z, t / z.ability.duration, 1000);
        return vi.mocked(scythes.scythe).mock.calls[0][2];
      };
    expect(strong(0.005)).toBeLessThan(0.2);
    expect(strong(0.2)).toBe(1);
  });

  it("turn Duskveil's blade over quickly on its way back to rest", () => {
    const wraith = { x: 0, y: 0, long: 99, drag: { x: 0, y: 0 }, face: 1 },
      p = { ...wraith, bow: 0, time: 0 };
    for (const turn of [1, -1])
      for (const side of [1, -1]) {
        let edgeOn = 0;
        for (let t = scythes.SWEEP * 0.6; t < 0.5; t += FRAME / 1000) {
          const blow = { t, side, force: 1 },
            h = scythes.scytheHeld(p, turn, { x: 0, y: 130 }, 60, blow),
            pole = { x: h.head.x - h.foot.x, y: h.head.y - h.foot.y },
            wide =
              (h.hook.x * pole.y - h.hook.y * pole.x) /
              Math.hypot(pole.x, pole.y);
          if (Math.abs(wide) < 9) edgeOn++;
        }
        expect(edgeOn, `turned ${turn}, from ${side}`).toBeLessThanOrEqual(3);
      }
  });

  it("sink Duskveil's wraith behind the near lip of its tear", () => {
    const { scene, graphics, outlines, runFrame } = fakeScene({ held: true });
    WRAITH_HUNT.zone(graphics(), zoneOf("duskveil"), 0.9, 1000);
    fxFor(scene).time += 200;
    drawLetGo(scene);
    for (let i = 0; i < 12; i++) runFrame(FRAME);
    outlines.length = 0;
    runFrame(FRAME);
    // Over all of it, last: that lip, from one end of the tear to the other.
    const xs = outlines.at(-1)!.map((q) => q.x);
    expect(Math.min(...xs)).toBeCloseTo(500 - 43);
    expect(Math.max(...xs)).toBeCloseTo(500 + 43);
  });
});
