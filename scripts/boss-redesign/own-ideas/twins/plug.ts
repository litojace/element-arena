// B: a plug and its socket. Fizz has the prongs and cannot wait; Crackle has
// the outlet and would rather not. Together they close the circuit.
import type { Ctx } from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import {
  blend,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import type { Field } from "../../inkpurr-ideas/field";
import { tube, type Bead } from "../../inkpurr-ideas/field";
import { blush, paintEye, paintMouth } from "../shared/face";
import { added, finished, metal } from "../shared/light";
import { at, contactShadow, paintPart, shine } from "../shared/paint";
import { paintBrow } from "./brow";
import {
  beads,
  bellOf,
  brass,
  COPPER,
  CRACKLE,
  FIZZ,
  jellyAt,
  paintSpark,
  paintSulk,
  smoothly,
  type Twin,
} from "./jelly";

/** A flat round plate, its edge rounded, tipped towards us by `tip`. */
const plate = (
  y0: number,
  z0: number,
  radius: number,
  half: number,
  tip: number,
): { field: Field; on(p: { x: number; y: number; z: number }): number } => {
  const s = Math.sin(tip),
    c = Math.cos(tip),
    round = Math.min(half, 5);
  /** How far up its own face a point is. */
  const on = (p: { y: number; z: number }) => (p.y - y0) * s - (p.z - z0) * c;
  return {
    on,
    field: (x, y, z) => {
      const over = Math.abs((y - y0) * c + (z - z0) * s) - (half - round),
        out = Math.hypot(x, on({ y, z })) - (radius - round);
      return (
        Math.hypot(Math.max(over, 0), Math.max(out, 0)) +
        Math.min(Math.max(over, out), 0) -
        round
      );
    },
  };
};
/** A rubber cord with a ring every so often and a bare copper end. */
function paintCord(ctx: Ctx, twin: Twin, run: Bead[]) {
  const { field, place } = tube(run);
  paintPart(
    ctx,
    field,
    (hit, lit) => {
      const way = clamp(place(hit.p).way);
      if (way > 0.86) return metal(COPPER, hit, lit);
      const ring = smooth(0.16, 0.05, Math.abs(((way * 13) % 1) - 0.5)),
        cuff = smooth(0.76, 0.775, way),
        c = finished(
          twin.jelly,
          {
            ...lit,
            light: 0.12 + lit.light * 0.74 - ring * 0.16 * (1 - cuff),
          },
          { soft: 0.4, rim: twin.jelly(0.9), back: 0.3 },
        );
      return blend(c, brass(hit, lit), cuff);
    },
    { line: twin.line },
  );
}
const thick = (points: [number, number, number][]): Bead[] =>
  smoothly(
    beads(
      points.map(([x, y, z], i): [number, number, number, number] => [
        x,
        y,
        z,
        i === points.length - 1 ? 6 : 10 - i * 0.7,
      ]),
    ),
  );

const FIZZ_BELL = bellOf({
  waist: 142,
  crown: 184,
  wide: 57,
  foot: 101,
  lobes: 11,
  scallop: 9,
  flare: 8,
});
const COLLAR = plate(180, 0, 45, 7, 0);
/** Two flat blades, a hole through each. */
const PRONGS: Field = (x, y, z) => {
  const dx = Math.abs(Math.abs(x) - 23) - 6.4,
    dy = Math.abs(y - 206) - 25,
    dz = Math.abs(z) - 2.4;
  return (
    Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) +
    Math.min(Math.max(dx, dy, dz), 0) -
    2.4
  );
};
export function paintPlug(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "8,14,30", { rx: 70, ry: 18, strong: 0.6 });
  const cords: [number, number, number][][] = [
    // One end up, waving its twin over.
    [
      [-44, 108, -8],
      [-76, 100, -8],
      [-96, 122, -8],
      [-90, 156, -8],
      [-104, 182, -8],
    ],
    [
      [44, 108, -8],
      [74, 96, -8],
      [84, 72, -8],
      [100, 60, -8],
      [112, 74, -8],
    ],
    [
      [-26, 98, 6],
      [-36, 68, 6],
      [-22, 42, 6],
      [-36, 20, 6],
      [-56, 24, 6],
    ],
    [
      [28, 98, 6],
      [34, 68, 6],
      [24, 42, 6],
      [38, 22, 6],
      [58, 30, 6],
    ],
  ];
  for (const cord of cords) paintCord(ctx, FIZZ, thick(cord));
  paintPart(ctx, FIZZ_BELL, (hit, lit) => jellyAt(FIZZ, hit, lit), {
    line: FIZZ.line,
  });
  paintPart(ctx, COLLAR.field, brass, { line: FIZZ.line });
  paintPart(
    ctx,
    PRONGS,
    (hit, lit) => {
      const { x, y } = hit.p,
        hole = Math.hypot(Math.abs(x) - 23, y - 220),
        // Flat, so its shine is a slanting band across it.
        band = Math.abs(((y + x * 0.7 - 196) / 13) % 4),
        c = added(
          brass(hit, { ...lit, light: lit.light + (y - 206) * 0.008 }),
          [255, 250, 220],
          smooth(1, 0.55, band) * 0.6,
        );
      return blend(c, [74, 34, 6], smooth(4.4, 3.2, hole));
    },
    // They stand in the collar.
    { line: FIZZ.line, shows: ({ p }) => smooth(185, 187, p.y) },
  );
  shine(ctx, at(-32, 156, 40), 9, 5, "255,255,255", 0.7, -0.7);
  for (const side of [-1, 1]) {
    blush(ctx, at(41 * side, 120, 46), 9, 6, FIZZ.blush, 0.6);
    paintEye(ctx, at(22 * side, 139, 56), side, FIZZ.eyes, {
      w: 15.5,
      h: 17.5,
      smile: 0.12,
      look: { x: 0.35, y: -0.1 },
      lashes: 0,
    });
    paintBrow(ctx, at(22 * side, 162, 50), side, FIZZ.line, 0.2);
  }
  paintMouth(ctx, at(1, 115, 60), {
    w: 13.5,
    open: 14,
    tilt: 0.06,
    fangs: [1],
    line: FIZZ.line,
  });
  paintSpark(
    ctx,
    [
      { x: -11, y: -216 },
      { x: -3, y: -223 },
      { x: 3, y: -211 },
      { x: 11, y: -218 },
    ],
    FIZZ,
  );
}
const CRACKLE_BELL = bellOf({
  waist: 130,
  crown: 178,
  wide: 60,
  foot: 99,
  lobes: 9,
  scallop: 12,
  flare: 7,
});
const OUTLET = plate(190, 2, 53, 11, 0.62);
const IVORY = tones(["#6a5a78", "#a99bb4", "#ddd3dc", "#f8f1ea", "#fffdf6"]);
const SLOT: Rgb = [34, 24, 52];
/** Its outlet's own small face: two slots and a round hole. */
const slotAt = (x: number, up: number) =>
  Math.min(
    Math.max(Math.abs(Math.abs(x) - 17) - 4.6, Math.abs(up - 7) - 12.5),
    Math.hypot(x, up + 21) - 7.2,
  );
export function paintSocket(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "8,14,30", { rx: 74, ry: 19, strong: 0.66 });
  const cords: [number, number, number][][] = [
    // Arms folded? Too much work: they just hang.
    [
      [-46, 106, -8],
      [-72, 86, -8],
      [-76, 56, -8],
      [-88, 32, -8],
      [-108, 34, -8],
    ],
    [
      [46, 106, -8],
      [72, 86, -8],
      [74, 56, -8],
      [84, 30, -8],
      [104, 28, -8],
    ],
    [
      [-24, 96, 6],
      [-30, 66, 6],
      [-26, 38, 6],
      [-36, 16, 6],
      [-56, 14, 6],
    ],
    [
      [26, 96, 6],
      [31, 66, 6],
      [27, 38, 6],
      [36, 16, 6],
      [56, 14, 6],
    ],
  ];
  for (const cord of cords) paintCord(ctx, CRACKLE, thick(cord));
  paintPart(ctx, CRACKLE_BELL, (hit, lit) => jellyAt(CRACKLE, hit, lit), {
    line: CRACKLE.line,
  });
  paintPart(
    ctx,
    OUTLET.field,
    (hit, lit) => {
      const up = OUTLET.on(hit.p),
        out = Math.hypot(hit.p.x, up),
        front = smooth(0.7, 0.9, hit.n.y * 0.81 + hit.n.z * 0.58),
        c = finished(IVORY, lit, {
          soft: 0.3,
          rim: [140, 190, 255],
          back: 0.4,
        }),
        // A brass ring let into the porcelain, and the slots cut through.
        inlaid = blend(
          c,
          brass(hit, lit),
          smooth(3.4, 2.4, Math.abs(out - 42)) * front,
        ),
        slot = slotAt(hit.p.x, up);
      return blend(
        blend(inlaid, [150, 132, 150], smooth(3, 1.4, slot) * front * 0.8),
        SLOT,
        smooth(0.6, -0.6, slot) * front,
      );
    },
    { line: CRACKLE.line },
  );
  for (const side of [-1, 1]) {
    blush(ctx, at(42 * side, 109, 50), 9, 5.5, CRACKLE.blush, 0.5);
    paintEye(ctx, at(22 * side, 123, 58), side, CRACKLE.eyes, {
      w: 15.5,
      h: 16,
      lid: 0.46,
      slant: 0.12,
      // It looks away from its twin.
      look: { x: 0.6, y: 0.1 },
      lashes: 0,
    });
    paintBrow(ctx, at(22 * side, 144, 54), side, CRACKLE.line, -0.36);
  }
  paintSulk(ctx, at(2, 103, 64), CRACKLE);
}
