/** A stub of white chalk that nobody holds, and the dust it leaves: over the
 *  box, on Mossloth's moss, on the snail that lives there. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Place } from "../../ep2/kitchen/lens";
import type { DrawsOn } from "../../ep3/cast/roof-actors";
import { penAt } from "../../ep3/props/on-sheet";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { drawnAt } from "../lake/shore-things";

/** In cm: its worn end at (0, 0), it stands on that. */
const paintStub = () =>
  drawnAt({ x: -4, y: -13, w: 8, h: 16 }, 26, (c) => {
    const body = new Path2D(
      "M-1.9 -.9L-2.1 -9.4Q-2.1 -10.6 0 -10.6Q2.1 -10.6 2.1 -9.4L1.7 -.3Q.4 .5 -.6 .1Z",
    );
    const g = c.createLinearGradient(-2, 0, 2, 0);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.6, "#efe9e2");
    g.addColorStop(1, "#b9b3bd");
    c.fillStyle = g;
    c.fill(body);
    c.lineWidth = 0.62;
    c.lineJoin = "round";
    c.strokeStyle = "#3b2a2a";
    c.stroke(body);
    c.fillStyle = "#fff";
    c.beginPath();
    c.ellipse(0, -9.7, 1.5, 0.55, 0, 0, 7);
    c.fill();
  });
export const chalkStub =
  (at: Place, turn: number): Thing =>
  (lens) => [
    upright(lens, paintStub(), {
      ...{ at, turn, layer: 190, spared: { share: 0.9, by: [1.05, 1, 1] } },
    }),
  ];
/** White dust that sinks from there, `tall` cm of it. */
export const chalkDust = (at: Place, tall: number): Thing => {
  const art = drawnAt({ x: -14, y: -2, w: 28, h: tall + 4 }, 16, (c) => {
    const r = rng(53);
    for (let i = 0; i < 130; i++) {
      const down = r() ** 1.3;
      c.fillStyle = `rgba(255,250,244,${(1 - down) * 0.85})`;
      c.beginPath();
      c.arc(
        (r() - 0.5) * (6 + down * 18),
        ...([down * tall, 0.14 + r() * 0.3, 0, 7] as const),
      );
      c.fill();
    }
  });
  return (lens) => [
    upright(lens, art, {
      ...{ at, layer: 189, spared: { share: 0.9, by: [1.05, 1, 1] } },
    }),
  ];
};
/** On Mossloth's moss as it sits, seen from its right side: in cm from its
 *  feet. Only on what is drawn there already. */
const MOSS = { x: -27, up: 21, wide: 12, high: 15 } as const,
  SHELL = { x: -23.2, up: 29, r: 4.1 } as const;
export const chalkOnMoss: DrawsOn = ({ c, p }) => {
  c.save();
  c.globalCompositeOperation = "source-atop";
  penAt(c, p, MOSS);
  const r = rng(19);
  for (let i = 0; i < 300; i++) {
    const a = r() * Math.PI * 2,
      far = Math.sqrt(r()),
      x = Math.cos(a) * far * MOSS.wide,
      y = Math.sin(a) * far * MOSS.high,
      size = 0.22 + r() * 0.62;
    // (The snail is to be seen.)
    if (Math.hypot(x + MOSS.x - SHELL.x - 3, y - MOSS.up + SHELL.up - 3) < 8.4)
      continue;
    c.fillStyle = `rgba(255,255,255,${0.45 + r() * 0.5})`;
    c.beginPath();
    c.arc(x, y, size, 0, 7);
    c.fill();
  }
  c.restore();
  // The snail's little white cap.
  c.save();
  penAt(c, p, SHELL);
  const cap = new Path2D(
    `M${-SHELL.r} -.6C${-SHELL.r} -6.2 ${SHELL.r} -6.4 ${SHELL.r} -.8Q2.6 .6 1.4 -.7Q.2 .8 -1 -.6Q-2.6 .8 ${-SHELL.r} -.6Z`,
  );
  c.fillStyle = "#fffdf8";
  c.fill(cap);
  c.strokeStyle = "#4a3a30";
  c.lineWidth = 0.8;
  c.lineJoin = "round";
  c.stroke(cap);
  c.restore();
};
