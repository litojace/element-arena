import { expect, it } from "vitest";
import type Phaser from "phaser";
import {
  clearOfFighters,
  knowFighters,
} from "../../apps/client/src/ultimate-fx/fighter-spots";

it("snow thins out to nothing over a fighter, wherever they walk", () => {
  const scene = {} as Phaser.Scene,
    drawn = new Map([
      ["a", { x: 100, y: 100 }],
      ["b", { x: 400, y: 100 }],
    ]);
  knowFighters(scene, drawn);
  expect(clearOfFighters(scene, 100, 100)).toBe(0);
  expect(clearOfFighters(scene, 420, 110)).toBe(0);
  const beside = clearOfFighters(scene, 150, 100);
  expect(beside).toBeGreaterThan(0);
  expect(beside).toBeLessThan(1);
  expect(clearOfFighters(scene, 250, 100)).toBe(1);
  // Read live: the battle moves them in its own map.
  drawn.set("a", { x: 250, y: 100 });
  expect(clearOfFighters(scene, 250, 100)).toBe(0);
  expect(clearOfFighters(scene, 100, 100)).toBe(1);
});

it("a scene with no fighters is clear everywhere", () => {
  expect(clearOfFighters({} as Phaser.Scene, 0, 0)).toBe(1);
});
