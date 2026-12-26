import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import {
  drawClasp,
  holdCatch,
} from "../../apps/client/src/plaza/plaza-catch-hand";
import { ROD } from "../../apps/client/src/plaza/plaza-fishing";
import { drawRodArt } from "../../apps/client/src/plaza/plaza-rod-art";
import {
  drawGrip,
  fistOf,
  gripBack,
  holdRod,
} from "../../apps/client/src/plaza/plaza-rod-hand";

import { lookOf, nameOf, on, recorder } from "./plaza-angler";

const IDS = Object.keys(CHARACTERS) as CharacterId[];
const ALONG = { x: Math.cos(ROD.rest), y: Math.sin(ROD.rest) };

describe("the paw on the fishing rod", () => {
  it.each(IDS)("%s holds it out from the body, low", (id) => {
    const fist = fistOf(id, lookOf(id, 1), 1);
    // Toward the water, clear of the cheek, off the ground.
    expect(fist.x - 300).toBeGreaterThan(12);
    expect(fist.x - 300).toBeLessThan(28);
    expect(500 - fist.y).toBeGreaterThan(5);
    expect(500 - fist.y).toBeLessThan(23);
    // Facing the other way it is the mirror.
    expect(fistOf(id, lookOf(id, -1), -1).x).toBeCloseTo(600 - fist.x);
    // A robe that is never mirrored holds it as far out in its other paw.
    const robe = fistOf(id, lookOf(id, -1, { oneWay: true }), 1);
    expect(robe.x).toBeCloseTo(fist.x);
    expect(robe.y).toBeCloseTo(fist.y);
  });

  it("closes the paw over the grip where the rig draws it", () => {
    for (const face of [1, -1]) {
      const look = lookOf("voltkit", face),
        pose = look.rig!.pose;
      Object.assign(pose, { sx: 1.05, sy: 0.93, x: 3, y: -4 });
      const fist = fistOf("voltkit", look, face),
        { g, calls } = recorder();
      drawGrip(g, look, fist, ALONG, face);
      const drawn = calls.filter((c) => c.what === "image");
      // The arm alone: not the body or the head again over the rod.
      expect(drawn.map(nameOf)).toEqual(["armL empty", "armL mitt"]);
      // The paw's own point in that picture lands where the rod starts, and
      // the closed paw is round it.
      const [, x, y, w, h] = drawn[0].args,
        { paw } = look.rig!.rig.hands!.armL!,
        at = on(drawn[0].m, x + (paw.x / 200) * w, y + (paw.y / 202) * h),
        mitt = on(drawn[1].m, 0, 0);
      for (const p of [at, mitt]) {
        expect(p.x).toBeCloseTo(fist.x);
        expect(p.y).toBeCloseTo(fist.y);
      }
    }
  });

  it("shows the back of each hand outside, its fingertips to the belly", () => {
    // The owner's rule, 26 Dec; the picture's fingertips are on its left.
    for (const [face, oneWay] of [
      [1, false],
      [-1, false],
      [-1, true],
    ] as const) {
      const look = lookOf("voltkit", face, { oneWay }),
        water = oneWay ? 1 : face,
        { rig, pose } = look.rig!,
        { g, calls } = recorder(),
        along = { x: ALONG.x * water, y: ALONG.y };
      holdCatch(rig, pose, 1);
      drawGrip(g, look, fistOf("voltkit", look, water), along, water);
      if (!oneWay && face < 0) expect(calls).toHaveLength(2);
      else drawClasp(g, "voltkit", look, true);
      for (const { m, args } of calls.filter((c) =>
        nameOf(c).endsWith("mitt"),
      )) {
        const middle = on(m, 0, 0),
          tips = on(m, -1, 0),
          toBelly = Math.sign(look.x - middle.x);
        expect(Math.sign(tips.x - middle.x), nameOf({ args })).toBe(toBelly);
      }
    }
  });

  it("moves to the other paw with a robe put on at the pond", () => {
    // A pose is kept from frame to frame: it still said the paw of before.
    const { rig, pose } = lookOf("voltkit", 1).rig!;
    expect(pose.angler!.rod).toBe("armL");
    holdRod({ ...rig, oneWay: true }, pose, 0);
    expect(pose.angler!.rod).toBe("armR");
  });

  it("lifts with the rod's swing", () => {
    const look = lookOf("voltkit", 1),
      rest = fistOf("voltkit", look, 1);
    holdRod(look.rig!.rig, look.rig!.pose, 0.75);
    expect(fistOf("voltkit", look, 1).y).toBeLessThan(rest.y - 1);
  });

  it("starts at the resting paw until the parts and the paws are painted", () => {
    for (const look of [
      { ...lookOf("voltkit", 1), rig: null },
      lookOf("voltkit", 1, { hands: false }),
    ]) {
      const fist = fistOf("voltkit", look, 1);
      expect(fist.x - 300).toBeGreaterThan(8);
      expect(500 - fist.y).toBeLessThan(12);
    }
  });

  it("hides the grip's end behind Glacelle's clear fin", () => {
    expect(gripBack("glacelle")).toBeLessThan(ROD.butt / 2);
    expect(gripBack("voltkit")).toBeUndefined();
  });
});

describe("the fishing rod", () => {
  it.each([0, 1])("carries its reel under the seat, bend %d", (bend) => {
    const { g, calls } = recorder();
    drawRodArt(g, { length: 84, butt: 12, bend, crank: 0, line: true });
    // The reel is the first round thing drawn: its middle, a set way from the
    // rod's curve at the seat.
    const reel = calls.find((c) => c.what === "arc")!,
      at = on(reel.m, reel.args[0], reel.args[1]),
      u = 12.5 / 84,
      cx = 42 + 4.2 * bend,
      cy = -84 * 0.234 * bend,
      seat = {
        x: 2 * u * (1 - u) * cx + u * u * 84,
        y: 2 * u * (1 - u) * cy,
      };
    expect(Math.hypot(at.x - seat.x, at.y - seat.y)).toBeCloseTo(6.4);
    expect(at.y).toBeGreaterThan(seat.y);
  });
});
