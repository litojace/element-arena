import { redesignOf } from "../champion-redesign/registry";
import { turnedRound } from "./one-side";
import { fullHeadwear } from "./full-headwear";
import { tiedRound } from "./head-stretch";
import { betweenPaws, putInPaw } from "./arm-seat";
import type { CharacterId } from "@arena/shared";
import {
  DESIGNS,
  backUnder,
  onPole,
  poleFoot,
  poleSpot,
  overShoulder,
  putUnder,
  slungProp,
  torso,
  type Design,
  type Kit,
} from "./modern-designs";
import { lanternSpot, poleInHand } from "./legend-details";
import { backLoop } from "./pole-loop";
import {
  backdropBehindHead,
  browLine,
  clearOfHead,
  onWrapBand,
  wrapBand,
  wrapBandLine,
} from "./head-fit";

/**
 * Wa no Kokoro (Legendary): Japanese heritage. Every figure wears cloth of
 * its own story (a happi coat, a yukata, a furisode, a kyudo hakama, armour
 * laced in vermilion...) closed left over right, as a kimono is worn, with
 * a classic pattern of its own (lightning, waves, hemp leaf, snow rings,
 * sakura, arrow feathers), an obi or a cord at the waist, headwear of its
 * trade and a prop of its story. Gold edges every garment (the Legendary
 * trim in modern-fashion.ts) and a gold plum blossom closes the collar.
 * Nothing covers the eyes (costume-fit.spec.ts): bands sit on the head-top
 * above them and side pieces fall outside them. No flags, crests of real
 * houses or written words: every mark is a pattern.
 */
const GOLD = "#f2c14e",
  GOLD_D = "#b8823a",
  VERM = "#d23a2e",
  VERM_D = "#8a1f1a",
  INDIGO = "#24306e",
  INDIGO_D = "#161d47",
  WHITE = "#f7f3ea",
  CREAM = "#efe2c4",
  SAKURA = "#ffb7c8",
  SAKURA_D = "#e87a98",
  WOOD = "#a8743a",
  WOOD_D = "#6e4520",
  INK = "#2a2230";

const f = (v: number) => +v.toFixed(1);
const cx = (k: Kit) => k.C + k.side * 3;
const hx = (k: Kit) => k.hx + k.side * 2;
/** A glint that twinkles on gold, a bell or a gem. */
const glint = (
  k: Kit,
  x: number,
  y: number,
  r: number,
  i: number,
  c = "#ffffff",
) => k.lume("twinkle", k.path(k.star(x, y, r, 4, 0.3), c, "none", 0), i, c);

// ---- Cloth: the crossed collar, the obi, the coat's front band.
/**
 * A kimono's crossed collar, worn left over right: from the front the
 * wearer's right panel goes under (from the viewer's left shoulder to the
 * middle), the left panel over it from the viewer's right shoulder down to
 * the viewer's left; in profile one band from the nape down the chest.
 */
function eri(k: Kit, band: string, under = WHITE, w = 4.5) {
  if (k.back)
    return k.path(
      `M${k.C - 11} ${k.T - 2}Q${k.C} ${k.T + 4} ${k.C + 11} ${k.T - 2}L${k.C + 8} ${k.T - 5}Q${k.C} ${k.T} ${k.C - 8} ${k.T - 5}Z`,
      band,
      k.ink,
      0.8,
    );
  const c = cx(k);
  if (k.side) {
    const s = k.side;
    return k.path(
      `M${c - s * 8} ${k.T - 3}L${c + s * 7} ${k.T + 18}L${c + s * 7 - s * w} ${k.T + 20}L${c - s * 12} ${k.T - 1}Z`,
      band,
      k.ink,
      0.8,
    );
  }
  return (
    // The under panel's collar (its white under-collar shows at the neck).
    k.path(
      `M${c - 13} ${k.T - 3}L${c + 3} ${k.T + 16}L${c + 3 + w} ${k.T + 14}L${c - 13 + w} ${k.T - 4}Z`,
      under,
      k.ink,
      0.7,
    ) +
    // The over panel, its collar band running to the viewer's left.
    k.path(
      `M${c + 13} ${k.T - 3}L${c - 6} ${k.T + 24}L${c - 6 - w} ${k.T + 22}L${c + 13 - w} ${k.T - 4}Z`,
      band,
      k.ink,
      0.8,
    )
  );
}
/** The obi round the waist, a cord (obijime) along it and a lit bead. */
function obi(k: Kit, fill: string, cord = VERM, bead = GOLD, h = 9) {
  const y = k.B - 18;
  return (
    k.rect(k.L - 2, y, k.R - k.L + 4, h, 0, fill, k.ink, 0.7) +
    k.line(`M${k.L - 2} ${y + h / 2}H${k.R + 2}`, cord, 1.4) +
    (k.back
      ? ""
      : k.lume(
          "pulse",
          k.circle(
            cx(k) + (k.side ? k.side * 5 : 0),
            y + h / 2,
            2,
            bead,
            GOLD_D,
            0.5,
          ),
          2,
          bead,
        ))
  );
}
/** The obi's bow from behind, a wide butterfly of folds (fukura suzume). */
function obiBow(k: Kit, fill: string, edge: string) {
  const y = k.B - 14;
  return (
    k.path(
      `M${k.C} ${y}Q${k.C - 22} ${y - 14} ${k.C - 24} ${y - 2}Q${k.C - 22} ${y + 10} ${k.C} ${y}Z`,
      fill,
      k.ink,
      0.8,
    ) +
    k.path(
      `M${k.C} ${y}Q${k.C + 22} ${y - 14} ${k.C + 24} ${y - 2}Q${k.C + 22} ${y + 10} ${k.C} ${y}Z`,
      fill,
      k.ink,
      0.8,
    ) +
    k.line(
      `M${k.C - 20} ${y - 2}Q${k.C - 10} ${y - 6} ${k.C} ${y}M${k.C + 20} ${y - 2}Q${k.C + 10} ${y - 6} ${k.C} ${y}`,
      edge,
      1,
    ) +
    k.rect(k.C - 4, y - 5, 8, 10, 2, edge, k.ink, 0.6)
  );
}
/** A coat's front band (a happi's or haori's eri) from the collar to the hem. */
function coatBand(k: Kit, fill: string) {
  if (k.back) return "";
  const c = cx(k);
  if (k.side)
    return k.path(
      `M${c + k.side * 2} ${k.T - 2}L${c + k.side * 6} ${k.B + 4}L${c + k.side * 1} ${k.B + 4}L${c - k.side * 3} ${k.T - 2}Z`,
      fill,
      k.ink,
      0.7,
    );
  return [-1, 1]
    .map((s) =>
      k.path(
        `M${c + s * 12} ${k.T - 3}L${c + s * 4} ${k.B + 4}L${c + s * 9} ${k.B + 4}L${c + s * 17} ${k.T - 2}Z`,
        fill,
        k.ink,
        0.7,
      ),
    )
    .join("");
}

// ---- Patterns, drawn over a garment from y0 down to y1.
/** Seigaiha: rows of overlapping wave arcs. */
function seigaiha(k: Kit, y0: number, y1: number, c: string) {
  let d = "";
  for (let y = y0, row = 0; y < y1; y += 4, row++)
    for (let x = k.L - 4 + (row % 2) * 4; x < k.R + 4; x += 8)
      d += `M${f(x - 4)} ${y + 4}A4 4 0 0 1 ${f(x + 4)} ${y + 4}M${f(x - 2.4)} ${y + 4}A2.4 2.4 0 0 1 ${f(x + 2.4)} ${y + 4}`;
  return k.line(d, c, 0.6);
}
/** Inazuma: a running lightning fret in a band at height y. */
const inazuma = (k: Kit, y: number, c: string, sw = 1.3) => {
  let d = `M${k.L - 2} ${y}`;
  for (let x = k.L - 2, i = 0; x < k.R + 2; x += 5, i++)
    d += `L${f(x + 2.5)} ${y + (i % 2 ? 3 : -3)}`;
  return k.line(d, c, sw);
};
/** Asanoha: hemp-leaf stars, spaced over the cloth. */
function asanoha(k: Kit, y0: number, y1: number, c: string) {
  let d = "";
  for (let y = y0, row = 0; y < y1; y += 9, row++)
    for (let x = k.L + 2 + (row % 2) * 5; x < k.R; x += 10)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        d += `M${f(x)} ${f(y)}L${f(x + Math.cos(a) * 3.4)} ${f(y + Math.sin(a) * 3.4)}`;
      }
  return k.line(d, c, 0.5);
}
/** A five-petalled flower (sakura when notched, ume when round). */
function blossom(
  k: Kit,
  x: number,
  y: number,
  r: number,
  fill: string,
  heart = GOLD,
  notched = true,
) {
  const petals = [0, 1, 2, 3, 4]
    .map((i) => {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      const px = x + Math.cos(a) * r * 0.62,
        py = y + Math.sin(a) * r * 0.62;
      return notched
        ? `<path d="M${f(x)} ${f(y)}Q${f(x + Math.cos(a - 0.6) * r * 1.2)} ${f(y + Math.sin(a - 0.6) * r * 1.2)} ${f(x + Math.cos(a - 0.12) * r)} ${f(y + Math.sin(a - 0.12) * r)}L${f(px + Math.cos(a) * r * 0.2)} ${f(py + Math.sin(a) * r * 0.2)}L${f(x + Math.cos(a + 0.12) * r)} ${f(y + Math.sin(a + 0.12) * r)}Q${f(x + Math.cos(a + 0.6) * r * 1.2)} ${f(y + Math.sin(a + 0.6) * r * 1.2)} ${f(x)} ${f(y)}Z" fill="${fill}" stroke="${k.ink}" stroke-width="0.4"/>`
        : `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r * 0.48)}" fill="${fill}" stroke="${k.ink}" stroke-width="0.4"/>`;
    })
    .join("");
  return petals + k.circle(x, y, r * 0.24, heart, "none", 0);
}
/** Yukiwa: a snow ring, six scalloped lobes round a hollow. */
function yukiwa(k: Kit, x: number, y: number, r: number, c: string) {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2,
      a1 = ((i + 1) / 6) * Math.PI * 2;
    d += `${i ? "" : `M${f(x + Math.cos(a0) * r)} ${f(y + Math.sin(a0) * r)}`}Q${f(x + Math.cos((a0 + a1) / 2) * r * 1.45)} ${f(y + Math.sin((a0 + a1) / 2) * r * 1.45)} ${f(x + Math.cos(a1) * r)} ${f(y + Math.sin(a1) * r)}`;
  }
  return (
    k.path(d + "Z", "none", c, 0.9) + k.circle(x, y, r * 0.45, "none", c, 0.7)
  );
}

// ---- Headwear. `y` is the brow line on the head-top, above the eyes.
/** A hachimaki tied round the brow: front band, the knot and its tails. */
function hachimaki(k: Kit, y: number, w: number, fill: string, edge: string) {
  // The band wraps the head: it meets the head's outline on both sides
  // and curves round the skull (head-fit.ts), its top edge's middle at
  // y - 2.5. `w` only says whether the front shows the tails (w <= 0).
  const x = hx(k),
    by = y - 2.5;
  const band =
    wrapBand(k, by, 5, fill) + k.line(wrapBandLine(k, by, 5, 0.52, 1), edge, 1);
  // The knot sits behind the head: its tails fly out from behind, or from
  // the back of the head in profile.
  const [ex, ey] = onWrapBand(k, by, 5, k.side ? -k.side * 0.92 : 0.9);
  const kx = k.back ? x : ex;
  const ky = k.back ? y + 4 : ey + 0.5;
  const s = k.side ? -k.side : 1;
  const tails =
    k.path(
      `M${kx} ${ky}q${s * 9} -4 ${s * 15} 2q${-s * 6} 1 ${-s * 15} -2Z`,
      fill,
      k.ink,
      0.7,
    ) +
    k.path(
      `M${kx} ${ky}q${s * 8} 6 ${s * 11} 13q${-s * 5} -3 ${-s * 11} -13Z`,
      fill,
      k.ink,
      0.7,
    );
  return k.back
    ? band + k.circle(kx, ky, 3, fill, k.ink, 0.7) + tails
    : k.side
      ? tails + band
      : band + (w > 0 ? "" : tails);
}
/** A kanzashi hairpin: a stem through the hair and its ornament at (x, y). */
const kanzashi = (k: Kit, x: number, y: number, top: string) =>
  k.line(
    `M${x - (k.side || 1) * 8} ${y + 6}L${x + (k.side || 1) * 4} ${y - 2}`,
    GOLD_D,
    1.4,
  ) + top;
/** Dangling strips (bira-bira) of gold beads under an ornament. */
const biraBira = (k: Kit, x: number, y: number, n: number, i0 = 0) =>
  Array.from({ length: n }, (_, i) => {
    const dx = (i - (n - 1) / 2) * 2.2,
      len = 7 + (i % 2) * 3;
    return (
      k.line(`M${f(x + dx)} ${y}v${len}`, GOLD, 0.7) +
      k.lume(
        "chase",
        k.circle(x + dx, y + len, 0.9, "#fff3a8", "none", 0),
        i0 + i,
        "#fff3a8",
      )
    );
  }).join("");

// ---- Held pieces re-forged (their own taken off: SkinArt.heldOff in wa-art.ts).
/** The Chochin Obake's lantern: a red paper chochin with a cheeky face. */
function chochin(k: Kit) {
  const { x, y } = lanternSpot(k);
  const ribs = [-5, -1.5, 2, 5.5]
    .map((d) =>
      k.line(
        `M${x - 8.5} ${y + d}Q${x} ${y + d + 1.5} ${x + 8.5} ${y + d}`,
        VERM_D,
        0.6,
      ),
    )
    .join("");
  const d = k.side ? -k.side : 1;
  const face = k.back
    ? ""
    : k.circle(x + d * 3, y - 1.6, 1.9, WHITE, INK, 0.5) +
      k.circle(x + d * 3.4, y - 1.4, 0.9, INK, "none", 0) +
      // One wink, and the long tongue a chochin-obake sticks out.
      k.line(
        `M${x - d * 4.5} ${y - 1.6}q${d * 1.4} -1.4 ${d * 2.8} 0`,
        INK,
        0.7,
      ) +
      k.path(
        `M${x - 2.4} ${y + 3}Q${x} ${y + 5} ${x + 2.4} ${y + 3}Q${x + 1.6} ${y + 9} ${x} ${y + 10}Q${x - 1.4} ${y + 8} ${x - 2.4} ${y + 3}Z`,
        "#ff6a7a",
        INK,
        0.5,
      );
  k.put(
    "tail",
    k.rect(x - 6, y - 12, 12, 3.2, 1, INK, INK, 0.4) +
      k.lume(
        "pulse",
        k.path(
          `M${x - 7} ${y - 9}Q${x - 11} ${y + 0.5} ${x - 7} ${y + 9}H${x + 7}Q${x + 11} ${y + 0.5} ${x + 7} ${y - 9}Z`,
          "#f05a3a",
          VERM_D,
          0.8,
        ),
        2,
        "#ffb36a",
      ) +
      ribs +
      face +
      k.rect(x - 6, y + 9, 12, 3.2, 1, INK, INK, 0.4),
  );
}
/** The Taiyaki cook's chestnut becomes a fresh taiyaki, warm from the iron. */
function taiyaki(k: Kit) {
  putInPaw(
    k,
    (x, y) =>
      k.path(
        `M${x - 10} ${y + 1}Q${x - 4} ${y - 7} ${x + 5} ${y - 3}L${x + 11} ${y - 8}Q${x + 10} ${y + 1} ${x + 11} ${y + 9}L${x + 5} ${y + 4}Q${x - 4} ${y + 9} ${x - 10} ${y + 1}Z`,
        "#d9953a",
        WOOD_D,
        0.9,
      ) +
      // Its scales, eye and fin from the iron, lit as if just cooked.
      k.line(
        `M${x - 2} ${y - 2}q2 2 0 4M${x + 1} ${y - 2.5}q2 2.5 0 5M${x - 5} ${y + 3}q4 1.6 8 0`,
        "#a8601e",
        0.6,
      ) +
      k.circle(x - 6, y - 0.5, 1.1, INK, "none", 0) +
      k.lume(
        "pulse",
        k.path(
          `M${x - 8} ${y - 1}Q${x - 2} ${y - 6} ${x + 4} ${y - 3}`,
          "none",
          "#ffe0a0",
          1.1,
        ),
        4,
        "#ffd27a",
      ) +
      k.lume(
        "blink",
        k.line(
          `M${x - 3} ${y - 9}q-2 -3 0 -6M${x + 2} ${y - 9}q2 -3 0 -6`,
          "#ffffff",
          0.9,
        ),
        5,
        "#ffffff",
      ),
  );
}

/**
 * Two stalks of pampas grass tucked by the ear, leaning clear of it: each
 * plume is a fluffy tail that arches over at its tip, built of tufts over one
 * edge of ink, so it reads at battle size.
 */
function pampas(k: Kit, x: number, y: number) {
  const away = -k.side || 1;
  const stalk = (foot: number, tall: number, arch: number) => {
    const x0 = x + away * foot;
    // Along the stalk (0 at its foot, 1 at the tip): it bows outward.
    const at = (t: number): [number, number] => [
      x0 + away * arch * t ** 2.4,
      y + 5 - tall * (t - 0.12 * t ** 4),
    ];
    const through = (from: number, to: number) =>
      `M${[0, 1, 2, 3, 4, 5]
        .map((i) =>
          at(from + ((to - from) * i) / 5)
            .map(f)
            .join(" "),
        )
        .join("L")}`;
    const tufts = [0.42, 0.53, 0.64, 0.75, 0.86, 0.96].map((t, i) => {
      const [tx, ty] = at(t),
        [ax, ay] = at(t + 0.05),
        turn = (Math.atan2(ay - ty, ax - tx) * 180) / Math.PI,
        wide = [2.6, 3.8, 4.6, 4.6, 3.8, 2.6][i];
      return `<ellipse cx="${f(tx)}" cy="${f(ty)}" rx="5.4" ry="${wide}" transform="rotate(${f(turn)} ${f(tx)} ${f(ty)})"/>`;
    });
    // Fine hairs that lie along the plume.
    const hairs = [
      [0.46, 0.66, 0],
      [0.62, 0.86, 1.9],
      [0.6, 0.82, -1.9],
      [0.8, 0.98, 0.4],
    ]
      .map(([from, to, beside]) => {
        const [ax, ay] = at(from),
          [bx, by] = at(to);
        return `M${f(ax + beside)} ${f(ay)}L${f(bx + beside * 0.6)} ${f(by)}`;
      })
      .join("");
    return (
      k.line(through(0, 0.5), k.ink, 2.8) +
      k.line(through(0, 0.5), "#b89a4a", 1.5) +
      `<g data-plume="1" fill="${k.ink}" stroke="${k.ink}" stroke-width="2">${tufts.join("")}</g>` +
      `<g fill="#fbf3dc" stroke="none">${tufts.join("")}</g>` +
      k.line(hairs, "#d9bf86", 0.9)
    );
  };
  return stalk(4, 36, 22) + stalk(0, 48, 11);
}

export const WA: Record<CharacterId, Design> = {
  // Raiju, the thunder beast: a storm-indigo haori with a running
  // lightning fret that lights in a run, a storm-cloud headband with a gold
  // bolt pin, and from behind a thundercloud swirl crackling with light.
  voltkit(k) {
    const coat = INDIGO;
    const cloud = (x: number, y: number, s: number, fill: string) =>
      k.path(
        `M${x - 8 * s} ${y + 3 * s}Q${x - 10 * s} ${y - 3 * s} ${x - 4 * s} ${y - 3 * s}Q${x - 2 * s} ${y - 8 * s} ${x + 3 * s} ${y - 5 * s}Q${x + 9 * s} ${y - 6 * s} ${x + 8 * s} ${y + 1 * s}Q${x + 11 * s} ${y + 4 * s} ${x + 6 * s} ${y + 5 * s}H${x - 6 * s}Q${x - 10 * s} ${y + 5 * s} ${x - 8 * s} ${y + 3 * s}Z`,
        fill,
        k.ink,
        0.7,
      );
    const bolt = (x: number, y: number, s: number) =>
      k.path(
        `M${x + 1 * s} ${y - 5 * s}L${x - 2.6 * s} ${y + 0.6 * s}H${x}L${x - 1 * s} ${y + 5 * s}L${x + 2.6 * s} ${y - 0.8 * s}H${x}Z`,
        "#fff36a",
        k.ink,
        0.4,
      );
    if (k.back)
      backUnder(
        k,
        coat,
        inazuma(k, k.B + k.hem - 6, GOLD) +
          cloud(k.C, k.T + 18, 1.5, "#5a6ab8") +
          k.lume("pulse", bolt(k.C + 2, k.T + 26, 1.4), 1, "#fff36a"),
      );
    else
      k.put(
        "body",
        torso(
          k,
          coat,
          eri(k, GOLD, "#3a4a9a") +
            k.lume(
              "chase",
              inazuma(k, k.B + k.hem - 6, GOLD, 1.5),
              0,
              "#fff36a",
            ) +
            // A thunder-orb on the haori's cord, crackling.
            (k.side
              ? ""
              : k.line(
                  `M${cx(k) - 8} ${k.T + 18}Q${cx(k)} ${k.T + 24} ${cx(k) + 8} ${k.T + 18}`,
                  GOLD,
                  1.1,
                ) +
                k.lume(
                  "pulse",
                  k.circle(cx(k), k.T + 23, 2.6, "#bfe9ff", "#fff36a", 0.8),
                  2,
                  "#bfe9ff",
                )),
        ),
      );
    const y = k.ht + 12,
      x = hx(k);
    k.put(
      "flame",
      // The band wraps the head, meeting its outline on both sides.
      wrapBand(k, y - 1.5, 5, "#5a6ab8") +
        (k.back
          ? cloud(x, y - 2, 1.4, "#7a8ad0")
          : cloud(x + (k.side ? k.side * 14 : -18), y - 6, 1.5, "#7a8ad0") +
            (k.side ? "" : cloud(x + 20, y - 4, 1.15, "#7a8ad0"))) +
        (k.back
          ? ""
          : k.lume(
              "pulse",
              bolt(x + (k.side ? k.side * 16 : -17), y - 5, 1.8),
              0,
              "#fff36a",
            ) + glint(k, x + (k.side ? k.side * 22 : -10), y - 12, 1.8, 1)),
    );
  },
  // Wadaiko, the taiko drummer: an indigo happi coat with a vermilion front
  // band and wave pattern at the hem, a white hachimaki with its knot, a
  // small shime-daiko at the hip whose skin glows with each beat and the
  // two bachi crossed on the back. Its own flame crest rises through.
  cindrake(k) {
    const coat = INDIGO;
    const bachi = (x0: number, y0: number, x1: number, y1: number, i: number) =>
      k.line(`M${x0} ${y0}L${x1} ${y1}`, WOOD_D, 3.4) +
      k.line(`M${x0} ${y0}L${x1} ${y1}`, "#d9a868", 2.2) +
      k.lume("pulse", k.circle(x1, y1, 2, "#ffb347", "none", 0), i, "#ffb347");
    if (k.back) {
      backUnder(
        k,
        coat,
        seigaiha(k, k.B - 10, k.B + 2, "#6a7ad0") +
          k.circle(k.C, k.T + 20, 9, VERM, k.ink, 0.8) +
          blossom(k, k.C, k.T + 20, 6, WHITE, VERM),
      );
      k.put(
        "scarf",
        bachi(k.C - 22, k.B + 2, k.C + 18, k.T - 18, 0) +
          bachi(k.C + 22, k.B + 2, k.C - 18, k.T - 18, 1) +
          // Where they cross.
          backLoop(k, [k.C, k.B + 2 - 0.55 * (k.B - k.T + 20)], 0, WHITE),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          coat,
          seigaiha(k, k.B - 10, k.B + 2, "#6a7ad0") +
            coatBand(k, VERM) +
            k.rect(k.L - 2, k.B - 14, k.R - k.L + 4, 4, 0, WHITE, k.ink, 0.6),
        ),
      );
      // The shime-daiko at the hip: laced rims round a skin that glows.
      const dx = k.side ? cx(k) - k.side * 12 : k.L + 3,
        dy = k.B - 6;
      k.put(
        "body",
        k.rect(dx - 8, dy - 6, 16, 12, 2, "#8a3a22", k.ink, 0.7) +
          k.line(
            `M${dx - 7} ${dy - 5}L${dx - 3} ${dy + 5}L${dx + 1} ${dy - 5}L${dx + 5} ${dy + 5}`,
            "#f0e0c0",
            0.7,
          ) +
          k.lume(
            "pulse",
            `<ellipse cx="${dx}" cy="${dy - 6}" rx="8" ry="2.6" fill="#fff0d0" stroke="${k.ink}" stroke-width="0.6"/>`,
            1,
            "#ffd27a",
          ),
      );
    }
    k.put("flame", hachimaki(k, k.ht + 22, 28, WHITE, VERM));
  },
  // Koinobori: a carp streamer worn as a hood, its big eye and scales
  // flowing back over the head, a red koi-scale apron with gold scales that
  // glint, and a pole over the shoulder with a pinwheel (yaguruma) that
  // turns in light.
  tidefin(k) {
    const red = "#d8402e",
      scaleC = "#ffb36a";
    const scalesRow = (y0: number, y1: number) => {
      let d = "";
      for (let y = y0, row = 0; y < y1; y += 5, row++)
        for (let x = k.L - 2 + (row % 2) * 3; x < k.R + 2; x += 6)
          d += `M${f(x)} ${y}q3 4 6 0`;
      return k.line(d, scaleC, 0.8);
    };
    if (k.back)
      backUnder(
        k,
        red,
        scalesRow(k.T + 4, k.B - 2) +
          k.lume(
            "twinkle",
            k.path(k.star(k.C, k.T + 18, 3, 4, 0.3), "#fff3a8", "none", 0),
            1,
            "#fff3a8",
          ),
      );
    else
      k.put(
        "body",
        torso(
          k,
          red,
          scalesRow(k.T + 8, k.B) +
            eri(k, GOLD, WHITE, 4) +
            obi(k, INDIGO, GOLD),
        ),
      );
    // The streamer worn as a hat: a carp lying over the head-top, its open
    // mouth ringed in gold at the front, a big eye, scales, and the tail
    // fluttering out behind (to the side from the front).
    const x = hx(k),
      y = k.ht + 6;
    // The way the carp's head points: seen from behind, the other way.
    const d = k.side || (turnedRound(k) ? 1 : -1);
    const len = k.side ? 30 : 36;
    const head = x + d * len,
      tail = x - d * (len - 4);
    const carp =
      k.path(
        `M${head} ${y - 9}Q${x} ${y - 22} ${tail} ${y - 6}L${tail} ${y + 6}Q${x} ${y + 14} ${head} ${y + 9}Z`,
        red,
        k.ink,
        0.9,
      ) +
      // The tail's two lobes, fluttering.
      k.path(
        `M${tail} ${y - 6}L${tail - d * 14} ${y - 15}Q${tail - d * 9} ${y} ${tail - d * 15} ${y + 13}L${tail} ${y + 6}Z`,
        red,
        k.ink,
        0.8,
      ) +
      k.line(
        `M${tail - d * 2} ${y - 3}L${tail - d * 11} ${y - 10}M${tail - d * 2} ${y + 3}L${tail - d * 11} ${y + 9}`,
        scaleC,
        0.8,
      ) +
      // Scales in rows along the body.
      k.line(
        Array.from({ length: 4 }, (_, i) => {
          const sx = head - d * (12 + i * 9);
          return `M${sx} ${y - 8}q${-d * 4} 4 0 8M${sx - d * 4.5} ${y - 3}q${-d * 4} 4 0 8`;
        }).join(""),
        scaleC,
        0.9,
      ) +
      // The mouth ring and the eye.
      `<ellipse cx="${head}" cy="${y}" rx="3.4" ry="9" fill="#7a1a14" stroke="${GOLD}" stroke-width="2.2"/>` +
      k.circle(head - d * 9, y - 3, 4.4, WHITE, k.ink, 0.7) +
      k.lume(
        "pulse",
        k.circle(head - d * 9, y - 3, 2.4, "#2a6ad0", "none", 0),
        0,
        "#7fd0ff",
      ) +
      k.circle(head - d * 9.8, y - 3.8, 0.8, "#ffffff", "none", 0);
    k.put(
      "flame",
      k.back && !turnedRound(k)
        ? k.path(
            `M${x - 26} ${y + 6}Q${x} ${y - 20} ${x + 26} ${y + 6}Q${x} ${y + 12} ${x - 26} ${y + 6}Z`,
            red,
            k.ink,
            0.9,
          ) +
            k.line(
              `M${x - 14} ${y - 2}q4 4 8 0M${x} ${y - 4}q4 4 8 0M${x - 6} ${y + 3}q4 4 8 0`,
              scaleC,
              0.9,
            ) +
            k.path(
              `M${x - 6} ${y + 8}L${x - 14} ${y + 24}L${x} ${y + 16}L${x + 14} ${y + 24}L${x + 6} ${y + 8}Z`,
              red,
              k.ink,
              0.8,
            )
        : carp,
    );
    // In the paw, where its fin-blade was (legend-details.ts poleInHand).
    poleInHand(
      k,
      "pinwheel",
      (px, py) => {
        const blades = [0, 1, 2, 3, 4, 5]
          .map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return `<path d="M${px} ${py}L${f(px + Math.cos(a) * 12)} ${f(py + Math.sin(a) * 12)}L${f(px + Math.cos(a + 0.6) * 9)} ${f(py + Math.sin(a + 0.6) * 9)}Z" fill="${["#ff5a4a", "#ffd84a", "#4aa0ff"][i % 3]}" stroke="${k.ink}" stroke-width="0.5"/>`;
          })
          .join("");
        return (
          k.lume("pulse", blades, 3, "#ffd84a") +
          k.circle(px, py, 2.2, GOLD, k.ink, 0.5)
        );
      },
      INDIGO,
    );
  },
  // Maneki Neko, the beckoning lucky cat: a red bib on a bell collar, the
  // big gold bell ringing with light, a gold koban coin on the chest that
  // glints, and a red ribbon bow tied between the ears.
  auralynx(k) {
    const bib = "#d8302e";
    if (k.back) {
      backUnder(
        k,
        bib,
        k.line(
          `M${k.C - k.W} ${k.T + 6}Q${k.C} ${k.T + 12} ${k.C + k.W} ${k.T + 6}`,
          GOLD,
          1.4,
        ),
      );
    } else {
      const c = cx(k);
      // The bib (yodarekake) falls in a rounded point from the collar.
      k.put(
        "body",
        k.garment(
          k.path(
            k.side
              ? `M${k.L - 2} ${k.T - 2}H${k.R + 2}L${k.R + 2} ${k.T + 12}Q${c + k.side * 4} ${k.T + 30} ${k.L - 2} ${k.T + 14}Z`
              : `M${k.L - 2} ${k.T - 2}H${k.R + 2}L${k.R + 2} ${k.T + 10}Q${c} ${k.T + 34} ${k.L - 2} ${k.T + 10}Z`,
            bib,
            k.ink,
            0.8,
          ) +
            k.path(
              k.side
                ? `M${k.L} ${k.T + 12}Q${c + k.side * 4} ${k.T + 26} ${k.R} ${k.T + 10}`
                : `M${k.L} ${k.T + 9}Q${c} ${k.T + 30} ${k.R} ${k.T + 9}`,
              "none",
              GOLD,
              1.2,
            ),
        ),
      );
      // The koban: an oval gold coin with its lines and a twinkle.
      const kx = c + (k.side ? k.side * 6 : 9),
        ky = k.B - 12;
      k.put(
        "body",
        `<ellipse cx="${kx}" cy="${ky}" rx="5.4" ry="7.6" fill="${GOLD}" stroke="${GOLD_D}" stroke-width="0.8"/>` +
          k.line(
            `M${kx - 3} ${ky - 4}H${kx + 3}M${kx - 3.4} ${ky - 1}H${kx + 3.4}M${kx - 3.4} ${ky + 2}H${kx + 3.4}M${kx - 3} ${ky + 5}H${kx + 3}`,
            GOLD_D,
            0.5,
          ) +
          glint(k, kx - 1.6, ky - 3.4, 1.8, 3),
      );
      // The bell on its collar cord.
      // It hangs from the plum-blossom clasp at the collar.
      const bx = c + k.side * 2,
        by = k.T + 17;
      k.put(
        "body",
        k.line(
          `M${k.L + 2} ${k.T}Q${c} ${k.T + 8} ${k.R - 2} ${k.T}`,
          VERM,
          2.2,
        ) +
          k.line(`M${bx} ${k.T + 8}V${by - 4}`, VERM, 1.2) +
          k.lume(
            "pulse",
            k.circle(bx, by, 4.6, GOLD, GOLD_D, 0.8),
            1,
            "#fff3a8",
          ) +
          k.line(`M${bx - 4.4} ${by - 0.6}H${bx + 4.4}`, GOLD_D, 0.6) +
          k.circle(bx, by + 2, 1, INK, "none", 0) +
          k.line(`M${bx} ${by + 2}V${by + 4.4}`, INK, 0.6) +
          glint(k, bx - 1.6, by - 2, 1.4, 2),
      );
    }
    // The ribbon bow between the ears.
    const x = hx(k),
      y = k.ht + 8;
    k.put(
      "flame",
      k.back
        ? k.path(`M${x - 8} ${y}Q${x} ${y - 4} ${x + 8} ${y}`, "none", VERM, 2)
        : k.path(
            `M${x} ${y}Q${x - 18} ${y - 13} ${x - 18} ${y + 1}Q${x - 15} ${y + 10} ${x} ${y}Z`,
            VERM,
            k.ink,
            0.8,
          ) +
            k.path(
              `M${x} ${y}Q${x + 18} ${y - 13} ${x + 18} ${y + 1}Q${x + 15} ${y + 10} ${x} ${y}Z`,
              VERM,
              k.ink,
              0.8,
            ) +
            k.line(
              `M${x - 4} ${y - 1}Q${x - 11} ${y - 6} ${x - 14} ${y}M${x + 4} ${y - 1}Q${x + 11} ${y - 6} ${x + 14} ${y}`,
              "#ff8a7a",
              0.9,
            ) +
            k.path(
              `M${x - 2} ${y + 2}l-5 10l4 -1ZM${x + 2} ${y + 2}l5 10l-4 -1Z`,
              VERM,
              k.ink,
              0.6,
            ) +
            k.circle(x, y, 3.2, GOLD, GOLD_D, 0.6) +
            glint(k, x - 0.6, y - 0.8, 1.2, 4),
    );
  },
  // Hotaru, a summer night of fireflies: a navy yukata with fireflies that
  // blink on and off across it, an obi with an uchiwa fan tucked at the
  // back, and a kanzashi with a firefly perched on a reed.
  lumoth(k) {
    const yukata = "#1e2a5a";
    const flies = (pts: [number, number][], i0 = 0) =>
      pts
        .map(([x, y], i) =>
          k.lume(
            "blink",
            k.circle(x, y, 1.3, "#d8ff6a", "none", 0) +
              k.circle(x, y, 2.6, "#d8ff6a33", "none", 0),
            i0 + i,
            "#d8ff6a",
          ),
        )
        .join("");
    const reeds = (x0: number) =>
      k.line(
        `M${x0} ${k.B + 4}Q${x0 + 2} ${k.B - 8} ${x0 - 2} ${k.B - 16}M${x0 + 6} ${k.B + 4}Q${x0 + 5} ${k.B - 6} ${x0 + 9} ${k.B - 13}`,
        "#4a7a6a",
        0.9,
      );
    if (k.back) {
      backUnder(
        k,
        yukata,
        reeds(k.C - 14) +
          reeds(k.C + 8) +
          flies([
            [k.C - 12, k.T + 10],
            [k.C + 9, k.T + 16],
            [k.C - 3, k.T + 24],
          ]) +
          obi(k, "#f0d890", VERM),
      );
      // The uchiwa fan tucked in the obi.
      k.put(
        "scarf",
        k.line(`M${k.C + 6} ${k.B - 12}L${k.C + 14} ${k.T + 4}`, WOOD_D, 1.4) +
          k.circle(k.C + 15, k.T + 1, 8, WHITE, k.ink, 0.7) +
          k.circle(k.C + 15, k.T + 1, 3.4, "#7ab8ff", "none", 0),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          yukata,
          reeds(k.L + 4) +
            reeds(k.R - 10) +
            eri(k, "#f0d890", WHITE, 4) +
            flies([
              [k.L + 6, k.T + 14],
              [k.R - 7, k.T + 22],
              [cx(k) + 4, k.B - 6],
            ]) +
            obi(k, "#f0d890", VERM),
        ),
      );
      // The uchiwa tucked in the obi at the back peeks over the shoulder.
      const s = k.side ? -k.side : 1,
        uy = k.T - 14,
        ux = overShoulder(k, { side: 16, front: 30 }, s, uy, 6);
      k.put(
        "body",
        k.line(`M${k.C + s * 6} ${k.B - 12}L${ux} ${uy + 8}`, WOOD_D, 1.6) +
          slungProp(
            "uchiwa",
            k.circle(ux, uy, 10, WHITE, k.ink, 0.8) +
              k.circle(ux, uy, 7.4, "#7ab8ff", "none", 0) +
              k.lume(
                "blink",
                k.circle(ux + 2, uy - 2, 1.6, "#d8ff6a", "none", 0),
                4,
                "#d8ff6a",
              ),
          ),
      );
      // Fireflies resting on the wings' edges.
      k.put(
        "wings",
        flies(
          k.side
            ? [
                [k.C - k.side * 30, k.T - 8],
                [k.C - k.side * 36, k.T + 14],
              ]
            : [
                [k.L - 26, k.T - 6],
                [k.R + 26, k.T - 2],
                [k.L - 30, k.T + 18],
                [k.R + 30, k.T + 20],
              ],
          5,
        ),
      );
    }
    // A kanzashi: a reed with a firefly at its tip.
    const x = hx(k) + (k.side ? -k.side * 14 : 22),
      y = k.ht + 10;
    k.put(
      "flame",
      kanzashi(
        k,
        x,
        y,
        k.circle(x + (k.side || 1) * 4, y - 2, 2.4, "#2a2a2a", k.ink, 0.4) +
          k.lume(
            "pulse",
            k.circle(x + (k.side || 1) * 5.5, y, 2, "#d8ff6a", "none", 0),
            0,
            "#d8ff6a",
          ),
      ) + biraBira(k, x - (k.side || 1) * 2, y + 4, 3, 1),
    );
  },
  // Tanabata, the star festival: a deep-blue kimono with the Milky Way
  // across it in stars that light in a run, a bamboo branch over the
  // shoulder hung with wish strips (tanzaku) in five colours, and a star
  // kanzashi with dangling gold beads.
  mystowl(k) {
    const robe = "#1f3a7a";
    const milky = (y0: number) =>
      k.path(
        `M${k.L - 2} ${y0 + 14}Q${k.C} ${y0 - 2} ${k.R + 2} ${y0 + 4}L${k.R + 2} ${y0 + 10}Q${k.C} ${y0 + 4} ${k.L - 2} ${y0 + 22}Z`,
        "#4a6ac8",
        "none",
        0,
      ) +
      [0, 1, 2, 3, 4]
        .map((i) =>
          k.lume(
            "chase",
            k.path(
              k.star(
                k.L + 4 + i * ((k.R - k.L - 8) / 4),
                y0 + 13 - i * 2 + (i % 2) * 3,
                1.8,
                5,
                0.45,
              ),
              "#fff3a8",
              "none",
              0,
            ),
            i,
            "#fff3a8",
          ),
        )
        .join("");
    if (k.back) backUnder(k, robe, milky(k.T + 8) + obiBow(k, "#c8a0f0", GOLD));
    else
      k.put(
        "body",
        torso(
          k,
          robe,
          milky(k.T + 12) + eri(k, GOLD, WHITE) + obi(k, "#c8a0f0", VERM),
        ),
      );
    onPole(
      k,
      (px, py) => {
        const strips = ["#ff6a8a", "#ffd84a", "#6ad0ff", "#7ae07a", "#c890ff"]
          .map((c, i) => {
            const sx = px - 10 + i * 5,
              sy = py + 2 + (i % 2) * 4;
            return (
              k.line(`M${sx} ${sy - 2}V${sy}`, "#7a9a5a", 0.5) +
              k.lume(
                "chase",
                k.rect(sx - 1.6, sy, 3.2, 9, 0.4, c, k.ink, 0.4),
                i,
                c,
              )
            );
          })
          .join("");
        return (
          k.line(
            `M${px - 12} ${py}Q${px} ${py - 4} ${px + 12} ${py + 1}`,
            "#5a9a4a",
            1.6,
          ) +
          k.path(
            `M${px - 6} ${py - 1}l-3 -5l5 3ZM${px + 6} ${py - 1}l4 -5l-1 6Z`,
            "#7ac05a",
            k.ink,
            0.4,
          ) +
          strips
        );
      },
      GOLD,
    );
    const x = hx(k) + (k.side ? -k.side * 12 : -22),
      y = k.ht + 10;
    k.put(
      "flame",
      kanzashi(
        k,
        x,
        y,
        k.lume(
          "pulse",
          k.path(
            k.star(x + (k.side || -1) * 4, y - 3, 4.4, 5, 0.45),
            GOLD,
            GOLD_D,
            0.6,
          ),
          0,
          "#fff3a8",
        ),
      ) + biraBira(k, x, y + 2, 4, 2),
    );
  },
  // Yoroi Musha, an armoured warrior: lamellar armour in navy rows laced
  // with vermilion, broad shoulder plates (sode), a kabuto helmet with side
  // flaps and a gold crescent crest that gleams, and from behind the great
  // ornamental knot (agemaki) on the back plate.
  terradon(k) {
    const plate = "#2a3266",
      lace = VERM;
    const rows = (y0: number, y1: number) => {
      let out = "";
      for (let y = y0; y < y1; y += 6)
        out +=
          k.rect(k.L - 2, y, k.R - k.L + 4, 5.4, 0.6, plate, k.ink, 0.5) +
          k.line(`M${k.L} ${y + 2.7}H${k.R}`, lace, 1);
      let d = "";
      for (let x = k.L + 2; x < k.R; x += 5) d += `M${x} ${y0}V${y1}`;
      return out + k.line(d, "#c85a3a", 0.4);
    };
    if (k.back) {
      backUnder(k, plate, rows(k.T, k.B));
      // The agemaki: a vermilion butterfly knot and its tassels.
      const y = k.T + 14;
      k.put(
        "scarf",
        k.path(
          `M${k.C} ${y}q-10 -8 -12 0q2 8 12 0Zm0 0q10 -8 12 0q-2 8 -12 0Z`,
          lace,
          k.ink,
          0.7,
        ) +
          k.line(
            `M${k.C - 2} ${y + 2}l-5 12M${k.C + 2} ${y + 2}l5 12`,
            lace,
            1.6,
          ) +
          k.lume(
            "pulse",
            k.circle(k.C, y, 2.2, GOLD, GOLD_D, 0.5),
            1,
            "#fff3a8",
          ),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          plate,
          rows(k.T + 4, k.B + 4) +
            k.rect(
              k.L - 2,
              k.T - 2,
              k.R - k.L + 4,
              7,
              0,
              "#5a3a22",
              k.ink,
              0.6,
            ),
        ),
      );
      // The sode: broad lacquered plates hanging from the shoulders.
      const sode = (x: number, s: number) =>
        k.path(
          `M${x} ${k.T - 2}L${x + s * 12} ${k.T}L${x + s * 14} ${k.T + 22}L${x + s * 1} ${k.T + 20}Z`,
          plate,
          k.ink,
          0.8,
        ) +
        k.line(
          `M${x + s * 0.5} ${k.T + 5}L${x + s * 13} ${k.T + 7}M${x + s * 0.8} ${k.T + 11}L${x + s * 13.5} ${k.T + 13}M${x + s * 1} ${k.T + 17}L${x + s * 14} ${k.T + 19}`,
          lace,
          1,
        );
      k.put(
        "body",
        k.side
          ? sode(cx(k) - k.side * 6, k.side)
          : sode(k.L - 2, -1) + sode(k.R + 2, 1),
      );
    }
    // The kabuto: the bowl on the head-top, flared side flaps (fukigaeshi),
    // and the gold crescent crest (maedate) above the brow.
    const x = hx(k),
      y = k.ht + 18,
      w = k.side ? 30 : 36;
    // In profile the bowl covers as much of a redesigned skull as of today's.
    const worn = (svg: string) =>
      k.side ? tiedRound(k, y, [x - 36, x + 36]).fit(svg) : svg;
    const bowl = k.path(
      `M${x - w} ${y + 2}Q${x - w - 2} ${k.ht - 10} ${x} ${k.ht - 12}Q${x + w + 2} ${k.ht - 10} ${x + w} ${y + 2}Q${x} ${y - 6} ${x - w} ${y + 2}Z`,
      plate,
      k.ink,
      0.9,
    );
    const ridges = k.line(
      `M${x - w * 0.5} ${y - 2}Q${x - w * 0.55} ${k.ht - 4} ${x - 4} ${k.ht - 10}M${x + w * 0.5} ${y - 2}Q${x + w * 0.55} ${k.ht - 4} ${x + 4} ${k.ht - 10}M${x} ${y - 4}V${k.ht - 11}`,
      "#4a5290",
      1,
    );
    const flap = (s: number) =>
      k.path(
        `M${x + s * (w - 2)} ${y}L${x + s * (w + 12)} ${y - 8}L${x + s * (w + 13)} ${y + 2}L${x + s * (w + 2)} ${y + 8}Z`,
        plate,
        k.ink,
        0.8,
      ) +
      k.line(`M${x + s * w} ${y + 2}L${x + s * (w + 11)} ${y - 4}`, lace, 1);
    const crest = k.back
      ? ""
      : (() => {
          const cxx = x + (k.side ? k.side * 10 : 0),
            cy = y - 14;
          return (
            k.lume(
              "pulse",
              k.path(
                `M${cxx - 13} ${cy - 10}Q${cxx} ${cy + 8} ${cxx + 13} ${cy - 10}Q${cxx} ${cy + 2} ${cxx - 13} ${cy - 10}Z`,
                GOLD,
                GOLD_D,
                0.7,
              ),
              0,
              "#fff3a8",
            ) + glint(k, cxx - 6, cy - 4, 1.6, 2)
          );
        })();
    k.put(
      "flame",
      worn(
        (k.side
          ? flap(-k.side)
          : k.back
            ? flap(-1) + flap(1)
            : flap(-1) + flap(1)) +
          bowl +
          ridges +
          k.path(
            `M${x - w - 1} ${y + 1}Q${x} ${y - 7} ${x + w + 1} ${y + 1}`,
            "none",
            GOLD,
            1.6,
          ) +
          crest,
      ),
    );
  },
  // Chochin Obake, the friendly lantern ghost: the hood folds in paper
  // ribs like a chochin, a vermilion haori dotted with little ghost-fire
  // flames that flicker, and its lantern turned into a red chochin with a
  // wink and a long tongue.
  duskveil(k) {
    const coat = "#c8402e";
    const wisps = (pts: [number, number][], i0 = 0) =>
      pts
        .map(([x, y], i) =>
          k.lume(
            "blink",
            k.path(
              `M${x} ${y + 3}Q${x - 3} ${y} ${x} ${y - 4}Q${x + 3} ${y} ${x} ${y + 3}Z`,
              "#8ff5e6",
              "none",
              0,
            ),
            i0 + i,
            "#8ff5e6",
          ),
        )
        .join("");
    if (k.back)
      backUnder(
        k,
        coat,
        wisps([
          [k.C - 10, k.T + 12],
          [k.C + 10, k.T + 18],
          [k.C, k.T + 28],
        ]) + k.line(`M${k.L} ${k.B - 4}H${k.R}`, INK, 2.4),
      );
    else
      k.put(
        "body",
        torso(
          k,
          coat,
          eri(k, INK, CREAM) +
            wisps([
              [k.L + 6, k.T + 16],
              [k.R - 6, k.T + 24],
            ]) +
            k.rect(k.L - 2, k.B - 6, k.R - k.L + 4, 3, 0, INK, k.ink, 0.5),
        ),
      );
    // Paper ribs across the hood's crown and the black rim of a chochin.
    const x = hx(k),
      top = k.ht;
    const ribs = [10, 20, 30, 40]
      .map((d, i) => {
        const w = 14 + i * 6;
        return k.line(
          `M${x - w} ${top + d}Q${x} ${top + d + 3} ${x + w} ${top + d}`,
          "#ffffff55",
          0.9,
        );
      })
      .join("");
    k.put("flame", k.rect(x - 6, top - 3, 12, 4, 1.5, INK, INK, 0.4) + ribs);
    chochin(k);
  },
  // Karakuri, an Edo automaton: a bamboo-green haori over a striped hakama,
  // brass gear buttons that light in a run, a round cap with a gear on it,
  // and a wind-up key in the back that glows as it turns.
  coilemur(k) {
    const coat = "#3a7a4a";
    const gear = (x: number, y: number, r: number, fill = GOLD) =>
      k.path(k.star(x, y, r, 8, 0.78), fill, GOLD_D, 0.5) +
      k.circle(x, y, r * 0.38, "#3a2a1a", "none", 0);
    const stripes = k.line(
      Array.from(
        { length: 7 },
        (_, i) =>
          `M${f(k.L + 3 + i * ((k.R - k.L - 6) / 6))} ${k.B - 12}V${k.B + k.hem + 4}`,
      ).join(""),
      "#2a2440",
      1.2,
    );
    if (k.back) {
      backUnder(
        k,
        coat,
        k.rect(
          k.L - 2,
          k.B - 12,
          k.R - k.L + 4,
          16 + k.hem,
          0,
          "#8a8aa0",
          "none",
          0,
        ) + stripes,
      );
      // The wind-up key, a gold bow on a stem, its glow pulsing.
      const y = k.T + 18;
      k.put(
        "scarf",
        k.rect(k.C - 1.6, y - 2, 3.2, 10, 1, GOLD_D, k.ink, 0.5) +
          k.lume(
            "pulse",
            k.path(
              `M${k.C} ${y - 2}q-12 -4 -12 -10q0 -6 12 -2q12 -4 12 2q0 6 -12 10Z`,
              GOLD,
              GOLD_D,
              0.8,
            ),
            1,
            "#fff3a8",
          ) +
          k.circle(k.C - 6, y - 8, 1.8, "#3a2a1a", "none", 0) +
          k.circle(k.C + 6, y - 8, 1.8, "#3a2a1a", "none", 0),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          coat,
          k.rect(
            k.L - 2,
            k.B - 12,
            k.R - k.L + 4,
            16 + k.hem,
            0,
            "#8a8aa0",
            "none",
            0,
          ) +
            stripes +
            eri(k, CREAM, WHITE, 4),
        ),
      );
      const c = cx(k);
      k.put(
        "body",
        [0, 1, 2]
          .map((i) =>
            k.lume(
              "chase",
              gear(c + (k.side ? k.side * 7 : 10), k.T + 14 + i * 9, 2.6),
              i,
              "#fff3a8",
            ),
          )
          .join(""),
      );
    }
    // The round cap with its gear and a tassel.
    const x = hx(k),
      y = k.ht + 10,
      w = k.side ? 18 : 22;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 3}Q${x - w} ${y - 14} ${x} ${y - 15}Q${x + w} ${y - 14} ${x + w} ${y + 3}Q${x} ${y - 3} ${x - w} ${y + 3}Z`,
        "#2a2440",
        k.ink,
        0.8,
      ) +
        k.path(
          `M${x - w - 1} ${y + 2}Q${x} ${y - 5} ${x + w + 1} ${y + 2}`,
          "none",
          GOLD,
          1.6,
        ) +
        (k.back
          ? ""
          : k.lume(
              "pulse",
              gear(x + (k.side ? k.side * 6 : 0), y - 6, 5),
              0,
              "#fff3a8",
            )),
    );
  },
  // Taiyaki, the festival-stall cook: a knotted tenugui headscarf in a
  // wave print, an indigo apron (maekake) with a white taiyaki on it whose
  // eye glints, a striped kimono under it, and a fresh taiyaki in hand,
  // steaming, in place of its chestnut.
  pyranda(k) {
    const kimono = "#f0d8a8",
      apron = INDIGO;
    const fish = (x: number, y: number, s: number, fill: string) =>
      k.path(
        `M${x - 8 * s} ${y}Q${x - 3 * s} ${y - 6 * s} ${x + 4 * s} ${y - 2.4 * s}L${x + 9 * s} ${y - 6 * s}Q${x + 8 * s} ${y} ${x + 9 * s} ${y + 6 * s}L${x + 4 * s} ${y + 2.4 * s}Q${x - 3 * s} ${y + 6 * s} ${x - 8 * s} ${y}Z`,
        fill,
        "none",
        0,
      );
    const lines = k.line(
      Array.from(
        { length: 6 },
        (_, i) =>
          `M${f(k.L + 2 + i * ((k.R - k.L - 4) / 5))} ${k.T}V${k.B + k.hem + 4}`,
      ).join(""),
      "#d8a868",
      0.8,
    );
    if (k.back)
      backUnder(
        k,
        kimono,
        lines + k.line(`M${k.L} ${k.B - 18}H${k.R}`, apron, 2.4),
      );
    else {
      const c = cx(k);
      k.put(
        "body",
        torso(
          k,
          kimono,
          lines +
            eri(k, "#b8602e", WHITE, 4) +
            // The apron, its tie at the waist and the taiyaki printed on it.
            k.path(
              k.side
                ? `M${c - k.side * 4} ${k.B - 20}H${k.R + 2}V${k.B + 4}H${c - k.side * 4}Z`
                : `M${k.L + 2} ${k.B - 20}H${k.R - 2}V${k.B + 4}H${k.L + 2}Z`,
              apron,
              k.ink,
              0.7,
            ) +
            k.line(`M${k.L - 2} ${k.B - 20}H${k.R + 2}`, WHITE, 1.8) +
            (k.side
              ? ""
              : fish(c, k.B - 8, 1, WHITE) +
                k.lume(
                  "twinkle",
                  k.circle(c - 5, k.B - 9, 0.9, "#ffd27a", "none", 0),
                  3,
                  "#ffd27a",
                )),
        ),
      );
    }
    // The tenugui headscarf, tied with its knot standing up at the front.
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 28 : 34;
    const knotX = x + (k.side ? k.side * 10 : -14);
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 6} ${x} ${k.ht - 8}Q${x + w} ${k.ht - 6} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        "#3a6ab8",
        k.ink,
        0.8,
      ) +
        seigaiha(
          { ...k, L: x - w + 4, R: x + w - 4 } as Kit,
          k.ht - 2,
          y,
          "#a8c8ff",
        ) +
        (k.back
          ? k.path(`M${x - 4} ${y}l-6 10l6 -3l6 3Z`, "#3a6ab8", k.ink, 0.6)
          : k.path(
              `M${knotX} ${y - 2}l-6 -8l6 3l6 -3Z`,
              "#3a6ab8",
              k.ink,
              0.6,
            ) + k.circle(knotX, y - 2, 2.2, "#3a6ab8", k.ink, 0.6)),
    );
    taiyaki(k);
  },
  // Yukihime, the snow princess: a snow-white furisode with snow rings
  // (yukiwa) that twinkle, an ice-blue obi tied in a wide bow behind, red
  // camellia kanzashi with silver drops, and icicle beads at the sleeves.
  glacelle(k) {
    const robe = "#f4f6fb";
    const rings = (pts: [number, number, number][], i0 = 0) =>
      pts
        .map(([x, y, r], i) =>
          k.lume("twinkle", yukiwa(k, x, y, r, "#7ab8e8"), i0 + i, "#bfe9ff"),
        )
        .join("");
    const hemBand = k.path(
      `M${k.L - 2} ${k.B - 6}Q${k.C} ${k.B - 12} ${k.R + 2} ${k.B - 6}V${k.B + 6}H${k.L - 2}Z`,
      "#bcd8f4",
      "none",
      0,
    );
    if (k.back) {
      backUnder(
        k,
        robe,
        hemBand +
          rings([
            [k.C - 12, k.T + 10, 3.4],
            [k.C + 11, k.T + 20, 3],
          ]),
      );
      k.put("scarf", obiBow(k, "#7ab8e8", GOLD));
    } else
      k.put(
        "body",
        torso(
          k,
          robe,
          hemBand +
            eri(k, "#7ab8e8", WHITE, 4) +
            rings([
              [k.L + 7, k.T + 14, 3.2],
              [k.R - 7, k.T + 26, 2.8],
              [cx(k) + 2, k.B - 4, 2.6],
            ]) +
            obi(k, "#7ab8e8", VERM, "#dff6ff"),
        ),
      );
    // Camellia kanzashi: two red blooms with gold hearts, silver drops.
    const x = hx(k) + (k.side ? -k.side * 14 : 20),
      y = k.ht + 8;
    const camellia = (cx0: number, cy0: number, r: number) =>
      blossom(k, cx0, cy0, r, "#d8283e", "#ffd84a", false);
    k.put(
      "flame",
      kanzashi(
        k,
        x,
        y,
        camellia(x, y - 2, 5.4) + (k.side ? "" : camellia(x + 8, y + 3, 4)),
      ) +
        Array.from(
          { length: 3 },
          (_, i) =>
            k.line(
              `M${x - 2 + i * 2.4} ${y + 3}v${6 + i * 2}`,
              "#dff6ff",
              0.6,
            ) +
            k.lume(
              "chase",
              `<path d="M${x - 2 + i * 2.4} ${y + 9 + i * 2}l-1 1.6l1 2.4l1 -2.4Z" fill="#dff6ff"/>`,
              i,
              "#dff6ff",
            ),
        ).join(""),
    );
  },
  // Kyudoka, the kyudo archer: a white practice top over an indigo hakama,
  // a black chest guard (muneate), the tall asymmetric bow (yumi) slung on
  // the back with its string catching light, and a quiver of arrows with
  // fletching in arrow-feather print (yagasuri).
  halcyra(k) {
    const top = WHITE,
      hakama = INDIGO_D;
    const hak =
      k.rect(
        k.L - 2,
        k.B - 16,
        k.R - k.L + 4,
        22 + k.hem,
        0,
        hakama,
        "none",
        0,
      ) +
      k.line(
        `M${k.L + 6} ${k.B - 14}V${k.B + k.hem + 4}M${k.R - 6} ${k.B - 14}V${k.B + k.hem + 4}M${k.C} ${k.B - 14}V${k.B + k.hem + 4}`,
        "#2a3266",
        0.8,
      );
    // The bow: a long curve, the grip low (below the middle), its string.
    const bow = (bx: number, s: number) => {
      const y0 = k.T - 48,
        y1 = k.B + 10,
        grip = y0 + (y1 - y0) * 0.64;
      return (
        k.path(
          `M${bx} ${y0}Q${bx + s * 14} ${grip - 20} ${bx + s * 6} ${grip}Q${bx + s * 2} ${y1 - 8} ${bx - s * 2} ${y1}`,
          "none",
          WOOD_D,
          3,
        ) +
        k.path(
          `M${bx} ${y0}Q${bx + s * 14} ${grip - 20} ${bx + s * 6} ${grip}Q${bx + s * 2} ${y1 - 8} ${bx - s * 2} ${y1}`,
          "none",
          "#d9a868",
          1.6,
        ) +
        k.rect(bx + s * 6 - 2, grip - 3, 4, 7, 1, "#5a2a2a", k.ink, 0.4) +
        k.lume(
          "pulse",
          k.line(`M${bx} ${y0}L${bx - s * 2} ${y1}`, "#fff8e0", 0.6),
          1,
          "#fff8e0",
        )
      );
    };
    const arrows = (qx: number, qy: number) =>
      k.rect(qx - 4, qy, 8, 22, 2, "#3a2a1a", k.ink, 0.6) +
      [-2, 0, 2]
        .map(
          (d, i) =>
            k.line(`M${qx + d} ${qy}V${qy - 14}`, "#d9a868", 0.9) +
            k.lume(
              "chase",
              k.path(
                `M${qx + d} ${qy - 14}l-2 4h4Z`,
                i % 2 ? "#ffffff" : "#c890ff",
                k.ink,
                0.3,
              ),
              i,
              "#e8d8ff",
            ),
        )
        .join("");
    if (k.back) {
      backUnder(k, top, hak);
      const bx = k.C - 16;
      k.put(
        "scarf",
        bow(bx, 1) +
          backLoop(k, [bx + 7, k.T + 8], 0, hakama) +
          arrows(k.C + 12, k.T + 6),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          top,
          hak +
            eri(k, WHITE, WHITE, 4) +
            k.line(`M${k.L} ${k.B - 16}H${k.R}`, "#ffffff", 1.4),
        ),
      );
      // The muneate over the chest, its cords and a gold rim.
      const c = cx(k);
      k.put(
        "body",
        k.side
          ? k.path(
              `M${c - k.side * 2} ${k.T + 2}H${c + k.side * 12}V${k.T + 20}Q${c + k.side * 4} ${k.T + 24} ${c - k.side * 2} ${k.T + 18}Z`,
              INK,
              GOLD,
              0.7,
            )
          : k.path(
              `M${c + 2} ${k.T + 1}H${k.R - 1}V${k.T + 20}Q${c + 10} ${k.T + 26} ${c + 2} ${k.T + 18}Z`,
              INK,
              GOLD,
              0.7,
            ),
      );
      // Slung across the back: in profile its upper limb clears the back of
      // the head (head-fit.ts clearOfHead), so the head doesn't hide it.
      const s = k.side ? -k.side : -1;
      const bx = k.side
        ? clearOfHead(k, cx(k) - k.side * 20, browLine(k), s, 2)
        : k.L - 12;
      // A redesigned one's leans in on the back, its tip clear of the head.
      const lean = k.side && redesignOf(k.id) ? s * 10 : 0,
        bent = lean
          ? `<g transform="rotate(${lean} ${bx} ${k.T - 48})">${bow(bx, s)}</g>`
          : bow(bx, s);
      k.put("body", slungProp("bow", bent), true);
    }
  },
  // Yuzu Onsen, a hot-spring soak: a folded towel on the head with a yuzu
  // balanced on it, glowing gold, a striped bath yukata with a red obi, and
  // a wooden bath pail at the hip from which steam curls up in light.
  sunbara(k) {
    const yukata = "#f4f0e6";
    const stripes = k.line(
      Array.from(
        { length: 6 },
        (_, i) =>
          `M${f(k.L + 2 + i * ((k.R - k.L - 4) / 5))} ${k.T}V${k.B + 4}`,
      ).join(""),
      "#4a8ac8",
      1.4,
    );
    if (k.back)
      backUnder(
        k,
        yukata,
        stripes +
          k.rect(k.L - 2, k.B - 18, k.R - k.L + 4, 8, 0, VERM, k.ink, 0.6),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          yukata,
          stripes + eri(k, "#2a5a98", WHITE, 4) + obi(k, VERM, GOLD, "#ffe08a"),
        ),
      );
      // The pail: wooden staves, two copper hoops and steam curling up.
      const [px, py] = betweenPaws(k, { down: -1, ahead: 9 }, [
        k.side ? cx(k) + k.side * 14 : k.R + 2,
        k.B - 4,
      ]);
      k.put(
        "body",
        k.path(
          `M${px - 8} ${py - 8}H${px + 8}L${px + 6} ${py + 6}H${px - 6}Z`,
          "#d9a868",
          k.ink,
          0.7,
        ) +
          k.line(
            `M${px - 7.5} ${py - 4}H${px + 7.5}M${px - 6.5} ${py + 3}H${px + 6.5}`,
            "#c87a3a",
            1.1,
          ) +
          k.line(
            `M${px - 3} ${py - 8}V${py + 6}M${px + 3} ${py - 8}V${py + 6}`,
            "#b88a4a",
            0.4,
          ) +
          k.lume(
            "blink",
            k.line(
              `M${px - 3} ${py - 11}q-3 -4 0 -8q3 -4 0 -8M${px + 3} ${py - 11}q3 -4 0 -8`,
              "#ffffff",
              1,
            ),
            2,
            "#ffffff",
          ),
      );
    }
    // The towel folded on the head and the yuzu on top of it.
    const x = hx(k),
      y = k.ht + 2,
      w = k.side ? 16 : 20;
    k.put(
      "flame",
      k.rect(x - w, y - 4, w * 2, 8, 2.4, WHITE, k.ink, 0.8) +
        k.line(
          `M${x - w + 2} ${y - 1}H${x + w - 2}M${x - w + 2} ${y + 2}H${x + w - 2}`,
          "#b8d8f0",
          0.8,
        ) +
        k.lume(
          "pulse",
          k.circle(x, y - 13, 9, "#ffd23a", "#c89a1a", 0.9),
          0,
          "#ffe68a",
        ) +
        k.path(`M${x} ${y - 22}q4 -5 9 -3q-3 4 -9 3Z`, "#5ab04a", k.ink, 0.5) +
        glint(k, x - 3, y - 17, 2, 1),
    );
  },
  // Tsukimi Usagi, the moon-viewing rabbit: a pale kimono in susuki grass
  // print, a moon that glows behind the head between the ears, a stand of
  // moon-viewing dango on the chest, and its mallet a wooden kine for
  // pounding mochi.
  astrabun(k) {
    const robe = "#f6f0dc";
    const grass = (x0: number, y0: number) =>
      k.line(
        `M${x0} ${y0}Q${x0 + 2} ${y0 - 10} ${x0 + 8} ${y0 - 18}M${x0 + 4} ${y0}Q${x0 + 4} ${y0 - 8} ${x0 - 2} ${y0 - 15}`,
        "#b89a4a",
        0.9,
      ) +
      k.path(
        `M${x0 + 8} ${y0 - 18}q3 -2 2 -6q-3 2 -2 6Z`,
        "#e8d08a",
        "none",
        0,
      );
    if (k.back)
      backUnder(
        k,
        robe,
        grass(k.C - 14, k.B + 2) +
          grass(k.C + 4, k.B + 2) +
          obiBow(k, "#5a6ab8", GOLD),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          robe,
          grass(k.L + 2, k.B + 2) +
            grass(k.R - 10, k.B + 2) +
            eri(k, "#5a6ab8", WHITE, 4) +
            obi(k, "#5a6ab8", VERM),
        ),
      );
      // Three dango on a little stand (sanbo), each softly lit.
      const c = cx(k) + (k.side ? k.side * 6 : -10),
        y = k.B - 22;
      k.put(
        "body",
        k.path(
          `M${c - 8} ${y + 2}H${c + 8}L${c + 6} ${y + 7}H${c - 6}Z`,
          WOOD,
          k.ink,
          0.6,
        ) +
          k.lume(
            "pulse",
            k.circle(c - 3.6, y - 1, 3.4, "#fffaf0", k.ink, 0.5) +
              k.circle(c + 3.6, y - 1, 3.4, "#fffaf0", k.ink, 0.5) +
              k.circle(c, y - 6.4, 3.4, "#fffaf0", k.ink, 0.5),
            2,
            "#fff8e0",
          ),
      );
    }
    // From behind it is the nearest thing of all, over a redesigned head.
    if (!k.back || redesignOf(k.id)) {
      // Behind the head, past its back in profile (backdropBehindHead).
      const { x: mx, y: my, mark } = backdropBehindHead(k, k.ht - 18, 15);
      k.put(
        "wings",
        k.lume(
          "pulse",
          k
            .circle(mx, my, 15, "#fff3c4", "#f2c14e", 1)
            .replace("<circle", `<circle ${mark}`),
          0,
          "#fff3c4",
        ) +
          k.circle(mx - 4, my - 3, 3, "#f2e0a0", "none", 0) +
          k.circle(mx + 5, my + 4, 2, "#f2e0a0", "none", 0),
        true,
      );
    }
    const x = hx(k) + (k.side ? -k.side * 16 : 26),
      y = k.ht + 14;
    // In profile further forward, clear of the moon.
    if (redesignOf(k.id)) k.put("flame", pampas(k, x + k.side * 14, y));
    else
      k.put(
        "flame",
        `<g transform="translate(${x} ${y}) scale(1.6) translate(${-x} ${-y})">` +
          grass(x - 4, y + 6) +
          "</g>",
      );
  },
  // Daruma, the lucky roly-poly: a round crimson hood framing the face with
  // a gold border, gold cloud swirls on the chest where a daruma's beard
  // would be, lit from within, and from behind the round red body of a
  // daruma painted in gold.
  wombolder(k) {
    const red = "#c8202e";
    const swirl = (x: number, y: number, r: number, s = 1) =>
      k.path(
        `M${x} ${y}q${s * r} ${-r} ${s * r * 2} 0q${-s * r * 0.6} ${r * 0.8} ${-s * r * 1.2} 0`,
        "none",
        GOLD,
        1.1,
      );
    if (k.back)
      backUnder(
        k,
        red,
        k.circle(k.C, k.T + 22, 14, "none", GOLD, 1.4) +
          swirl(k.C - 10, k.T + 22, 4) +
          swirl(k.C + 2, k.T + 18, 4) +
          swirl(k.C - 4, k.T + 28, 4),
      );
    else {
      const c = cx(k);
      k.put(
        "body",
        torso(
          k,
          red,
          k.path(
            k.side
              ? `M${c - k.side * 2} ${k.T + 4}Q${c + k.side * 14} ${k.T + 10} ${c + k.side * 12} ${k.B - 2}Q${c} ${k.B + 2} ${c - k.side * 2} ${k.T + 4}Z`
              : `M${c - 16} ${k.T + 4}Q${c} ${k.T + 14} ${c + 16} ${k.T + 4}Q${c + 18} ${k.B} ${c} ${k.B + 2}Q${c - 18} ${k.B} ${c - 16} ${k.T + 4}Z`,
            "#f4ead2",
            k.ink,
            0.7,
          ) +
            k.lume(
              "pulse",
              swirl(c - 10, k.T + 16, 3.4) +
                swirl(c + 3, k.T + 16, 3.4) +
                swirl(c - 6, k.T + 25, 3.4) +
                swirl(c + 6, k.T + 25, 3.4, -1),
              1,
              "#fff3a8",
            ),
        ),
      );
    }
    // The hood: a crimson round over the head and down the sides, open at
    // the face, with a gold border round the opening.
    const x = hx(k),
      y = k.ht + 20,
      w = k.side ? 40 : 54;
    // The opening stands straight up beside the face and arches over it
    // high on the head-top, so the hood never reaches the eyes.
    const o = w - 6;
    // On a redesigned head, which is deeper, the profile covers the skull.
    const full = fullHeadwear(k, { open: 5, nape: 0.62, thick: 3 });
    const hood = k.back
      ? k.path(
          `M${x - w} ${y + 30}Q${x - w - 4} ${k.ht - 14} ${x} ${k.ht - 16}Q${x + w + 4} ${k.ht - 14} ${x + w} ${y + 30}Z`,
          red,
          k.ink,
          0.9,
        ) +
        swirl(x - 8, k.ht + 6, 5) +
        swirl(x + 4, k.ht + 2, 5)
      : full && k.side
        ? k.path(full.outline, red, k.ink, 0.9) +
          k.path(full.round(0.03), "none", GOLD, 2)
        : k.side
          ? k.path(
              `M${x + k.side * 18} ${y - 6}Q${x} ${k.ht - 18} ${x - k.side * w} ${y}L${x - k.side * (w - 2)} ${y + 34}L${x - k.side * 12} ${y + 34}L${x - k.side * 12} ${y + 2}Q${x - k.side * 6} ${y - 8} ${x + k.side * 18} ${y - 6}Z`,
              red,
              k.ink,
              0.9,
            ) +
            k.path(
              `M${x - k.side * 12} ${y + 34}L${x - k.side * 12} ${y + 2}Q${x - k.side * 6} ${y - 8} ${x + k.side * 18} ${y - 6}`,
              "none",
              GOLD,
              2,
            )
          : k.path(
              `M${x - w} ${y + 34}Q${x - w - 6} ${k.ht - 16} ${x} ${k.ht - 18}Q${x + w + 6} ${k.ht - 16} ${x + w} ${y + 34}L${x + o} ${y + 34}L${x + o} ${y}Q${x + o} ${y - 12} ${x} ${y - 12}Q${x - o} ${y - 12} ${x - o} ${y}L${x - o} ${y + 34}Z`,
              red,
              k.ink,
              0.9,
            ) +
            k.path(
              `M${x - o} ${y + 34}L${x - o} ${y}Q${x - o} ${y - 12} ${x} ${y - 12}Q${x + o} ${y - 12} ${x + o} ${y}L${x + o} ${y + 34}`,
              "none",
              GOLD,
              2,
            ) +
            swirl(x - 12, k.ht - 6, 4) +
            swirl(x + 4, k.ht - 8, 4);
    k.put(
      "flame",
      (full ? full.wrap(hood) : hood) +
        (k.back
          ? ""
          : glint(k, x + (k.side ? k.side * 4 : 0), k.ht - 8, 1.6, 2)),
    );
  },
  // Shinobi, the stealthy ninja: dusk-indigo shinobi garb bound at the
  // waist, a hood band with a steel brow plate (hachigane) that glints, a
  // long scarf trailing behind, and a shuriken at the belt whose points
  // flash in turn.
  shadopus(k) {
    const garb = "#2a2a4a";
    const shuriken = (x: number, y: number, r: number) =>
      k.path(k.star(x, y, r, 4, 0.32), "#c8ccd8", k.ink, 0.5) +
      k.circle(x, y, r * 0.22, garb, "none", 0);
    if (k.back)
      backUnder(
        k,
        garb,
        k.line(`M${k.L} ${k.B - 14}H${k.R}`, "#5a4a8a", 3) +
          k.line(`M${k.L + 2} ${k.T + 8}L${k.R - 2} ${k.B - 18}`, "#3a3a5a", 2),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          garb,
          eri(k, "#3a3a5a", "#5a4a8a", 4) +
            k.rect(
              k.L - 2,
              k.B - 16,
              k.R - k.L + 4,
              5,
              0,
              "#5a4a8a",
              k.ink,
              0.5,
            ) +
            k.line(
              `M${k.L} ${k.B - 6}l4 -2l4 2l4 -2l4 2l4 -2l4 2l4 -2l4 2l4 -2l4 2l4 -2l4 2`,
              "#3a3a5a",
              0.8,
            ),
        ),
      );
      const sx = cx(k) + (k.side ? k.side * 8 : -12),
        sy = k.B - 13;
      k.put(
        "body",
        k.lume("pulse", shuriken(sx, sy, 5), 1, "#e8f0ff") +
          glint(k, sx - 2, sy - 2, 1.4, 2),
      );
    }
    // The hood band round the brow with its steel plate, its tails flying.
    const x = hx(k),
      y = k.ht + 22,
      w = k.side ? 34 : 40;
    const plate = k.back
      ? ""
      : k.rect(
          x - (k.side ? 8 : 12) + (k.side ? k.side * 10 : 0),
          y - 4,
          k.side ? 16 : 24,
          8,
          1.4,
          "#b8c0d0",
          k.ink,
          0.6,
        ) +
        k.line(
          `M${x - 6 + (k.side ? k.side * 10 : 0)} ${y}h12`,
          "#8a90a0",
          0.6,
        ) +
        glint(k, x - 4 + (k.side ? k.side * 10 : 0), y - 1.6, 1.6, 0);
    // The hood (zukin) over the head-top, down to the band.
    const hood =
      k.path(
        `M${x - w - 2} ${y + 2}Q${x - w - 6} ${k.ht - 10} ${x} ${k.ht - 12}Q${x + w + 6} ${k.ht - 10} ${x + w + 2} ${y + 2}Q${x} ${y - 6} ${x - w - 2} ${y + 2}Z`,
        garb,
        k.ink,
        0.9,
      ) +
      k.line(
        `M${x - w * 0.5} ${y - 4}Q${x - w * 0.4} ${k.ht - 2} ${x - 4} ${k.ht - 8}`,
        "#3a3a5a",
        1.2,
      );
    k.put(
      "flame",
      hood + hachimaki(k, y - 3, w + 2, "#5a4a8a", "#8a7ac8") + plate,
    );
    // The long scarf trailing behind, off its left shoulder.
    const s = k.side ? -k.side : turnedRound(k) ? -1 : 1;
    k.put(
      "body",
      k.path(
        `M${k.C + s * 6} ${k.T - 2}Q${k.C + s * 30} ${k.T + 2} ${k.C + s * 38} ${k.T + 20}L${k.C + s * 32} ${k.T + 22}Q${k.C + s * 26} ${k.T + 8} ${k.C + s * 6} ${k.T + 4}Z`,
        "#5a4a8a",
        k.ink,
        0.7,
      ),
      true,
    );
  },
  // Hanami, a cherry-blossom picnic: a sakura-pink kimono scattered with
  // petals that twinkle, a leaf-green obi, a blossoming branch as a
  // kanzashi, and a red paper parasol (wagasa) over the shoulder, its ribs
  // catching the light.
  pangrove(k) {
    const robe = "#ffd4de";
    const petals = (pts: [number, number, number][], i0 = 0) =>
      pts
        .map(([x, y, r], i) =>
          k.lume(
            "twinkle",
            blossom(k, x, y, r, SAKURA, "#ffe08a"),
            i0 + i,
            "#ffe0ea",
          ),
        )
        .join("");
    if (k.back)
      backUnder(
        k,
        robe,
        petals([
          [k.C - 12, k.T + 10, 3.4],
          [k.C + 10, k.T + 22, 3.6],
          [k.C - 4, k.B - 6, 3],
        ]) + obiBow(k, "#6ab04a", GOLD),
      );
    else
      k.put(
        "body",
        torso(
          k,
          robe,
          petals([
            [k.L + 6, k.T + 14, 3.2],
            [k.R - 6, k.T + 24, 3.4],
            [cx(k) - 2, k.B, 2.8],
          ]) +
            eri(k, SAKURA_D, WHITE, 4) +
            obi(k, "#6ab04a", VERM),
        ),
      );
    // The parasol: a red canopy, its ribs and a tip, on a pole over the shoulder.
    onPole(
      k,
      (px, py) => {
        const r = 26;
        // The pole goes on up to the canopy (onPole ends it at a hung thing).
        const { s } = poleSpot(k);
        const [ex, ey] = [px - s * 2, py + 9];
        const [x0, y0] = poleFoot(k);
        const slope = (ex - x0) / (ey - y0);
        const neck = redesignOf(k.id)
          ? k.line(`M${ex} ${ey}L${f(ex - slope * 9)} ${py}`, "#7a5a3a", 2.2)
          : "";
        const ribs = [-0.8, -0.4, 0, 0.4, 0.8]
          .map(
            (u) =>
              `M${px} ${py - 6}L${f(px + u * r)} ${f(py + 4 - Math.abs(u) * 2)}`,
          )
          .join("");
        return (
          neck +
          k.path(
            `M${px - r} ${py + 4}Q${px} ${py - 24} ${px + r} ${py + 4}Q${px} ${py} ${px - r} ${py + 4}Z`,
            "#d8283e",
            k.ink,
            0.8,
          ) +
          k.lume("pulse", k.line(ribs, "#ffd0a0", 0.6), 2, "#ffd0a0") +
          k.circle(px, py - 7, 1.6, GOLD, k.ink, 0.4) +
          blossom(k, px + 8, py - 3, 3, SAKURA, GOLD)
        );
      },
      "#6ab04a",
    );
    const x = hx(k) + (k.side ? -k.side * 12 : 20),
      y = k.ht + 14;
    k.put(
      "flame",
      k.line(
        `M${x - 10} ${y + 4}Q${x} ${y - 4} ${x + 10} ${y - 2}`,
        WOOD_D,
        1.6,
      ) +
        blossom(k, x - 4, y - 1, 4.4, SAKURA, GOLD) +
        k.lume(
          "pulse",
          blossom(k, x + 7, y - 4, 4, "#ffe0ea", GOLD),
          0,
          "#ffe0ea",
        ),
    );
  },
  // Matcha Sensei, a tea master: a moss-green haori over a dark hakama in a
  // hemp-leaf print, a tea bowl (chawan) of frothy matcha at the chest that
  // steams in light, and a bamboo whisk (chasen) tucked at the obi.
  mossloth(k) {
    const coat = "#3a5a2e",
      hakama = "#2a2a3a";
    const hak =
      k.rect(k.L - 2, k.B - 14, k.R - k.L + 4, 20, 0, hakama, "none", 0) +
      k.line(
        `M${k.L + 6} ${k.B - 12}V${k.B + 4}M${k.R - 6} ${k.B - 12}V${k.B + 4}`,
        "#3a3a4a",
        0.8,
      );
    if (k.back)
      backUnder(
        k,
        coat,
        asanoha(k, k.T + 6, k.B - 16, "#5a7a4a") +
          hak +
          k.circle(k.C, k.T + 10, 4, "#5a7a4a", "none", 0) +
          blossom(k, k.C, k.T + 10, 3, "#c8d8a0", "#3a5a2e", false),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          coat,
          asanoha(k, k.T + 8, k.B - 16, "#5a7a4a") +
            hak +
            coatBand(k, "#2a3a22"),
        ),
      );
      // The whisk at the obi: a bamboo handle and its fine tines.
      const wx = cx(k) + (k.side ? -k.side * 8 : -14),
        wy = k.B - 14;
      k.put(
        "body",
        k.rect(wx - 1.4, wy - 4, 2.8, 8, 0.8, "#e8d8a0", k.ink, 0.4) +
          k.path(
            `M${wx - 3.4} ${wy - 4}Q${wx} ${wy - 14} ${wx + 3.4} ${wy - 4}Z`,
            "#f0e2b0",
            k.ink,
            0.4,
          ) +
          k.line(
            `M${wx - 1.6} ${wy - 5}L${wx - 1} ${wy - 11}M${wx} ${wy - 5}V${wy - 12}M${wx + 1.6} ${wy - 5}L${wx + 1} ${wy - 11}`,
            "#c8b880",
            0.4,
          ),
      );
      // The chawan: a dark bowl, green froth, steam rising in light.
      const bx = cx(k) + (k.side ? k.side * 8 : 8),
        by = k.T + 26;
      k.put(
        "body",
        k.path(
          `M${bx - 8} ${by - 3}H${bx + 8}Q${bx + 7} ${by + 6} ${bx} ${by + 6}Q${bx - 7} ${by + 6} ${bx - 8} ${by - 3}Z`,
          "#4a3a3a",
          k.ink,
          0.7,
        ) +
          k.line(`M${bx - 7} ${by + 1}q3 1.6 6 0q3 -1.6 7 0`, "#7a6a5a", 0.6) +
          k.lume(
            "pulse",
            `<ellipse cx="${bx}" cy="${by - 3}" rx="7.4" ry="2" fill="#8ac84a" stroke="${k.ink}" stroke-width="0.4"/>`,
            2,
            "#b8f07a",
          ) +
          k.lume(
            "blink",
            k.line(
              `M${bx - 2} ${by - 6}q-2 -3 0 -6q2 -3 0 -6M${bx + 3} ${by - 6}q2 -3 0 -6`,
              "#ffffff",
              0.9,
            ),
            3,
            "#ffffff",
          ),
      );
    }
    void putUnder;
    void CREAM;
  },
};
Object.assign((DESIGNS.wa ??= {}), WA);
