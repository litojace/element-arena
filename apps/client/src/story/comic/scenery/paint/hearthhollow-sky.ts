/**
 * The two forks of the storm behind the festival (chapter 6, panel 18), each
 * a picture of its own, so it can strike when the panel says. The storm's
 * bank is modeled (scripts/comic-blender/hearth_skies).
 */
import { FRAME } from "../vale-frame";
import { bloom, css, hash01, hex, mix, pen, type Ctx } from "./brush";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** The two forks: far off, in the gaps between the village's roofs. */
const FORKS = {
  gold: { x: 1376, y: 150, seed: 931, glow: hex("#ffd65b") },
  blue: { x: 2196, y: 150, seed: 947, glow: hex("#7fb6ff") },
} as const;

/** One fork, out of the cloud and down behind the roofs. */
function fork(
  c: Ctx,
  { x: left, y: head, seed, glow }: (typeof FORKS)[keyof typeof FORKS],
) {
  const w = 300,
    h = 400;
  c.save();
  c.translate(left - w / 2, head);
  type Arm = { pts: [number, number][]; k: number };
  const run = (
    x: number,
    y: number,
    dx: number,
    to: number,
    k: number,
    s: number,
  ): Arm => {
    const n = Math.max(4, Math.round((to - y) / 26));
    const pts: [number, number][] = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const jag = i === 0 ? 0 : (hash01(i, s) - 0.5) * 44 * k ** 0.5;
      return [x + dx * t + jag, y + (to - y) * t];
    });
    return { pts, k };
  };
  const trunk = run(
    w * 0.5,
    10,
    w * (hash01(seed, 1) - 0.5) * 0.3,
    h - 14,
    1,
    seed,
  );
  const arms = [3, 6, 9].flatMap((i, j) => {
    const p = trunk.pts[i];
    if (!p) return [];
    const e = j % 2 ? 1 : -1;
    return [
      run(
        ...p,
        e * (60 + j * 8),
        Math.min(h - 40, p[1] + 110),
        0.5,
        seed + 20 + j,
      ),
    ];
  });
  bloom(c, w / 2, h * 0.3, w * 0.9, h * 0.6, glow, 0.42);
  // The glow, then the white heart, thinner to each end.
  for (const [wide, a, col] of [
    [30, 0.2, glow],
    [15, 0.7, glow],
    [6.6, 1, mix(glow, [255, 255, 255], 0.8)],
  ] as const)
    for (const { pts, k } of [...arms, trunk])
      for (let i = 1; i < pts.length; i++) {
        c.beginPath();
        c.moveTo(...pts[i - 1]);
        c.lineTo(...pts[i]);
        c.lineCap = "round";
        c.lineWidth = pen(wide * k * (1 - (i / pts.length) * 0.55));
        c.strokeStyle = css(col, a);
        c.stroke();
      }
  c.restore();
}

const big = (paint: (c: Ctx) => void, opaque = false): ScenePicture => ({
  w: W,
  h: H,
  opaque,
  scale: DEN_SCALE,
  paint,
});

export const HEARTHHOLLOW_SKY_SET = {
  id: "hearthhollow-sky",
  pictures: {
    "hearthhollow-fork-gold": big((c) => fork(c, FORKS.gold)),
    "hearthhollow-fork-blue": big((c) => fork(c, FORKS.blue)),
  },
} satisfies ScenerySet;
