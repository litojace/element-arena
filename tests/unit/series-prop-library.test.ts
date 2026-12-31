import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { block, lathe, rod } from "../../scripts/series/props-3d/engine/mesh";
import { rasterOf } from "../../scripts/series/props-3d/engine/raster";
import {
  held,
  restOf,
  setDown,
  viewOf,
} from "../../scripts/series/props-3d/engine/rest";
import type { Thing } from "../../scripts/series/props-3d/engine/thing";
import type { View } from "../../scripts/series/props-3d/engine/view";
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
const files = readdirSync(VIEWS).map((file) => file.replace(/\.json$/, ""));

describe("a thing of the library is drawn as Blender sees it", () => {
  it.each(files)("%s", (name) => {
    const thing = thingNamed(name),
      whole = { ...thing, pieces: thing.pieces.filter((p) => !p.keeps) },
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
            ours = piece < 0 ? "." : String.fromCharCode(97 + piece);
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
      .filter(([, { pieces }]) => pieces.some((p) => !p.keeps));
    expect(missing.map(([name]) => name)).toEqual([]);
  });
});

const INK = { color: "#000000", wide: 1 },
  LOOK = { flat: "#ffffff", shade: "#888888" },
  made = (mesh: Thing["pieces"][number]["mesh"]): Thing => ({
    ...{ unit: 1, ink: INK, pieces: [{ name: "it", mesh, look: LOOK }] },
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
