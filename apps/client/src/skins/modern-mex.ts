import { redesignOf } from "../champion-redesign/registry";
import { putInPaw } from "./arm-seat";
import { strappedAcross } from "./carry-strap";
import { backLoop } from "./pole-loop";
import { capeInProfile } from "./hero-cape";
import { pastNewHead } from "./head-stretch";
import { turnedRound, turnOver } from "./one-side";
import type { CharacterId } from "@arena/shared";
import {
  DESIGNS,
  backUnder,
  onPole,
  torso,
  type Design,
  type Kit,
} from "./modern-designs";
import { lanternSpot, malletHead } from "./legend-details";
import { fullHeadwear, type FullHeadwear } from "./full-headwear";
import {
  hatOn,
  headSpan,
  onWrapBand,
  skullTop,
  wrapBand,
  wrapBandLine,
} from "./head-fit";

/**
 * Alma Mexicana (Legendary): Mexican heritage. Every figure wears clothes
 * of its own story (a charro suit, an embroidered huipil blouse, a
 * folklórico skirt, a lucha libre cape, a baker's apron...) with bright
 * embroidery, papel picado, marigolds (cempasúchil) and Talavera blue,
 * headwear of its trade and a prop of its story. Gold edges every garment
 * (the Legendary trim in modern-fashion.ts) and a gold-and-marigold
 * medallion closes the collar. Nothing covers the eyes
 * (costume-fit.spec.ts): the luchador's mask is a half mask above them.
 * No flags, eagle-and-serpent emblem, religious images or written words,
 * and no sleepy-sombrero caricature: every figure is busy at its craft.
 */
const GOLD = "#f2c14e",
  GOLD_D = "#b8823a",
  PINK = "#ff3a8a",
  MARIGOLD = "#ff9a1a",
  TEAL = "#1ab0a8",
  TALAVERA = "#1f4fb8",
  RED = "#d8323a",
  GREEN = "#2a9a4a",
  WHITE = "#f7f4ee",
  BLACK = "#24222c",
  WOOD = "#a8743a",
  WOOD_D = "#6e4520";
const FIESTA = [PINK, MARIGOLD, TEAL, "#8a3ad8", GREEN, RED];

const f = (v: number) => +v.toFixed(1);
const cx = (k: Kit) => k.C + k.side * 3;
/**
 * A wrestler's hood on a redesigned head, laced up the back, flames rising
 * from its edge in front.
 */
function wrestlerHood(k: Kit, on: FullHeadwear) {
  const tongues = k.side ? 5 : 8,
    [from, to] = k.side ? [-0.1, 0.96] : [-0.94, 0.94];
  const u = (i: number) => from + ((to - from) * i) / tongues;
  const flames = Array.from({ length: tongues }, (_, i) => {
    const tip = on.at(u(i + 0.5), i % 2 ? 0.42 : 0.28);
    return `L${tip.join(" ")}L${on.at(u(i + 1), 0.03).join(" ")}`;
  }).join("");
  const seam = `M${on.at(0, 0.03).join(" ")}L${on.at(0, 0.97).join(" ")}`;
  const laces = [0.12, 0.26, 0.4, 0.54]
    .map((v) => {
      const [x, y] = on.at(0, v);
      return `M${x - 5} ${y - 3}L${x + 5} ${y + 3}M${x + 5} ${y - 3}L${x - 5} ${y + 3}`;
    })
    .join("");
  return on.wrap(
    k.path(on.outline, "#d83a8a", k.ink, 0.8) +
      k.line(k.side ? on.round(0.95, -0.7, 0.8) : seam, GOLD, 1.4) +
      k.line(on.round(0.02, -0.98, 0.98), GOLD, 1.6) +
      (k.back
        ? k.line(laces, "#fff3d6", 1.4)
        : k.lume(
            "pulse",
            k.path(
              `M${on.at(from, 0.03).join(" ")}${flames}Z`,
              MARIGOLD,
              k.ink,
              0.6,
            ),
            0,
            "#ffc04a",
          )),
  );
}
const hx = (k: Kit) => k.hx + k.side * 2;
const glint = (
  k: Kit,
  x: number,
  y: number,
  r: number,
  i: number,
  c = "#ffffff",
) => k.lume("twinkle", k.path(k.star(x, y, r, 4, 0.3), c, "none", 0), i, c);

// ---- Cloth pieces.
/** Embroidered flowers in a band (as on a huipil or a charro jacket). */
function flowers(k: Kit, y: number, n: number, x0 = k.L + 4, x1 = k.R - 4) {
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + (i + 0.5) * ((x1 - x0) / n),
      c = FIESTA[i % FIESTA.length];
    return (
      [0, 1, 2, 3, 4]
        .map((j) => {
          const a = (j / 5) * Math.PI * 2;
          return k.circle(
            x + Math.cos(a) * 2,
            y + Math.sin(a) * 2,
            1.5,
            c,
            k.ink,
            0.25,
          );
        })
        .join("") + k.circle(x, y, 0.9, GOLD, "none", 0)
    );
  }).join("");
}
/** A marigold (cempasúchil): a ruffled orange ball of petals. */
const marigold = (k: Kit, x: number, y: number, r: number) =>
  k.path(k.star(x, y, r, 10, 0.75), MARIGOLD, "#c85a10", 0.5) +
  k.circle(x, y, r * 0.55, "#ffc04a", "none", 0);
/** A string of papel picado flags: cut paper in fiesta colours. */
function picado(
  k: Kit,
  x0: number,
  x1: number,
  y: number,
  n: number,
  lit = true,
) {
  const w = (x1 - x0) / n;
  return (
    k.line(`M${x0} ${y}Q${(x0 + x1) / 2} ${y + 4} ${x1} ${y}`, "#d8d0c0", 0.6) +
    Array.from({ length: n }, (_, i) => {
      const x = x0 + i * w + 1,
        yy = y + Math.sin(((i + 0.5) / n) * Math.PI) * 4;
      const flag =
        k.path(
          `M${f(x)} ${f(yy)}H${f(x + w - 2)}V${f(yy + 6)}l-1 1.4l-1 -1.4l-1 1.4l-1 -1.4l-1 1.4H${f(x)}Z`,
          FIESTA[i % FIESTA.length],
          k.ink,
          0.3,
        ) + k.circle(x + (w - 2) / 2, yy + 3, 0.9, "#ffffffcc", "none", 0);
      return lit ? k.lume("chase", flag, i, FIESTA[i % FIESTA.length]) : flag;
    }).join("")
  );
}
/** A round neckline with embroidered flowers round it (a huipil's). */
function huipil(k: Kit, n = 5) {
  if (k.back) return "";
  const c = cx(k);
  return (
    k.path(
      `M${c - 12} ${k.T - 2}Q${c} ${k.T + 10} ${c + 12} ${k.T - 2}`,
      "none",
      "#00000033",
      1.2,
    ) + flowers(k, k.T + 9, n, c - 16, c + 16)
  );
}
/**
 * A band round the head, its top edge's middle at y - 2.5: it meets the
 * head's own outline on both sides and curves round the skull (head-fit.ts),
 * in every view. `_w` was its old width, kept so the designs read the same.
 */
function band(k: Kit, y: number, _w: number, fill: string, h = 6) {
  return wrapBand(k, y - 2.5, h, fill);
}
/**
 * A sombrero de charro, worn: its opening is the head's own width where it
 * sits (hatOn), in every view, so the tall crown covers the skull and the
 * broad brim rings the head above the brow, its far half behind the crown.
 * The brim's edge turns up all round, piped and embroidered in gold; a gold
 * toquilla with silver studs rounds the crown.
 */
function charroHat(k: Kit, fill: string, trim: string) {
  const hat = hatOn(k, {
    depth: 9,
    rise: 32,
    taper: 0.46,
    round: 9,
    brim: 27,
    tilt: k.side ? 0.14 : 0.18,
  });
  const lit = "#463e52";
  // The brim, its upturned edge (a lighter lip all round) and gold piping.
  const brim =
    k.path(hat.brim, fill, k.ink, 1) +
    k.path(hat.brimAt(0.86), lit, "none", 0) +
    k.path(hat.brimAt(0.74), fill, "none", 0) +
    k.line(hat.rim(0.96), trim, 1.4) +
    // Embroidery round the brim: gold scallops with a dot in each.
    Array.from({ length: k.side ? 7 : 9 }, (_, i) => {
      const u = -0.86 + (i / (k.side ? 6 : 8)) * 1.72;
      const [x, y] = hat.onBrim(0.42, u);
      return (
        k.line(`M${f(x - 2.6)} ${f(y - 0.6)}q2.6 2.6 5.2 0`, trim, 0.8) +
        k.circle(x, y - 1.1, 0.7, trim, "none", 0)
      );
    }).join("");
  // The crown: tall, a soft dent each side of its top, the toquilla round it.
  const [tl, tr] = hat.edges(hat.rise - 9);
  const crown =
    k.path(hat.crown, fill, k.ink, 0.9) +
    k.line(
      `M${f(tl + 3)} ${f(hat.top + 7)}Q${f(hat.x)} ${f(hat.top + 3.5)} ${f(tr - 3)} ${f(hat.top + 7)}`,
      lit,
      1.4,
    ) +
    k.path(hat.band(2, 7.5), trim, k.ink, 0.6) +
    k.line(hat.ring(4.7, -0.9, 0.9), GOLD_D, 0.6) +
    [-0.62, -0.22, 0.22, 0.62]
      .map((u, i) => {
        const [x, y] = hat.on(4.7, u);
        return k.lume(
          "chase",
          k.circle(x, y, 1.1, "#e8e8f0", k.ink, 0.3),
          i,
          "#ffffff",
        );
      })
      .join("");
  return hat.wrap(brim + crown);
}

// ---- Held pieces re-forged (their own taken off: SkinArt.heldOff in mex-art.ts).
/** The Catrina's lantern becomes a basket of marigolds that glow. */
function marigoldBasket(k: Kit) {
  const { x, y } = lanternSpot(k);
  k.put(
    "tail",
    k.path(
      `M${x - 8} ${y - 2}H${x + 8}L${x + 6} ${y + 10}H${x - 6}Z`,
      "#c8a060",
      k.ink,
      0.7,
    ) +
      k.line(
        `M${x - 7} ${y + 3}H${x + 7}M${x - 6.5} ${y + 7}H${x + 6.5}`,
        "#8a6a2a",
        0.6,
      ) +
      k.lume(
        "pulse",
        marigold(k, x - 4, y - 3, 4) +
          marigold(k, x + 4, y - 4, 4.4) +
          marigold(k, x, y - 7, 3.6),
        2,
        "#ffc04a",
      ),
  );
}
/** The Elotero's chestnut becomes an elote: corn on a stick, dusted red. */
function elote(k: Kit) {
  putInPaw(
    k,
    (x, y) =>
      k.line(`M${x} ${y + 12}V${y + 4}`, "#e8d0a0", 1.6) +
      `<ellipse cx="${x}" cy="${y - 4}" rx="5" ry="10" fill="#ffd84a" stroke="${k.ink}" stroke-width=".8"/>` +
      k.line(
        `M${x - 3} ${y - 10}h6M${x - 4} ${y - 6}h8M${x - 4} ${y - 2}h8M${x - 3} ${y + 2}h6`,
        "#e8b830",
        0.6,
      ) +
      k.lume(
        "twinkle",
        k.circle(x - 2, y - 8, 0.8, RED, "none", 0) +
          k.circle(x + 2, y - 3, 0.8, RED, "none", 0) +
          k.circle(x - 1, y + 1, 0.8, RED, "none", 0),
        4,
        "#ff8a6a",
      ),
  );
}

export const MEX: Record<CharacterId, Design> = {
  // Cohetero, the fiesta fireworks maker: a striped work shirt, a bandana,
  // a pinwheel rocket (buscapiés) on a pole that spins in light, and
  // sparks on its sleeves.
  voltkit(k) {
    const shirt = "#2a6ab8";
    const stripes = k.line(
      Array.from(
        { length: 5 },
        (_, i) =>
          `M${f(k.L + 4 + i * ((k.R - k.L - 8) / 4))} ${k.T}V${k.B + 4}`,
      ).join(""),
      WHITE,
      1.2,
    );
    if (k.back) backUnder(k, shirt, stripes);
    else
      k.put(
        "body",
        torso(
          k,
          shirt,
          stripes +
            k.path(
              `M${cx(k) - 12} ${k.T - 2}L${cx(k)} ${k.T + 12}L${cx(k) + 12} ${k.T - 2}Z`,
              RED,
              k.ink,
              0.7,
            ) +
            k.circle(cx(k) - 4, k.T + 4, 1, WHITE, "none", 0) +
            k.circle(cx(k) + 4, k.T + 3, 1, WHITE, "none", 0),
        ),
      );
    onPole(
      k,
      (px, py) => {
        const arms = [0, 1, 2, 3]
          .map((i) => {
            const a = (i / 4) * Math.PI * 2;
            return (
              k.line(
                `M${px} ${py}L${f(px + Math.cos(a) * 9)} ${f(py + Math.sin(a) * 9)}`,
                WOOD,
                1.2,
              ) +
              k.rect(
                px + Math.cos(a) * 9 - 2,
                py + Math.sin(a) * 9 - 2,
                4,
                4,
                1,
                FIESTA[i],
                k.ink,
                0.3,
              ) +
              k.lume(
                "chase",
                k.path(
                  k.star(
                    px + Math.cos(a + 0.4) * 12,
                    py + Math.sin(a + 0.4) * 12,
                    2.4,
                    4,
                    0.3,
                  ),
                  "#fff36a",
                  "none",
                  0,
                ),
                i,
                "#fff36a",
              )
            );
          })
          .join("");
        return arms + k.circle(px, py, 2, GOLD, k.ink, 0.4);
      },
      RED,
    );
    const x = hx(k),
      y = k.ht + 20,
      w = k.side ? 32 : 38;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 8} ${x} ${k.ht - 10}Q${x + w} ${k.ht - 8} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        RED,
        k.ink,
        0.8,
      ) +
        k.circle(x - 14, k.ht + 2, 1.4, WHITE, "none", 0) +
        k.circle(x + 8, k.ht - 2, 1.4, WHITE, "none", 0) +
        k.circle(x + 18, k.ht + 8, 1.4, WHITE, "none", 0),
    );
  },
  // Alebrije, the painted spirit creature of Oaxaca: a body painted in
  // dots and stripes of bright colours that glow in turn, wing-like
  // patterned frills at the shoulders; its own flame crest kept, ringed
  // with painted spots.
  cindrake(k) {
    const base = "#7a3ad8";
    const dots = (y0: number, y1: number) => {
      let out = "",
        i = 0;
      for (let y = y0; y < y1; y += 7)
        for (let x = k.L + 3 + ((y / 7) % 2) * 3; x < k.R; x += 7)
          out += k.lume(
            "chase",
            k.circle(x, y, 1.6, FIESTA[i % 6], "none", 0),
            i++ % 8,
            FIESTA[i % 6],
          );
      return out;
    };
    const zig = (y: number, c: string) => {
      let d = `M${k.L - 2} ${y}`;
      for (let x = k.L - 2; x < k.R + 2; x += 5) d += `l2.5 -3l2.5 3`;
      return k.line(d, c, 1.4);
    };
    if (k.back) backUnder(k, base, dots(k.T + 4, k.B) + zig(k.B - 6, MARIGOLD));
    else
      k.put(
        "body",
        torso(
          k,
          base,
          dots(k.T + 8, k.B - 4) + zig(k.B - 4, MARIGOLD) + zig(k.T + 4, TEAL),
        ),
      );
    k.put(
      "flame",
      band(k, k.ht + 22, 28, TEAL, 5) +
        [-0.5, -0.18, 0.18, 0.5]
          .map((u, i) => {
            const [x, y] = onWrapBand(k, k.ht + 19.5, 5, u);
            return k.circle(x, y, 1.8, FIESTA[i], k.ink, 0.3);
          })
          .join(""),
    );
  },
  // Xochimilco, the axolotl of the canals: an embroidered huipil, a crown
  // of flowers like a trajinera boat's arch, and a paddle-oar pole with a
  // garland of flowers that glows.
  tidefin(k) {
    const blouse = WHITE;
    if (k.back)
      backUnder(k, blouse, flowers(k, k.T + 14, 4) + flowers(k, k.B - 6, 4));
    else k.put("body", torso(k, blouse, huipil(k, 5) + flowers(k, k.B - 4, 4)));
    const x = hx(k),
      y = k.ht + 8;
    const flower = (at: number, up: number, i: number) =>
      k.lume(
        "chase",
        [0, 1, 2, 3, 4]
          .map((j) => {
            const a = (j / 5) * Math.PI * 2;
            return k.circle(
              at + Math.cos(a) * 2.6,
              up + Math.sin(a) * 2.6,
              2,
              FIESTA[i],
              k.ink,
              0.25,
            );
          })
          .join("") + k.circle(at, up, 1.2, GOLD, "none", 0),
        i,
        FIESTA[i],
      );
    const crown = !k.side
      ? [-24, -14, -4, 6, 16, 26].map((d, i) =>
          flower(x + d, y - Math.abs(d) * 0.2, i),
        )
      : redesignOf(k.id)
        ? [-22, -12, -2, 8, 18].map((d, i) => flower(x - k.side * d, y, i))
        : [-6, 4, 14].map((d, i) =>
            k.circle(x - k.side * d, y, 3.4, FIESTA[i], k.ink, 0.3),
          );
    k.put("flame", crown.join(""));
  },
  // Mariachi: a black charro suit with silver botonadura buttons down the
  // sides that glint in a run, a wide red bow tie, a violin on the back,
  // and a sombrero de charro embroidered in gold.
  auralynx(k) {
    const suit = BLACK;
    const buttons = (x: number) =>
      [0, 1, 2, 3]
        .map((i) =>
          k.lume(
            "chase",
            k.circle(x, k.T + 6 + i * 8, 1.3, "#e8e8f0", k.ink, 0.3),
            i,
            "#ffffff",
          ),
        )
        .join("");
    if (k.back) {
      backUnder(k, suit, buttons(k.L + 3) + buttons(k.R - 3));
      k.put(
        "scarf",
        k.path(
          `M${k.C} ${k.T - 6}Q${k.C - 9} ${k.T + 2} ${k.C - 7} ${k.T + 10}Q${k.C - 10} ${k.T + 18} ${k.C} ${k.T + 24}Q${k.C + 10} ${k.T + 18} ${k.C + 7} ${k.T + 10}Q${k.C + 9} ${k.T + 2} ${k.C} ${k.T - 6}Z`,
          "#a85a2a",
          k.ink,
          0.7,
        ) +
          k.line(`M${k.C} ${k.T - 14}V${k.T + 20}`, BLACK, 1.4) +
          strappedAcross(k, "violin", [k.C, k.T + 10], 12, RED),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          suit,
          buttons(k.L + 3) +
            buttons(k.R - 3) +
            k.path(
              `M${cx(k) - 6} ${k.T - 2}L${cx(k)} ${k.T + 10}L${cx(k) + 6} ${k.T - 2}Z`,
              WHITE,
              k.ink,
              0.6,
            ),
        ),
      );
      k.put(
        "body",
        k.path(`M${cx(k)} ${k.T + 2}l-9 -5v10Zm0 0l9 -5v10Z`, RED, k.ink, 0.6),
      );
    }
    k.put("flame", charroHat(k, "#2a2430", GOLD));
  },
  // Monarca, the monarch butterfly of Michoacán: orange-and-black wing
  // patterns on its own wings that glow, a huipil, and a crown of little
  // monarchs that flutter in light.
  lumoth(k) {
    if (k.back) backUnder(k, "#2a2a2a", flowers(k, k.B - 6, 4));
    else
      k.put("body", torso(k, "#2a2a2a", huipil(k, 5) + flowers(k, k.B - 4, 4)));
    const fly = (x: number, y: number, i: number) =>
      k.lume(
        "blink",
        k.path(
          `M${x} ${y}q-11 -12 -14 -1q1 4 6 4q-6 4 -3 8q4 2 11 -11Zm0 0q11 -12 14 -1q-1 4 -6 4q6 4 3 8q-4 2 -11 -11Z`,
          MARIGOLD,
          BLACK,
          0.9,
        ),
        i,
        MARIGOLD,
      ) +
      k.line(
        `M${x - 9} ${y - 5}l3 1M${x + 9} ${y - 5}l-3 1M${x - 7} ${y + 4}l2 -1M${x + 7} ${y + 4}l-2 -1`,
        BLACK,
        1.2,
      );
    k.put(
      "flame",
      k.side
        ? fly(hx(k) + k.side * 6, k.ht + 8, 0)
        : fly(hx(k) - 24, k.ht + 8, 0) + fly(hx(k) + 24, k.ht + 8, 1),
    );
    // A marigold on each wing, on both its faces for a redesigned one.
    if (!k.back || redesignOf(k.id))
      k.put(
        "wings",
        (k.side
          ? [[pastNewHead(k, k.C - k.side * 30, k.T - 4, -k.side, 8), k.T - 4]]
          : [
              [k.L - 24, k.T - 2],
              [k.R + 24, k.T - 2],
            ]
        )
          .map(([x, y], i) =>
            k.lume(
              "pulse",
              k.circle(x, y, 4, MARIGOLD, BLACK, 0.8),
              i,
              MARIGOLD,
            ),
          )
          .join(""),
      );
  },
  // Lotería, the card-game caller: a bright rebozo shawl, a fan of picture
  // cards in hand whose pictures glow (a moon, a star, a heart, a sun), and
  // a band of papel picado in the hair.
  mystowl(k) {
    const rebozo = "#d83a7a";
    const fringe = k.line(
      Array.from(
        { length: 10 },
        (_, i) => `M${f(k.L + 2 + i * ((k.R - k.L - 4) / 9))} ${k.B}v5`,
      ).join(""),
      MARIGOLD,
      0.8,
    );
    if (k.back)
      backUnder(
        k,
        rebozo,
        k.line(
          `M${k.L} ${k.T + 10}H${k.R}M${k.L} ${k.T + 16}H${k.R}`,
          MARIGOLD,
          1.4,
        ) + fringe,
      );
    else {
      k.put(
        "body",
        torso(
          k,
          rebozo,
          k.line(
            `M${k.L} ${k.T + 12}H${k.R}M${k.L} ${k.T + 18}H${k.R}`,
            MARIGOLD,
            1.4,
          ) +
            huipil(k, 3) +
            fringe,
        ),
      );
      const px = cx(k) + (k.side ? k.side * 6 : 10),
        py = k.B - 14;
      const card = (dx: number, rot: number, i: number, motif: string) =>
        `<g transform="rotate(${rot} ${px} ${py + 10})">` +
        k.rect(px + dx - 4, py - 6, 8, 11, 1, WHITE, k.ink, 0.5) +
        k.lume(
          "pulse",
          motif.replace(/X/g, String(px + dx)).replace(/Y/g, String(py - 0.5)),
          i,
          GOLD,
        ) +
        "</g>";
      k.put(
        "body",
        card(-6, -18, 0, `<circle cx="X" cy="Y" r="2.4" fill="${GOLD}"/>`) +
          card(
            0,
            0,
            1,
            `<path d="M${px} ${py - 3}l1 2l2 0l-1.6 1.4l.6 2l-2 -1.2l-2 1.2l.6 -2l-1.6 -1.4l2 0Z" fill="${TALAVERA}"/>`,
          ) +
          card(
            6,
            18,
            2,
            `<path d="M${px + 6} ${py + 1.6}l-2.4 -2.4a1.4 1.4 0 0 1 2.4 -1.6a1.4 1.4 0 0 1 2.4 1.6Z" fill="${RED}"/>`,
          ),
      );
    }
    // The garland is tied round the head: from behind its string and flags
    // run across the back of the head, edge to edge.
    const x = hx(k),
      gy = k.ht + 10;
    const [b0, b1] = headSpan(k, gy);
    k.put(
      "flame",
      k.back
        ? picado(k, b0 + 1, b1 - 1, gy, 6)
        : picado(k, x - 30, x + 30, gy, 6),
    );
  },
  // Talavera, the potter of Puebla: a smock and a shell glazed in blue-and-
  // white tiles, a painted plate on the chest whose cobalt glows, and a
  // potter's head scarf.
  terradon(k) {
    const tile = (x: number, y: number, i: number) =>
      k.rect(x, y, 8, 8, 0.4, WHITE, TALAVERA, 0.5) +
      k.lume(
        "chase",
        k.path(
          `M${x + 4} ${y + 1}l1.4 3l-1.4 3l-1.4 -3Z`,
          TALAVERA,
          "none",
          0,
        ) + k.circle(x + 4, y + 4, 1, MARIGOLD, "none", 0),
        i % 6,
        "#7aa0ff",
      );
    const tiles = (y0: number, y1: number) => {
      let out = "",
        i = 0;
      for (let y = y0; y < y1; y += 8)
        for (let x = k.L - 2; x < k.R; x += 8) out += tile(x, y, i++);
      return out;
    };
    if (k.back) backUnder(k, WHITE, tiles(k.T, k.B));
    else {
      k.put("body", torso(k, WHITE, tiles(k.T + 4, k.B)));
      const px = cx(k) + (k.side ? k.side * 4 : 0),
        py = k.T + 18;
      k.put(
        "body",
        k.circle(px, py, 8, WHITE, TALAVERA, 1) +
          k.lume(
            "pulse",
            k.path(k.star(px, py, 5, 8, 0.45), TALAVERA, "none", 0),
            2,
            "#7aa0ff",
          ) +
          k.circle(px, py, 1.6, MARIGOLD, "none", 0),
      );
    }
    k.put(
      "flame",
      band(k, k.ht + 20, 32, TALAVERA, 6) +
        k.line(wrapBandLine(k, k.ht + 17.5, 6, 0.5, 3), WHITE, 1),
    );
  },
  // Catrina, the elegant lady of the Day of the Dead parade: a long gown
  // with a lace collar, a grand wide hat heaped with marigolds and a plume,
  // and its lantern turned into a basket of glowing marigolds.
  duskveil(k) {
    const gown = "#5a2a8a";
    if (k.back)
      backUnder(k, gown, k.line(`M${k.L} ${k.B - 6}H${k.R}`, MARIGOLD, 2));
    else
      k.put(
        "body",
        torso(
          k,
          gown,
          k.path(
            `M${k.L} ${k.T - 2}Q${cx(k)} ${k.T + 12} ${k.R} ${k.T - 2}L${k.R} ${k.T + 2}Q${cx(k)} ${k.T + 16} ${k.L} ${k.T + 2}Z`,
            WHITE,
            k.ink,
            0.5,
          ) + k.line(`M${k.L} ${k.B - 4}H${k.R}`, MARIGOLD, 2),
        ),
      );
    // The Catrina's wide hat, threaded on the hood (hatOn: its crown is as
    // wide as the hood where it sits, the hood's tip coming out through it),
    // heaped with marigolds, a plume sweeping back.
    const hat = hatOn(k, {
      y: 43,
      rise: 15,
      taper: 0.84,
      round: 6,
      brim: 21,
      tilt: k.side ? 0.12 : 0.16,
      through: true,
    });
    const [px, py] = hat.on(9, 0.72);
    const heap = (
      [
        [-0.72, 0.5, 4],
        [-0.34, 0.2, 5],
        [0.02, 0.1, 5.4],
        [0.38, 0.22, 4.6],
      ] as const
    )
      .map(([u, v, r]) => {
        const [mx, my] = hat.onBrim(v, u);
        return marigold(k, mx, my - 3.4, r);
      })
      .join("");
    const worn =
      hat.wrap(
        k.path(hat.brim, BLACK, k.ink, 1) +
          k.path(hat.brimAt(0.8), "none", "#4a4460", 0.7) +
          k.path(hat.crown, BLACK, k.ink, 0.8) +
          k.line(hat.ring(3.4, -0.96, 0.96), PINK, 1.6),
      ) +
      // The plume stands on the hat, the marigolds are heaped on its brim.
      hat.drape(
        k.path(
          `M${px} ${py}Q${f(px + 18)} ${f(py - 24)} ${f(px + 34)} ${f(py - 16)}Q${f(px + 18)} ${f(py - 12)} ${f(px + 5)} ${f(py + 3)}Z`,
          "#e8e0f0",
          k.ink,
          0.6,
        ) + k.lume("pulse", heap, 0, "#ffc04a"),
      );
    // From behind it is turned round where it sits: the hood leans, so its
    // middle there is not the head's.
    k.put("flame", turnedRound(k) ? turnOver(worn, hat.on(0, 0)[0]) : worn);
    marigoldBasket(k);
  },
  // Luchador, the masked wrestler: a sparkly cape in lightning colours, a
  // championship belt whose gold plate glows, and a half mask with flames
  // round its upper edge, worn above the eyes.
  coilemur(k) {
    const tights = "#2a2a6a";
    // The cape (capa) from the shoulders: over the back from behind, and
    // behind the body from the front and the side, its edges showing past
    // the arms, so every view wears the same costume.
    const cape = (c: number, flare = 8) =>
      `M${c - k.W + 2} ${k.T}Q${c} ${k.T - 4} ${c + k.W - 2} ${k.T}L${c + k.W + flare} ${k.B + 10}Q${c} ${k.B + 16} ${c - k.W - flare} ${k.B + 10}Z`;
    const silk = (d: string, line: number) => k.path(d, "#d83a8a", k.ink, line);
    if (!k.back) {
      // Behind the body, flaring past it; from the front its edges fall
      // over the shoulders from a gold tie at the collar.
      const behind =
        capeInProfile(k) ?? cape(k.C - k.side * 8, k.side ? 12 : 16);
      k.put("body", silk(behind, 0.8), true);
      const c = cx(k);
      const drape = (s: number) =>
        silk(
          `M${c + s * 7} ${k.T - 1}Q${c + s * (k.W - 2)} ${k.T - 3} ${c + s * (k.W + 3)} ${k.T + 6}L${c + s * (k.W - 3)} ${k.T + 9}Q${c + s * (k.W - 8)} ${k.T + 3} ${c + s * 7} ${k.T + 3}Z`,
          0.7,
        );
      k.put(
        "body",
        (k.side ? drape(-k.side) : drape(-1) + drape(1)) +
          k.circle(c, k.T + 1, 2.2, GOLD, GOLD_D, 0.5),
      );
    }
    if (k.back) {
      backUnder(k, tights);
      k.put(
        "scarf",
        silk(cape(k.C), 0.8) +
          [0, 1, 2, 3, 4]
            .map((i) =>
              k.lume(
                "twinkle",
                k.path(
                  k.star(
                    k.C - 14 + i * 7,
                    k.T + 10 + (i % 2) * 10,
                    1.8,
                    4,
                    0.3,
                  ),
                  "#fff3a8",
                  "none",
                  0,
                ),
                i,
                "#fff3a8",
              ),
            )
            .join(""),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          tights,
          k.rect(k.L - 2, k.B - 16, k.R - k.L + 4, 7, 1, "#5a3a22", k.ink, 0.6),
        ),
      );
      k.put(
        "body",
        k.lume(
          "pulse",
          `<ellipse cx="${cx(k)}" cy="${k.B - 12.5}" rx="8" ry="5" fill="${GOLD}" stroke="${GOLD_D}" stroke-width=".8"/>`,
          1,
          "#fff3a8",
        ) +
          k.circle(cx(k), k.B - 12.5, 2.4, RED, "none", 0) +
          glint(k, cx(k) - 3, k.B - 14, 1.4, 2),
      );
    }
    const full = fullHeadwear(k, { open: 4, nape: 0.72, thick: 2.8 });
    if (full) {
      k.put("flame", wrestlerHood(k, full));
      return;
    }
    const x = hx(k),
      y = k.ht + 22,
      w = k.side ? 34 : 40;
    const flames = k.back
      ? ""
      : k.lume(
          "pulse",
          k.path(
            `M${x - w + 2} ${y + 3}` +
              Array.from(
                { length: 8 },
                (_, i) =>
                  `L${f(x - w + 2 + (i + 0.5) * ((w - 2) / 4))} ${y - 6 - (i % 2) * 4}L${f(x - w + 2 + (i + 1) * ((w - 2) / 4))} ${y + 1}`,
              ).join("") +
              "Z",
            MARIGOLD,
            k.ink,
            0.6,
          ),
          0,
          "#ffc04a",
        );
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 8} ${x} ${k.ht - 10}Q${x + w} ${k.ht - 8} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        "#d83a8a",
        k.ink,
        0.8,
      ) +
        k.line(`M${x} ${k.ht - 9}V${y - 2}`, GOLD, 1.4) +
        flames,
    );
  },
  // Elotero, the street-corn seller: a white apron over a checked shirt, a
  // little cart's bell at the belt, a cap, and an elote on a stick in hand,
  // dusted with chile, in place of its chestnut.
  pyranda(k) {
    const shirt = "#d84a3a";
    const checks = k.line(
      Array.from(
        { length: 6 },
        (_, i) =>
          `M${f(k.L + 2 + i * ((k.R - k.L - 4) / 5))} ${k.T}V${k.B + 4}M${k.L} ${k.T + 4 + i * 7}H${k.R}`,
      ).join(""),
      "#ffffff55",
      1.2,
    );
    if (k.back)
      backUnder(
        k,
        shirt,
        checks + k.line(`M${k.L} ${k.B - 16}H${k.R}`, WHITE, 2),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          shirt,
          checks +
            k.rect(
              k.L + 3,
              k.T + 10,
              k.R - k.L - 6,
              k.B - k.T - 6,
              2,
              WHITE,
              k.ink,
              0.6,
            ),
        ),
      );
      const bx = k.side ? cx(k) - k.side * 10 : k.L + 4;
      k.put(
        "body",
        k.lume(
          "blink",
          k.path(
            `M${bx - 3} ${k.B - 4}Q${bx} ${k.B - 12} ${bx + 3} ${k.B - 4}Z`,
            GOLD,
            GOLD_D,
            0.6,
          ),
          1,
          "#fff3a8",
        ),
      );
    }
    const x = hx(k),
      y = k.ht + 16,
      w = k.side ? 28 : 34;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 8} ${x} ${k.ht - 10}Q${x + w} ${k.ht - 8} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        GREEN,
        k.ink,
        0.8,
      ) +
        (k.back
          ? ""
          : k.path(
              `M${x + (k.side ? k.side * 10 : -20)} ${y + 2}q${k.side ? k.side * 14 : -10} 0 ${k.side ? k.side * 18 : -14} 6q${k.side ? -k.side * 14 : 10} 2 ${k.side ? -k.side * 18 : 14} -2Z`,
              GREEN,
              k.ink,
              0.6,
            )),
    );
    elote(k);
  },
  // Paletero, the ice-pop seller: a white jacket with a striped cap, a
  // little cart's bells, and a fan of paletas (ice pops) on a pole, each
  // flavour glowing.
  glacelle(k) {
    if (k.back)
      backUnder(k, WHITE, k.line(`M${k.L} ${k.T + 10}H${k.R}`, TEAL, 2));
    else
      k.put(
        "body",
        torso(
          k,
          WHITE,
          k.line(`M${k.L} ${k.T + 10}H${k.R}`, TEAL, 2) +
            k.line(`M${cx(k)} ${k.T}V${k.B}`, "#c8d0d8", 1) +
            [0, 1, 2]
              .map((i) =>
                k.circle(cx(k) + 4, k.T + 14 + i * 8, 1.2, TEAL, k.ink, 0.3),
              )
              .join(""),
        ),
      );
    onPole(
      k,
      (px, py) =>
        ["#ff5a8a", "#ffd84a", "#7ae07a", "#9a6aff"]
          .map((c, i) => {
            const a = -0.6 + i * 0.4,
              x = px + Math.sin(a) * 10,
              y = py - Math.cos(a) * 4;
            return (
              k.line(`M${px} ${py + 10}L${f(x)} ${f(y + 4)}`, "#e8d0a0", 1) +
              k.lume(
                "chase",
                k.rect(x - 3, y - 8, 6, 11, 2.4, c, k.ink, 0.4),
                i,
                c,
              )
            );
          })
          .join(""),
      TEAL,
    );
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 26 : 32;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 8} ${x} ${k.ht - 10}Q${x + w} ${k.ht - 8} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        WHITE,
        k.ink,
        0.8,
      ) +
        k.line(
          `M${x - w + 6} ${k.ht}Q${x} ${k.ht - 6} ${x + w - 6} ${k.ht}M${x - w + 2} ${y - 2}Q${x} ${y - 8} ${x + w - 2} ${y - 2}`,
          TEAL,
          2.4,
        ),
    );
  },
  // Folklórico, the folk dancer: a blouse with a ruffled collar of ribbons,
  // a wide swirling skirt in bands of colour whose hem ribbons light in a
  // run, and a crown of ribbons and flowers in the hair.
  halcyra(k) {
    const blouse = WHITE;
    const skirt = (y0: number) =>
      FIESTA.map((c, i) =>
        k.path(
          `M${k.L - 6 - i} ${y0 + i * 3}Q${k.C} ${y0 + i * 3 + 4} ${k.R + 6 + i} ${y0 + i * 3}V${y0 + i * 3 + 4}Q${k.C} ${y0 + i * 3 + 8} ${k.L - 6 - i} ${y0 + i * 3 + 4}Z`,
          c,
          "none",
          0,
        ),
      ).join("");
    if (k.back) backUnder(k, blouse, skirt(k.B - 18));
    else {
      k.put("body", torso(k, blouse, huipil(k, 4) + skirt(k.B - 18)));
      k.put(
        "body",
        Array.from({ length: 6 }, (_, i) =>
          k.lume(
            "chase",
            k.circle(
              k.L - 4 + i * ((k.R - k.L + 8) / 5),
              k.B + 2,
              1.4,
              FIESTA[i],
              "none",
              0,
            ),
            i,
            FIESTA[i],
          ),
        ).join(""),
      );
    }
    const x = hx(k),
      y = k.ht + 14;
    k.put(
      "flame",
      band(k, y, 28, PINK, 4) +
        (k.back
          ? k.line(
              `M${x - 4} ${y + 6}l-4 22M${x} ${y + 6}v24M${x + 4} ${y + 6}l4 22`,
              MARIGOLD,
              1.6,
            )
          : [-14, 0, 14]
              .map((d, i) =>
                k.circle(
                  x + (k.side ? k.side * 6 : d),
                  y - 2,
                  3.4,
                  FIESTA[i],
                  k.ink,
                  0.3,
                ),
              )
              .join("")),
    );
  },
  // Panadero, the baker of pan dulce: a white baker's jacket and apron, a
  // concha (sweet shell bun) on the head in place of its orange, its
  // sugar shell pattern glowing, and a tray of bread on the back.
  sunbara(k) {
    if (k.back) {
      backUnder(k, WHITE);
      k.put(
        "scarf",
        k.rect(k.C - 18, k.T + 6, 36, 6, 1, WOOD, k.ink, 0.6) +
          [-10, 0, 10]
            .map(
              (d, i) =>
                `<ellipse cx="${k.C + d}" cy="${k.T + 4}" rx="5" ry="3.4" fill="${["#ffd0e0", "#f0d8a0", "#8a5a3a"][i]}" stroke="${k.ink}" stroke-width=".5"/>`,
            )
            .join("") +
          // Its foot is held on the jacket, a loop at each end.
          [-11, 11]
            .map((d) => backLoop(k, [k.C + d, k.T + 13], 0, "#f0e8d8", 0.8))
            .join(""),
      );
    } else
      k.put(
        "body",
        torso(
          k,
          WHITE,
          k.rect(
            k.L + 4,
            k.T + 12,
            k.R - k.L - 8,
            k.B - k.T - 8,
            2,
            "#f0e8d8",
            k.ink,
            0.5,
          ) +
            [0, 1]
              .map((i) =>
                k.circle(
                  cx(k) + (k.side ? k.side * 4 : 0) - 4 + i * 8,
                  k.T + 6,
                  1.2,
                  "#c8c0b0",
                  k.ink,
                  0.3,
                ),
              )
              .join(""),
        ),
      );
    const x = hx(k),
      y = k.ht + 2;
    const shell = k.line(
      `M${x - 11} ${y - 10}Q${x} ${y - 21} ${x + 11} ${y - 10}M${x - 7} ${y - 7}Q${x} ${y - 15} ${x + 7} ${y - 7}M${x} ${y - 20}V${y - 6}M${x - 6} ${y - 18}L${x - 3} ${y - 6}M${x + 6} ${y - 18}L${x + 3} ${y - 6}`,
      "#ffffffcc",
      0.9,
    );
    k.put(
      "flame",
      `<ellipse cx="${x}" cy="${y - 7}" rx="16" ry="10" fill="#f4c08a" stroke="${k.ink}" stroke-width=".8"/>` +
        k.lume(
          "pulse",
          `<path d="M${x - 15} ${y - 9}Q${x} ${y - 24} ${x + 15} ${y - 9}Q${x} ${y - 4} ${x - 15} ${y - 9}Z" fill="#ffd0e0" stroke="${k.ink}" stroke-width=".5"/>`,
          0,
          "#ffe0ea",
        ) +
        shell,
    );
  },
  // Piñata: a party shirt in tissue-paper frills, a crown of a star piñata
  // with its streamer points, and its mallet a striped piñata stick with
  // ribbons.
  astrabun(k) {
    const frills = (y0: number) =>
      FIESTA.map((c, i) =>
        k.path(
          `M${k.L - 2} ${y0 + i * 5}` +
            Array.from(
              { length: 8 },
              (_, j) => `l${(k.R - k.L + 4) / 16} 2l${(k.R - k.L + 4) / 16} -2`,
            ).join("") +
            `V${y0 + i * 5 + 5}H${k.L - 2}Z`,
          c,
          "none",
          0,
        ),
      ).join("");
    if (k.back) backUnder(k, PINK, frills(k.T + 2));
    else k.put("body", torso(k, PINK, frills(k.T + 6)));
    // The star piñata on the head-top: a ball with cones in fiesta colours.
    const x = hx(k),
      y = k.ht + 2;
    const cones = [0, 1, 2, 3, 4]
      .map((i) => {
        const a = -Math.PI / 2 + (i - 2) * 0.55;
        return (
          k.path(
            `M${f(x + Math.cos(a - 0.2) * 6)} ${f(y + Math.sin(a - 0.2) * 6)}L${f(x + Math.cos(a) * 18)} ${f(y + Math.sin(a) * 18)}L${f(x + Math.cos(a + 0.2) * 6)} ${f(y + Math.sin(a + 0.2) * 6)}Z`,
            FIESTA[i],
            k.ink,
            0.5,
          ) +
          k.lume(
            "chase",
            k.line(
              `M${f(x + Math.cos(a) * 18)} ${f(y + Math.sin(a) * 18)}l${f(Math.cos(a) * 4)} ${f(6)}`,
              FIESTA[(i + 2) % 6],
              1,
            ),
            i,
            FIESTA[i],
          )
        );
      })
      .join("");
    k.put("flame", cones + k.circle(x, y, 7, GOLD, k.ink, 0.7));
    // Ribbons tied below the mallet's head: they go where it goes.
    const { x: mx, y: my } = malletHead(k);
    const ribbons = [0, 1, 2]
      .map((i) =>
        k.path(
          `M${mx} ${my + 14}q${(i - 1) * 6} 6 ${(i - 1) * 4} 14`,
          "none",
          FIESTA[i],
          1.4,
        ),
      )
      .join("");
    k.put("armR", `<g data-held="1">${ribbons}</g>`);
  },
  // Olmeca, the colossal head of the Olmec: a basalt helmet carved with
  // its bands and ear spools, a stone collar, and old jade inlay that
  // glows green.
  wombolder(k) {
    const stone = "#6a6a62";
    if (k.back)
      backUnder(k, "#c8b890", k.line(`M${k.L} ${k.T + 6}H${k.R}`, stone, 3));
    else {
      k.put(
        "body",
        torso(
          k,
          "#c8b890",
          k.path(
            `M${k.L} ${k.T - 2}Q${cx(k)} ${k.T + 10} ${k.R} ${k.T - 2}L${k.R} ${k.T + 4}Q${cx(k)} ${k.T + 16} ${k.L} ${k.T + 4}Z`,
            stone,
            k.ink,
            0.6,
          ),
        ),
      );
      k.put(
        "body",
        k.lume(
          "pulse",
          k.circle(cx(k), k.T + 12, 3, "#3ac88a", k.ink, 0.5),
          1,
          "#9af0c0",
        ),
      );
    }
    const x = hx(k),
      y = k.ht + 10,
      w = k.side ? 40 : 48;
    const helmet =
      k.path(
        `M${x - w} ${y + 4}Q${x - w - 2} ${k.ht - 12} ${x} ${k.ht - 14}Q${x + w + 2} ${k.ht - 12} ${x + w} ${y + 4}Q${x} ${y - 6} ${x - w} ${y + 4}Z`,
        stone,
        k.ink,
        0.9,
      ) +
      k.line(
        `M${x - w + 4} ${y - 4}Q${x} ${y - 14} ${x + w - 4} ${y - 4}M${x - w + 10} ${k.ht - 2}Q${x} ${k.ht - 10} ${x + w - 10} ${k.ht - 2}`,
        "#4a4a44",
        1.4,
      );
    const spools = k.back
      ? ""
      : (k.side ? [x - k.side * (w - 2)] : [x - w, x + w])
          .map(
            (sx, i) =>
              k.circle(sx, y + 12, 5, stone, k.ink, 0.7) +
              k.lume(
                "pulse",
                k.circle(sx, y + 12, 2, "#3ac88a", "none", 0),
                2 + i,
                "#9af0c0",
              ),
          )
          .join("");
    k.put("flame", helmet + spools);
  },
  // Marimba, the marimba player: a guayabera shirt with pleats, a marimba's
  // wooden bars slung at the front whose keys light up as if struck, and a
  // straw hat with a ribbon.
  shadopus(k) {
    const shirt = "#f0e8d0";
    if (k.back)
      backUnder(
        k,
        shirt,
        k.line(
          `M${k.L + 6} ${k.T}V${k.B}M${k.R - 6} ${k.T}V${k.B}`,
          "#c8b890",
          1,
        ),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          shirt,
          k.line(
            `M${k.L + 6} ${k.T + 2}V${k.B}M${k.R - 6} ${k.T + 2}V${k.B}`,
            "#c8b890",
            1,
          ),
        ),
      );
      const c = cx(k);
      k.put(
        "body",
        Array.from({ length: 6 }, (_, i) =>
          k.lume(
            "chase",
            k.rect(
              c - 15 + i * 5,
              k.B - 14 + i * 0.5,
              4,
              10 - i,
              0.6,
              ["#a8743a", "#b8844a", "#c8945a"][i % 3],
              k.ink,
              0.4,
            ),
            i,
            "#ffe0a0",
          ),
        ).join("") + k.line(`M${c - 16} ${k.B - 4}H${c + 16}`, WOOD_D, 1.4),
      );
    }
    // The straw hat, worn on the dome (hatOn), a red ribbon round its crown.
    const hat = hatOn(k, {
      depth: 12.5,
      rise: 21,
      taper: 0.78,
      round: 8,
      brim: 15,
      tilt: k.side ? 0.09 : 0.12,
    });
    k.put(
      "flame",
      hat.wrap(
        k.path(hat.brim, "#e8d0a0", k.ink, 1) +
          k.path(hat.brimAt(0.72), "none", "#c8a870", 0.6) +
          k.path(hat.crown, "#e8d0a0", k.ink, 0.8) +
          k.line(hat.ring(4, -0.96, 0.96), RED, 2.4),
      ),
    );
  },
  // Nopal, the prickly-pear cactus: a green huipil with spine stitching, a
  // crown of nopal pads with pink tunas (prickly pears) that glow, and a
  // flower on top.
  pangrove(k) {
    const blouse = "#3a8a4a";
    const spines = k.line(
      Array.from(
        { length: 12 },
        (_, i) =>
          `M${f(k.L + 4 + (i % 4) * ((k.R - k.L - 8) / 3))} ${k.T + 8 + Math.floor(i / 4) * 10}l2 -2`,
      ).join(""),
      "#e8f0c8",
      0.7,
    );
    if (k.back) backUnder(k, blouse, spines);
    else k.put("body", torso(k, blouse, spines + huipil(k, 3)));
    const x = hx(k),
      y = k.ht + 10;
    const pad = (px: number, py: number, rot: number) =>
      `<ellipse cx="${px}" cy="${py}" rx="6" ry="9" transform="rotate(${rot} ${px} ${py})" fill="${GREEN}" stroke="${k.ink}" stroke-width=".7"/>`;
    k.put(
      "flame",
      pad(x - 10, y - 4, -20) +
        pad(x + 10, y - 4, 20) +
        pad(x, y - 10, 0) +
        k.lume(
          "pulse",
          [
            [-14, -12],
            [14, -12],
            [0, -20],
          ]
            .map(
              ([dx, dy]) =>
                `<ellipse cx="${x + dx}" cy="${y + dy}" rx="2.6" ry="3.4" fill="#e83a7a" stroke="${k.ink}" stroke-width=".4"/>`,
            )
            .join(""),
          0,
          "#ff8ab0",
        ) +
        [0, 1, 2, 3, 4]
          .map((i) => {
            const a = (i / 5) * Math.PI * 2;
            return k.circle(
              x + Math.cos(a) * 2.4,
              y - 22 + Math.sin(a) * 2.4,
              1.8,
              "#ffd84a",
              k.ink,
              0.3,
            );
          })
          .join(""),
    );
  },
  // Chinampa, the gardener of the floating gardens: a work shirt, a woven
  // straw basket of flowers and greens on the back, a band of marigolds in
  // the hair, and seedlings at the chest that glow as they grow.
  mossloth(k) {
    const shirt = "#e8dcc0";
    if (k.back) {
      backUnder(k, shirt);
      k.put(
        "scarf",
        k.path(
          `M${k.C - 14} ${k.T}H${k.C + 14}L${k.C + 11} ${k.T + 24}H${k.C - 11}Z`,
          "#c8a060",
          k.ink,
          0.8,
        ) +
          k.line(
            `M${k.C - 13} ${k.T + 8}H${k.C + 13}M${k.C - 12} ${k.T + 16}H${k.C + 12}`,
            "#8a6a2a",
            0.7,
          ) +
          marigold(k, k.C - 6, k.T - 2, 4) +
          marigold(k, k.C + 6, k.T - 3, 4) +
          strappedAcross(k, "basket", [k.C, k.T + 12], 17, GREEN),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          shirt,
          huipil(k, 3) + k.line(`M${k.L} ${k.B - 12}H${k.R}`, GREEN, 2.4),
        ),
      );
      k.put(
        "body",
        [0, 1, 2]
          .map((i) =>
            k.lume(
              "pulse",
              k.path(
                `M${cx(k) - 8 + i * 8} ${k.B - 14}q-3 -6 0 -9q3 3 0 9Z`,
                "#7ac84a",
                k.ink,
                0.4,
              ),
              i,
              "#b8f07a",
            ),
          )
          .join(""),
      );
    }
    k.put(
      "flame",
      // Round the head on the moss, high up: Mossloth's head-top anchor
      // sits well below its skull, so the crown measures from the skull.
      (k.side ? [0.15, 0.5].map((u) => u * k.side) : [-0.6, -0.3, 0, 0.3, 0.6])
        .map((u) => {
          const [x, y] = onWrapBand(k, skullTop(k) + 12, 4, u);
          return marigold(k, x, y, 4);
        })
        .join(""),
    );
  },
};
void picado;
Object.assign((DESIGNS.mex ??= {}), MEX);
