import { expect, it } from "vitest";
import { fxFor } from "../../apps/client/src/fx-engine";
import { clearOfFighters } from "../../apps/client/src/ultimate-fx/fighter-spots";
import { fakeScene } from "./ultimate-scene";

it("snow thins out to nothing over any fighter, and only near one", () => {
  const drawn = [
    { x: 100, y: 100 },
    { x: 400, y: 100 },
  ];
  expect(clearOfFighters(drawn, 100, 100)).toBe(0);
  expect(clearOfFighters(drawn, 420, 110)).toBe(0);
  const beside = clearOfFighters(drawn, 150, 100);
  expect(beside).toBeGreaterThan(0);
  expect(beside).toBeLessThan(1);
  expect(clearOfFighters(drawn, 250, 100)).toBe(1);
  expect(clearOfFighters([], 0, 0)).toBe(1);
});

it("effects only know the fighters this screen shows", () => {
  const near = { x: 10, y: 20 },
    hider = { x: 90, y: 20 },
    hidden = new Set(["hider"]),
    fx = fxFor(fakeScene().scene);
  fx.setFighters(
    new Map([
      ["near", near],
      ["hider", hider],
    ]),
    hidden,
  );
  expect([...fx.fighters()]).toEqual([near]);
  hidden.delete("hider");
  expect([...fx.fighters()]).toEqual([near, hider]);
});
