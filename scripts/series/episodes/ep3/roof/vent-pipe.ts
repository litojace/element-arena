/**
 * The stout iron vent pipe beside the tank, bolted to the roof, painted flat
 * in cm. Shadopus ends up with all eight arms round it.
 */
import { fbm } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import {
  EDGE,
  INK,
  SEAM,
  grain,
  rivet,
  shade,
  type Area,
  type Pen,
} from "../../ep2/kitchen/materials";
import { CM, painted } from "../../ep2/kitchen/surfaces";
import { VENT_PIPE } from "../roof-map";

/** Its foot's middle at (0, 0), y down. */
const R = VENT_PIPE.radius * CM,
  TOP = -VENT_PIPE.tall * CM,
  CAP = { half: R * 1.5, tall: 17, gap: 9 } as const;
export const PIPE_AREA: Area = {
  ...{ x: -CAP.half - 8, y: TOP - 8 },
  ...{ w: CAP.half * 2 + 16, h: -TOP + 24 },
};
/** Iron turned round: light from the upper left, the far edge lit again. */
function turned(c: Pen, half: number) {
  const g = c.createLinearGradient(-half, 0, half, 0);
  g.addColorStop(0, "#5a566e");
  g.addColorStop(0.2, "#a9a7bd");
  g.addColorStop(0.36, "#c9c7d8");
  g.addColorStop(0.62, "#77748c");
  g.addColorStop(0.9, "#3e3b54");
  g.addColorStop(1, "#57536e");
  return g;
}
/** A ring round it at `y`, bulging toward us: we look down on it a little. */
function ring(c: Pen, y: number, half: number, thick: number, sag: number) {
  c.beginPath();
  c.moveTo(-half, y);
  c.quadraticCurveTo(0, y + sag, half, y);
  c.lineTo(half, y + thick);
  c.quadraticCurveTo(0, y + thick + sag, -half, y + thick);
  c.closePath();
  c.fillStyle = turned(c, half);
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = EDGE * 0.8;
  c.stroke();
}
export function paintVentPipe() {
  const neck = TOP + CAP.tall + CAP.gap;
  return painted(PIPE_AREA.w, PIPE_AREA.h, 8, (c) => {
    c.translate(-PIPE_AREA.x, -PIPE_AREA.y);
    c.lineJoin = "round";
    // The dark throat under the cap, and the three straps that hold it.
    c.fillStyle = "#15101f";
    c.fillRect(-R * 0.86, TOP + CAP.tall - 2, R * 1.72, CAP.gap + 6);
    c.fillStyle = "#6b6882";
    for (const x of [-R * 0.8, -1.6, R * 0.8 - 3.2])
      c.fillRect(x, TOP + CAP.tall - 2, 3.2, CAP.gap + 6);
    const barrel = () => {
      c.beginPath();
      c.moveTo(-R, neck);
      c.quadraticCurveTo(0, neck + 5, R, neck);
      c.lineTo(R, 0);
      c.quadraticCurveTo(0, 8, -R, 0);
      c.closePath();
    };
    barrel();
    c.fillStyle = turned(c, R);
    c.fill();
    c.save();
    c.clip();
    grain(
      c,
      { x: -R, y: neck, w: R * 2, h: -neck + 8 },
      0.24,
      (x, y) => fbm(x / 5, y / 15, 61, 3),
      1,
    );
    // Rust runs down from the seams; the foot is damp.
    for (const [x, y, long] of [
      [-9, neck + 14, 30],
      [5, -46, 26],
      [-3, -44, 15],
      [11, neck + 12, 17],
    ]) {
      const rust = c.createLinearGradient(0, y, 0, y + long);
      rust.addColorStop(0, "rgba(168,86,46,.6)");
      rust.addColorStop(1, "rgba(168,86,46,0)");
      c.fillStyle = rust;
      c.fillRect(x, y, 2.6, long);
    }
    shade(c, { x: -R, y: neck, w: R * 2, h: 7 }, 0.55, 3);
    shade(c, { x: -R, y: -16, w: R * 2, h: 24 }, 0.35, 6);
    c.restore();
    barrel();
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.stroke();
    // Its mouth's rim, the seam between its two lengths, and the foot plate.
    ring(c, neck - 2, R + 1.6, 4, 5);
    ring(c, -50, R + 1.8, 6, 5);
    for (const x of [-0.72, -0.26, 0.26, 0.72])
      rivet(c, x * R, -47 + 5 * (1 - x * x) * 0.5, 1.3);
    ring(c, -4, R * 1.42, 6, 9);
    for (const x of [-0.82, -0.36, 0.36, 0.82]) {
      const at = { x: x * R * 1.42, y: -2.5 + 9 * (1 - x * x) * 0.5 };
      c.fillStyle = "#b9b6c9";
      c.fillRect(at.x - 2.3, at.y - 3, 4.6, 4.4);
      c.strokeStyle = INK;
      c.lineWidth = SEAM;
      c.strokeRect(at.x - 2.3, at.y - 3, 4.6, 4.4);
    }
    // The cap: a wide tin hat against the rain.
    c.beginPath();
    c.moveTo(-CAP.half, TOP + CAP.tall);
    c.quadraticCurveTo(-R * 0.8, TOP + 1, 0, TOP);
    c.quadraticCurveTo(R * 0.8, TOP + 1, CAP.half, TOP + CAP.tall);
    c.quadraticCurveTo(0, TOP + CAP.tall + 8, -CAP.half, TOP + CAP.tall);
    c.closePath();
    c.fillStyle = turned(c, CAP.half);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.stroke();
    c.strokeStyle = "rgba(255,250,255,.5)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-CAP.half * 0.62, TOP + 8.6);
    c.quadraticCurveTo(-R * 0.5, TOP + 3.6, 0, TOP + 2.6);
    c.stroke();
  });
}
