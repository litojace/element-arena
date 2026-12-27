/**
 * Dojo, painted (docs/lobby-dens.md, "Painted layers"): the garden through
 * the open panel (owner, 8 Dec: paint every den's scenery like the
 * Clubhouse's). A clear spring sky, a far snow-capped peak in the haze,
 * blue hills, a cherry tree in full blossom over a mossy garden, raked
 * gravel and a low bamboo fence. The stone lantern, its bird, the veranda
 * and the drifting petals stay drawn over it.
 */
import { DOJO_BIRD, DOJO_BIRD_AT, DOJO_PETAL, DOJO_VIEW } from "../dens/dojo";
import { ceilingRect } from "../ceilings/geometry";
import { dojoCeiling } from "../ceilings/dojo";
import type { DenPaint } from "../paint-kit";
import {
  blob,
  fbm,
  hex,
  ridge,
  rng,
  sky,
  texture,
  type Ctx,
  perched,
} from "../scenery";

function view(c: Ctx) {
  const { x, y, w } = DOJO_VIEW;
  const x1 = x + w;
  sky(c, x, y, w, 150, [
    [0, "#5d9fd8"],
    [0.6, "#a9d2ee"],
    [1, "#eef4f2"],
  ]);
  // The far peak: blue, its snow cap lit on the left.
  c.beginPath();
  c.moveTo(x - 10, 330);
  c.lineTo(1236, 262);
  c.lineTo(x1 + 14, 330);
  c.closePath();
  c.fillStyle = "#9db6d4";
  c.fill();
  c.beginPath();
  c.moveTo(1236, 262);
  c.lineTo(1219, 283);
  c.lineTo(1226, 280);
  c.lineTo(1231, 286);
  c.lineTo(1238, 280);
  c.lineTo(1244, 287);
  c.lineTo(1250, 280);
  c.lineTo(1254, 283);
  c.closePath();
  c.fillStyle = "#f6f9ff";
  c.fill();
  c.beginPath();
  c.moveTo(1236, 262);
  c.lineTo(1254, 283);
  c.lineTo(1250, 280);
  c.lineTo(1244, 287);
  c.lineTo(1238, 280);
  c.closePath();
  c.fillStyle = "rgba(140,160,200,.45)";
  c.fill();
  sky(c, x, 296, w, 40, [
    [0, "rgba(238,244,242,0)"],
    [1, "rgba(238,244,242,.7)"],
  ]);
  ridge(c, x, x1, 360, 322, 14, 40, 5, "#86ab9c");
  // The garden: moss, raked gravel, the fence.
  const moss = c.createLinearGradient(0, 330, 0, 408);
  moss.addColorStop(0, "#79b25e");
  moss.addColorStop(1, "#4f8c43");
  ridge(c, x, x1, 410, 336, 8, 60, 6, moss);
  texture(c, x, 326, w, 84, 1, (tx, ty) => {
    if (ty > 384) {
      // Gravel, raked in lines.
      const line = Math.sin(ty * 1.6 + Math.sin(tx / 14) * 1.2);
      const v = fbm(tx / 2, ty / 2, 8, 2) - 0.5;
      return [
        line > 0.6 ? 160 : 245,
        line > 0.6 ? 150 : 240,
        line > 0.6 ? 135 : 228,
        210 + v * 60,
      ];
    }
    const v = fbm(tx / 6, ty / 4, 7, 3) - 0.5;
    return v > 0 ? [190, 225, 130, v * 110] : [30, 70, 25, -v * 120];
  });
  // A low bamboo fence across the garden.
  for (const ry of [350, 366]) {
    c.fillStyle = "#c9b27a";
    c.fillRect(x, ry - 3, w, 6);
    c.fillStyle = "rgba(255,245,210,.6)";
    c.fillRect(x, ry - 3, w, 1.5);
  }
  for (let px = x + 4; px < x1; px += 16) {
    c.fillStyle = "#b89d66";
    c.fillRect(px, 342, 4, 34);
    c.fillStyle = "rgba(255,245,210,.5)";
    c.fillRect(px, 342, 1.2, 34);
  }
  // The cherry tree: a dark trunk, then the blossom in soft clusters.
  c.strokeStyle = "#4a3222";
  c.lineCap = "round";
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(1270, 410);
  c.bezierCurveTo(1274, 350, 1266, 300, 1276, 256);
  c.stroke();
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(1274, 300);
  c.quadraticCurveTo(1250, 280, 1240, 250);
  c.moveTo(1276, 276);
  c.quadraticCurveTo(1290, 260, 1296, 240);
  c.stroke();
  const r = rng(13);
  const pinks = ["#e98fae", "#f2a9c0", "#f8c7d6", "#fde3ea"];
  for (let pass = 0; pass < 3; pass++)
    for (let i = 0; i < 60; i++) {
      const a = r() * Math.PI * 2,
        d = Math.sqrt(r());
      const bx = 1268 + Math.cos(a) * d * 46,
        by = 236 + Math.sin(a) * d * 26;
      const lit = (-(bx - 1268) / 46) * 0.5 - ((by - 236) / 26) * 0.5;
      const k = Math.max(0, Math.min(3, Math.round(pass + lit * 1.2)));
      c.fillStyle = pinks[k];
      c.beginPath();
      c.arc(bx, by, 4 + r() * 4 - pass, 0, Math.PI * 2);
      c.fill();
    }
  // Fallen petals on the moss.
  for (let i = 0; i < 26; i++) {
    c.fillStyle = pinks[1 + (i % 3)];
    c.fillRect(x + r() * w, 380 + r() * 26, 1.6, 1.2);
  }
  blob(c, 1262, 404, 30, 4, hex("#3d5a30"), 0.35);
}

/**
 * A cherry petal (dens/dojo.ts PETAL): the notched oval, near white at its
 * base to pink at its tip, a soft deeper edge and a faint vein, lit from
 * the upper left. The pale one is the blossom's lightest pink.
 */
function petal(pale: boolean) {
  return (c: Ctx) => {
    const shape = () => {
      c.beginPath();
      c.moveTo(0, 9);
      c.bezierCurveTo(-6.5, 5, -7.5, -3.5, -3.2, -8.6);
      c.lineTo(0, -6);
      c.lineTo(3.2, -8.6);
      c.bezierCurveTo(7.5, -3.5, 6.5, 5, 0, 9);
      c.closePath();
    };
    shape();
    const g = c.createLinearGradient(0, 9, 0, -8.6);
    g.addColorStop(0, pale ? "#fffafb" : "#fff1f5");
    g.addColorStop(0.55, pale ? "#fde3ea" : "#f8c7d6");
    g.addColorStop(1, pale ? "#f8c7d6" : "#f2a9c0");
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    blob(c, -2.6, -1.5, 3.2, 4.6, [255, 255, 255], 0.45);
    blob(c, 4, 3, 3, 5, hex("#e98fae"), 0.25);
    c.restore();
    c.strokeStyle = "rgba(233,143,174,.55)";
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(0, 7.6);
    c.quadraticCurveTo(-0.4, 2, 0, -4);
    c.stroke();
    shape();
    c.strokeStyle = "rgba(233,143,174,.8)";
    c.lineWidth = 0.55;
    c.stroke();
  };
}

const DOJO: DenPaint = {
  ceiling: { ...ceilingRect("dojo"), dense: 1.25, paint: dojoCeiling },
  view: { ...DOJO_VIEW, dense: 2, paint: view },
  bird: {
    ...DOJO_BIRD,
    dense: 3,
    // Its feet on the lantern's roof: placed from it (dens/dojo.ts).
    paint: (c) =>
      perched(
        c,
        DOJO_BIRD_AT.x,
        DOJO_BIRD_AT.y,
        DOJO_BIRD_AT.s,
        "#7a5a3a",
        "#eadcc4",
        "#e0a030",
      ),
  },
  petal: { ...DOJO_PETAL, dense: 8, paint: petal(false) },
  "petal-pale": { ...DOJO_PETAL, dense: 8, paint: petal(true) },
};
export default DOJO;
