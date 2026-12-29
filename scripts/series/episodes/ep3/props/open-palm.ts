/** Shadopus' arm on the floor toward our eye, its end turned up and open: one
 *  arm that widens into a broad pad, waiting. In frame pixels. */
import {
  bezier,
  drawSuckers,
  evenly,
  TUBE_COLORS,
  tubePath,
  type Pt,
  type Tube,
} from "./ink-tube";

export interface PalmArm {
  /** From its shoulder in the dark to the middle of its pad. */
  way: readonly [Pt, Pt, Pt, Pt];
  /** Half its thickness at the shoulder, and half the pad's width. */
  thick: number;
  half: number;
}
const FLAT = 0.76;
const clear = (color: string) => `${color}00`;

export function drawPalmArm(
  c: CanvasRenderingContext2D,
  { way, thick, half }: PalmArm,
) {
  const along = bezier(...way),
    spine = evenly(Array.from({ length: 121 }, (_, i) => along(i / 120))),
    // (An arm for most of its way, then broad all at once, without a corner.)
    wide = (k: number) => {
      const s = Math.max(0, (k - 0.3) / 0.7);
      return thick + (half - thick) * s * s * (3 - 2 * s) * (0.55 + 0.45 * s);
    },
    // (Narrow on the arm, so that its dark skin shows at both sides.)
    lightAt = (k: number) => wide(k) * (0.5 + 0.26 * k * k),
    arm: Tube = { spine, half: wide, flat: FLAT },
    [x, y] = way[3],
    line = half * 0.045,
    high = half * FLAT;
  c.save();
  c.save();
  c.filter = `blur(${half * 0.07}px)`;
  c.translate(half * 0.05, half * 0.13);
  c.fillStyle = "rgba(14, 8, 34, 0.5)";
  c.fill(tubePath(arm));
  c.restore();
  c.fillStyle = TUBE_COLORS.line;
  c.fill(tubePath(arm, { more: line }));
  const whole = tubePath(arm),
    skin = c.createLinearGradient(0, way[0][1] - thick, 0, y + high);
  skin.addColorStop(0, TUBE_COLORS.lit);
  skin.addColorStop(0.4, TUBE_COLORS.skin);
  skin.addColorStop(1, TUBE_COLORS.shade);
  c.fillStyle = skin;
  c.fill(whole);
  c.clip(whole);
  // Its light underside, up along the arm until it is lost in the dark.
  const under = c.createRadialGradient(x, y, half * 0.05, x, y, half * 2.5);
  under.addColorStop(0, TUBE_COLORS.under);
  under.addColorStop(0.3, TUBE_COLORS.underDeep);
  under.addColorStop(1, clear(TUBE_COLORS.underDeep));
  c.fillStyle = under;
  c.fill(tubePath({ ...arm, half: lightAt }));
  drawSuckers(c, arm, {
    ...{ from: 0.34, to: 1, size: 0.115, aside: [-0.36, 0.36], apart: 0.4 },
  });
  // Two short creases at its broad end.
  c.lineCap = "round";
  c.lineWidth = line;
  c.strokeStyle = TUBE_COLORS.line;
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + side * half * 0.27, y + high * 1.02);
    c.quadraticCurveTo(
      ...([x + side * half * 0.28, y + high * 0.86] as const),
      ...([x + side * half * 0.25, y + high * 0.7] as const),
    );
    c.stroke();
  }
  c.restore();
}
