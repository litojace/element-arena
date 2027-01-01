/**
 * What stands about on Driftdock's boardwalk close up (docs/story/chapter-2.md,
 * panels 3 to 4a): crab pots, crates and the lamp post.
 */
import { castShade, css, ink, pen, tone, type Ctx } from "./brush";
import { SHALLOWS } from "./shallows-palette";
import { lantern } from "./shallows-village";
import { boards, post, slackRope } from "./shallows-wood";

/** A slatted crate, its foot's middle at (x, y), `s` wide. */
export function crate(c: Ctx, x: number, y: number, s: number, seed: number) {
  const h = s * 0.72,
    lid = s * 0.2;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.2, y - 2, s * 0.62, s * 0.12, 0, 0, Math.PI * 2);
    g.fill();
  });
  boards(
    c,
    [
      [x - s / 2, y - h],
      [x + s / 2, y - h],
      [x + s / 2, y],
      [x - s / 2, y],
    ],
    { seed, width: h / 4, light: -0.08 },
  );
  boards(
    c,
    [
      [x - s * 0.42, y - h - lid],
      [x + s * 0.42, y - h - lid],
      [x + s / 2, y - h],
      [x - s / 2, y - h],
    ],
    { seed: seed + 1, width: lid / 2.6, light: 0.16 },
  );
  for (const side of [-1, 1])
    boards(
      c,
      [
        [x + side * s * 0.43 - s * 0.05, y - h],
        [x + side * s * 0.43 + s * 0.05, y - h],
        [x + side * s * 0.43 + s * 0.05, y],
        [x + side * s * 0.43 - s * 0.05, y],
      ],
      { seed: seed + 3, width: s * 0.1, upright: true, line: 1.8 },
    );
}

/** A crab pot: a net over three hoops on a board, empty. */
export function crabPot(c: Ctx, x: number, y: number, s: number, seed: number) {
  const h = s * 0.52;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + s * 0.18, y, s * 0.6, s * 0.1, 0, 0, Math.PI * 2);
    g.fill();
  });
  const shell = () => {
    c.beginPath();
    c.moveTo(x - s / 2, y - s * 0.05);
    c.bezierCurveTo(
      x - s / 2,
      y - h * 1.3,
      x + s / 2,
      y - h * 1.3,
      x + s / 2,
      y - s * 0.05,
    );
    c.closePath();
  };
  shell();
  c.fillStyle = css(SHALLOWS.woodDeep, 0.6);
  c.fill();
  c.save();
  shell();
  c.clip();
  for (let i = -9; i < 18; i++)
    for (const lean of [-1, 1]) {
      const x0 = x - s / 2 + (i * s) / 9;
      c.beginPath();
      c.moveTo(x0, y);
      c.lineTo(x0 + lean * h * 0.8, y - h * 1.1);
      c.strokeStyle = css(tone(SHALLOWS.rope, lean > 0 ? -0.1 : 0.12));
      c.lineWidth = pen(2.2);
      c.stroke();
    }
  c.restore();
  shell();
  ink(c, 4, 0.85);
  boards(
    c,
    [
      [x - s * 0.55, y - s * 0.08],
      [x + s * 0.55, y - s * 0.08],
      [x + s * 0.55, y + s * 0.02],
      [x - s * 0.55, y + s * 0.02],
    ],
    { seed, width: s * 0.1, line: 2 },
  );
}

/** A lamp post: an arm with a ship's lantern hanging plumb off its end. */
export function lampPost(c: Ctx, x: number, foot: number, h: number) {
  castShade(c, (g) => {
    g.beginPath();
    g.moveTo(x - 9, foot);
    g.lineTo(x + 120, foot + 40);
    g.lineTo(x + 136, foot + 36);
    g.lineTo(x + 9, foot - 4);
    g.closePath();
    g.fill();
  });
  boards(
    c,
    [
      [x - 8, foot - h + 26],
      [x + h * 0.24, foot - h + 26],
      [x + h * 0.24, foot - h + 38],
      [x - 8, foot - h + 38],
    ],
    { seed: 320, width: 12, line: 2 },
  );
  post(c, x, foot - h, foot + 3, 24, { seed: 321 });
  slackRope(c, [x + 10, foot - h + 92], [x + h * 0.16, foot - h + 38], 0, 5);
  lantern(c, x + h * 0.21, foot - h + 38, h * 0.17);
}
