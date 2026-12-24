/* Who a finish plays over on a tile, which has no fighter: a cloth doll,
 * down like a fallen fighter or sat up, so the picture says what happens. */
import { reachRound, type RotatedBox } from "../../animation/ink-circle";
import type { HeldFallen } from "../../animation/controller";
import { EDGE_STEPS, TAU, type Fallen, type G, type Pt } from "./finish";
import { posed } from "./posed";
import { arcOf, form, groundShadow, limb, type Tone } from "./shapes";

const CLOTH: Tone = {
  ink: 0x4a2f1f,
  dark: 0xc2915d,
  base: 0xedcf9b,
  light: 0xfff4da,
};
const FELT: Tone = {
  ink: 0x4a2f1f,
  dark: 0xa8573f,
  base: 0xd9805f,
  light: 0xf7b893,
};
/** What a doll with its light blown out goes to (fallen.ts UNLIT's kin). */
const UNLIT = 0x3a2830;

/** An egg as points, turned. */
const egg = ({ x, y }: Pt, rx: number, ry: number, turn = 0): Pt[] =>
  arcOf(0, 0, rx, ry, 0, TAU, 28).map((p) => ({
    x: x + p.x * Math.cos(turn) - p.y * Math.sin(turn),
    y: y + p.x * Math.sin(turn) + p.y * Math.cos(turn),
  }));
const boxOf = ({ x, y }: Pt, rx: number, ry: number): RotatedBox => ({
  x,
  y,
  left: -rx,
  top: -ry,
  width: rx * 2,
  height: ry * 2,
  turn: 0,
});

/** The doll's parts, as `Fallen` tells a finish of a fighter's. */
interface Doll extends Fallen {
  belly: Pt & { rx: number; ry: number };
}
function doll(
  head: Fallen["head"],
  belly: Doll["belly"],
  round: { x: number; y: number; r: number },
): Doll {
  return {
    ...round,
    head,
    belly,
    color: CLOTH.base,
    edge: reachRound(
      [boxOf(head, head.r, head.r), boxOf(belly, belly.rx, belly.ry)],
      round,
      EDGE_STEPS,
    ),
  };
}
/** Fallen on its side, its head to the right, as the fighters lie. */
export const LYING = doll(
  { x: 11, y: -23, r: 20, turn: 0.6, mouth: { x: 6, y: -13 } },
  { x: -15, y: -14, rx: 17, ry: 13 },
  { x: 0, y: -24, r: 33 },
);
/** Sat up, on whatever the finish puts under it. */
export const SEATED = doll(
  { x: 0, y: -50, r: 23, turn: 0, mouth: { x: 0, y: -40 } },
  { x: 0, y: -18, rx: 17, ry: 18 },
  { x: 0, y: -38, r: 38 },
);

const mix = (from: number, to: number, k: number) =>
  [16, 8, 0].reduce((out, shift) => {
    const a = (from >> shift) & 255,
      b = (to >> shift) & 255;
    return out | (Math.round(a + (b - a) * k) << shift);
  }, 0);
const dimmed = (tone: Tone, k: number): Tone => ({
  ink: tone.ink,
  dark: mix(tone.dark, UNLIT, k),
  base: mix(tone.base, UNLIT, k),
  light: mix(tone.light, UNLIT, k),
});

/** One eye: a swirl, or shut in sleep. */
function eye(g: G, x: number, y: number, asleep: boolean) {
  g.lineStyle(2.1, CLOTH.ink, 1);
  if (asleep) g.strokePoints(arcOf(x, y - 1.5, 4.6, 3.6, 0.35, Math.PI - 0.35));
  else
    g.strokePoints(
      Array.from({ length: 26 }, (_, i) => {
        const w = (i / 25) * TAU * 1.8;
        return {
          x: x + Math.cos(w) * (0.4 + (i / 25) * 4.4),
          y: y + Math.sin(w) * (0.4 + (i / 25) * 4.4),
        };
      }),
    );
}

/** The doll as `held` (KnockoutFinish.hold) has it, `dim` dark (0..1),
 * `lift` off the ground. */
export function standIn(
  g: G,
  who: Fallen,
  {
    held,
    dim = 0,
    lift = 0,
  }: { held?: HeldFallen; dim?: number; lift?: number },
) {
  const { belly } = who as Doll,
    { head } = who,
    cloth = dimmed(CLOTH, dim),
    felt = dimmed(FELT, dim),
    lying = who === LYING,
    a = held?.shown ?? 1;
  if (lying) groundShadow(g, -2, 0, 70, 1.6);
  const pen = posed(g, { about: { x: 0, y: 0 }, dy: -lift, a });
  // Stubby arms and legs, the far ones first.
  const stub = (from: Pt, to: Pt) =>
    limb(
      pen,
      [from, { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, to],
      () => 9,
      cloth,
      1.8,
    );
  if (lying) {
    stub({ x: -24, y: -14 }, { x: -37, y: -17 });
    stub({ x: -6, y: -20 }, { x: -12, y: -31 });
  }
  form(pen, egg(belly, belly.rx, belly.ry, lying ? 0.12 : 0), cloth, 2.2);
  if (lying) {
    stub({ x: -24, y: -7 }, { x: -37, y: -4 });
    stub({ x: -8, y: -7 }, { x: -12, y: 0 });
  }
  // The head, turned with it: felt ears behind, a seam down its middle.
  const face = posed(pen, { about: head, turn: head.turn }),
    { x, y, r } = head;
  for (const side of [-1, 1]) {
    const ear = { x: x + side * r * 0.72, y: y - r * 0.74 };
    form(face, egg(ear, r * 0.36, r * 0.36), cloth, 2);
    form(face, egg({ x: ear.x, y: ear.y + 0.6 }, r * 0.19, r * 0.19), felt, 0);
  }
  form(face, egg(head, r * 1.04, r * 0.96), cloth, 2.2);
  face.lineStyle(1.2, cloth.dark, 0.95);
  const seam = arcOf(x + 1, y, r * 0.2, r * 0.9, -Math.PI / 2, -0.75, 8);
  face.strokePoints(seam);
  for (const i of [1, 3, 5, 7])
    face.lineBetween(seam[i].x - 2, seam[i].y, seam[i].x + 2, seam[i].y + 0.6);
  for (const side of [-1, 1]) {
    eye(face, x + side * r * 0.4, y + r * 0.08, (held?.asleep ?? 0) > 0.5);
    face
      .fillStyle(felt.base, 0.6)
      .fillEllipse(x + side * r * 0.66, y + r * 0.4, r * 0.3, r * 0.2);
  }
  face
    .lineStyle(1.8, CLOTH.ink, 1)
    .strokePoints(
      arcOf(x, y + r * 0.34, r * 0.13, r * 0.12, 0.2, Math.PI - 0.2),
    );
}
