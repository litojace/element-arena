import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { PLAZA_SPRITE_PX } from "../../apps/client/src/plaza/plaza-cosmetics";
import { ROD } from "../../apps/client/src/plaza/plaza-fishing";
import { drawRodArt } from "../../apps/client/src/plaza/plaza-rod-art";
import {
  drawGrip,
  fistOf,
  holdRod,
} from "../../apps/client/src/plaza/plaza-rod-hand";

import { lookOf, on, recorder } from "./plaza-angler";

const ALONG = { x: Math.cos(ROD.rest), y: Math.sin(ROD.rest) };

describe("the paw on the fishing rod", () => {
  it.each(Object.keys(CHARACTERS) as CharacterId[])(
    "%s holds it out from the body, low",
    (id) => {
      const fist = fistOf(id, lookOf(id, 1));
      // Toward the water, clear of the cheek, off the ground.
      expect(fist.x - 300).toBeGreaterThan(16);
      expect(fist.x - 300).toBeLessThan(28);
      expect(500 - fist.y).toBeGreaterThan(5);
      expect(500 - fist.y).toBeLessThan(22);
      // Facing the other way it is the mirror.
      expect(fistOf(id, lookOf(id, -1)).x).toBeCloseTo(600 - fist.x);
    },
  );

  it("closes the paw over the grip where the rig draws it", () => {
    for (const face of [1, -1]) {
      const look = lookOf("voltkit", face),
        pose = look.rig!.pose;
      Object.assign(pose, { sx: 1.05, sy: 0.93, x: 3, y: -4 });
      const fist = fistOf("voltkit", look),
        { g, calls } = recorder();
      drawGrip(g, look, fist, ALONG);
      const drawn = calls.filter((c) => c.what === "image");
      // The arm alone: not the body or the head again over the rod.
      expect(drawn.map((c) => c.args[0].name)).toEqual(["armL"]);
      // The fist's own point in that picture lands where the rod starts.
      const [, x, y, w, h] = drawn[0].args,
        at = on(drawn[0].m, x + (71.5 / 200) * w, y + (152.5 / 202) * h);
      expect(at.x).toBeCloseTo(fist.x);
      expect(at.y).toBeCloseTo(fist.y);
    }
  });

  it("shows fingers on Duskveil's small hand, inside it", () => {
    // Without them the pale oval read as a sleeve's cut end.
    const look = lookOf("duskveil", 1),
      fist = fistOf("duskveil", look),
      lines: [x: number, y: number][] = [],
      g = new Proxy(
        {
          lineTo: (x: number, y: number) => lines.push([x, y]),
        } as Record<string, unknown>,
        {
          get: (t, key: string) => t[key] ?? (() => undefined),
          set: () => true,
        },
      ) as unknown as CanvasRenderingContext2D;
    drawGrip(g, look, fist, ALONG);
    expect(lines).toHaveLength(2);
    // The hand is 5 art units to its nearest edge, drawn 1.5 times as large.
    const reach = ((5 * PLAZA_SPRITE_PX) / 200) * 1.5;
    for (const [x, y] of lines)
      expect(Math.hypot(x - fist.x, y - fist.y)).toBeLessThan(reach);
  });

  it("lifts with the rod's swing", () => {
    const look = lookOf("voltkit", 1),
      rest = fistOf("voltkit", look);
    holdRod("voltkit", look.rig!.pose, 0.75);
    expect(fistOf("voltkit", look).y).toBeLessThan(rest.y - 2);
  });

  it("starts at the resting paw until the parts are painted", () => {
    const fist = fistOf("voltkit", { ...lookOf("voltkit", 1), rig: null });
    expect(fist.x - 300).toBeGreaterThan(8);
    expect(500 - fist.y).toBeLessThan(12);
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
