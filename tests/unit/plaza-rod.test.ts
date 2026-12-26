import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { PLAZA_SPRITE_PX } from "../../apps/client/src/plaza/plaza-cosmetics";
import { restPose } from "../../apps/client/src/plaza/plaza-emote-moves";
import type { FigureLook } from "../../apps/client/src/plaza/plaza-figure";
import { ROD } from "../../apps/client/src/plaza/plaza-fishing";
import type { PlazaRig } from "../../apps/client/src/plaza/plaza-rig";
import { drawRodArt } from "../../apps/client/src/plaza/plaza-rod-art";
import {
  drawGrip,
  fistOf,
  holdRod,
} from "../../apps/client/src/plaza/plaza-rod-hand";

type M = [number, number, number, number, number, number];
/** A canvas context that notes its transform at each picture and fill. */
function recorder() {
  let m: M = [1, 0, 0, 1, 0, 0];
  const kept: M[] = [],
    calls: { what: string; m: M; args: any[] }[] = [];
  const by = ([a, b, c, d, e, f]: M) => {
    const [A, B, C, D, E, F] = m;
    m = [
      A * a + C * b,
      B * a + D * b,
      A * c + C * d,
      B * c + D * d,
      A * e + C * f + E,
      B * e + D * f + F,
    ];
  };
  const own: Record<string, any> = {
    save: () => kept.push(m),
    restore: () => (m = kept.pop()!),
    translate: (x: number, y: number) => by([1, 0, 0, 1, x, y]),
    scale: (x: number, y: number) => by([x, 0, 0, y, 0, 0]),
    rotate: (t: number) =>
      by([Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0]),
    drawImage: (...args: any[]) => calls.push({ what: "image", m, args }),
    arc: (...args: any[]) => calls.push({ what: "arc", m, args }),
  };
  const g = new Proxy(own, {
    get: (o, k: string) => o[k] ?? (() => {}),
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  return { g, calls };
}
const on = ([a, b, c, d, e, f]: M, x: number, y: number) => ({
  x: a * x + c * y + e,
  y: b * x + d * y + f,
});

/** A rig of two parts with the arm's joint where the champions have it. */
function lookOf(id: CharacterId, face: number): FigureLook {
  const box = { ix: 0, iy: 0, bx: 0, by: 0, bw: 200, bh: 202 },
    part = (name: string) => ({
      ...box,
      part: name,
      image: { name },
      iw: 200,
      ih: 202,
      jx: 69.9,
      jy: 129,
    }),
    pose = restPose();
  holdRod(id, pose, 0);
  return {
    time: 0,
    sprite: {} as CanvasImageSource,
    rig: {
      rig: {
        id,
        view: "down",
        ready: true,
        parts: [part("wings"), part("body"), part("armL")],
        shadow: { cx: 100, cy: 176, rx: 40, ry: 8 },
        mirrorArms: false,
      } as unknown as PlazaRig,
      pose,
    },
    x: 300,
    feet: 500,
    face,
    rot: 0,
    sq: 0,
    seen: 1,
  };
}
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
