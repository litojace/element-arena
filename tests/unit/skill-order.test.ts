import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, FIGHTER_IDS } from "@arena/shared";
import {
  SHOT_HIGH,
  shotHiddenBy,
} from "../../apps/client/src/battle/shot-order";
import { Fx, fxFor } from "../../apps/client/src/fx-engine";
import {
  movesOf,
  playMove,
  standFighters,
} from "../../apps/client/src/rehearsal/play-move";
import { drawProjectile } from "../../apps/client/src/skill-effects";
import { StandInScene } from "../../apps/client/src/rehearsal/stand-in-scene";
import { fakeScene } from "./ultimate-scene";
import { battle, unseenPhaser } from "./unseen-phaser";

const { graphics } = fakeScene({ held: true });
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  phaser: () => library,
}));
const library = unseenPhaser(graphics);

const ORDERS = ["floor", "stands", "low flight", "high flight", "on a fighter"];
/** docs/skill-order.md's table, by move. */
const TABLE = new Map(
  readFileSync(join(__dirname, "../../docs/skill-order.md"), "utf8")
    .split("\n")
    .flatMap((line) => {
      const [, , move, order, high, hides] = line
        .split("|")
        .map((cell) => cell.trim());
      return move?.startsWith("`")
        ? [
            [
              move.replaceAll("`", ""),
              { order, high: Number(high) || 0, hides: hides === "yes" },
            ] as const,
          ]
        : [];
    }),
);
const MOVES = FIGHTER_IDS.flatMap((id) =>
  movesOf(id).map((a) => [a.id, id, a] as const),
);

afterEach(() => vi.restoreAllMocks());

describe("the table of what each move is over (docs/skill-order.md)", () => {
  it("has a row for every move, and only for those", () => {
    expect([...TABLE.keys()].sort()).toEqual(MOVES.map(([id]) => id).sort());
    for (const [id, { order }] of TABLE) expect(ORDERS, id).toContain(order);
  });

  it.each(MOVES)("%s is drawn as its row says", (id, champion, a) => {
    const hides = vi.spyOn(Fx.prototype, "hidesShots"),
      shots = vi.spyOn(Fx.prototype, "atShot"),
      stand = new StandInScene(battle().scene),
      row = TABLE.get(id)!;
    standFighters(stand);
    fxFor(stand.scene).density = 1;
    for (const _ of playMove(stand, a, CHARACTERS[champion].color));
    stand.close();
    const highest = Math.max(0, ...hides.mock.calls.map(([s]) => s.high));
    expect(highest > SHOT_HIGH, `it stands ${highest} px high`).toBe(row.hides);
    // As high as its row says, give or take how it sways and how far it is up.
    if (row.hides) {
      expect(highest).toBeGreaterThan(row.high * 0.8);
      expect(highest).toBeLessThan(row.high * 1.2);
    }
    // A turret's shots fly low, whatever it is itself.
    if (shots.mock.calls.length && !a.turret)
      expect(row.order).toBe("low flight");
    if (row.order === "low flight") expect(row.high).toBe(SHOT_HIGH);
  });
});

describe("a low shot and what other skills stand on the floor", () => {
  /** Flying to the right. */
  const fliesAt = (x: number, y: number) => ({ x, y, vx: 600, vy: 0 });
  const wall = { x: 400, y: 440, half: 60, high: 60 },
    at = (x: number, y: number, of = wall) =>
      shotHiddenBy([of], fliesAt(x, y), 8)?.line;

  it("is behind a nearer wall that is taller than it flies", () => {
    expect(at(400, 400)).toBe(440);
  });
  it("stays behind it until its tail is past too, without a light by then", () => {
    expect(shotHiddenBy([wall], fliesAt(500, 400), 8)).toEqual({
      line: 440,
      share: 0,
    });
    expect(shotHiddenBy([wall], fliesAt(580, 400), 8)).toBeUndefined();
  });
  it("is over one further off, beside it, lower, or out of its reach", () => {
    expect(at(400, 420)).toBeUndefined();
    expect(at(320, 400)).toBeUndefined();
    expect(at(400, 400, { ...wall, high: SHOT_HIGH })).toBeUndefined();
    expect(at(400, 360)).toBeUndefined();
  });
  it("goes behind the furthest of two, and so behind both", () => {
    const far = { ...wall, y: 430 };
    expect(shotHiddenBy([wall, far], fliesAt(400, 400), 8)).toEqual({
      line: 430,
      share: 1,
    });
  });
  it("is hidden little by little as it goes behind it, so its light fades in", () => {
    const share = (x: number) =>
      shotHiddenBy([wall], fliesAt(x, 400), 8)?.share ?? 0;
    expect([330, 332, 336, 340, 348, 400].map(share)).toEqual([
      0, 0, 0.25, 0.5, 1, 1,
    ]);
  });

  /** An engine with a wall drawn last frame, as the battle draws on. */
  const withWalls = (walls: (typeof wall)[]) => {
    const { scene } = fakeScene(),
      fx = fxFor(scene),
      frame = (draw: () => void) => {
        (fx as unknown as { begin(time: number): void }).begin(fx.time + 16);
        draw();
      };
    frame(() => walls.forEach((w) => fx.hidesShots(w)));
    return { fx, frame };
  };
  const depth = (g: unknown) => (g as { depth: number }).depth;

  it("is drawn under that wall, over the floor and a wall behind it", () => {
    const behind = { ...wall, y: 390 },
      { fx, frame } = withWalls([wall, behind]);
    frame(() => {
      const [far, near] = [behind, wall].map((w) => depth(fx.stand(w.y)));
      fx.atShot(fliesAt(400, 400), 8);
      for (const layer of [fx.solid, fx.g]) {
        expect(depth(layer)).toBeLessThan(near);
        expect(depth(layer)).toBeGreaterThan(far);
        expect(depth(layer)).toBeGreaterThan(depth(fx.floorSolid));
      }
      fx.at(null);
      expect(depth(fx.solid)).toBeGreaterThan(near);
    });
  });

  it("still shows its light over the wall that hides it", () => {
    const { fx, frame } = withWalls([wall]),
      lights = vi.spyOn(fx, "glow"),
      ability = CHARACTERS.voltkit.skills[0]!,
      shot = {
        ...{ id: 1, owner: "a", vx: 600, vy: 0, remaining: 400, color: 1 },
        ability,
      },
      /** How many lights it has at `y`, and how many lie over the wall. */
      lit = (y: number) => {
        lights.mockClear();
        let over = 0;
        lights.mockImplementation(() => {
          if (depth(fx.solid) > depth(fx.stand(wall.y))) over++;
        });
        drawProjectile(fx.floor, { ...shot, x: 400, y }, 0, true);
        return { all: lights.mock.calls.length, over };
      };
    frame(() => {
      const behind = lit(400),
        before = lit(430);
      // Its own are behind the wall with it; in front it needs no others.
      expect(behind.over).toBe(2);
      expect(before.all).toBe(behind.all - 2);
    });
  });

  it("is over it again once the wall is gone", () => {
    const { fx, frame } = withWalls([wall]);
    frame(() => undefined);
    frame(() => {
      fx.atShot(fliesAt(400, 400), 8);
      expect(depth(fx.solid)).toBeGreaterThan(depth(fx.stand(wall.y)));
    });
  });

  it("never passes over a wall for want of a layer", () => {
    const rows = [300, 340, 380, 420, 460],
      { fx, frame } = withWalls(rows.map((y) => ({ ...wall, y })));
    frame(() => {
      // The nearest first: the furthest finds every band taken.
      for (const y of [...rows].reverse()) {
        fx.atShot(fliesAt(400, y - 34), 8);
        expect(depth(fx.solid)).toBeLessThan(depth(fx.stand(y)));
      }
    });
  });
});
