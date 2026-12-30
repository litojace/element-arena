/**
 * What stands about on the roof: water tank, air conditioners, power rail,
 * washing and the glass elevator, painted flat in cm.
 */
import {
  css,
  fbm,
  hex,
  mix,
  rng,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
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
import { ELEVATOR, RAIL, TANK, WASHING } from "../roof-map";

/** Zinc: pale at its top, dusty below. */
function zinc(
  c: Pen,
  area: Area,
  seed: number,
  top = "#c4cadf",
  low = "#7c829f",
) {
  const g = c.createLinearGradient(0, area.y, 0, area.y + area.h);
  g.addColorStop(0, top);
  g.addColorStop(1, low);
  c.fillStyle = g;
  c.fillRect(area.x, area.y, area.w, area.h);
  grain(c, area, 0.16, (x, y) => fbm(x / 9, y / 16, seed, 3), 1);
}

/** The tank's drawing: its foot's middle at (0, 0), y down. */
export const TANK_AREA: Area = {
  ...{ x: -TANK.radius * CM - 20, y: -TANK.top * CM - 16 },
  ...{ w: TANK.radius * 2 * CM + 40, h: TANK.top * CM + 34 },
};
export function paintTank() {
  const rx = TANK.radius * CM,
    top = -TANK.drum * CM,
    low = -TANK.legs * CM,
    peak = -TANK.top * CM;
  return painted(TANK_AREA.w, TANK_AREA.h, 5, (c) => {
    c.translate(-TANK_AREA.x, -TANK_AREA.y);
    c.lineCap = "round";
    // Legs: the far pair, the brace, then the near pair on their plates.
    const leg = (x: number, foot: number, color: string) => {
      c.fillStyle = color;
      c.fillRect(x - 5, low - 4, 10, foot - low + 4);
      c.strokeStyle = INK;
      c.lineWidth = SEAM;
      c.strokeRect(x - 5, low - 4, 10, foot - low + 4);
      c.fillStyle = "rgba(235,235,255,.3)";
      c.fillRect(x - 4, low, 2, foot - low);
      c.fillStyle = color;
      c.fillRect(x - 9, foot - 3, 18, 4);
      c.strokeRect(x - 9, foot - 3, 18, 4);
    };
    leg(-rx * 0.42, -9, "#4a4862");
    leg(rx * 0.42, -9, "#4a4862");
    c.strokeStyle = "#5d5a78";
    c.lineWidth = 3.4;
    c.beginPath();
    c.moveTo(-rx * 0.76, low + 10);
    c.lineTo(rx * 0.76, 2);
    c.moveTo(rx * 0.76, low + 10);
    c.lineTo(-rx * 0.76, 2);
    c.stroke();
    leg(-rx * 0.78, 9, "#6b6986");
    leg(rx * 0.78, 9, "#6b6986");
    // The drum: staves turned round it, light from the upper left.
    const body = () => {
      c.beginPath();
      c.moveTo(-rx, top);
      c.lineTo(-rx, low);
      c.bezierCurveTo(-rx * 0.6, low + 13, rx * 0.6, low + 13, rx, low);
      c.lineTo(rx, top);
      c.closePath();
    };
    c.save();
    body();
    c.clip();
    const r = rng(41),
      staves = 21;
    for (let i = 0; i < staves; i++) {
      const at = (k: number) => -Math.cos((k / staves) * Math.PI) * rx,
        x = at(i),
        w = at(i + 1) - x,
        round = Math.sin(((i + 0.5) / staves) * Math.PI);
      const wood = mix(hex("#a26c52"), hex("#8a5648"), r());
      c.fillStyle = css(mix(hex("#4a2e3c"), wood, 0.32 + round * 0.68));
      c.fillRect(x, top - 4, w + 0.4, low - top + 22);
      c.fillStyle = "rgba(34,14,26,.75)";
      c.fillRect(x + w - 0.7, top, 0.9, low - top + 20);
      c.fillStyle = "rgba(255,220,196,.16)";
      c.fillRect(x + 0.4, top, Math.min(1.4, w * 0.3), low - top + 20);
    }
    grain(
      c,
      { x: -rx, y: top, w: rx * 2, h: low - top + 14 },
      0.3,
      (x, y) => fbm(x / 3.5, y / 34, 43, 3),
      0.8,
    );
    shade(c, { x: -rx, y: low - 6, w: rx * 2, h: 22 }, 0.5, 7);
    shade(c, { x: -rx, y: top - 4, w: rx * 2, h: 11 }, 0.55, 4);
    c.restore();
    body();
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.stroke();
    for (const k of [0.14, 0.38, 0.63, 0.87]) {
      const y = top + (low - top) * k,
        sag = 3 + k * 7;
      const hoop = (dy: number, color: string, thick: number) => {
        c.strokeStyle = color;
        c.lineWidth = thick;
        c.beginPath();
        c.moveTo(-rx, y + dy);
        c.bezierCurveTo(
          -rx * 0.6,
          y + sag + dy,
          rx * 0.6,
          y + sag + dy,
          rx,
          y + dy,
        );
        c.stroke();
      };
      hoop(1.6, "rgba(26,12,24,.45)", 4);
      hoop(0, INK, 4.4);
      hoop(0, "#7f7d9a", 3);
      hoop(-0.8, "rgba(240,240,255,.4)", 0.8);
      rivet(c, rx * (0.2 + k * 0.4), y + sag * 0.62, 2.2);
    }
    // The cone roof: tin sheets meeting at a vent, over the drum's rim.
    const over = rx + 9;
    const cone = () => {
      c.beginPath();
      c.moveTo(-over, top);
      c.lineTo(-7, peak);
      c.lineTo(7, peak);
      c.lineTo(over, top);
      c.bezierCurveTo(rx * 0.6, top + 7, -rx * 0.6, top + 7, -over, top);
      c.closePath();
    };
    cone();
    const tin = c.createLinearGradient(-over, 0, over, 0);
    tin.addColorStop(0, "#a994b4");
    tin.addColorStop(0.32, "#c9b6cc");
    tin.addColorStop(0.62, "#806f94");
    tin.addColorStop(1, "#4c4668");
    c.fillStyle = tin;
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = "rgba(44,28,54,.55)";
    c.lineWidth = SEAM;
    for (let i = 1; i < 9; i++) {
      const x = -Math.cos((i / 9) * Math.PI);
      c.beginPath();
      c.moveTo(x * 7, peak);
      c.lineTo(x * over, top + 8);
      c.stroke();
    }
    c.restore();
    cone();
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.stroke();
    c.fillStyle = "#9a93b2";
    c.beginPath();
    c.roundRect(-9, peak - 8, 18, 9, 3);
    c.fill();
    c.stroke();
    // A ladder hangs from the rim and stands on the roof.
    const lx = rx * 0.5;
    c.lineWidth = 2.2;
    c.strokeStyle = "#3d3a54";
    c.beginPath();
    for (const x of [lx - 8, lx + 8]) {
      c.moveTo(x, top + 4);
      c.lineTo(x, 11);
    }
    for (let y = top + 14; y < 8; y += 12) {
      c.moveTo(lx - 8, y);
      c.lineTo(lx + 8, y);
    }
    c.stroke();
  });
}
/** Neon caught on the tank's two edges: only there while the signs burn. */
export const paintTankRim = (side: "left" | "right") =>
  painted(TANK_AREA.w, TANK_AREA.h, 3, (c) => {
    c.translate(-TANK_AREA.x, -TANK_AREA.y);
    const d = side === "left" ? -1 : 1,
      x = d * (TANK.radius * CM - 1.6);
    c.strokeStyle =
      side === "left" ? "rgba(255,96,190,.75)" : "rgba(88,226,255,.65)";
    c.lineCap = "round";
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(x, -TANK.drum * CM + 8);
    c.lineTo(x, -TANK.legs * CM - 3);
    c.moveTo(d * (TANK.radius * CM + 6), -TANK.drum * CM - 1);
    c.lineTo(d * 11, -TANK.top * CM + 1);
    c.stroke();
  });

/** An air conditioner's front: louvers, a panel, feet. */
export const paintUnitFront = (w: number, h: number, seed: number) =>
  painted(w, h, 5, (c) => {
    zinc(c, { x: 0, y: 0, w, h: h - 5 }, seed);
    const grille: Area = { x: 8, y: 13, w: w * 0.6 - 8, h: h - 32 };
    c.fillStyle = "#23223a";
    c.fillRect(grille.x, grille.y, grille.w, grille.h);
    for (let y = grille.y + 1; y < grille.y + grille.h - 2; y += 5.2) {
      const g = c.createLinearGradient(0, y, 0, y + 3.8);
      g.addColorStop(0, "#c9cfe4");
      g.addColorStop(1, "#6b7090");
      c.fillStyle = g;
      c.fillRect(grille.x, y, grille.w, 3.4);
    }
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.strokeRect(grille.x, grille.y, grille.w, grille.h);
    const px = w * 0.6 + 7,
      pw = w - px - 8;
    c.fillStyle = "rgba(255,255,255,.14)";
    c.fillRect(px, grille.y, pw, grille.h);
    c.strokeRect(px, grille.y, pw, grille.h);
    for (const x of [px + 3.5, px + pw - 3.5])
      for (const y of [grille.y + 3.5, grille.y + grille.h - 3.5])
        rivet(c, x, y, 1.1);
    // A bolt in a yellow triangle: no word needed.
    const tx = px + pw / 2,
      ty = grille.y + grille.h * 0.42;
    c.fillStyle = "#f1c232";
    c.beginPath();
    c.moveTo(tx, ty - 8);
    c.lineTo(tx + 9, ty + 7);
    c.lineTo(tx - 9, ty + 7);
    c.closePath();
    c.fill();
    c.stroke();
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(tx + 1.4, ty - 4);
    c.lineTo(tx - 1.6, ty + 1);
    c.lineTo(tx + 1.4, ty + 1);
    c.lineTo(tx - 0.8, ty + 5);
    c.stroke();
    // Rust where the water runs off.
    const r = rng(seed + 9);
    for (let i = 0; i < 7; i++) {
      const x = 8 + r() * (w - 16),
        long = 5 + r() * 12,
        g = c.createLinearGradient(0, h - 19, 0, h - 19 + long);
      g.addColorStop(0, "rgba(150,84,58,.6)");
      g.addColorStop(1, "rgba(150,84,58,0)");
      c.fillStyle = g;
      c.fillRect(x, h - 19, 1.6, long);
    }
    c.fillStyle = "#33314b";
    for (const x of [4, w - 16]) c.fillRect(x, h - 6, 12, 6);
    c.lineWidth = EDGE;
    c.strokeRect(0.5, 0.5, w - 1, h - 6);
  });
export const paintUnitSide = (w: number, h: number, seed: number) =>
  painted(w, h, 4, (c) => {
    zinc(c, { x: 0, y: 0, w, h: h - 5 }, seed, "#aab0c8", "#666b88");
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.strokeRect(8, 11, w - 16, h - 28);
    c.fillStyle = "#33314b";
    for (const x of [3, w - 13]) c.fillRect(x, h - 6, 10, 6);
    c.lineWidth = EDGE;
    c.strokeRect(0.5, 0.5, w - 1, h - 6);
  });
/** Its top, with the fan under a guard. */
export const paintUnitTop = (w: number, h: number, seed: number) =>
  painted(w, h, 5, (c) => {
    zinc(c, { x: 0, y: 0, w, h }, seed, "#dde2f0", "#a9aec6");
    const fans = w > h * 1.6 ? [w * 0.27, w * 0.73] : [w / 2],
      reach = Math.min(h * 0.4, w / fans.length / 2 - 6);
    for (const x of fans) {
      c.fillStyle = "#211f36";
      c.beginPath();
      c.arc(x, h / 2, reach, 0, 7);
      c.fill();
      for (let i = 0; i < 4; i++) {
        const a = seed + (i * Math.PI) / 2;
        c.fillStyle = i % 2 ? "#5a5f7e" : "#6d7393";
        c.beginPath();
        c.moveTo(x, h / 2);
        c.arc(x, h / 2, reach * 0.88, a, a + 0.85);
        c.closePath();
        c.fill();
      }
      c.strokeStyle = "rgba(214,220,240,.75)";
      c.lineWidth = 0.7;
      for (let k = 1; k <= 4; k++) {
        c.beginPath();
        c.arc(x, h / 2, (reach * k) / 4, 0, 7);
        c.stroke();
      }
      c.strokeStyle = INK;
      c.lineWidth = SEAM;
      c.beginPath();
      c.arc(x, h / 2, reach, 0, 7);
      c.stroke();
    }
    c.lineWidth = EDGE;
    c.strokeRect(0.5, 0.5, w - 1, h - 1);
  });

const railWide = (RAIL.x1 - RAIL.x0) * CM,
  railDeep = RAIL.wide * CM;
/** The power rail from above: striped lips, two copper bars between them. */
export const paintRail = () =>
  painted(railWide, railDeep, 6, (c) => {
    c.fillStyle = "#1d1c30";
    c.fillRect(0, 0, railWide, railDeep);
    for (const y of [7, 11.4]) {
      const g = c.createLinearGradient(0, y, 0, y + 1.9);
      g.addColorStop(0, "#ffcf9a");
      g.addColorStop(1, "#8d4a2a");
      c.fillStyle = g;
      c.fillRect(0, y, railWide, 1.9);
    }
    paintStripes(c, { x: 0, y: 0, w: railWide, h: 5.4 });
    paintStripes(c, { x: 0, y: railDeep - 5.4, w: railWide, h: 5.4 });
  });
function paintStripes(c: Pen, { x, y, w, h }: Area) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = "#26233a";
  c.fillRect(x, y, w, h);
  c.fillStyle = "#edbd36";
  for (let at = x - h; at < x + w; at += 14) {
    c.beginPath();
    c.moveTo(at, y + h);
    c.lineTo(at + 7, y + h);
    c.lineTo(at + 7 + h, y);
    c.lineTo(at + h, y);
    c.fill();
  }
  c.fillStyle = "rgba(255,255,255,.3)";
  c.fillRect(x, y, w, 0.8);
  c.restore();
}
/** Its front lip, 7 cm high. */
export const RAIL_TALL = 0.07;
export const paintRailFront = () =>
  painted(railWide, RAIL_TALL * CM, 6, (c) => {
    paintStripes(c, { x: 0, y: 0, w: railWide, h: RAIL_TALL * CM });
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.strokeRect(0, 0, railWide, RAIL_TALL * CM);
  });
/** The live current: only seen while the rail is. */
export const paintCurrent = () =>
  painted(railWide, railDeep, 5, (c) => {
    c.lineCap = "round";
    for (const [thick, color] of [
      [9, "rgba(60,190,255,.35)"],
      [4, "rgba(130,226,255,.7)"],
      [1.6, "#f4feff"],
    ] as const) {
      const r = rng(47);
      c.strokeStyle = color;
      c.lineWidth = thick;
      for (const y of [8, 12.4]) {
        c.beginPath();
        for (let x = 0; x <= railWide; x += 9) c.lineTo(x, y + (r() - 0.5) * 4);
        c.stroke();
      }
    }
  });
/** A box at each end with a red lamp on top: 26 wide, 26 tall. */
export const paintRailEnd = () =>
  painted(26, 26, 7, (c) => {
    zinc(c, { x: 1, y: 9, w: 24, h: 17 }, 49);
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.strokeRect(1, 9, 24, 17);
    for (const y of [15, 18, 21]) {
      c.fillStyle = "#2b2a42";
      c.fillRect(6, y, 14, 1.3);
    }
    c.fillStyle = "#e8443e";
    c.beginPath();
    c.arc(13, 9, 5.4, Math.PI, 0);
    c.fill();
    c.stroke();
    c.fillStyle = "rgba(255,240,235,.8)";
    c.beginPath();
    c.arc(11, 6.4, 1.2, 0, 7);
    c.fill();
  });

/** The washing: poles, a sagging line, sheets and socks on pegs. */
export const WASHING_AREA: Area = {
  ...{ x: 0, y: 0, w: (WASHING.x1 - WASHING.x0) * CM + 24 },
  h: WASHING.up * CM + 14,
};
export function paintWashing() {
  const { w, h } = WASHING_AREA,
    left = 12,
    right = w - 12,
    high = 14,
    line = (x: number) => {
      const k = (x - left) / (right - left);
      return high + 26 * k * (1 - k) * 2;
    };
  return painted(w, h, 5, (c) => {
    for (const x of [left, right]) {
      const g = c.createLinearGradient(x - 3.5, 0, x + 3.5, 0);
      g.addColorStop(0, "#b7b3cc");
      g.addColorStop(1, "#55516e");
      c.fillStyle = g;
      c.fillRect(x - 3, 5, 6, h - 5);
      c.strokeStyle = INK;
      c.lineWidth = SEAM;
      c.strokeRect(x - 3, 5, 6, h - 5);
      c.fillStyle = "#55516e";
      c.fillRect(x - 9, h - 5, 18, 5);
      c.strokeRect(x - 9, h - 5, 18, 5);
    }
    c.strokeStyle = "#e9e2ef";
    c.lineWidth = 1.2;
    c.beginPath();
    for (let x = left; x <= right; x += 6) c.lineTo(x, line(x));
    c.stroke();
    const cloth = (
      x: number,
      wide: number,
      long: number,
      color: string,
      seed: number,
    ) => {
      const foot = (k: number) =>
        line(x + wide * k) + long + Math.sin(k * 9 + seed) * 2.6;
      const outline = () => {
        c.beginPath();
        c.moveTo(x, line(x) - 1);
        for (let k = 0; k <= 1.001; k += 0.1)
          c.lineTo(x + wide * k, line(x + wide * k) - 1);
        c.quadraticCurveTo(
          x + wide + 2,
          line(x) + long * 0.5,
          x + wide - 1,
          foot(1),
        );
        for (let k = 1; k >= -0.001; k -= 0.05) c.lineTo(x + wide * k, foot(k));
        c.quadraticCurveTo(x + 2, line(x) + long * 0.5, x, line(x) - 1);
        c.closePath();
      };
      outline();
      c.fillStyle = color;
      c.fill();
      c.save();
      c.clip();
      // Wet cloth hangs in folds from its pegs.
      for (let k = 0.08; k < 1; k += 0.17) {
        const g = c.createLinearGradient(
          x + wide * k - 7,
          0,
          x + wide * k + 7,
          0,
        );
        g.addColorStop(0, "rgba(70,60,110,0)");
        g.addColorStop(0.6, "rgba(70,60,110,.26)");
        g.addColorStop(0.72, "rgba(255,255,255,.3)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g;
        c.fillRect(x + wide * k - 7, line(x) - 6, 14, long + 12);
      }
      shade(c, { x, y: line(x) + long - 9, w: wide, h: 16 }, 0.22, 5);
      c.restore();
      outline();
      c.strokeStyle = INK;
      c.lineWidth = EDGE * 0.8;
      c.stroke();
      for (const k of [0.07, 0.93]) {
        c.fillStyle = "#d59a54";
        c.fillRect(x + wide * k - 1.5, line(x + wide * k) - 6, 3, 10);
        c.strokeRect(x + wide * k - 1.5, line(x + wide * k) - 6, 3, 10);
      }
    };
    cloth(26, 34, 40, "#e6a5b4", 1);
    cloth(72, 96, 92, "#f2edf4", 2);
    cloth(182, 26, 34, "#8fc4d0", 3);
    cloth(218, 88, 84, "#ece3d6", 4);
  });
}

const cabTall = ELEVATOR.tall * CM;
/** One side of the elevator's cab: a metal frame round clear glass. */
export const paintGlass = (w: number, mullions: number) =>
  painted(w, cabTall, 5, (c) => {
    const h = cabTall;
    const glass = c.createLinearGradient(0, 0, w, h);
    glass.addColorStop(0, "rgba(186,240,255,.2)");
    glass.addColorStop(0.5, "rgba(140,210,240,.07)");
    glass.addColorStop(1, "rgba(186,240,255,.16)");
    c.fillStyle = glass;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,.13)";
    c.beginPath();
    c.moveTo(w * 0.16, 16);
    c.lineTo(w * 0.36, 16);
    c.lineTo(w * 0.13, h - 14);
    c.lineTo(0, h - 14);
    c.lineTo(0, h * 0.7);
    c.fill();
    const bar = (x: number, y: number, bw: number, bh: number) => {
      const g = c.createLinearGradient(
        x,
        y,
        bw > bh ? x : x + bw,
        bw > bh ? y + bh : y,
      );
      g.addColorStop(0, "#d3d8ea");
      g.addColorStop(1, "#747a98");
      c.fillStyle = g;
      c.fillRect(x, y, bw, bh);
      c.strokeStyle = INK;
      c.lineWidth = SEAM;
      c.strokeRect(x, y, bw, bh);
    };
    for (let i = 1; i <= mullions; i++)
      bar((w * i) / (mullions + 1) - 1.6, 12, 3.2, h - 22);
    bar(0, 0, w, 14);
    bar(0, h - 10, w, 10);
    bar(0, 0, 6, h);
    bar(w - 6, 0, 6, h);
  });
/** Its sliding doors are so thick, in units. */
export const PANE_THICK = 0.045;
/** Of a door's frame, in cm; the two uprights that meet in the middle are thin,
 *  so that shut doors hide little of a face behind them. */
const CAB_FRAME = { thick: 4, meets: 1.8 } as const;
/** One of its two sliding doors; its left edge is the one that meets the
 *  other's. */
const paintPane = (w: number) =>
  painted(w, cabTall - 24, 5, (c) => {
    const h = cabTall - 24;
    c.fillStyle = "rgba(170,232,250,.16)";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "rgba(255,255,255,.14)";
    c.beginPath();
    c.moveTo(w * 0.3, 0);
    c.lineTo(w * 0.62, 0);
    c.lineTo(w * 0.32, h);
    c.lineTo(0, h);
    c.fill();
    const { thick, meets } = CAB_FRAME;
    c.fillStyle = "#a4aac6";
    c.fillRect(0, 0, w, thick);
    c.fillRect(0, h - thick, w, thick);
    c.fillRect(0, 0, meets, h);
    c.fillRect(w - thick, 0, thick, h);
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.strokeRect(0.3, 0.3, w - 0.6, h - 0.6);
  });
/** An edge of it: the frame's own metal. */
const paintPaneEdge = (w: number, h: number) =>
  painted(w, h, 8, (c) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, "#dfe3f4");
    g.addColorStop(0.35, "#a4aac6");
    g.addColorStop(1, "#767c9c");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = INK;
    c.lineWidth = SEAM;
    c.strokeRect(0.2, 0.2, w - 0.4, h - 0.4);
  });
export function paintCabDoor(w: number, thick: number) {
  const pane = paintPane(w),
    edge = paintPaneEdge(thick, cabTall - 24);
  return {
    ...{ outer: pane, inner: pane, start: edge, end: edge },
    top: paintPaneEdge(w, thick),
  };
}
/** Its floor or ceiling plate. */
export const paintCabPlate = (w: number, h: number, shines: boolean) =>
  painted(w, h, 4, (c) => {
    zinc(c, { x: 0, y: 0, w, h }, 57, "#8b91ad", "#5d6280");
    if (shines) {
      c.fillStyle = "#f2feff";
      c.fillRect(w * 0.2, h * 0.3, w * 0.6, h * 0.4);
    }
    c.strokeStyle = INK;
    c.lineWidth = EDGE;
    c.strokeRect(0, 0, w, h);
  });
