import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { linesOf } from "../../scripts/series/props-3d/engine/lines";
import {
  ball,
  block,
  lathe,
  rod,
} from "../../scripts/series/props-3d/engine/mesh";
import { pixelsOf } from "../../scripts/series/props-3d/engine/paint-pixels";
import {
  placedOf,
  rasterOf,
} from "../../scripts/series/props-3d/engine/raster";
import {
  held,
  restOf,
  setDown,
  viewOf,
} from "../../scripts/series/props-3d/engine/rest";
import type { Thing } from "../../scripts/series/props-3d/engine/thing";
import { seenIn, type View } from "../../scripts/series/props-3d/engine/view";
import { throughLens } from "../../scripts/series/props-3d/film-lens";
import { THINGS, thingNamed } from "../../scripts/series/props-3d/library";

const VIEWS = new URL(
  "../../scripts/series/props-3d/blender-views/",
  import.meta.url,
);
interface Seen {
  view: View;
  far: number;
  step: number;
  rows: string[];
}
/** One for each piece, in their order, as library_views.py has them. */
const SMALL = "abcdefghijklmnopqrstuvwxyz",
  LETTERS = `${SMALL}${SMALL.toUpperCase()}0123456789`;
const files = readdirSync(VIEWS).map((file) => file.replace(/\.json$/, ""));

describe("a thing of the library is drawn as Blender sees it", () => {
  it.each(files)("%s", (name) => {
    const thing = thingNamed(name),
      whole = thing.cutBy
        ? thing
        : {
            ...thing,
            pieces: thing.pieces.filter(
              (p) => !p.keeps && !p.hides && !p.farWalls,
            ),
          },
      // (Of what is cut Blender tells the outside from the cuts, no more.)
      letterOf = (piece: number) =>
        LETTERS[thing.cutBy ? Math.min(1, piece) : piece],
      seen = JSON.parse(
        readFileSync(new URL(`${name}.json`, VIEWS), "utf8"),
      ) as Seen[];
    for (const { view, far, step, rows } of seen) {
      const grid = rasterOf(whole, view, 4 / step, 2),
        wrong: string[] = [];
      let told = 0;
      rows.forEach((row, j) =>
        [...row].forEach((letter, i) => {
          if (letter === "?") return;
          const [x, y] = [(i + 1) * step - far, (j + 1) * step - far],
            [a, b] = [(x - grid.x) * grid.fine, (y - grid.y) * grid.fine],
            inside = a >= 0 && b >= 0 && a < grid.wide && b < grid.tall,
            piece = inside
              ? grid.piece[Math.floor(b) * grid.wide + Math.floor(a)]
              : -1,
            ours = piece < 0 ? "." : letterOf(piece);
          if (letter !== ".") told++;
          if (ours !== letter)
            wrong.push(`${x}, ${y}: ${ours}, in Blender ${letter}`);
        }),
      );
      expect(told, `${name} ${JSON.stringify(view)}`).toBeGreaterThan(5);
      expect(wrong, `${name} ${JSON.stringify(view)}`).toEqual([]);
    }
  });
  it("leaves out only what is cut in all its pieces", () => {
    const missing = Object.entries(THINGS)
      .filter(([name]) => !files.includes(name))
      .filter(([, it]) => it.cutBy ?? it.pieces.some((p) => !p.keeps));
    expect(missing.map(([name]) => name)).toEqual([]);
  });
});

const INK = { color: "#000000", wide: 1 },
  LOOK = { flat: "#ffffff", shade: "#888888" },
  made = (mesh: Thing["pieces"][number]["mesh"]): Thing => ({
    ...{ unit: 1, ink: INK, pieces: [{ name: "it", mesh, look: LOOK }] },
  });
describe("Pyranda's chestnuts", () => {
  /** Between which two of a nut's places it is widest, in cm. */
  const widths = (name: string) => {
    const { pieces, unit } = thingNamed(name);
    return pieces
      .filter((it) => it.name.startsWith("nut"))
      .map((it) => {
        const { points } = placedOf(it),
          own = it.mesh.points,
          [left, right] = [-1, 1].map((side) =>
            own.reduce(
              (a, p, n) => (side * p[0] > side * own[a][0] ? n : a),
              0,
            ),
          );
        return (
          unit * Math.hypot(...points[left].map((v, k) => v - points[right][k]))
        );
      });
  };
  it("are one size, in the bag, alone and bitten", () => {
    const [one] = widths("chestnut"),
      all = ["nut-bag", "chestnut-bitten"].flatMap(widths);
    expect(all).toHaveLength(9);
    for (const wide of all) expect(wide).toBeCloseTo(one, 6);
  });
});
describe("the pen", () => {
  it("draws where a thing ends before itself, but not in its wool", () => {
    // Two balls of one body, the one well before the other.
    const tufts = [ball([5, 5, 5], [0, 0, 20]), ball([8, 8, 8], [6, 0, 0])],
      thing: Thing = {
        ...{ unit: 1, ink: INK },
        pieces: tufts.map((mesh, i) => ({
          ...{ name: `tuft ${i}`, body: "wool", mesh, look: LOOK },
        })),
      },
      seen = rasterOf(thing, {}, 2, 2),
      linesWithin = (fluffy: boolean) =>
        linesOf(seen, ["wool", "wool"], [fluffy, fluffy]).inside.filter(
          (far) => far === 0,
        ).length;
    expect(linesWithin(false)).toBeGreaterThan(10);
    expect(linesWithin(true)).toBe(0);
  });
  it("is one thing's own all along where it only touches another", () => {
    // Snow half in a wall: on the line where they meet neither is before the
    // other.
    const pieces = [
        { name: "wall", mesh: block(60, 60, 6), look: LOOK },
        { name: "snow", mesh: ball([14, 10, 9], [0, 0, 3]), look: LOOK },
      ],
      seen = rasterOf(
        { ...{ unit: 1, ink: INK }, pieces },
        { tip: 12, roll: 40 },
        4,
        2,
      ),
      whoseLines = (penned: boolean) => {
        const { inside, insideOf } = linesOf(
          seen,
          pieces.map(({ name }) => name),
          [false, false],
          [false, penned],
        );
        return new Set(insideOf.filter((_, n) => inside[n] === 0));
      };
    expect(whoseLines(false)).toEqual(new Set([0, 1]));
    expect(whoseLines(true)).toEqual(new Set([1]));
  });
});
describe("what one sees through", () => {
  it("shows a far wall's inner side only, and what stands before it", () => {
    const inIt = block(4, 4, 4),
      around = block(20, 20, 20),
      seenAt = (farWalls: boolean) => {
        const { piece, inner, wide, tall } = rasterOf(
          {
            ...{ unit: 1, ink: INK },
            pieces: [
              { name: "in it", mesh: inIt, look: LOOK },
              { name: "walls", mesh: around, look: LOOK, farWalls },
            ],
          },
          { roll: 30, tip: 20 },
          2,
          2,
        );
        const middle = Math.floor(tall / 2) * wide + Math.floor(wide / 2),
          walls = [...piece.keys()].filter((n) => piece[n] === 1);
        return {
          middle: piece[middle],
          isInner: walls.map((n) => inner[n] === 1),
        };
      };
    expect(seenAt(false).middle).toBe(1);
    expect(seenAt(true).middle).toBe(0);
    expect(new Set(seenAt(false).isInner)).toEqual(new Set([false]));
    expect(new Set(seenAt(true).isInner)).toEqual(new Set([true]));
  });
  it("draws a thing in it with that thing's own pen", () => {
    const pens = (pen?: string) => {
      const { data } = pixelsOf(
        {
          ...{ unit: 1, ink: { color: "#0000ff", wide: 1 } },
          pieces: [
            { name: "in it", mesh: block(6, 6, 6), look: LOOK, pen },
            { name: "wall", mesh: block(20, 20, 1), look: LOOK },
          ],
        },
        {},
        4,
      );
      let own = 0;
      for (let i = 0; i < data.length; i += 4)
        if (data[i] > 200 && data[i + 1] < 40 && data[i + 2] < 40) own++;
      return own;
    };
    expect(pens()).toBe(0);
    expect(pens("#ff0000")).toBeGreaterThan(20);
  });
});
describe("a thing near the eye", () => {
  it("is as deep at each of its places as it stands there", () => {
    // A floor from 100 cm before us to 900, seen from 50 over it.
    const floor = made(block(200, 0.01, 800)),
      { fine, wide, x, y, tall, near, spots, piece } = rasterOf(
        floor,
        { eye: [0, 50, 500] },
        2,
        2,
      );
    let told = 0;
    for (let j = 0; j < tall; j++) {
      const n = j * wide + Math.floor(-x * fine),
        down = y + (j + 0.5) / fine;
      if (piece[n] < 0 || down < -40) continue;
      told++;
      // (By the rule of three: the eye's height to what is below it.)
      const far = (50 * 500) / (50 + down);
      expect(near[n]).toBeCloseTo(500 - far, -0.5);
      expect(spots[3 * n + 2]).toBeCloseTo(near[n], 3);
    }
    expect(told).toBeGreaterThan(100);
  });
});
describe("a film's lens", () => {
  it.each([
    ["wall", { x: 1.7, y: 12, up: 1.75 }, 0, (x: number, z: number) => [x, z]],
    [
      "oven",
      { x: 15, y: 1.5, up: 1.85 },
      90,
      (x: number, z: number) => [z, -x],
    ],
  ] as const)(
    "puts a thing where %s puts its place",
    (looks, eye, front, on) => {
      const lens = { looks, eye, focal: 3694, middle: { x: 540, y: 880 } },
        at = { x: 1.6, y: -1, up: 0.2 },
        seen = throughLens(lens, at, front),
        // A place of the thing: 40 cm to its right, 90 up, 60 before it.
        [right, down] = seenIn(seen.view)([40, 90, 60]),
        [alongRoom, near] = on(0.4, 0.6),
        place = { x: at.x + alongRoom, y: at.y + near, up: at.up + 0.9 },
        // (The films' own rule: ep2/kitchen/lens.ts, `lands`.)
        [far, side] =
          looks === "wall"
            ? [eye.y - place.y, place.x - eye.x]
            : [eye.x - place.x, eye.y - place.y];
      expect(seen.x + right * seen.dense).toBeCloseTo(
        540 + (3694 * side) / far,
        6,
      );
      expect(seen.y + down * seen.dense).toBeCloseTo(
        880 + (3694 * (eye.up - place.up)) / far,
        6,
      );
    },
  );
});
describe("what a thing lies on", () => {
  it("lets a tall block stand on its end, and fall once it leans too far", () => {
    const tall = made(block(10, 30, 10));
    expect(restOf(tall, { turn: 10 }).up).toBeCloseTo(15, 1);
    // (Its edge is under its weight at 18.4 degrees.)
    const fell = restOf(tall, { turn: 25 });
    expect(fell.up).toBeCloseTo(5, 1);
    expect(fell.view.turn).toBeCloseTo(90, 0);
    expect(fell.touches.wide).toBeCloseTo(30, 0);
  });
  it("rolls a cone onto its side, its point on the floor", () => {
    const cone = made(
        lathe([
          [0, 0],
          [6, 0],
          [0, 20],
        ]),
      ),
      { touches, view } = restOf(cone, { turn: 80 });
    expect(touches.wide).toBeGreaterThan(19);
    // (Half the angle at its point.)
    expect(view.turn).toBeCloseTo(90 + 16.7, 0);
  });
  it("sets a leaning thing down on its lowest corner", () => {
    const { up, touches } = setDown(made(block(10, 10, 10)), { turn: 30 });
    expect(up).toBeCloseTo(5 * (Math.cos(Math.PI / 6) + 0.5), 3);
    expect(touches.wide).toBeLessThan(2);
  });
  it("finds the view that is any two turns, one after the other", () => {
    const way = held({ turn: 33, roll: -140, tip: 62 }),
      again = held(viewOf(way));
    for (const spot of [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ] as const)
      again(spot).forEach((v, k) => expect(v).toBeCloseTo(way(spot)[k], 6));
  });
  it("keeps a rod as thick as it was told on the way round a ring", () => {
    const ring = rod(
        Array.from({ length: 40 }, (_, i) => {
          const a = (i / 40) * 2 * Math.PI;
          return [10 * Math.cos(a), 10 * Math.sin(a), 0] as const;
        }),
        1,
        { ring: true },
      ),
      far = ring.points.map(([x, y]) => Math.hypot(x, y));
    expect(Math.max(...far)).toBeCloseTo(11, 1);
    expect(Math.min(...far)).toBeCloseTo(9, 1);
  });
});
