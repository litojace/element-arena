import { mixHex } from "../../../champion-markings";
import {
  airLight,
  dot,
  flat,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * The Mid-Autumn star lantern (đèn ông sao): two stars of split bamboo bent
 * apart by short struts so that it is puffed, colored cellophane over them, a
 * bamboo hoop round the tips wrapped in cut-paper fringe, and a candle inside
 * whose light comes through the middle. Its frame is five straight sticks, so
 * they cross in a pentagon that shows through the cellophane.
 */
export interface LanternPlace {
  x: number;
  y: number;
  /** From the middle to a tip. */
  r: number;
  /** How wide it is seen: 1 facing the viewer, less when it is turned. */
  facing?: number;
  /** How far it leans (degrees). */
  lean?: number;
  /** Painted for a fight (TailorView): the star, its hoop and its light. */
  small?: boolean;
}
const RED = "#ef3329",
  GOLD = "#ffc928",
  GREEN = "#1fa35c",
  BAMBOO = "#e9b45c",
  BAMBOO_DARK = "#7c4a1c",
  CANDLE = "#fff3c0";
const TIPS = [0, 1, 2, 3, 4];
const ring = (step: number, reach: number, facing: number): Pt => {
  const a = (step * Math.PI) / 5 - Math.PI / 2;
  return [
    +(Math.cos(a) * reach * facing).toFixed(2),
    +(Math.sin(a) * reach).toFixed(2),
  ];
};
const at = ([x, y]: Pt) => `${x} ${y}`;
/** The inner corner of a true five-stick star. */
const WAIST = 0.44;

/** Cut-paper fringe all round the hoop, in two colors by turns. */
const fringe = (r: number, facing: number) => {
  const count = 26;
  const cuts = (odd: number) =>
    Array.from({ length: count / 2 }, (_, i) => {
      const spot = (turn: number, reach: number): Pt => {
        const a = ((i * 2 + odd + turn) * 2 * Math.PI) / count;
        return [
          +(Math.cos(a) * reach * facing).toFixed(2),
          +(Math.sin(a) * reach).toFixed(2),
        ];
      };
      return `M${at(spot(-0.5, r))}L${at(spot(-0.34, r * 1.17))}L${at(spot(0.34, r * 1.17))}L${at(spot(0.5, r))}Z`;
    }).join("");
  return (
    path(cuts(0), GOLD, ' stroke-width="1.1"') +
    path(cuts(1), GREEN, ' stroke-width="1.1"')
  );
};

/** A paper tassel under a tip: a bead, a head and its cut strands. */
const tassel = (x: number, y: number, long: number, color: string) =>
  line(`M${x} ${y}v${long * 0.3}`, BAMBOO_DARK, 1.2) +
  path(
    `M${x - 2.6} ${y + long * 0.3}h5.2l1.8 ${long * 0.7}q-4.4 1.8 -8.8 0Z`,
    color,
    ' stroke-width="1.3"',
  ) +
  line(
    `M${x - 1.4} ${y + long * 0.5}l-.7 ${long * 0.42}M${x + 1.4} ${y + long * 0.5}l.7 ${long * 0.42}`,
    mixHex(color, "#3a0d10", 0.55),
    0.9,
    0.7,
  ) +
  dot(x, y + long * 0.3, 2.7, 1.9, GOLD);

/** The light round it. */
const air = (k: Kit, name: string, r: number) =>
  airLight(
    0,
    0,
    +(r * 1.28).toFixed(1),
    k.radial(
      `${name}air`,
      [0, 0, r * 1.28],
      [
        [0.3, "#ffd36a", 0.55],
        [0.7, "#ffb84a", 0.2],
        [1, "#ffb84a", 0],
      ],
    ),
  );
type Lantern = Required<Pick<LanternPlace, "r" | "facing">>;

/** A fat red star with a burning middle in one gold hoop: read at 20 pixels. */
function boldLantern(k: Kit, name: string, { r, facing }: Lantern) {
  const star = (reach: number, waist: number) =>
    `M${TIPS.map((i) => `${at(ring(i * 2, reach, facing))}L${at(ring(i * 2 + 1, waist, facing))}`).join("L")}Z`;
  const hoop = (color: string, width: number) =>
    `<ellipse rx="${+(r * facing).toFixed(1)}" ry="${+r.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  const [left, right] = [ring(6, r, facing), ring(4, r, facing)];
  const strands = [left, right]
    .map(([x, y]) => `M${x} ${(y * 1.1).toFixed(1)}v${(r * 0.4).toFixed(1)}`)
    .join("");
  return (
    air(k, name, r) +
    line(strands, BAMBOO_DARK, 7) +
    line(strands, RED, 4) +
    hoop(BAMBOO_DARK, 7.4) +
    hoop(GOLD, 4) +
    lit(
      path(star(r * 0.96, r * 0.5), RED, ' stroke-width="2.4"') +
        flat(star(r * 0.56, r * 0.32), "#ffe27a"),
      "#ffd36a",
    ) +
    dot(0, 0, r * 0.17 * facing, r * 0.2, "#ffffff")
  );
}

export function starLantern(k: Kit, name: string, place: LanternPlace) {
  const { x, y, r, facing = 1, lean = 0, small } = place;
  const art = (small ? boldLantern : wholeLantern)(k, name, { r, facing });
  return `<g transform="translate(${x} ${y})${lean ? ` rotate(${lean})` : ""}">${art}</g>`;
}
function wholeLantern(k: Kit, name: string, { r, facing }: Lantern) {
  const tip = (i: number) => ring(i * 2, r, facing),
    waist = (i: number) => ring(i * 2 + 1, r * WAIST, facing);
  const outline = `M${TIPS.map((i) => `${at(tip(i))}L${at(waist(i))}`).join("L")}Z`;
  // Each point is a ridge between two facets: one to the light, one away.
  const facets = TIPS.map((i) => {
    const before = waist((i + 4) % 5),
      after = waist(i),
      top = tip(i);
    const lit = (corner: Pt) => corner[0] + corner[1] * 1.3;
    const [bright, dim] =
      lit(before) < lit(after) ? [before, after] : [after, before];
    return (
      flat(`M0 0L${at(top)}L${at(dim)}Z`, "#8d0f22", 0.6) +
      flat(`M0 0L${at(top)}L${at(bright)}Z`, "#ff8a5c", 0.34)
    );
  }).join("");
  const sticks = TIPS.map((i) => `M${at(tip(i))}L${at(tip((i + 2) % 5))}`).join(
    "",
  );
  const glow = k.radial(
    `${name}glow`,
    [0, 0, r * 0.95],
    [
      [0, "#fffbe0", 1],
      [0.2, "#ffe88a", 0.95],
      [0.5, "#ffb02e", 0.62],
      [1, "#ff5a2a", 0],
    ],
  );
  const flame = r * 0.17;
  const [lowLeft, lowRight] = [tip(3), tip(2)];
  return (
    air(k, name, r) +
    tassel(lowLeft[0], lowLeft[1] * 1.12, r * 0.5, RED) +
    tassel(lowRight[0], lowRight[1] * 1.12, r * 0.5, RED) +
    fringe(r * 1.01, facing) +
    `<ellipse rx="${+(r * facing).toFixed(1)}" ry="${r}" fill="none" stroke="${BAMBOO_DARK}" stroke-width="3.6"/>` +
    `<ellipse rx="${+(r * facing).toFixed(1)}" ry="${r}" fill="none" stroke="${BAMBOO}" stroke-width="1.7"/>` +
    // The whole star shines, so its halo falls past its points.
    lit(
      k.form(outline, RED, facets + `<g>${flat(outline, glow)}</g>`) +
        flat(
          `M${TIPS.map((i) => at(waist(i))).join("L")}Z`,
          k.radial(
            `${name}heart`,
            [0, 1, r * 0.46],
            [
              [0, "#ffffff"],
              [0.4, "#fff0a0"],
              [1, "#ffc233"],
            ],
          ),
        ),
      "#ffd36a",
    ) +
    line(sticks, BAMBOO_DARK, 1.9, 0.55) +
    line(sticks, BAMBOO, 0.9, 0.95) +
    // The candle on its wire, seen through the middle.
    flat(
      `M${-flame * 0.55} ${flame * 0.7}H${flame * 0.55}V${flame * 2}H${-flame * 0.55}Z`,
      "#e2483a",
      0.8,
    ) +
    flat(
      `M0 ${-flame * 1.5}Q${flame * 1.1} ${flame * 0.1} 0 ${flame * 0.75}Q${-flame * 1.1} ${flame * 0.1} 0 ${-flame * 1.5}Z`,
      "#ff8a1c",
    ) +
    dot(0, 0, flame * 0.32, flame * 0.6, CANDLE) +
    // Cellophane catches the sky in hard little streaks.
    line(
      TIPS.slice(0, 1)
        .concat(4)
        .map((i) => {
          const [tx, ty] = tip(i),
            [wx, wy] = waist((i + 4) % 5);
          const on = (t: number) =>
            `${(tx + (wx - tx) * t + r * 0.05).toFixed(1)} ${(ty + (wy - ty) * t + r * 0.05).toFixed(1)}`;
          return `M${on(0.3)}L${on(0.72)}`;
        })
        .join(""),
      "#ffffff",
      1.7,
      0.85,
    ) +
    TIPS.map((i) => dot(...tip(i), 1.9, 1.9, GOLD)).join("")
  );
}

/** The bamboo rod it is carried on, jointed, from one end to the other. */
export const bambooRod = (from: Pt, to: Pt, width = 4) => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]],
    long = Math.hypot(dx, dy);
  const joints = Math.max(2, Math.round(long / 15));
  const across = Array.from({ length: joints }, (_, i) => {
    const t = (i + 0.6) / joints,
      [px, py] = [from[0] + dx * t, from[1] + dy * t],
      [nx, ny] = [(-dy / long) * width * 0.62, (dx / long) * width * 0.62];
    return `M${(px + nx).toFixed(1)} ${(py + ny).toFixed(1)}L${(px - nx).toFixed(1)} ${(py - ny).toFixed(1)}`;
  }).join("");
  const rod = smooth([from, to], false);
  return (
    line(rod, BAMBOO_DARK, width + 2.6) +
    line(rod, BAMBOO, width) +
    line(rod, "#fff0b8", width * 0.3, 0.8) +
    line(across, BAMBOO_DARK, 1.3)
  );
};
