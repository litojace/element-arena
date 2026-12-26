/**
 * The day the Coliseum opened again (chapter 1): its stone seats
 * (arena.ts) full of the Vale's turtles and hedgehogs, shoulder to
 * shoulder, waving small flags. `arena-crowd` lies over the arena's own
 * picture, its last row behind the wall's coping.
 */
import { FRAME } from "../vale-frame";
import { ROWS, TALL_COLUMN, WALL_TOP, seatTop } from "./arena-plan";
import {
  css,
  hash01,
  hazed,
  ink,
  pen,
  rng,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import { column } from "./stonework";

const { w: W, h: H } = FRAME;
const EYE: RGB = [48, 34, 32];

interface Fan {
  x: number;
  y: number;
  /** Half its width. */
  s: number;
  seed: number;
  far: number;
}

const SHELLS: readonly RGB[] = [
  [104, 140, 96],
  [92, 132, 128],
  [142, 120, 84],
  [118, 112, 150],
];
const SPINES: readonly RGB[] = [
  [128, 92, 66],
  [104, 78, 64],
  [158, 120, 82],
];

const of = <T>(list: readonly T[], k: number) =>
  list[Math.floor(k * list.length) % list.length];

/** Two eyes and a mouth: open and cheering, or a small smile. */
function face(c: Ctx, x: number, y: number, s: number, cheer: boolean) {
  c.fillStyle = css(EYE);
  for (const d of [-1, 1]) {
    c.beginPath();
    c.arc(x + d * s * 0.3, y, s * 0.085, 0, Math.PI * 2);
    c.fill();
  }
  c.beginPath();
  if (cheer) {
    c.ellipse(x, y + s * 0.26, s * 0.15, s * 0.17, 0, 0, Math.PI * 2);
    c.fillStyle = css([132, 58, 54]);
    c.fill();
  } else {
    c.arc(x, y + s * 0.14, s * 0.16, 0.2, Math.PI - 0.2);
    c.lineWidth = pen(s * 0.1);
    c.strokeStyle = css(EYE);
    c.stroke();
  }
}

/** A turtle: its shell's rim behind a round head. */
function turtle(c: Ctx, { x, y, s, seed, far }: Fan) {
  const air = (col: RGB) => css(hazed(col, far, VALE.haze));
  const shell = of(SHELLS, hash01(seed, 1)),
    skin = tone(shell, 0.42);
  c.beginPath();
  c.ellipse(x, y + s * 0.5, s * 1.02, s * 0.95, 0, Math.PI, 0);
  c.lineTo(x + s * 0.94, y + s * 1.6);
  c.lineTo(x - s * 0.94, y + s * 1.6);
  c.closePath();
  c.fillStyle = air(shell);
  c.fill();
  ink(c, 2, 0.7);
  c.beginPath();
  c.ellipse(x, y, s * 0.68, s * 0.64, 0, 0, Math.PI * 2);
  c.fillStyle = air(skin);
  c.fill();
  ink(c, 2, 0.75);
  face(c, x, y - s * 0.06, s, hash01(seed, 2) > 0.45);
}

/** A hedgehog: a crown of spines round a pale face. */
function hedgehog(c: Ctx, { x, y, s, seed, far }: Fan) {
  const air = (col: RGB) => css(hazed(col, far, VALE.haze));
  const spine = of(SPINES, hash01(seed, 1));
  c.beginPath();
  const n = 15;
  for (let i = 0; i <= n * 2; i++) {
    const a = Math.PI * (0.92 + (i / (n * 2)) * 1.16);
    const r = s * (i % 2 ? 1.12 : 0.86);
    c.lineTo(x + Math.cos(a) * r, y + s * 0.12 + Math.sin(a) * r);
  }
  c.lineTo(x + s * 0.9, y + s * 1.6);
  c.lineTo(x - s * 0.9, y + s * 1.6);
  c.closePath();
  c.fillStyle = air(spine);
  c.fill();
  ink(c, 2, 0.7);
  c.beginPath();
  c.ellipse(x, y + s * 0.12, s * 0.62, s * 0.56, 0, 0, Math.PI * 2);
  c.fillStyle = air([246, 226, 200]);
  c.fill();
  ink(c, 2, 0.75);
  face(c, x, y + s * 0.04, s, hash01(seed, 2) > 0.45);
}

/** A flag on a stick held over the crowd, the Coliseum's blue or gold. */
function flag(c: Ctx, { x, y, s, seed, far }: Fan) {
  const lean = (hash01(seed, 4) - 0.5) * s * 0.8,
    top = y - s * 2;
  c.beginPath();
  c.moveTo(x + s * 0.7, y + s * 0.7);
  c.lineTo(x + s * 0.7 + lean, top);
  ink(c, 2.4, 0.8);
  c.beginPath();
  c.moveTo(x + s * 0.7 + lean, top);
  c.quadraticCurveTo(
    x + s * 1.3 + lean,
    top - s * 0.1,
    x + s * 1.8 + lean,
    top + s * 0.3,
  );
  c.quadraticCurveTo(
    x + s * 1.3 + lean,
    top + s * 0.4,
    x + s * 0.7 + lean,
    top + s * 0.75,
  );
  c.closePath();
  c.fillStyle = css(
    hazed(
      hash01(seed, 5) > 0.5 ? [255, 206, 84] : [84, 104, 150],
      far,
      VALE.haze,
    ),
  );
  c.fill();
  ink(c, 1.8, 0.75);
}

function crowd(c: Ctx) {
  c.save();
  // The last row sits behind the wall's coping.
  c.beginPath();
  c.rect(0, 0, W, WALL_TOP - 17);
  c.clip();
  const r = rng(88);
  for (let row = ROWS - 1; row >= 0; row--) {
    const top = seatTop(row);
    const s = 30 - row * 1.6;
    for (let x = 14 + r() * 30; x < W; x += s * (1.95 + r() * 0.5)) {
      // A gap here and there: somebody went for snacks.
      if (r() > 0.93) continue;
      const fan = {
        x,
        y: top(x) - s * 0.15 - r() * 9,
        s,
        seed: Math.round(x) + row * 4000,
        far: 0.06 + row * 0.05,
      };
      if (hash01(fan.seed, 3) > 0.86) flag(c, fan);
      (hash01(fan.seed, 0) > 0.5 ? turtle : hedgehog)(c, fan);
    }
  }
  // The tall column stands on the sand, nearer than any seat.
  c.globalCompositeOperation = "destination-out";
  column(c, TALL_COLUMN);
  c.restore();
}

export const CROWD_SET = {
  id: "crowd",
  pictures: {
    "arena-crowd": { w: W, h: H, scale: DEN_SCALE, paint: crowd },
  },
} satisfies ScenerySet;
