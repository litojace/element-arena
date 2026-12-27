import { redesignOf } from "../champion-redesign/registry";
import { antennaRoots } from "./antenna-hang";
import { buttBelow, inPawOr, putInPaw, type PropSpot } from "./arm-seat";
import { tiedRound } from "./head-stretch";
import { brimVeil } from "./hat-veil";
import { sideKnot } from "./one-side";
import type { CharacterId } from "@arena/shared";
import {
  DESIGNS,
  backUnder,
  onPole,
  torso,
  type Design,
  type Kit,
  onBackX,
} from "./modern-designs";
import { strap, strappedAcross } from "./carry-strap";
import { threadedLamp } from "./hung-lights";
import { bladeLine, lanternSpot, poleInHand } from "./legend-details";
import { backLoop } from "./pole-loop";
import { coneOn, headSpan, skullTop, wrapBand, wrapBandLine } from "./head-fit";

/**
 * Hua Yun (Legendary): Chinese heritage. Every figure wears clothes of its
 * own story (a dragon dancer's tunic, a qipao-collared jacket, a tai chi
 * suit, terracotta armour, a wuxia traveller's robe...), with frog-knot
 * buttons (pankou) down a mandarin collar, a pattern of its own (cloud
 * scrolls, waves, coins, plum blossom, lattice), headwear of its trade and
 * a prop of its story. Gold edges every garment (the Legendary trim in
 * modern-fashion.ts) and a red Chinese knot round a jade disc closes the
 * collar. Nothing covers the eyes (costume-fit.spec.ts). No flags, state
 * emblems, religious objects or written words: every mark is a pattern.
 */
const GOLD = "#f2c14e",
  GOLD_D = "#b8823a",
  RED = "#d8323a",
  RED_D = "#8a1f1a",
  JADE = "#5fb88a",
  INK = "#24222c",
  WHITE = "#f7f4ee",
  CLAY = "#c8724a",
  CLAY_D = "#8a4a2a",
  WOOD = "#a8743a";

const f = (v: number) => +v.toFixed(1);
const cx = (k: Kit) => k.C + k.side * 3;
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
/**
 * A mandarin collar standing round the neck and a front closing that
 * crosses to the wearer's right (the viewer's left), as a Chinese jacket
 * fastens, with frog-knot buttons (pankou) along it; in profile the collar
 * band and two knots; behind, the collar alone.
 */
function mandarin(k: Kit, band: string, knot: string) {
  if (k.back) return k.rect(k.C - 10, k.T - 5, 20, 5, 2, band, k.ink, 0.7);
  const c = cx(k);
  const frog = (x: number, y: number) =>
    k.line(`M${x - 3} ${y}H${x + 3}`, knot, 1.4) +
    k.circle(x - 3.4, y, 1.1, knot, k.ink, 0.3) +
    k.circle(x + 3.4, y, 1.1, knot, k.ink, 0.3);
  if (k.side)
    return (
      k.rect(c - k.side * 8 - 6, k.T - 5, 14, 5, 2, band, k.ink, 0.7) +
      frog(c + k.side * 4, k.T + 6) +
      frog(c + k.side * 5, k.T + 14)
    );
  return (
    k.rect(c - 10, k.T - 5, 20, 5, 2, band, k.ink, 0.7) +
    k.path(
      `M${c} ${k.T}Q${c - 12} ${k.T + 4} ${c - 14} ${k.T + 14}`,
      "none",
      band,
      1.6,
    ) +
    frog(c - 4, k.T + 3) +
    frog(c - 10, k.T + 8) +
    frog(c - 13, k.T + 14)
  );
}
/** Cloud scrolls (xiangyun): a curl of good fortune. */
const cloud = (k: Kit, x: number, y: number, r: number, c: string) =>
  k.line(
    `M${x - r * 2} ${y}q${r * 0.5} ${-r * 1.1} ${r} ${-r * 0.3}q${r * 0.3} ${-r} ${r} ${-r * 0.3}q${r * 0.9} ${-r * 0.5} ${r * 0.8} ${r * 0.5}q${-r * 0.5} ${r * 0.5} ${-r * 0.7} 0`,
    c,
    0.9,
  );
/** A row of round coins (an old copper cash pattern, holed). */
const coins = (k: Kit, y: number, c: string) =>
  Array.from({ length: Math.floor((k.R - k.L) / 9) }, (_, i) => {
    const x = k.L + 5 + i * 9;
    return (
      k.circle(x, y, 3, c, k.ink, 0.4) +
      k.rect(x - 1, y - 1, 2, 2, 0, k.ink, "none", 0)
    );
  }).join("");
/** Waves at a hem. */
const waves = (k: Kit, y: number, c: string) => {
  let d = `M${k.L - 2} ${y}`;
  for (let x = k.L - 2; x < k.R + 2; x += 6) d += `q3 -4 6 0`;
  return k.line(d, c, 1.1);
};
/** A Chinese knot hanging from (x, y): a red diamond knot and a tassel. */
const knot = (k: Kit, x: number, y: number, i = 2) =>
  k.line(`M${x} ${y}v3`, RED, 0.8) +
  k.lume(
    "pulse",
    k.path(`M${x} ${y + 3}l4 4l-4 4l-4 -4Z`, RED, RED_D, 0.6),
    i,
    "#ff8a7a",
  ) +
  k.path(
    `M${x - 1.6} ${y + 11}H${x + 1.6}L${x + 2.6} ${y + 20}H${x - 2.6}Z`,
    RED,
    k.ink,
    0.4,
  );
/** A red paper lantern, round and ribbed, at (x, y), lit within. */
const lantern = (k: Kit, x: number, y: number, r: number, i: number) =>
  k.rect(x - r * 0.5, y - r - 2, r, 2.4, 0.6, GOLD, GOLD_D, 0.4) +
  k.lume(
    "pulse",
    `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.85}" fill="${RED}" stroke="${RED_D}" stroke-width=".7"/>`,
    i,
    "#ffb36a",
  ) +
  k.line(
    `M${x} ${y - r * 0.85}V${y + r * 0.85}M${x - r * 0.55} ${y - r * 0.68}Q${x - r * 0.8} ${y} ${x - r * 0.55} ${y + r * 0.68}M${x + r * 0.55} ${y - r * 0.68}Q${x + r * 0.8} ${y} ${x + r * 0.55} ${y + r * 0.68}`,
    RED_D,
    0.5,
  ) +
  k.rect(x - r * 0.5, y + r * 0.8, r, 2.4, 0.6, GOLD, GOLD_D, 0.4) +
  k.line(
    `M${x - 1.4} ${y + r + 2}v5M${x} ${y + r + 2}v6M${x + 1.4} ${y + r + 2}v5`,
    GOLD,
    0.7,
  );
/**
 * A band round the head, its top edge's middle at y - 2.5: it meets the
 * head's own outline on both sides and curves round the skull (head-fit.ts),
 * in every view. `_w` was its old width, kept so the designs read the same.
 */
function band(k: Kit, y: number, _w: number, fill: string, h = 6) {
  return wrapBand(k, y - 2.5, h, fill);
}

// ---- Held pieces re-forged (their own taken off: SkinArt.heldOff in hua-art.ts).
/** The shadow puppeteer's lantern becomes the oil lamp that lights the screen. */
function oilLamp(k: Kit) {
  const { x, y } = lanternSpot(k);
  if (redesignOf("duskveil")) {
    const colors = { dish: "#8a5a24", rim: GOLD_D, bright: GOLD };
    return k.put("tail", threadedLamp(k, { x, y }, colors));
  }
  k.put(
    "tail",
    k.path(
      `M${x - 8} ${y + 2}Q${x} ${y + 10} ${x + 8} ${y + 2}Z`,
      "#8a5a24",
      GOLD_D,
      0.8,
    ) +
      k.path(`M${x - 8} ${y + 2}H${x + 8}`, "none", GOLD, 1.4) +
      k.lume(
        "pulse",
        k.path(
          `M${x} ${y - 10}Q${x - 4} ${y - 3} ${x} ${y + 1}Q${x + 4} ${y - 3} ${x} ${y - 10}Z`,
          "#ffd27a",
          "#ff8a2a",
          0.6,
        ),
        2,
        "#ffd27a",
      ) +
      k.line(
        `M${x - 3} ${y + 9}V${y + 13}M${x + 3} ${y + 9}V${y + 13}`,
        GOLD_D,
        1,
      ),
  );
}
/** The tanghulu seller's chestnut becomes a skewer of candied hawthorns. */
function tanghulu(k: Kit) {
  putInPaw(
    k,
    (x, y) =>
      k.line(`M${x} ${y + 12}L${x + 3} ${y - 22}`, "#e8d0a0", 1.4) +
      [0, 1, 2, 3]
        .map((i) => {
          const py = y + 4 - i * 7,
            px = x + 0.4 + i * 0.6;
          return (
            k.circle(px, py, 3.6, "#d8202e", RED_D, 0.6) +
            k.lume(
              "twinkle",
              k.circle(px - 1.2, py - 1.2, 0.9, "#ffffff", "none", 0),
              i,
              "#ffe0e0",
            )
          );
        })
        .join(""),
  );
}

export const HUA: Record<CharacterId, Design> = {
  // Bianpao, the new-year firecracker: a red jacket hung with a string of
  // little firecrackers whose fuses spark in a run, gold coin trim, and a
  // red-and-gold cap with a sparking fuse on top.
  voltkit(k) {
    const coat = RED;
    const string = (x0: number, y0: number, n: number) =>
      k.line(`M${x0} ${y0}V${y0 + n * 6}`, GOLD_D, 0.7) +
      Array.from(
        { length: n },
        (_, i) =>
          k.rect(
            x0 + (i % 2 ? 0.5 : -5.5),
            y0 + 2 + i * 6,
            5,
            3,
            0.8,
            RED,
            k.ink,
            0.4,
          ) +
          k.lume(
            "chase",
            k.circle(
              x0 + (i % 2 ? 6 : -6),
              y0 + 3.5 + i * 6,
              0.9,
              "#fff36a",
              "none",
              0,
            ),
            i,
            "#fff36a",
          ),
      ).join("");
    // Today's folded paw is over its middle. From one that hangs by the floor
    // it hangs clear of it on a bamboo stick, as it is hung out at a door,
    // ahead of its sleeve.
    const inPaw = (x: number, y: number, ahead: number) => {
      if (!ahead) return string(x + 2, y - 8, 6);
      const tip = [x + ahead * 22, y - 27] as const;
      const stick = `M${buttBelow([x, y], tip, 11).join(" ")}L${tip.join(" ")}`;
      return (
        k.line(stick, k.ink, 3.4) +
        k.line(stick, "#c8a05a", 2) +
        string(...tip, 6)
      );
    };
    if (k.back) {
      backUnder(
        k,
        coat,
        coins(k, k.B - 6, GOLD) + cloud(k, k.C, k.T + 18, 4, GOLD),
      );
      putInPaw(k, inPaw);
    } else {
      k.put(
        "body",
        torso(k, coat, mandarin(k, GOLD, GOLD) + coins(k, k.B - 4, GOLD)),
      );
      // The string hangs from its paw (the arm part, so it swings with it).
      if (k.side && !redesignOf(k.id))
        k.put("body", string(cx(k) - k.side * 10, k.T + 4, 5));
      else putInPaw(k, inPaw);
    }
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 22 : 26;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 3}Q${x - w} ${y - 14} ${x} ${y - 15}Q${x + w} ${y - 14} ${x + w} ${y + 3}Q${x} ${y - 4} ${x - w} ${y + 3}Z`,
        RED,
        k.ink,
        0.8,
      ) +
        k.path(
          `M${x - w - 1} ${y + 2}Q${x} ${y - 5} ${x + w + 1} ${y + 2}`,
          "none",
          GOLD,
          2,
        ) +
        k.line(`M${x} ${y - 15}q3 -4 0 -8`, "#c8a060", 1) +
        k.lume(
          "blink",
          k.path(k.star(x, y - 24, 3.4, 6, 0.4), "#fff36a", "none", 0),
          0,
          "#fff36a",
        ),
    );
  },
  // Wu Long, the dragon dancer: a gold tunic in dragon scales with a red
  // sash, a dragon-dance pole on the back topped with a pearl that glows;
  // its own flame crest kept, crowned by a band of red and gold.
  cindrake(k) {
    const coat = "#e8b83a";
    const scales = (y0: number, y1: number) => {
      let d = "";
      for (let y = y0, r = 0; y < y1; y += 5, r++)
        for (let x = k.L - 2 + (r % 2) * 3; x < k.R + 2; x += 6)
          d += `M${f(x)} ${y}q3 4 6 0`;
      return k.line(d, "#b8823a", 0.7);
    };
    if (k.back)
      backUnder(
        k,
        coat,
        scales(k.T + 4, k.B - 6) + k.line(`M${k.L} ${k.B - 12}H${k.R}`, RED, 3),
      );
    else
      k.put(
        "body",
        torso(
          k,
          coat,
          scales(k.T + 8, k.B) +
            mandarin(k, RED, RED_D) +
            k.line(`M${k.L - 2} ${k.B - 12}H${k.R + 2}`, RED, 3),
        ),
      );
    onPole(
      k,
      (px, py) =>
        k.lume(
          "pulse",
          k.circle(px, py, 7, "#fff3a8", GOLD, 1.2),
          3,
          "#fff3a8",
        ) +
        k.path(`M${px - 9} ${py + 4}q4 -6 9 -2q5 -4 9 2`, "none", RED, 1.6) +
        glint(k, px - 2, py - 3, 1.6, 4),
      RED,
    );
    k.put(
      "flame",
      band(k, k.ht + 22, 28, RED) +
        k.line(wrapBandLine(k, k.ht + 19.5, 6, 0.5, 3), GOLD, 1),
    );
  },
  // Longzhou, the dragon-boat paddler: a sleeveless river-blue vest with a
  // wave hem, a red headband with its tails flying, and a paddle over the
  // shoulder whose blade bears a painted dragon eye that glows.
  tidefin(k) {
    const vest = "#2a5a8a";
    if (k.back)
      backUnder(
        k,
        vest,
        waves(k, k.B - 6, WHITE) + waves(k, k.B - 2, "#8ad0f0"),
      );
    else
      k.put(
        "body",
        torso(k, vest, waves(k, k.B - 4, WHITE) + mandarin(k, WHITE, RED)),
      );
    // A red blade with a painted dragon eye that glows, its neck at (bx, by).
    const paddle = (bx: number, by: number, turn: number) =>
      `<g transform="rotate(${f(turn)} ${f(bx)} ${f(by)})">` +
      k.path(
        `M${f(bx - 9)} ${f(by)}Q${f(bx)} ${f(by + 34)} ${f(bx + 9)} ${f(by)}Q${f(bx)} ${f(by - 4)} ${f(bx - 9)} ${f(by)}Z`,
        RED,
        k.ink,
        0.7,
      ) +
      k.circle(bx, by + 11, 4.2, WHITE, k.ink, 0.5) +
      k.lume(
        "pulse",
        k.circle(bx, by + 11, 2.2, "#2a6ad0", "none", 0),
        3,
        "#7fd0ff",
      ) +
      "</g>";
    // Held where its fin-blade was (SkinArt.heldOff): up on its shaft in a
    // redesigned paw, in every view; today grip up, its blade past the paw.
    if (redesignOf(k.id))
      poleInHand(k, "paddle", paddle, RED, (d) => k.line(d, WOOD, 2.4));
    else if (!k.back) {
      const { hx: px, hy: py, tx, ty } = bladeLine(k);
      const len = Math.hypot(px - tx, py - ty),
        ux = (px - tx) / len,
        uy = (py - ty) / len;
      const bx = px + ux * 6,
        by = py + uy * 6;
      const ang = (Math.atan2(uy, ux) * 180) / Math.PI - 90;
      k.put(
        "armR",
        k.line(`M${tx} ${ty}L${f(bx)} ${f(by)}`, WOOD, 2.4) +
          paddle(bx, by, ang),
      );
    }
    const x = hx(k),
      y = k.ht + 20,
      w = k.side ? 34 : 40;
    const { x: kx, s } = sideKnot(k, x, { front: w - 4, behind: w * 0.9 });
    k.put(
      "flame",
      band(k, y, w, RED) +
        k.path(
          `M${kx} ${y + 4}q${s * 10} 2 ${s * 18} 12q${-s * 8} -4 ${-s * 18} -12Z`,
          RED,
          k.ink,
          0.6,
        ) +
        k.path(
          `M${kx} ${y + 4}q${s * 12} -4 ${s * 20} 0q${-s * 9} 3 ${-s * 20} 0Z`,
          RED,
          k.ink,
          0.6,
        ),
    );
  },
  // Taiji, the tai chi master: a loose white silk suit with ink-black cuffs
  // and frog knots, a fan of its practice at the hip, and a jade hairpin
  // whose disc of light and dark turns its glow.
  auralynx(k) {
    const suit = WHITE;
    if (k.back)
      backUnder(k, suit, k.line(`M${k.L} ${k.B - 12}H${k.R}`, INK, 2));
    else {
      k.put(
        "body",
        torso(
          k,
          suit,
          mandarin(k, INK, INK) +
            k.line(`M${k.L - 2} ${k.B - 12}H${k.R + 2}`, INK, 2),
        ),
      );
      const fx = k.side ? cx(k) - k.side * 12 : k.L + 2,
        fy = k.B - 4;
      k.put(
        "body",
        k.path(
          `M${fx} ${fy + 4}L${fx - 10} ${fy - 8}Q${fx} ${fy - 14} ${fx + 10} ${fy - 8}Z`,
          RED,
          k.ink,
          0.6,
        ) +
          k.line(
            `M${fx} ${fy + 4}L${fx - 5} ${fy - 10}M${fx} ${fy + 4}V${fy - 12}M${fx} ${fy + 4}L${fx + 5} ${fy - 10}`,
            GOLD,
            0.5,
          ),
      );
    }
    // The hairpin: a disc split light and dark in the curve of the taiji.
    const x = hx(k) + (k.side ? -k.side * 10 : 18),
      y = k.ht + 10;
    k.put(
      "flame",
      k.line(`M${x - 10} ${y + 6}L${x + 6} ${y - 4}`, JADE, 1.6) +
        k.lume(
          "pulse",
          k.circle(x, y, 5, WHITE, k.ink, 0.7) +
            k.path(
              `M${x} ${y - 5}A5 5 0 0 1 ${x} ${y + 5}A2.5 2.5 0 0 1 ${x} ${y}A2.5 2.5 0 0 0 ${x} ${y - 5}Z`,
              INK,
              "none",
              0,
            ) +
            k.circle(x, y - 2.5, 0.8, INK, "none", 0) +
            k.circle(x, y + 2.5, 0.8, WHITE, "none", 0),
          0,
          "#ffffff",
        ),
    );
  },
  // Yuanxiao, the Lantern Festival: an orange jacket with plum blossoms, a
  // round red lantern on each antenna lit within, and tangyuan (sweet rice
  // balls) in a little bowl at the chest that glow warm.
  lumoth(k) {
    // On a redesigned body the jacket is large: a shade the fur is not.
    const coat = redesignOf("lumoth") ? "#b8401f" : "#e8823a";
    const plum = (x: number, y: number) =>
      [0, 1, 2, 3, 4]
        .map((i) => {
          const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
          return k.circle(
            x + Math.cos(a) * 2,
            y + Math.sin(a) * 2,
            1.5,
            "#ffd0e0",
            k.ink,
            0.3,
          );
        })
        .join("") + k.circle(x, y, 0.8, GOLD, "none", 0);
    if (k.back)
      backUnder(k, coat, plum(k.C - 8, k.T + 12) + plum(k.C + 8, k.T + 22));
    else {
      k.put(
        "body",
        torso(
          k,
          coat,
          mandarin(k, RED, GOLD) +
            plum(k.L + 6, k.T + 18) +
            plum(k.R - 6, k.T + 26),
        ),
      );
    }
    const bowl = inPawOr<PropSpot | null>(
      k,
      // Its rim in the paw, the bowl on the belly's side, clear of the cuff.
      [k.side ? 11 : -10, 0],
      k.back
        ? null
        : { part: "body", x: cx(k) + (k.side ? k.side * 6 : 8), y: k.B - 8 },
    );
    if (bowl) {
      const { part, x: bx, y: by, paw } = bowl;
      k.put(
        part,
        k.path(
          `M${bx - 7} ${by - 3}H${bx + 7}Q${bx + 6} ${by + 5} ${bx} ${by + 5}Q${bx - 6} ${by + 5} ${bx - 7} ${by - 3}Z`,
          WHITE,
          k.ink,
          0.6,
        ) +
          k.line(`M${bx - 6} ${by}h12`, "#5a8ad0", 0.8) +
          k.lume(
            "pulse",
            k.circle(bx - 2.6, by - 4, 2, "#fffaf0", k.ink, 0.4) +
              k.circle(bx + 2.6, by - 4, 2, "#ffd0e0", k.ink, 0.4),
            3,
            "#fff3e0",
          ),
        !!paw,
      );
    }
    k.put(
      "flame",
      antennaRoots(k, k.ht - 2)
        .map(([x, y], i) => lantern(k, x, y, 5.4, i))
        .join(""),
    );
  },
  // Jingju, a Peking opera heroine: a crimson robe with long white water
  // sleeves, a phoenix crown of gold with jewelled pom-poms that tremble in
  // light, and two long pheasant plumes arching from it.
  mystowl(k) {
    const robe = "#b8243a";
    if (k.back)
      backUnder(
        k,
        robe,
        cloud(k, k.C, k.T + 16, 5, GOLD) +
          cloud(k, k.C - 4, k.B + k.hem - 6, 4, GOLD),
      );
    else {
      k.put(
        "body",
        torso(
          k,
          robe,
          mandarin(k, GOLD, GOLD) +
            cloud(k, k.L + 10, k.B + k.hem - 6, 4, GOLD),
        ),
      );
      const sleeve = (x: number, s: number) =>
        k.path(
          `M${x} ${k.T + 8}Q${x + s * 10} ${k.T + 18} ${x + s * 8} ${k.B + 8}L${x + s * 1} ${k.B + 4}Q${x + s * 3} ${k.T + 18} ${x} ${k.T + 8}Z`,
          WHITE,
          k.ink,
          0.7,
        );
      k.put(
        "body",
        k.side
          ? sleeve(cx(k) + k.side * 8, k.side)
          : sleeve(k.L - 2, -1) + sleeve(k.R + 2, 1),
      );
    }
    const x = hx(k),
      y = k.ht + 12;
    const plume = (s: number) =>
      k.path(
        `M${x + s * 8} ${y - 4}Q${x + s * 30} ${y - 46} ${x + s * 58} ${y - 30}`,
        "none",
        "#8a5a2a",
        4,
      ) +
      k.path(
        `M${x + s * 8} ${y - 4}Q${x + s * 30} ${y - 46} ${x + s * 58} ${y - 30}`,
        "none",
        "#e8c890",
        2,
      ) +
      k.line(
        `M${x + s * 16} ${y - 18}l${s * 3} -3M${x + s * 26} ${y - 28}l${s * 3} -2M${x + s * 38} ${y - 34}l${s * 3} -1`,
        INK,
        0.9,
      );
    const poms = [-16, -6, 6, 16]
      .map((d, i) =>
        k.lume(
          "chase",
          k.circle(
            x + d,
            y - 6 - (Math.abs(d) < 10 ? 4 : 0),
            2.6,
            i % 2 ? "#ff5a7a" : "#5ab0ff",
            k.ink,
            0.4,
          ),
          i,
          i % 2 ? "#ff8aa0" : "#8ac8ff",
        ),
      )
      .join("");
    k.put(
      "flame",
      (k.back
        ? plume(-1) + plume(1)
        : k.side
          ? plume(-k.side)
          : plume(-1) + plume(1)) +
        band(k, y, 28, GOLD, 6) +
        (k.back ? "" : poms + glint(k, x, y - 12, 1.8, 4)),
    );
  },
  // Bingmayong, a terracotta warrior: clay-red armour of small plates laced
  // in rows, a topknot on the head tied with a band, a belt hook of bronze,
  // and old paint on the plates that glows as if newly bright.
  terradon(k) {
    const plate = CLAY;
    const rows = (y0: number, y1: number) => {
      let out = "";
      for (let y = y0; y < y1; y += 6)
        for (let x = k.L - 2 + ((y / 6) % 2) * 3; x < k.R + 2; x += 6)
          out += k.rect(x, y, 5.4, 5, 0.8, plate, CLAY_D, 0.5);
      return out;
    };
    if (k.back) backUnder(k, plate, rows(k.T, k.B));
    else {
      k.put(
        "body",
        torso(
          k,
          "#a85a3a",
          rows(k.T + 4, k.B - 2) +
            k.rect(
              k.L - 2,
              k.B - 14,
              k.R - k.L + 4,
              4,
              0,
              "#5a6a5a",
              k.ink,
              0.5,
            ),
        ),
      );
      k.put(
        "body",
        [0, 1, 2, 3]
          .map((i) =>
            k.lume(
              "chase",
              k.circle(
                k.L + 6 + i * ((k.R - k.L - 12) / 3),
                k.T + 10 + (i % 2) * 6,
                1.4,
                ["#3aa86a", "#d8323a", "#5a7ad0", GOLD][i],
                "none",
                0,
              ),
              i,
              "#ffe0a0",
            ),
          )
          .join(""),
      );
    }
    // The topknot on the head-top, tied with a band.
    const x = hx(k) + (k.side ? -k.side * 6 : 6),
      y = k.ht + 4;
    k.put(
      "flame",
      k.circle(x, y - 4, 8, "#3a2a22", k.ink, 0.8) +
        k.rect(x - 7, y + 1, 14, 4, 1.4, CLAY_D, k.ink, 0.5) +
        band(k, k.ht + 20, 30, CLAY_D, 4),
    );
  },
  // Piying, the shadow puppeteer: a dyed-indigo jacket, a leather puppet
  // with jointed arms and a lacy hat held at the chest, its cut-outs lit,
  // a cap with a flap, and the lamp that lights the screen in place of its
  // lantern.
  duskveil(k) {
    const coat = "#2a3a7a";
    if (k.back) backUnder(k, coat, cloud(k, k.C, k.T + 18, 5, "#8ab0f0"));
    else {
      k.put("body", torso(k, coat, mandarin(k, "#c8a060", "#c8a060")));
      const px = cx(k) + (k.side ? k.side * 6 : 10),
        py = k.T + 18;
      k.put(
        "body",
        k.line(
          `M${px} ${py + 14}V${py + 22}M${px + 6} ${py + 6}L${px + 10} ${py + 18}`,
          "#3a2a22",
          0.7,
        ) +
          k.lume(
            "pulse",
            k.path(
              `M${px - 4} ${py - 6}Q${px} ${py - 12} ${px + 4} ${py - 6}L${px + 5} ${py + 6}L${px + 3} ${py + 14}H${px - 3}L${px - 5} ${py + 6}Z`,
              "#e8a23a",
              "#8a4a1a",
              0.6,
            ),
            2,
            "#ffd27a",
          ) +
          k.circle(px, py - 1, 1.2, "#8a4a1a", "none", 0) +
          k.circle(px - 1.6, py + 6, 0.9, "#8a4a1a", "none", 0) +
          k.circle(px + 1.6, py + 6, 0.9, "#8a4a1a", "none", 0),
      );
    }
    const x = hx(k),
      top = k.ht + 26;
    k.put(
      "flame",
      tiedRound(k, top + 6, [x - 21, x + 21]).fit(
        k.path(
          `M${x - 22} ${top + 4}Q${x} ${top - 8} ${x + 22} ${top + 4}L${x + 20} ${top + 9}Q${x} ${top - 2} ${x - 20} ${top + 9}Z`,
          INK,
          k.ink,
          0.8,
        ),
      ),
    );
    oilLamp(k);
  },
  // Xingshi, the lion dancer: a gold tunic with fur trim, the lion's head
  // worn on the head-top (big eyes that blink in light, a red mane, a
  // horn), and a red ball with ribbons at the chest.
  coilemur(k) {
    const coat = "#e8b83a";
    const fur = (y: number) =>
      k.line(
        `M${k.L - 2} ${y}` +
          Array.from(
            { length: 12 },
            (_, i) =>
              `l${(k.R - k.L + 4) / 24} ${i % 2 ? -3 : 3}l${(k.R - k.L + 4) / 24} ${i % 2 ? 3 : -3}`,
          ).join(""),
        WHITE,
        1.4,
      );
    if (k.back)
      backUnder(
        k,
        coat,
        fur(k.B - 4) + k.line(`M${k.L} ${k.T + 10}H${k.R}`, RED, 2.4),
      );
    else {
      k.put("body", torso(k, coat, fur(k.B - 2) + mandarin(k, RED, RED_D)));
    }
    const ball = inPawOr<PropSpot | null>(
      k,
      [8, 2],
      k.back
        ? null
        : { part: "body", x: cx(k) + (k.side ? k.side * 6 : -10), y: k.B - 12 },
    );
    if (ball) {
      const { part, x: bx, y: by, paw } = ball;
      k.put(
        part,
        k.lume("pulse", k.circle(bx, by, 5, RED, RED_D, 0.7), 2, "#ff8a7a") +
          k.path(
            `M${bx - 3} ${by - 3}q3 3 6 0M${bx - 3} ${by + 3}q3 -3 6 0`,
            "none",
            GOLD,
            0.8,
          ) +
          k.path(
            `M${bx} ${by + 5}l-3 8M${bx} ${by + 5}l3 8`,
            "none",
            "#ff8ab8",
            1,
          ),
        !!paw,
      );
    }
    // The lion's head on the head-top.
    const x = hx(k) + (k.side ? -k.side * 4 : 0),
      y = k.ht + 4,
      w = k.side ? 22 : 26;
    const head =
      k.path(
        `M${x - w} ${y + 6}Q${x - w - 4} ${y - 16} ${x} ${y - 18}Q${x + w + 4} ${y - 16} ${x + w} ${y + 6}Q${x} ${y + 12} ${x - w} ${y + 6}Z`,
        RED,
        k.ink,
        0.9,
      ) +
      k.path(
        `M${x - w + 4} ${y + 4}Q${x} ${y - 10} ${x + w - 4} ${y + 4}Q${x} ${y + 8} ${x - w + 4} ${y + 4}Z`,
        "#e8b83a",
        k.ink,
        0.6,
      ) +
      k.path(
        `M${x - 3} ${y - 17}L${x} ${y - 26}L${x + 3} ${y - 17}Z`,
        GOLD,
        GOLD_D,
        0.5,
      );
    const eyes = k.back
      ? ""
      : (k.side ? [x + k.side * 10] : [x - 10, x + 10])
          .map(
            (ex, i) =>
              k.circle(ex, y - 4, 4.4, WHITE, k.ink, 0.6) +
              k.lume(
                "blink",
                k.circle(ex, y - 4, 2.2, INK, "none", 0),
                i,
                "#ffffff",
              ),
          )
          .join("");
    const mane = k.line(
      `M${x - w} ${y + 6}q-4 4 -2 8M${x + w} ${y + 6}q4 4 2 8M${x - w + 4} ${y - 12}q-4 -2 -5 -6M${x + w - 4} ${y - 12}q4 -2 5 -6`,
      WHITE,
      2,
    );
    k.put("flame", mane + head + eyes);
  },
  // Tanghulu, the candied-hawthorn seller: a padded jacket, a straw stand
  // of skewers on a pole, a cap with ear flaps, and a skewer of glazed red
  // hawthorns in hand in place of its chestnut.
  pyranda(k) {
    const coat = "#5a3a6a";
    const quilt = k.line(
      Array.from(
        { length: 5 },
        (_, i) => `M${k.L} ${k.T + 6 + i * 7}H${k.R}`,
      ).join(""),
      "#7a5a8a",
      0.8,
    );
    if (k.back) backUnder(k, coat, quilt);
    else k.put("body", torso(k, coat, quilt + mandarin(k, RED, GOLD)));
    onPole(
      k,
      (px, py) =>
        k.path(
          `M${px - 6} ${py - 2}Q${px} ${py - 8} ${px + 6} ${py - 2}L${px + 5} ${py + 12}H${px - 5}Z`,
          "#d8b878",
          k.ink,
          0.7,
        ) +
        [-4, 0, 4]
          .map(
            (d, i) =>
              k.line(
                `M${px + d} ${py - 2}L${px + d * 1.6} ${py - 18}`,
                "#e8d0a0",
                0.8,
              ) +
              k.lume(
                "twinkle",
                k.circle(px + d * 1.5, py - 12, 2.4, "#d8202e", RED_D, 0.4) +
                  k.circle(px + d * 1.6, py - 16, 2.2, "#d8202e", RED_D, 0.4),
                i,
                "#ff8a8a",
              ),
          )
          .join(""),
      RED,
    );
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 28 : 34;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 8} ${x} ${k.ht - 10}Q${x + w} ${k.ht - 8} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        "#8a5a3a",
        k.ink,
        0.8,
      ) +
        k.path(
          `M${x - w - 2} ${y + 2}Q${x} ${y - 6} ${x + w + 2} ${y + 2}`,
          "none",
          "#f0e0c8",
          3,
        ),
    );
    tanghulu(k);
  },
  // Bingdeng, the Harbin ice lantern: a jacket of ice-blue panels like cut
  // ice blocks lit from inside in colours, a white fur collar, and a crown
  // of icicles that shines.
  glacelle(k) {
    const coat = "#bfe0f4";
    const blocks = (y0: number) => {
      let out = "";
      const cols = ["#9ae0ff", "#ffb0d0", "#b0ffd0", "#fff0a0"];
      let i = 0;
      for (let y = y0; y < k.B; y += 9)
        for (let x = k.L; x < k.R; x += 11)
          out += k.lume(
            "chase",
            k.rect(x, y, 10, 8, 1, cols[i % 4] + "88", "#ffffff", 0.6),
            i++,
            cols[(i - 1) % 4],
          );
      return out;
    };
    if (k.back) backUnder(k, coat, blocks(k.T + 4));
    else
      k.put(
        "body",
        torso(
          k,
          coat,
          blocks(k.T + 10) +
            k.path(
              `M${k.L} ${k.T}Q${cx(k)} ${k.T + 10} ${k.R} ${k.T}L${k.R} ${k.T - 4}Q${cx(k)} ${k.T + 4} ${k.L} ${k.T - 4}Z`,
              WHITE,
              k.ink,
              0.6,
            ),
        ),
      );
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 22 : 28;
    const spikes = Array.from({ length: 7 }, (_, i) => {
      const sx = x - w + (i * w * 2) / 6,
        h = 8 + (i % 2 ? 0 : 6) + (i === 3 ? 6 : 0);
      return `M${f(sx - 3)} ${y}L${f(sx)} ${y - h}L${f(sx + 3)} ${y}`;
    }).join("");
    k.put(
      "flame",
      k.lume(
        "pulse",
        k.path(spikes + "Z", "#dff6ff", "#7ab8e8", 0.7),
        0,
        "#dff6ff",
      ) +
        band(k, y - 2, w + 2, "#9ad0f0", 4) +
        glint(k, x, y - 14, 1.8, 2),
    );
  },
  // Fengzheng, the kite flyer: a spring-green jacket, a swallow kite
  // (painted wings, a forked tail) flying from a line over the shoulder,
  // its eyes and wing tips lit, and a scarf that streams.
  halcyra(k) {
    const coat = "#3a9a6a";
    if (k.back) backUnder(k, coat, cloud(k, k.C, k.T + 18, 5, WHITE));
    else k.put("body", torso(k, coat, mandarin(k, WHITE, RED)));
    onPole(
      k,
      (px, py) =>
        k.path(
          `M${px} ${py - 6}L${px - 16} ${py - 2}Q${px - 12} ${py + 4} ${px - 4} ${py + 2}L${px - 6} ${py + 14}L${px} ${py + 8}L${px + 6} ${py + 14}L${px + 4} ${py + 2}Q${px + 12} ${py + 4} ${px + 16} ${py - 2}Z`,
          WHITE,
          k.ink,
          0.7,
        ) +
        k.path(
          `M${px - 14} ${py - 1}Q${px - 9} ${py + 3} ${px - 4} ${py + 1}M${px + 14} ${py - 1}Q${px + 9} ${py + 3} ${px + 4} ${py + 1}`,
          "none",
          "#2a5aa8",
          1.2,
        ) +
        k.lume(
          "chase",
          k.circle(px - 13, py - 1, 1.3, RED, "none", 0) +
            k.circle(px + 13, py - 1, 1.3, RED, "none", 0),
          3,
          "#ff8a7a",
        ) +
        k.circle(px, py - 3, 1.4, INK, "none", 0),
      RED,
    );
    k.put("flame", band(k, k.ht + 22, 26, RED, 5));
  },
  // Hongbao, the lucky new-year visitor: a red silk jacket with gold coin
  // trim, a tangerine on the head (its orange kept as a lucky mandarin)
  // with a red ribbon, and a red envelope at the chest whose gold seal
  // glints.
  sunbara(k) {
    const coat = "#c8202e";
    if (k.back) backUnder(k, coat, coins(k, k.B - 6, GOLD));
    else {
      k.put(
        "body",
        torso(k, coat, mandarin(k, GOLD, GOLD) + coins(k, k.B - 4, GOLD)),
      );
      const ex = cx(k) + (k.side ? k.side * 6 : 9),
        ey = k.T + 22;
      k.put(
        "body",
        k.rect(ex - 5, ey - 7, 10, 14, 1, "#e8202e", RED_D, 0.7) +
          k.path(
            `M${ex - 5} ${ey - 7}L${ex} ${ey - 2}L${ex + 5} ${ey - 7}`,
            "none",
            RED_D,
            0.6,
          ) +
          k.lume(
            "pulse",
            k.circle(ex, ey - 1, 2.4, GOLD, GOLD_D, 0.5),
            2,
            "#fff3a8",
          ) +
          glint(k, ex - 0.8, ey - 2, 1.2, 3),
      );
    }
    const x = hx(k),
      y = k.ht + 2;
    k.put(
      "flame",
      k.lume(
        "pulse",
        k.circle(x, y - 6, 9, "#ff8a1a", "#c85a10", 0.9),
        0,
        "#ffb36a",
      ) +
        k.path(`M${x} ${y - 15}q4 -5 9 -3q-3 4 -9 3Z`, "#3aa84a", k.ink, 0.5) +
        k.path(`M${x - 9} ${y}q9 4 18 0`, "none", RED, 2) +
        glint(k, x - 3, y - 10, 1.8, 1),
    );
  },
  // Tuer Ye, Lord Rabbit, the moon-festival clay figure of Beijing: gold
  // armour painted on a red robe, a helmet with a red plume between the
  // ears, and its mallet a clay-red pestle with a gold head.
  astrabun(k) {
    const robe = RED;
    const armour = (y0: number) =>
      k.path(
        `M${k.L + 2} ${y0}H${k.R - 2}V${y0 + 14}Q${k.C} ${y0 + 20} ${k.L + 2} ${y0 + 14}Z`,
        GOLD,
        GOLD_D,
        0.6,
      ) +
      k.line(
        `M${k.L + 4} ${y0 + 5}H${k.R - 4}M${k.L + 4} ${y0 + 10}H${k.R - 4}`,
        GOLD_D,
        0.5,
      );
    if (k.back)
      backUnder(k, robe, armour(k.T + 4) + cloud(k, k.C, k.B - 6, 4, GOLD));
    else
      k.put(
        "body",
        torso(
          k,
          robe,
          armour(k.T + 6) +
            mandarin(k, "#5ab0ff", GOLD) +
            cloud(k, k.L + 8, k.B - 4, 3.4, GOLD),
        ),
      );
    const x = hx(k),
      y = k.ht + 18,
      w = k.side ? 22 : 26;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 3}Q${x - w} ${y - 14} ${x} ${y - 15}Q${x + w} ${y - 14} ${x + w} ${y + 3}Q${x} ${y - 4} ${x - w} ${y + 3}Z`,
        GOLD,
        GOLD_D,
        0.8,
      ) +
        k.circle(x, y - 15, 2.4, GOLD, GOLD_D, 0.5) +
        k.path(
          `M${x} ${y - 17}Q${x - 2} ${y - 30} ${x + 6} ${y - 34}Q${x + 2} ${y - 24} ${x + 2} ${y - 17}Z`,
          RED,
          k.ink,
          0.6,
        ) +
        (k.back
          ? ""
          : k.lume(
              "pulse",
              k.circle(
                x + (k.side ? k.side * 10 : 0),
                y - 4,
                2.6,
                "#5ab0ff",
                GOLD_D,
                0.5,
              ),
              0,
              "#8ac8ff",
            )),
    );
  },
  // Cuju, the ancient football player: a magenta court jacket with gold
  // trim and a sash, a headscarf tied with its tails, and the feathered
  // leather ball at the hip whose stitches light up.
  wombolder(k) {
    const coat = "#a83a8a";
    // The ball, held in its paw (front) or at the hip (profile).
    const ball = (bx: number, by: number) =>
      k.circle(bx, by, 8, "#c8823a", k.ink, 0.8) +
      k.lume(
        "chase",
        k.line(
          `M${bx - 8} ${by}H${bx + 8}M${bx} ${by - 8}V${by + 8}`,
          "#fff3a8",
          0.9,
        ),
        1,
        "#fff3a8",
      ) +
      // Its feather, on today's ball: over a paw's it stood on nothing.
      (redesignOf(k.id)
        ? ""
        : k.path(`M${bx} ${by - 8}l-3 -7l3 2l3 -2Z`, WHITE, k.ink, 0.4));
    const inPaw = (x: number, y: number, ahead: number) =>
      ball(x + ahead * 12, y);
    if (k.back) {
      backUnder(k, coat, k.line(`M${k.L} ${k.B - 12}H${k.R}`, GOLD, 3));
      putInPaw(k, inPaw);
    } else {
      k.put(
        "body",
        torso(
          k,
          coat,
          mandarin(k, GOLD, GOLD) +
            k.line(`M${k.L - 2} ${k.B - 12}H${k.R + 2}`, GOLD, 3),
        ),
      );
      if (k.side && !redesignOf(k.id))
        k.put("body", ball(cx(k) + k.side * 6, k.B - 6));
      else putInPaw(k, inPaw);
    }
    const x = hx(k),
      y = k.ht + 14,
      w = k.side ? 30 : 36;
    k.put(
      "flame",
      k.path(
        `M${x - w} ${y + 4}Q${x - w} ${k.ht - 8} ${x} ${k.ht - 10}Q${x + w} ${k.ht - 8} ${x + w} ${y + 4}Q${x} ${y - 4} ${x - w} ${y + 4}Z`,
        INK,
        k.ink,
        0.8,
      ) +
        (k.back
          ? k.path(`M${x - 4} ${y}l-6 16l6 -4l6 4Z`, INK, k.ink, 0.6)
          : ""),
    );
  },
  // Xiake, the wandering swordsman of the wuxia tales: an ink-blue robe
  // with a sash, a wide bamboo hat (douli) with a veil hung behind, and a
  // sword in its scabbard on the back whose jade tassel glows.
  shadopus(k) {
    const robe = "#2a3a6a";
    if (k.back) {
      backUnder(k, robe, k.line(`M${k.L} ${k.B - 12}H${k.R}`, WHITE, 2));
      k.put(
        "scarf",
        (redesignOf(k.id)
          ? k.line(`M${k.C - 20} ${k.B}L${k.C + 18} ${k.T - 14}`, k.ink, 5.6)
          : "") +
          k.line(`M${k.C - 20} ${k.B}L${k.C + 18} ${k.T - 14}`, "#3a2a22", 4) +
          backLoop(k, [k.C + 2, k.T + 9], 37, WHITE) +
          k.line(`M${k.C + 12} ${k.T - 8}l6 4`, GOLD, 2) +
          k.lume(
            "pulse",
            k.circle(k.C + 20, k.T - 2, 2.2, JADE, k.ink, 0.4),
            1,
            "#9af0c0",
          ),
      );
    } else
      k.put(
        "body",
        torso(
          k,
          robe,
          mandarin(k, WHITE, WHITE) +
            k.line(`M${k.L - 2} ${k.B - 12}H${k.R + 2}`, WHITE, 2) +
            k.lume(
              "pulse",
              k.circle(
                cx(k) + (k.side ? k.side * 6 : -10),
                k.B - 7,
                2.2,
                JADE,
                k.ink,
                0.4,
              ),
              1,
              "#9af0c0",
            ),
        ),
      );
    // The douli: a broad shallow cone of bamboo over the whole dome (coneOn:
    // its sides clear the head all the way up), its veil hanging behind.
    const cone = coneOn(k, { depth: 13, lift: 6, brim: 6 });
    const { x, y, w } = cone;
    const hat =
      k.path(cone.outline, "#d8b878", k.ink, 0.9) +
      k.line(
        `M${cone.on(0.72, -0.62).join(" ")}L${x} ${cone.top}L${cone.on(0.72, 0.62).join(" ")}${cone.ring(0.78, -0.96, 0.96)}${cone.ring(0.45, -0.96, 0.96)}`,
        "#a8884a",
        0.7,
      );
    const veil =
      brimVeil(k, cone) ??
      (k.back
        ? k.path(
            `M${f(x - w + 6)} ${f(y + 2)}L${f(x - w + 4)} ${f(y + 30)}Q${x} ${f(y + 34)} ${f(x + w - 4)} ${f(y + 30)}L${f(x + w - 6)} ${f(y + 2)}Z`,
            "#ffffff55",
            "#ffffff99",
            0.6,
          )
        : k.side
          ? k.path(
              `M${f(x - k.side * (w - 4))} ${f(y + 1)}L${f(x - k.side * (w - 6))} ${f(y + 30)}L${f(x - k.side * 16)} ${f(y + 30)}L${f(x - k.side * 14)} ${f(y + 5)}Z`,
              "#ffffff44",
              "#ffffff88",
              0.6,
            )
          : "");
    k.put("flame", cone.drape(veil) + cone.wrap(hat));
  },
  // Caicha, the tea picker of the terraces: an amber jacket with a green
  // apron, a bamboo basket of fresh leaves on the back whose new shoots
  // glow, and a cone hat tied with a ribbon.
  pangrove(k) {
    const coat = "#c8823a";
    // The tea basket on its back, `half` as wide as it is seen from there.
    const basket = (x: number, half: number) =>
      k.path(
        `M${x - half} ${k.T}H${x + half}L${x + half * (11 / 14)} ${k.T + 26}H${x - half * (11 / 14)}Z`,
        "#c8a060",
        k.ink,
        0.8,
      ) +
      k.line(
        `M${x - half + 1} ${k.T + 8}H${x + half - 1}M${x - half + 2} ${k.T + 16}H${x + half - 2}`,
        "#8a6a2a",
        0.7,
      ) +
      [-8, -2, 4, 9]
        .map((d, i) =>
          k.lume(
            "chase",
            k.path(
              `M${x + (d * half) / 14} ${k.T}q-3 -6 0 -9q3 3 0 9Z`,
              "#7ac84a",
              k.ink,
              0.4,
            ),
            i,
            "#b8f07a",
          ),
        )
        .join("");
    const ribbon = "#3a8a4a";
    if (k.side && redesignOf(k.id)) {
      // Its strap runs round the outside and in behind the body.
      const x = onBackX(k, 9),
        round = `M${x - k.side * 6.5} ${k.T + 12}L${x + k.side * 14} ${k.T + 11}`;
      k.put("wings", basket(x, 8) + strap(k, "basket", round, ribbon));
    }
    if (k.back) {
      backUnder(k, coat);
      k.put(
        "scarf",
        basket(k.C, 14) +
          strappedAcross(k, "basket", [k.C, k.T + 12], 17, ribbon),
      );
    } else {
      k.put(
        "body",
        torso(
          k,
          coat,
          mandarin(k, "#3a8a4a", RED) +
            k.rect(
              k.L + 4,
              k.T + 14,
              k.R - k.L - 8,
              k.B - k.T - 10,
              2,
              "#3a8a4a",
              k.ink,
              0.5,
            ),
        ),
      );
      k.put(
        "body",
        [0, 1]
          .map((i) =>
            k.lume(
              "chase",
              k.path(
                `M${cx(k) + 6 + i * 6} ${k.T + 26}q-3 -6 0 -9q3 3 0 9Z`,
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
    // The cone hat over its leaf crown (coneOn: its sides clear the leaves
    // all the way up), tied with a green ribbon.
    const cone = coneOn(k, { depth: 11, lift: 6, brim: 5 });
    k.put(
      "flame",
      cone.wrap(
        k.path(cone.outline, "#e8d0a0", k.ink, 0.9) +
          k.line(cone.ring(0.5, -0.96, 0.96), "#c8a870", 0.7) +
          k.path(cone.ring(0.84, -0.97, 0.97), "none", "#3a8a4a", 2),
      ),
    );
  },
  // Penjing, the bonsai master: a moss-green robe over grey, a tiny potted
  // pine at the chest whose needles glow, and a soft scholar's cap.
  mossloth(k) {
    const robe = "#5a7a4a";
    if (k.back)
      backUnder(k, robe, k.line(`M${k.L} ${k.B - 12}H${k.R}`, "#8a8a9a", 2.4));
    else {
      k.put(
        "body",
        torso(
          k,
          robe,
          mandarin(k, "#8a8a9a", "#c8a060") +
            k.line(`M${k.L - 2} ${k.B - 12}H${k.R + 2}`, "#8a8a9a", 2.4),
        ),
      );
      const px = cx(k) + (k.side ? k.side * 6 : 8),
        py = k.T + 28;
      k.put(
        "body",
        k.path(
          `M${px - 8} ${py}H${px + 8}L${px + 6} ${py + 6}H${px - 6}Z`,
          "#3a6a8a",
          k.ink,
          0.6,
        ) +
          k.path(
            `M${px - 1} ${py}Q${px - 3} ${py - 6} ${px + 2} ${py - 9}Q${px + 4} ${py - 12} ${px} ${py - 15}`,
            "none",
            "#6a4a2a",
            1.6,
          ) +
          k.lume(
            "pulse",
            k.path(
              `M${px - 9} ${py - 8}q4 -4 9 -1q4 -3 8 1q-8 3 -17 0ZM${px - 5} ${py - 14}q4 -3 8 0q-4 2 -8 0Z`,
              "#4aa86a",
              k.ink,
              0.4,
            ),
            2,
            "#9ae07a",
          ),
      );
    }
    // The skullcap covers the crown of the head down to the moss line:
    // Mossloth's head-top anchor sits well below its skull, so it measures
    // from the skull, and its rim meets the head's own outline.
    const x = hx(k),
      top = skullTop(k),
      y = top + 17;
    const [x0, x1] = headSpan(k, y + 3);
    k.put(
      "flame",
      k.path(
        `M${x0 + 0.8} ${y + 3}C${x0 + 0.8} ${top - 8} ${x1 - 0.8} ${top - 8} ${x1 - 0.8} ${y + 3}Q${(x0 + x1) / 2} ${y - 3} ${x0 + 0.8} ${y + 3}Z`,
        INK,
        k.ink,
        0.8,
      ) +
        k.line(wrapBandLine(k, y - 2, 4, 0.5, 3), "#4a4858", 1.2) +
        (k.back
          ? k.path(`M${x - 6} ${y}l-4 14M${x + 6} ${y}l4 14`, "none", INK, 2)
          : ""),
    );
  },
};
void knot;
Object.assign((DESIGNS.hua ??= {}), HUA);
