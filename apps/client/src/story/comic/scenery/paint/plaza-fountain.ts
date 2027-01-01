/**
 * What falls over the wishing fountain's bowls. The stone is modeled
 * (scripts/comic-blender/plaza_square/fountain.py); the water is apart, so
 * it can move and falter.
 */
import { blob, css, pen, rng, type Ctx, type RGB } from "./brush";

const TAU = Math.PI * 2;
const FOAM: RGB = [236, 251, 255];

/** The box the bowls stand in (backdrops/plaza-fountain.ts TIERS). */
export const FALLS_BOX = { w: 560, h: 560 } as const;
const MID = FALLS_BOX.w / 2;
/** The bowls' lips as they are seen in it, the lower first: from a champion's
 *  eye level, all but edge on. */
const BOWLS = [
  { y: 397, rx: 183, ry: 7.5 },
  { y: 245, rx: 97, ry: 4 },
] as const;

/**
 * The water off both bowls' lips: streams, foam where they land. In two
 * pictures (`beat` 0 and 1) a half beat apart, which a panel fades between
 * while it runs.
 */
export function falls(c: Ctx, beat: 0 | 1) {
  const r = rng(41 + beat);
  const lands = [
    { y: 508, rx: 222, ry: 27 },
    { y: BOWLS[0].y + 1, rx: 134, ry: 5 },
  ] as const;
  BOWLS.forEach((b, i) => {
    const land = lands[i],
      n = i ? 13 : 23;
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) * Math.PI;
      const [cs, sn] = [Math.cos(a), Math.sin(a)];
      const p = [MID + cs * b.rx, b.y + sn * b.ry],
        q = [MID + cs * land.rx, land.y + sn * land.ry];
      const run = () => {
        c.beginPath();
        c.moveTo(p[0], p[1]);
        c.quadraticCurveTo(
          p[0] + cs * (land.rx - b.rx) * 0.9,
          p[1] + 14,
          q[0],
          q[1],
        );
      };
      c.lineCap = "round";
      c.setLineDash([]);
      run();
      c.strokeStyle = css(FOAM, 0.42);
      c.lineWidth = pen(i ? 5 : 6.5);
      c.stroke();
      run();
      c.setLineDash([22 + r() * 16, 14 + r() * 20]);
      c.lineDashOffset = r() * 60;
      c.strokeStyle = css([255, 255, 255], 0.85);
      c.lineWidth = pen(i ? 2.2 : 2.8);
      c.stroke();
      c.setLineDash([]);
      blob(c, q[0], q[1], i ? 9 : 14, i ? 3.4 : 5, FOAM, 0.8);
      c.beginPath();
      const ring = 10 + r() * 12;
      c.ellipse(q[0], q[1], ring, ring * 0.26, 0, 0, TAU);
      c.strokeStyle = css(FOAM, 0.45);
      c.lineWidth = pen(1.8);
      c.stroke();
    }
  });
}
