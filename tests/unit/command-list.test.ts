import { beforeAll, describe, expect, it } from "vitest";
import {
  CommandList,
  numbersOf,
} from "../../apps/client/src/graphics-list/command-list";
import {
  cutStill,
  setStillCutter,
} from "../../apps/client/src/graphics-list/stills";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { phaserLib } from "./phaser-pipeline";

beforeAll(() => setStillCutter(phaserLib, commandDrawer(phaserLib)));

describe("a layer's list that keeps its room", () => {
  it("holds what an array holds, however many are pushed at once", () => {
    const list = new CommandList(),
      array: number[] = [],
      // A quad's ten numbers are the most a layer pushes.
      push = list.push as (...n: number[]) => number;
    for (let round = 0; round < 60; round++)
      for (let many = 1; many <= 10; many++) {
        const numbers = Array.from(
          { length: many },
          (_, i) => round * 10 + i / 7,
        );
        expect(push.apply(list, numbers)).toBe(array.push(...numbers));
      }
    expect(list).toHaveLength(array.length);
    expect([...list]).toEqual(array);
  });

  it("refuses more at once than it would keep", () => {
    const list = new CommandList(),
      push = list.push as (...n: number[]) => number;
    expect(() => push.apply(list, Array(11).fill(1))).toThrow(
      "11 numbers pushed at once",
    );
    expect(list).toHaveLength(0);
  });

  it("is written over after a clear, in the room it had", () => {
    const list = new CommandList();
    for (let i = 0; i < 2000; i++) list.push(i);
    const room = list.numbers.buffer;
    list.length = 0;
    expect([...list]).toEqual([]);
    for (let i = 0; i < 2000; i++) list.push(-i);
    expect(list.numbers.buffer).toBe(room);
    expect(list.numbers[1999]).toBe(-1999);
  });

  it("gives its end away as an array does", () => {
    const list = new CommandList();
    list.push(1, 2, 3, 4, 5);
    expect(list.splice(3)).toEqual([4, 5]);
    expect([...list]).toEqual([1, 2, 3]);
    expect(list.splice(3)).toEqual([]);
    // What it gave away can be cut into a still drawing.
    list.push(7, 0xffffff, 1, 3, 0, 0, 4, 4);
    expect(cutStill(list.splice(3)).mesh.vertices).toBe(6);
  });

  it("says so when asked for a length it doesn't have", () => {
    const list = new CommandList();
    list.push(1, 2);
    expect(() => (list.length = 3)).toThrow("length 3 asked of a list of 2");
  });

  it("reads the same as an array", () => {
    const list = new CommandList();
    list.push(4, 5, 6);
    expect(Array.from(numbersOf(list))).toEqual(numbersOf([4, 5, 6]));
  });
});
