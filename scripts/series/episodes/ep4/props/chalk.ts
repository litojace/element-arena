/** A stub of white chalk that nobody holds, and the dust it leaves: over the
 *  box, on Mossloth's moss, on the snail that lives there. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Place } from "../../ep2/kitchen/lens";
import type { Actor, DrawsOn } from "../../ep3/cast/roof-actors";
import { RIG_TALL } from "../../../engine/studio";
import { penOnPart } from "../../ep3/props/on-sheet";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { drawnAt } from "../lake/shore-things";

/** One cm of a champion, in rig units. */
const RIG_CM = RIG_TALL / 100;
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
/** Its upper end from its worn one, as it leans when it writes. */
const STUB_TOP = { x: 4, y: -7.5 } as const;
export const chalkStub =
  (at: Place, turn: number): Thing =>
  (lens) => [
    upright(lens, paintStub(), {
      ...{ at, turn, layer: 190, spared: { share: 0.9, by: [1.05, 1, 1] } },
    }),
  ];
/** The dark under the leaves reaches from `from` as far as the stub that stands
 *  at `to`, `deep` of it: a shade on the wood, no more. */
export const chalkShade = (from: Place, to: Place, deep: number): Thing => {
  const x = (to.x - from.x) * 100 + STUB_TOP.x,
    y = -((to.up ?? 0) - (from.up ?? 0)) * 100 + STUB_TOP.y,
    art = drawnAt({ x: -40, y: -40, w: 60, h: 70 }, 12, (c) => {
      c.filter = "blur(9px)";
      c.fillStyle = c.strokeStyle = `rgba(24,14,22,${0.62 * deep})`;
      c.lineWidth = 3.4;
      c.lineCap = "round";
      c.beginPath();
      c.ellipse(0, 0, 6.5, 8, 0.2, 0, 7);
      c.moveTo(-3, 0);
      c.quadraticCurveTo(x * 0.6, y - 2, x, y);
      c.fill();
      c.stroke();
    });
  return (lens) => [upright(lens, art, { at: from, layer: 188 })];
};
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
/** Where it lies on Mossloth's back, in cm from the middle of its body, y down:
 *  on its moss, on the moss's two leaves, and as a cap on the snail's shell. */
interface DustedBack {
  moss: Patch;
  leaves: readonly Patch[];
  shell: { x: number; y: number };
}
interface Patch {
  x: number;
  y: number;
  /** Half its width and its height. */
  wide: number;
  high: number;
}
const SHELL_R = 4.1;
const DUSTED: Partial<Record<Actor["facing"], DustedBack>> = {
  right: {
    moss: { x: -27.2, y: -2, wide: 12, high: 15 },
    leaves: [
      { x: -35.8, y: -18.9, wide: 4, high: 6 },
      { x: -38.1, y: -9.1, wide: 5, high: 4 },
    ],
    shell: { x: -22.7, y: -9.8 },
  },
  up: {
    moss: { x: 0, y: 0, wide: 19, high: 13 },
    leaves: [
      { x: 13, y: -21, wide: 5, high: 5 },
      { x: 23, y: -18, wide: 5, high: 4 },
    ],
    shell: { x: 3, y: -3 },
  },
};
/** Powder that a paw has wiped along: a soft white veil, three streaks in it,
 *  and grains far finer than a flower. */
function drawPowder(
  c: CanvasRenderingContext2D,
  { x, y, wide, high }: Patch,
  { seed, bare }: { seed: number; bare: (x: number, y: number) => boolean },
) {
  const r = rng(seed);
  c.save();
  c.translate(x, y);
  c.save();
  c.filter = "blur(5px)";
  c.fillStyle = "rgba(255,255,255,.34)";
  c.beginPath();
  c.ellipse(0, 0, wide * 0.72, high * 0.62, -0.5, 0, 7);
  c.fill();
  c.lineCap = "round";
  c.strokeStyle = "rgba(255,255,255,.5)";
  for (const aside of [-0.34, 0, 0.34]) {
    c.lineWidth = high * 0.13;
    c.beginPath();
    c.moveTo(-wide * 0.6, high * (0.3 + aside));
    c.quadraticCurveTo(0, high * aside, wide * 0.62, high * (aside - 0.34));
    c.stroke();
  }
  c.restore();
  for (let i = 0; i < wide * high * 7; i++) {
    const a = r() * Math.PI * 2,
      far = r() ** 0.7,
      [gx, gy] = [Math.cos(a) * far * wide, Math.sin(a) * far * high];
    if (bare(x + gx, y + gy)) continue;
    c.fillStyle = `rgba(255,255,255,${(0.35 + r() * 0.6) * (1.1 - far * 0.7)})`;
    c.beginPath();
    c.arc(gx, gy, 0.1 + r() * 0.2, 0, 7);
    c.fill();
  }
  c.restore();
}
/** The snail's little white cap. */
function drawCap(c: CanvasRenderingContext2D) {
  const r = SHELL_R,
    cap = new Path2D(
      `M${-r} -.6C${-r} -6.2 ${r} -6.4 ${r} -.8Q2.6 .6 1.4 -.7Q.2 .8 -1 -.6Q-2.6 .8 ${-r} -.6Z`,
    );
  c.fillStyle = "#fffdf8";
  c.fill(cap);
  c.strokeStyle = "#4a3a30";
  c.lineWidth = 0.8;
  c.lineJoin = "round";
  c.stroke(cap);
}
/** From the night the number changed on (shot 53): on whatever is drawn of its
 *  back already, however that leans. */
export const chalkOnMoss: DrawsOn = ({ c, p, studio }) => {
  const facing = studio.figures.facing(p.id),
    dusted = DUSTED[facing];
  if (!dusted)
    throw new Error(`${p.id}: no chalk drawn for a back seen "${facing}"`);
  const { moss, leaves, shell } = dusted;
  c.save();
  penOnPart({ c, p, studio }, "body");
  c.scale(RIG_CM, RIG_CM);
  c.save();
  c.globalCompositeOperation = "source-atop";
  // (The snail is to be seen.)
  const bare = (x: number, y: number) =>
    Math.hypot(x - shell.x - 3, y - shell.y - 3) < 8.4;
  [moss, ...leaves].forEach((patch, i) =>
    drawPowder(c, patch, { seed: 19 + i, bare }),
  );
  c.restore();
  c.translate(shell.x, shell.y);
  drawCap(c);
  c.restore();
};
