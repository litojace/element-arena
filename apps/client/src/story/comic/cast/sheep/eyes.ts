/** Its eyes, wet and round as the champions', in three layers: the ball in
 *  the face, the iris that looks about, the lids and lashes over both. */
import { line, n, oval, path } from "./brush";
import type { HeadView, SheepFace } from "../sheep-art";
import type { SheepLook } from "./look";

interface Eye {
  x: number;
  y: number;
  /** Half its width and height. */
  rx: number;
  ry: number;
  /** Which way its outer corner is. */
  out: 1 | -1;
}
/** A view's eyes. (Side on, the far one is smaller, and clear of the nose.) */
const EYES: Record<HeadView, Eye[]> = {
  side: [
    { x: 0.2, y: -14, rx: 4.9, ry: 5.9, out: -1 },
    { x: 12.7, y: -14.4, rx: 3.9, ry: 5.2, out: 1 },
  ],
  front: [
    { x: -7.1, y: -13, rx: 4.9, ry: 5.9, out: -1 },
    { x: 7.1, y: -13, rx: 4.9, ry: 5.9, out: 1 },
  ],
};
const WIDE = 1.14;
const grown = (face: SheepFace) => (face === "wide" ? WIDE : 1);
export const isOpen = (face: SheepFace) => face === "calm" || face === "wide";

const ring = (x: number, cy: number, rx: number, ry: number) =>
  `M${n(x - rx)} ${cy}A${n(rx)} ${n(ry)} 0 1 1 ${n(x + rx)} ${cy}A${n(rx)} ${n(ry)} 0 1 1 ${n(x - rx)} ${cy}Z`;

/** What the face holds: the ball of an open eye, or the lid come down. */
export function balls(view: HeadView, face: SheepFace, k: SheepLook) {
  return EYES[view]
    .map(({ x, y: cy, rx, ry, out }) => {
      const big = grown(face);
      if (isOpen(face))
        return (
          oval(
            x,
            cy + 0.3,
            rx * big + 1.5,
            ry * big + 1.4,
            k.skin.dark,
            'opacity=".3"',
          ) + path(ring(x, cy, rx * big, ry * big), "url(#ball)")
        );
      // A smile's arch, or a lid at rest, its lashes out at the corner.
      const up = face === "happy",
        bend = up ? -5.2 : 3.6,
        y = cy + (up ? 2 : 1);
      const lash = (from: number, dx: number, dy: number) =>
        `M${n(x + out * rx * from)} ${n(y + bend * 0.5 * (1 - from * from))}l${n(out * dx)} ${dy}`;
      return (
        oval(
          x,
          cy - (up ? 0 : 0.6),
          rx * 0.95,
          4.2,
          k.skin.light,
          'opacity=".38"',
        ) +
        line(
          `M${n(x - rx)} ${y}Q${x} ${n(y + bend)} ${n(x + rx)} ${y}`,
          k.eye.dark,
          1.9,
        ) +
        line(
          up
            ? lash(0.96, 1.7, -0.9)
            : lash(0.98, 1.8, 0.5) + lash(0.66, 1.5, 1.5),
          k.eye.dark,
          1.1,
        )
      );
    })
    .join("");
}

/** The irises, a picture of their own: they look about. */
export const irises = (view: HeadView, k: SheepLook) =>
  EYES[view]
    .map(({ x, y: cy, rx, ry }) => {
      const w = rx * 0.7,
        h = ry * 0.73,
        y = cy + 0.6;
      const drop = (cx: number, cy: number, r: number) =>
        path(
          `M${n(cx)} ${n(cy - r * 1.9)}C${n(cx + r * 0.3)} ${n(cy - r)} ${n(cx + r)} ${n(cy - r * 0.5)} ${n(cx + r)} ${n(cy)}A${r} ${r} 0 1 1 ${n(cx - r)} ${n(cy)}C${n(cx - r)} ${n(cy - r * 0.5)} ${n(cx - r * 0.3)} ${n(cy - r)} ${n(cx)} ${n(cy - r * 1.9)}Z`,
          "#fff",
        );
      return (
        oval(x, y, w + 0.45, h + 0.45, k.eye.dark) +
        oval(x, y, w, h, "url(#iris)") +
        oval(x, y + h * 0.5, w * 0.74, h * 0.42, k.eye.glow, 'opacity=".9"') +
        oval(x, y - 0.3, w * 0.58, h * 0.6, k.eye.dark) +
        drop(x - w * 0.42, y - h * 0.3, 1.35) +
        oval(x + w * 0.5, y + h * 0.42, 0.85, 0.85, "#fff")
      );
    })
    .join("");

/** What lies over the iris: the ball's edge, the upper lid and its lashes. */
export function lids(view: HeadView, face: "calm" | "wide", k: SheepLook) {
  return EYES[view]
    .map(({ x, y: cy, rx: narrow, ry: low, out }) => {
      const rx = narrow * grown(face),
        ry = low * grown(face);
      // At rest its lid shows a fold; startled, it is out of sight.
      const fold =
        face === "calm"
          ? line(
              `M${n(x - rx * 0.86)} ${n(cy - ry * 0.86)}Q${x} ${n(cy - ry * 1.5)} ${n(x + rx * 0.86)} ${n(cy - ry * 0.86)}`,
              k.skin.dark,
              1.1,
            )
          : "";
      const lash = (turn: number, far: number) => {
        const a = (turn * Math.PI) / 180,
          cx = x + out * rx * Math.cos(a),
          from = cy - ry * Math.sin(a);
        return `M${n(cx)} ${n(from)}q${n(out * far * 0.7)} ${n(-far * 0.1)} ${n(out * far)} ${n(-far * 0.75)}`;
      };
      return (
        fold +
        line(ring(x, cy, rx, ry), k.eye.dark, 1.15) +
        // Its upper edge is the lashes' own, and heavier.
        line(
          `M${n(x - rx)} ${cy - 1}A${n(rx)} ${n(ry)} 0 0 1 ${n(x + rx)} ${cy - 1}`,
          k.eye.dark,
          1.5,
        ) +
        line(lash(20, 1.9) + lash(44, 1.9), k.eye.dark, 1)
      );
    })
    .join("");
}
