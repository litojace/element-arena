import type { CharacterId } from "@arena/shared";
import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import {
  CHESTNUT,
  bladeLine,
  inMalletFrame,
  lanternSpot,
} from "./legend-details";
import type { Kit } from "./modern-designs";

/**
 * The pieces a champion holds, re-made for the Goldmend set (pass 2 of
 * docs/goldmend/PROPOSAL.md: a replaced part is a new design, never the old
 * outline repainted). Its own held piece is taken off (SkinArt.heldOff in
 * goldmend-art.ts) and one of these drawn where it was, in porcelain and
 * gold, lit by the champion's element: Tidefin's fin-blade becomes a
 * feather blade, Pyranda's chestnut a gold chestnut with a flame of light, Duskveil's lantern a porcelain lantern lit within, Astrabun's mochi
 * mallet an ivory mallet bound in gold.
 */
type Held = (k: Kit, light: string, hot: string) => void;

const IVORY = "#f1e6c8";
const f = r1;

/** A gold-mended crack of the element's light, between two points. */
function crack(k: Kit, pts: [number, number][], light: string, hot: string) {
  const d = `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}`;
  return k.lume("pulse", k.line(d, light, 2.4), 2, light) + k.line(d, hot, 0.8);
}

/** Tidefin's fin-blade as a long porcelain feather on a gold guard (front and profile). */
const featherBlade: Held = (k, light, hot) => {
  if (k.back) return;
  const { hx, hy, tx, ty } = bladeLine(k);
  const len = Math.hypot(tx - hx, ty - hy),
    ux = (tx - hx) / len,
    uy = (ty - hy) / len,
    nx = -uy,
    ny = ux;
  const at = (along: number, across: number): [number, number] => [
    hx + ux * along + nx * across,
    hy + uy * along + ny * across,
  ];
  const P = (along: number, across: number) =>
    at(along, across).map(f).join(" ");
  const g = 9; // the guard, this far up from the paw
  const blade = `M${P(g, -3)}C${P(g + len * 0.3, -8)} ${P(len * 0.9, -6)} ${P(len + 4, 0)}C${P(len * 0.9, 5)} ${P(g + len * 0.3, 7)} ${P(g, 3)}Z`;
  const quill = `M${P(g + 2, 0)}L${P(len - 2, 0)}`;
  const edge = `M${P(g + len * 0.35, -7)}C${P(len * 0.8, -6.5)} ${P(len, -3)} ${P(len + 4, 0)}`;
  k.put(
    "armR",
    k.line(`M${P(-1, 0)}L${P(g, 0)}`, k.ink, 4.4) +
      k.line(`M${P(-1, 0)}L${P(g, 0)}`, IVORY, 2.6) +
      k.path(blade, GLAZE.white, k.ink, 1) +
      k.line(edge, GLAZE.gilt, 1.4) +
      k.line(quill, GLAZE.giltDark, 1) +
      crack(
        k,
        [at(len * 0.45, -4), at(len * 0.55, 1), at(len * 0.65, -2)],
        light,
        hot,
      ) +
      k.path(
        `M${P(g, -7)}L${P(g + 2, 0)}L${P(g, 7)}L${P(g - 2, 0)}Z`,
        GLAZE.gilt,
        k.ink,
        0.9,
      ) +
      k.circle(...at(-2, 0), 2.4, GLAZE.gilt, k.ink, 0.8),
  );
};

/** Pyranda's chestnut in gold, a porcelain cap, a flame of its light on top (front). */
const porcelainChestnut: Held = (k, light, hot) => {
  if (k.back || k.side) return;
  const { x, y } = CHESTNUT;
  k.put(
    "armR",
    k.path(
      `M${x - 9} ${y + 5}Q${x - 9} ${y - 7} ${x} ${y - 9}Q${x + 9} ${y - 7} ${x + 9} ${y + 3}Q${x + 7} ${y + 11} ${x} ${y + 11}Q${x - 7} ${y + 11} ${x - 9} ${y + 5}Z`,
      "#c9a24e",
      k.ink,
      1,
    ) +
      k.path(
        `M${x - 8} ${y - 3}Q${x} ${y - 12} ${x + 8} ${y - 3}Q${x} ${y - 6} ${x - 8} ${y - 3}Z`,
        GLAZE.white,
        k.ink,
        0.8,
      ) +
      crack(
        k,
        [
          [x - 3, y - 2],
          [x + 1, y + 3],
          [x - 1, y + 8],
        ],
        light,
        hot,
      ) +
      k.lume(
        "pulse",
        k.path(
          `M${x} ${y - 22}Q${x + 5} ${y - 15} ${x + 3} ${y - 10}Q${x} ${y - 8} ${x - 3} ${y - 10}Q${x - 5} ${y - 15} ${x} ${y - 22}Z`,
          light,
          "none",
          0,
        ) + k.circle(x, y - 13, 1.8, hot, "none", 0),
        1,
        light,
      ),
  );
};

/** Duskveil's lantern in porcelain: a gold cap and frame, its light inside. */
const porcelainLantern: Held = (k, light, hot) => {
  const { x, y } = lanternSpot(k);
  k.put(
    "tail",
    k.path(
      `M${x - 9} ${y - 9}Q${x} ${y - 21} ${x + 9} ${y - 9}Z`,
      GLAZE.gilt,
      k.ink,
      0.9,
    ) +
      k.circle(x, y - 19, 2.2, GLAZE.gilt, k.ink, 0.7) +
      k.path(
        `M${x - 8} ${y - 9}H${x + 8}L${x + 6} ${y + 10}H${x - 6}Z`,
        GLAZE.white,
        k.ink,
        1,
      ) +
      k.lume(
        "pulse",
        k.path(
          `M${x} ${y - 5}Q${x + 4} ${y} ${x + 2} ${y + 4}Q${x} ${y + 6} ${x - 2} ${y + 4}Q${x - 4} ${y} ${x} ${y - 5}Z`,
          light,
          "none",
          0,
        ) + k.circle(x, y + 2, 1.4, hot, "none", 0),
        2,
        light,
      ) +
      k.line(
        `M${x - 7} ${y - 9}L${x - 5} ${y + 10}M${x + 7} ${y - 9}L${x + 5} ${y + 10}`,
        GLAZE.gilt,
        1.4,
      ) +
      k.path(
        `M${x - 6} ${y + 10}H${x + 6}L${x + 3} ${y + 14}H${x - 3}Z`,
        GLAZE.gilt,
        k.ink,
        0.8,
      ),
  );
};

/** Astrabun's mochi mallet in ivory bound with gold: gold bands on the handle, gold rims on the head. */
const goldMallet: Held = (k, light, hot) =>
  k.put(
    "armR",
    inMalletFrame(k, (x) => {
      const hx = x + 7,
        hy = 90;
      const head = `M${hx - 17} ${hy - 14}Q${hx} ${hy - 19} ${hx + 17} ${hy - 14}V${hy + 14}Q${hx} ${hy + 19} ${hx - 17} ${hy + 14}Z`;
      const rim = (dx: number) =>
        k.path(
          `M${hx + dx - 3} ${hy - 15}H${hx + dx + 3}V${hy + 15}H${hx + dx - 3}Z`,
          GLAZE.gilt,
          k.ink,
          0.8,
        );
      return (
        k.line(`M${x} 155L${x + 6} ${hy + 12}`, k.ink, 5.4) +
        k.line(`M${x} 155L${x + 6} ${hy + 12}`, GLAZE.white, 3.6) +
        [128, 112]
          .map((y) =>
            k.line(`M${x + (155 - y) * 0.1 - 3} ${y}h6.5`, GLAZE.gilt, 2.6),
          )
          .join("") +
        k.path(head, IVORY, k.ink, 1) +
        rim(-14) +
        rim(14) +
        crack(
          k,
          [
            [hx - 4, hy - 12],
            [hx + 2, hy - 2],
            [hx - 2, hy + 10],
          ],
          light,
          hot,
        )
      );
    }),
  );

const HELD: Partial<Record<CharacterId, Held>> = {
  tidefin: featherBlade,
  pyranda: porcelainChestnut,
  duskveil: porcelainLantern,
  astrabun: goldMallet,
};

/** Champions whose held piece a Goldmend re-makes (SkinArt.heldOff). */
export const holdsGoldmend = (id: CharacterId) => id in HELD;

/** Draw a Goldmend champion's re-made held piece, if it holds one (marked `data-goldmend-held`). */
export function goldmendHeld(
  id: CharacterId,
  k: Kit,
  light: string,
  hot: string,
) {
  const held = HELD[id];
  if (!held) return;
  const marked: Kit = {
    ...k,
    put: (part, svg, under) =>
      k.put(part, `<g data-goldmend-held="${id}">${svg}</g>`, under),
  };
  held(marked, light, hot);
}
