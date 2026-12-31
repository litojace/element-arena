/**
 * Small things people carry in chapter 1: `snack-bundle`, the cloth your
 * snacks are tied up in for the Coliseum, a cookie and a berry bun looking
 * out of it; `prickle-spear`, the gate guard's spear, a cork on its point.
 */
import {
  castShade,
  css,
  fbm,
  grain,
  ink,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { VALE } from "./palette";
import type { ScenerySet } from "./scene-picture";

const BUNDLE = { w: 360, h: 330 } as const;
const CLOTH: RGB = [196, 84, 72];

function bundle(c: Ctx) {
  const { w, h } = BUNDLE;
  const x = w / 2,
    foot = h - 26;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x + 14, foot - 4, 118, 12, 0, 0, Math.PI * 2);
    g.fill();
  });
  // What's inside, looking out behind the knot.
  c.beginPath();
  c.arc(x - 52, 132, 50, 0, Math.PI * 2);
  c.fillStyle = css([222, 164, 96]);
  c.fill();
  ink(c, 3.4, 0.9);
  for (const [dx, dy] of [
    [-22, -20],
    [6, -28],
    [-34, 6],
  ] as const) {
    c.beginPath();
    c.arc(x - 52 + dx, 132 + dy, 7.5, 0, Math.PI * 2);
    c.fillStyle = css([104, 62, 40]);
    c.fill();
  }
  c.beginPath();
  c.ellipse(x + 56, 134, 54, 44, 0, 0, Math.PI * 2);
  c.fillStyle = css([246, 226, 192]);
  c.fill();
  ink(c, 3.4, 0.9);
  c.beginPath();
  c.arc(x + 60, 106, 10, 0, Math.PI * 2);
  c.fillStyle = css([146, 72, 124]);
  c.fill();
  // The bag, fat at its foot.
  const bag = () => {
    c.beginPath();
    c.moveTo(x - 112, 166);
    c.bezierCurveTo(x - 154, 236, x - 136, foot, x - 82, foot);
    c.lineTo(x + 82, foot);
    c.bezierCurveTo(x + 136, foot, x + 154, 236, x + 112, 166);
    c.quadraticCurveTo(x + 40, 190, x, 162);
    c.quadraticCurveTo(x - 40, 190, x - 112, 166);
    c.closePath();
  };
  bag();
  grain(c, { x: 0, y: 130, w, h: h - 130 }, 1.3, (tx, ty) => {
    const u = (tx - x) / 140;
    // White dots, printed on the cloth.
    const px = ((tx + (Math.floor(ty / 38) % 2) * 22) % 44) - 22,
      py = (ty % 38) - 19;
    if (Math.hypot(px, py) < 6.5) return [250, 232, 214, 255];
    const fold = Math.sin(u * 9 + ty / 40) * 0.08;
    return [
      ...tone(
        CLOTH,
        0.12 - u * 0.24 + fold + (fbm(tx / 3, ty / 3, 4, 2) - 0.5) * 0.14,
      ),
      255,
    ];
  });
  bag();
  ink(c, 3.6, 0.9);
  // The knot and its two ears.
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(x, 168);
    c.bezierCurveTo(x + d * 26, 120, x + d * 52, 66, x + d * 74, 58);
    c.bezierCurveTo(x + d * 88, 92, x + d * 64, 150, x, 178);
    c.closePath();
    c.fillStyle = css(tone(CLOTH, d < 0 ? 0.2 : -0.06));
    c.fill();
    ink(c, 3.4, 0.9);
  }
  c.beginPath();
  c.ellipse(x, 170, 27, 22, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(CLOTH, 0.08));
  c.fill();
  ink(c, 3.4, 0.9);
}

const SPEAR = { w: 90, h: 640 } as const;

function spear(c: Ctx) {
  const x = SPEAR.w / 2;
  const shaft: [number, number][] = [
    [x - 7, 116],
    [x + 7, 116],
    [x + 8, SPEAR.h - 14],
    [x - 8, SPEAR.h - 14],
  ];
  trace(c, shaft);
  grain(c, { x: x - 10, y: 110, w: 20, h: SPEAR.h - 110 }, 1.2, (tx, ty) => [
    ...tone(
      VALE.wood,
      0.2 - (tx - x) / 26 + (fbm(tx / 4, ty / 46, 3, 3) - 0.5) * 0.5,
    ),
    255,
  ]);
  trace(c, shaft);
  ink(c, 3.2, 0.9);
  const blade: [number, number][] = [
    [x, 22],
    [x + 25, 84],
    [x + 9, 126],
    [x - 9, 126],
    [x - 25, 84],
  ];
  trace(c, blade);
  const g = c.createLinearGradient(x - 25, 0, x + 25, 0);
  g.addColorStop(0, css([232, 236, 242]));
  g.addColorStop(0.5, css([190, 198, 210]));
  g.addColorStop(1, css([136, 146, 164]));
  c.fillStyle = g;
  c.fill();
  ink(c, 3.2, 0.9);
  c.beginPath();
  c.moveTo(x, 46);
  c.lineTo(x, 118);
  ink(c, 2, 0.5);
  // The cork: nobody gets hurt.
  c.beginPath();
  c.roundRect(x - 15, 10, 30, 36, 7);
  c.fillStyle = css([206, 162, 112]);
  c.fill();
  ink(c, 3, 0.9);
  // A ribbon where the blade is bound.
  c.beginPath();
  c.roundRect(x - 13, 120, 26, 22, 5);
  c.fillStyle = css(CLOTH);
  c.fill();
  ink(c, 2.8, 0.9);
}

export const BELONGINGS_SET = {
  id: "belongings",
  pictures: {
    "snack-bundle": { ...BUNDLE, paint: bundle },
    "prickle-spear": { ...SPEAR, paint: spear },
  },
} satisfies ScenerySet;
