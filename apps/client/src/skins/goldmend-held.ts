import { putInPaw } from "./arm-seat";
import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import { inMalletFrame, lanternSpot, poleInHand } from "./legend-details";
import type { Kit } from "./modern-designs";

/**
 * The pieces a champion holds, Goldmend's own (owner, 15 Dec: every piece
 * still copied from the base kit replaced, not re-made): its own held piece
 * is taken off (SkinArt.heldOff in goldmend-art.ts) and an angel's piece of
 * the set drawn where it was, in porcelain and gold, lit by the champion's
 * element. Each is marked `data-gm-held` with its name, for the tests.
 *
 *  - Tidefin: a gold crozier whose crook is a porcelain wave curling round
 *    a lit drop of water (the font), on the stick it holds in every view.
 *  - Astrabun: a crescent-moon scepter, a porcelain crescent cradling an
 *    orb of its psychic light (the moon herald).
 *  - Duskveil: a porcelain censer on gold chains, swung from its tail, its
 *    shadow light in the pierced stars and a veil of smoke rising (the
 *    night watch).
 *  - Pyranda: a porcelain heart rimmed in gold, its fire glowing inside,
 *    rays of its light above (the votive's heart), in its paw from the front.
 */
type Held = (k: Kit, light: string, hot: string) => void;

const IVORY = "#f1e6c8";
const f = r1;

/** A held piece marked with its name (data-gm-held), for the tests. */
const named = (name: string, svg: string) =>
  `<g data-gm-held="${name}">${svg}</g>`;

/** A drop of the element's light: point up, round below, a white-hot glint. */
function lightDrop(
  k: Kit,
  x: number,
  y: number,
  r: number,
  light: string,
  hot: string,
) {
  const d = `M${f(x)} ${f(y - r * 1.6)}Q${f(x + r * 1.2)} ${f(y - r * 0.2)} ${f(x + r)} ${f(y + r * 0.35)}Q${f(x + r * 0.7)} ${f(y + r)} ${f(x)} ${f(y + r)}Q${f(x - r * 0.7)} ${f(y + r)} ${f(x - r)} ${f(y + r * 0.35)}Q${f(x - r * 1.2)} ${f(y - r * 0.2)} ${f(x)} ${f(y - r * 1.6)}Z`;
  return k.lume(
    "pulse",
    k.path(d, light, GLAZE.giltDark, 0.6) +
      k.circle(x - r * 0.35, y, r * 0.3, hot, "none", 0),
    1,
    light,
  );
}

/**
 * Tidefin's wave crozier: a gold staff in its paw (poleInHand, every view,
 * clear of its gills) whose crook is a porcelain wave curling over a lit
 * drop of water, a gold knop where the crook meets the staff.
 */
const waveCrozier: Held = (k, light, hot) =>
  poleInHand(
    k,
    "wave-crozier",
    (topX, topY) => {
      const redesigned = !!redesignOf(k.id);
      // A redesigned one's staff ends in the knop.
      const [x, y] = redesigned ? [topX + 4, topY - 7] : [topX, topY];
      // An open crook rising from the staff and curling over like a
      // breaking wave, foam claws on its crest, the drop under its arch.
      const curl = `M${x - 4} ${y + 8}L${x - 4} ${y - 1}C${x - 4} ${y - 11} ${x + 9} ${y - 12} ${x + 9} ${y - 3}C${x + 9} ${y + 1} ${x + 6} ${y + 3} ${x + 4} ${y + 1}`;
      const claw = (cx: number, cy: number, dx: number, dy: number) =>
        `M${f(cx - dy * 0.5)} ${f(cy + dx * 0.5)}L${f(cx + dx)} ${f(cy + dy)}L${f(cx + dy * 0.5)} ${f(cy - dx * 0.5)}Z`;
      const claws = [
        claw(x + 7, y - 9.5, 4, -3),
        claw(x + 10, y - 5, 4.5, 0.5),
        claw(x + 2, y - 11, 2.5, -4),
      ].join("");
      const crook =
        k.path(claws, GLAZE.white, k.ink, 0.8) +
        k.line(curl, k.ink, 5.6) +
        k.line(curl, GLAZE.white, 3.8) +
        k.line(
          `M${x - 2.6} ${y - 2}C${x - 2.6} ${y - 8} ${x + 5} ${y - 10} ${x + 7.4} ${y - 4}`,
          GLAZE.gilt,
          1.1,
        ) +
        lightDrop(k, x + 2.5, y - 2, 2.8, light, hot) +
        k.circle(x - 4, y + 7, 2.3, GLAZE.gilt, k.ink, 0.7);
      // On a redesigned body the right view is the left one turned round, and
      // the back is the front: the crook stays open to the outside.
      return named(
        "wave-crozier",
        redesigned && (k.side > 0 || k.back)
          ? `<g transform="matrix(-1 0 0 1 ${2 * topX} 0)">${crook}</g>`
          : crook,
      );
    },
    GLAZE.white,
    (d) => k.line(d, k.ink, 3.8) + k.line(d, GLAZE.gilt, 2.2),
  );

/**
 * Pyranda's mended heart (front; its paw is hidden from the side and
 * behind): porcelain rimmed in gold, a drop of its fire glowing inside,
 * three rays of its light above. No flame: its Stage II candle has one.
 */
const mendedHeart: Held = (k, light, hot) => {
  putInPaw(k, (x, y) => {
    const cy = y + 2;
    const heart = `M${x} ${cy + 9}C${x - 6} ${cy + 4} ${x - 10} ${cy} ${x - 9} ${cy - 4}C${x - 8} ${cy - 9} ${x - 2} ${cy - 9} ${x} ${cy - 5}C${x + 2} ${cy - 9} ${x + 8} ${cy - 9} ${x + 9} ${cy - 4}C${x + 10} ${cy} ${x + 6} ${cy + 4} ${x} ${cy + 9}Z`;
    const rays = [-1, 0, 1]
      .map(
        (s) =>
          `M${x + s * 6} ${cy - (s ? 9 : 6)}L${x + s * 9} ${cy - (s ? 13 : 11)}`,
      )
      .join("");
    return named(
      "mended-heart",
      k.lume("pulse", k.line(rays, light, 2.6), 3, light) +
        k.line(rays, GLAZE.gilt, 1.3) +
        // A wide ink edge with a gold rim down its middle: ink shows both sides.
        k.path(heart, GLAZE.white, k.ink, 2.4) +
        k.path(
          `M${x - 6} ${cy - 5}Q${x - 6} ${cy - 1} ${x - 2} ${cy + 3}`,
          "none",
          "#ffffff",
          1.2,
        ) +
        k.path(heart, "none", GLAZE.gilt, 1) +
        lightDrop(k, x, cy + 1.5, 3.2, light, hot),
    );
  });
};

/**
 * Duskveil's censer, swung from its tail where its lantern hung
 * (lanternSpot): gold chains from a ring to a porcelain bowl with a gold
 * rim and star, a domed lid pierced where its shadow light glows through,
 * a veil of smoke curling up from it.
 */
const veilCenser: Held = (k, light, hot) => {
  const { x, y } = lanternSpot(k);
  /** A gold chain of round links from the ring down to (ex, ey). */
  const chain = (ex: number, ey: number) => {
    const n = 5;
    return Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return k.circle(
        f(x + (ex - x) * t),
        f(y - 19 + (ey - y + 19) * t),
        1,
        GLAZE.gilt,
        GLAZE.giltDark,
        0.5,
      );
    }).join("");
  };
  const star = (sx: number, sy: number, r: number) =>
    `M${sx} ${sy - r}L${sx + r * 0.35} ${sy - r * 0.35}L${sx + r} ${sy}L${sx + r * 0.35} ${sy + r * 0.35}L${sx} ${sy + r}L${sx - r * 0.35} ${sy + r * 0.35}L${sx - r} ${sy}L${sx - r * 0.35} ${sy - r * 0.35}Z`;
  const holes: [number, number][] = [
    [x - 4.5, y - 3.5],
    [x, y - 5.5],
    [x + 4.5, y - 3.5],
  ];
  const smoke = `M${x - 4.5} ${y - 6}C${x - 9} ${y - 10} ${x - 3} ${y - 14} ${x - 7} ${y - 19}M${x + 4.5} ${y - 6}C${x + 9} ${y - 10} ${x + 4} ${y - 13} ${x + 9} ${y - 18}`;
  k.put(
    "tail",
    named(
      "veil-censer",
      k.circle(x, y - 20, 2.2, "none", GLAZE.gilt, 1.2) +
        chain(x - 10, y - 1) +
        chain(x + 10, y - 1) +
        k.lume("pulse", k.line(smoke, light, 1.4), 3, light) +
        // The bowl with a gold star on it, its foot, the rim, then the lid.
        k.path(
          `M${x - 10} ${y + 1}Q${x - 10} ${y + 11} ${x} ${y + 11}Q${x + 10} ${y + 11} ${x + 10} ${y + 1}Z`,
          GLAZE.white,
          k.ink,
          1,
        ) +
        k.path(star(x, y + 6, 3.2), GLAZE.gilt, k.ink, 0.5) +
        k.path(
          `M${x - 4} ${y + 11}H${x + 4}L${x + 3} ${y + 14}H${x - 3}Z`,
          GLAZE.gilt,
          k.ink,
          0.8,
        ) +
        k.path(
          `M${x - 11} ${y - 1}H${x + 11}V${y + 2}H${x - 11}Z`,
          GLAZE.gilt,
          k.ink,
          0.8,
        ) +
        k.path(
          `M${x - 9} ${y - 1}Q${x - 9} ${y - 9} ${x} ${y - 10}Q${x + 9} ${y - 9} ${x + 9} ${y - 1}Z`,
          IVORY,
          k.ink,
          0.9,
        ) +
        // Pierced openings, its shadow light glowing through.
        holes
          .map(([hx, hy]) => k.circle(hx, hy, 1.6, k.ink, "none", 0))
          .join("") +
        k.lume(
          "pulse",
          holes
            .map(([hx, hy]) => k.circle(hx, hy, 1, light, "none", 0))
            .join("") + k.circle(x, y - 5.5, 0.5, hot, "none", 0),
          2,
          light,
        ) +
        k.circle(x, y - 11, 1.8, GLAZE.gilt, k.ink, 0.6) +
        chain(x, y - 12),
    ),
  );
};

/**
 * Astrabun's crescent scepter, held where its mallet was (inMalletFrame):
 * a porcelain staff with gold bands, a gold knop, and a porcelain crescent
 * moon cradling an orb of its psychic light, a gold star above. Beside the
 * wider redesigned head it is held shorter and leaning out, orb and star
 * clear of the cheek, and in front of the chin in profile.
 */
const crescentScepter: Held = (k, light, hot) =>
  k.put(
    "armR",
    named(
      "crescent-scepter",
      inMalletFrame(k, (x) => {
        const beside = redesignOf(k.id),
          hx = x + 7,
          hy = beside ? 104 : 92;
        // A crescent opening upward: a deep arc below, a shallow one inside it.
        const moon = `M${hx - 18} ${hy - 6}A18 18 0 0 0 ${hx + 18} ${hy - 6}A24 24 0 0 1 ${hx - 18} ${hy - 6}Z`;
        const staff = `M${x} 155L${x + 6} ${hy + 11}`;
        const scepter =
          k.line(staff, k.ink, 5.4) +
          k.line(staff, GLAZE.white, 3.6) +
          (beside ? [138, 124] : [130, 114])
            .map((y) =>
              k.line(`M${x + (155 - y) * 0.13 - 3} ${y}h6.5`, GLAZE.gilt, 2.6),
            )
            .join("") +
          k.circle(x + 6, hy + 12, 3.2, GLAZE.gilt, k.ink, 0.8) +
          k.lume(
            "pulse",
            k.circle(hx, hy - 9.5, 7.5, light, GLAZE.giltDark, 0.7),
            2,
            light,
          ) +
          k.circle(hx - 2.5, hy - 12, 2, hot, "none", 0) +
          k.path(moon, GLAZE.white, k.ink, 1) +
          k.path(
            `M${hx + 16.5} ${hy - 4.5}A24 24 0 0 1 ${hx - 16.5} ${hy - 4.5}`,
            "none",
            GLAZE.gilt,
            1.2,
          ) +
          k.path(
            `M${hx} ${hy - 29}L${hx + 1.8} ${hy - 24.8}L${hx + 6} ${hy - 23}L${hx + 1.8} ${hy - 21.2}L${hx} ${hy - 17}L${hx - 1.8} ${hy - 21.2}L${hx - 6} ${hy - 23}L${hx - 1.8} ${hy - 24.8}Z`,
            GLAZE.gilt,
            k.ink,
            0.6,
          );
        return beside
          ? `<g transform="rotate(${k.side ? -9 : 16} ${x} 155)">${scepter}</g>`
          : scepter;
      }),
    ),
    // A redesigned paw closes over the staff.
    !!redesignOf(k.id),
  );

const HELD: Partial<Record<CharacterId, Held>> = {
  tidefin: waveCrozier,
  pyranda: mendedHeart,
  duskveil: veilCenser,
  astrabun: crescentScepter,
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
