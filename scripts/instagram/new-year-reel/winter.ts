/**
 * What the friends wear for the night (owner, 29 Dec: "cho bọn nó mặc đồ
 * thích hợp vô"): coats, sweaters, scarves and a top hat, drawn only for this
 * post, front view, in the champions' own art units and pen. Each piece hangs
 * on the part it is worn on, so it moves with it (rig.ts, `Wear`).
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type { Wear } from "../christmas-reel/rig";

type Cloth = { lit: string; mid: string; dark: string; ink: string };
const NAVY: Cloth = {
  lit: "#5a72c8",
  mid: "#2f3f8f",
  dark: "#1a2458",
  ink: "#141838",
};
const BERRY: Cloth = {
  lit: "#ff9dbb",
  mid: "#e2537f",
  dark: "#96285a",
  ink: "#4a1434",
};
const SUN: Cloth = {
  lit: "#ffe08a",
  mid: "#f6ad34",
  dark: "#b8681c",
  ink: "#4d2a14",
};
const PINE: Cloth = {
  lit: "#6fd6a0",
  mid: "#2c9469",
  dark: "#155446",
  ink: "#0f3430",
};
const CORAL: Cloth = {
  lit: "#ffb39c",
  mid: "#f0705a",
  dark: "#a93a44",
  ink: "#4e1c28",
};
const FUR = { lit: "#ffffff", mid: "#f4ead8", dark: "#cdbba6", ink: "#6a5648" };

const PEN = 1.9;
let made = 0;
/** A cloth's light: from the upper left, as the champions' own bodies. */
function dye(c: Cloth) {
  const id = `wear-${made++}`;
  return {
    fill: `url(#${id})`,
    defs: `<radialGradient id="${id}" cx="30%" cy="14%" r="100%"><stop stop-color="${c.lit}"/><stop offset=".45" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.dark}"/></radialGradient>`,
  };
}
const n = (v: number) => +v.toFixed(2);

/** A coat's body over a torso `r` wide at the shoulder, from the neck to
 *  `hem`, a little fuller than the body under it. */
const bodice = (r: number, hem: number) =>
  `M${100 - r + 3} 121Q100 113 ${100 + r - 3} 121C${100 + r + 4} 130 ${100 + r + 5} 146 ${100 + r + 1} ${hem - 5}Q${100 + r - 6} ${hem + 1} 100 ${hem + 2}Q${100 - r + 6} ${hem + 1} ${100 - r - 1} ${hem - 5}C${100 - r - 5} 146 ${100 - r - 4} 130 ${100 - r + 3} 121Z`;
/** A roll of fur or knit along a curve: lumps on its rim, soft shade. */
function roll(
  x0: number,
  x1: number,
  y: number,
  sag: number,
  thick: number,
  c: Cloth | typeof FUR,
) {
  const bumps = Math.max(5, Math.round((x1 - x0) / 6));
  const at = (k: number) => [x0 + (x1 - x0) * k, y + 4 * sag * k * (1 - k)];
  let up = "",
    down = "";
  for (let i = 0; i < bumps; i++) {
    const [a, ay] = at((i + 0.5) / bumps),
      [b, by] = at((i + 1) / bumps);
    up += `Q${n(a)} ${n(ay - thick * 1.35)} ${n(b)} ${n(by - thick * 0.7)}`;
  }
  for (let i = bumps; i > 0; i--) {
    const [a, ay] = at((i - 0.5) / bumps),
      [b, by] = at((i - 1) / bumps);
    down += `Q${n(a)} ${n(ay + thick * 1.35)} ${n(b)} ${n(by + thick * 0.7)}`;
  }
  const d = `M${x0} ${n(y - thick * 0.7)}${up}Q${x1 + thick} ${y} ${x1} ${n(y + thick * 0.7)}${down}Q${x0 - thick} ${y} ${x0} ${n(y - thick * 0.7)}Z`;
  const [mx, my] = at(0.5);
  return (
    `<path d="${d}" fill="${c.mid}" stroke="${c.ink}" stroke-width="${PEN * 0.85}" stroke-linejoin="round"/>` +
    `<path d="M${x0 + 1} ${n(y - thick * 0.25)}Q${mx} ${n(my + sag - thick * 0.25)} ${x1 - 1} ${n(y - thick * 0.25)}" fill="none" stroke="${c.lit}" stroke-width="${n(thick * 0.7)}" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M${x0 + 1} ${n(y + thick * 0.55)}Q${mx} ${n(my + sag + thick * 0.55)} ${x1 - 1} ${n(y + thick * 0.55)}" fill="none" stroke="${c.dark}" stroke-width="${n(thick * 0.35)}" stroke-linecap="round" opacity=".6"/>`
  );
}
const clip = (d: string, inside: string) => {
  const id = `wear-${made++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>`;
};
const stroke = (d: string, color: string, w: number, o = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const cut = (d: string, c: Cloth, inside = "") => {
  const cloth = dye(c);
  return `<defs>${cloth.defs}</defs><path d="${d}" fill="${cloth.fill}"/>${clip(d, inside)}<path d="${d}" fill="none" stroke="${c.ink}" stroke-width="${PEN}" stroke-linejoin="round"/>`;
};
/** A button with its rim and light. */
const button = (
  x: number,
  y: number,
  r = 2.5,
  c = "#ffd65b",
  ink = "#6a3f12",
) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${ink}" stroke-width="1"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;

/** A sleeve down an arm that hangs at `x`, its cuff at `to`. */
function sleeve(x: number, to: number, c: Cloth, cuff: string, inside = "") {
  const d = `M${x - 10.6} ${to}Q${x - 13} 128 ${x - 5} 121Q${x} 118 ${x + 5} 121Q${x + 13} 128 ${x + 10.6} ${to}Q${x} ${to + 3} ${x - 10.6} ${to}Z`;
  return cut(d, c, inside) + cuff;
}
/** Quilted rows: each seam a dark line with a lit pillow over it. */
const quilt = (c: Cloth, rows: number[], x0 = 60, x1 = 140) =>
  rows
    .map(
      (y) =>
        stroke(`M${x0} ${y}Q100 ${y + 6} ${x1} ${y}`, c.dark, 1.5, 0.75) +
        stroke(
          `M${x0} ${y + 2.6}Q100 ${y + 8.6} ${x1} ${y + 2.6}`,
          c.lit,
          1.4,
          0.55,
        ),
    )
    .join("");
/** Knitting: small V stitches in rows. */
const knit = (c: Cloth, x0: number, x1: number, y0: number, y1: number) => {
  let d = "";
  for (let y = y0; y < y1; y += 4.4)
    for (let x = x0; x < x1; x += 4.4) d += `M${n(x)} ${n(y)}l2.2 2.4l2.2 -2.4`;
  return stroke(d, c.dark, 0.8, 0.42);
};

/** A thick knitted scarf round the neck, its end hanging on `side`. */
function scarf(half: number, c: Cloth, stripe: string, side: number) {
  const x = 100 + side * 13;
  const end = `M${x - 7} 124L${x + 7} 124Q${x + 9.5} 140 ${x + side * 3 + 7.5} 155L${x + side * 3 - 7.5} 155Q${x - 6} 140 ${x - 7} 124Z`;
  const wrap = `M${100 - half} 115Q100 128 ${100 + half} 115Q${100 + half + 5} 121 ${100 + half - 1} 127Q100 141 ${100 - half + 1} 127Q${100 - half - 5} 121 ${100 - half} 115Z`;
  const fringe = [-6, -3, 0, 3, 6]
    .map(
      (v) =>
        stroke(
          `M${x + side * 3 + v} 155L${x + side * 3.4 + v * 1.15} 161`,
          c.ink,
          3,
        ) +
        stroke(
          `M${x + side * 3 + v} 155L${x + side * 3.4 + v * 1.15} 160.6`,
          stripe,
          1.7,
        ),
    )
    .join("");
  const bands = [131, 140, 149]
    .map((y) =>
      stroke(`M${x - 14} ${y}Q${x} ${y + 2} ${x + 16} ${y}`, stripe, 3.6),
    )
    .join("");
  const round = [-0.78, -0.4, 0, 0.4, 0.78]
    .map((k) => {
      const px = 100 + k * half,
        py = 121 + 7 * (1 - k * k);
      return stroke(
        `M${n(px - 1.6)} ${n(py - 8)}Q${n(px + 2)} ${n(py)} ${n(px + 1)} ${n(py + 8)}`,
        stripe,
        4,
      );
    })
    .join("");
  return (
    fringe +
    cut(end, c, bands + knit(c, x - 12, x + 14, 126, 156)) +
    cut(wrap, c, round + knit(c, 100 - half, 100 + half, 114, 140)) +
    stroke(`M${x - 8} 131Q${x} 137 ${x + 8} 131`, c.ink, 1.2, 0.5)
  );
}

/** A top hat for the one who lights the rocket: silk, its band gold with a
 *  paper star. It sits on the skull above the brow and covers the crest
 *  (owner, 29 Dec: with a hat there is no fire to draw on the head). */
function topHat() {
  const crown =
    "M73 64Q71 46 67.5 31Q100 22 132.5 31Q129 46 127 64Q100 73 73 64Z";
  const brim =
    "M58 62Q56 57 63 57.5Q100 66 137 57.5Q144 57 142 62Q134 74 100 76Q66 74 58 62Z";
  const band = "M73.2 52Q100 61 126.8 52L127 64.5Q100 74 73 64.5Z";
  return (
    cut(
      crown,
      NAVY,
      `<path d="M78 30Q82 46 82 66L88 68Q88 46 85 29Z" fill="#fff" opacity=".22"/>` +
        `<path d="M118 18Q122 42 118 70H132V18Z" fill="${NAVY.dark}" opacity=".5"/>`,
    ) +
    `<ellipse cx="100" cy="30.6" rx="32.4" ry="6.4" fill="${NAVY.mid}" stroke="${NAVY.ink}" stroke-width="${PEN}"/>` +
    `<path d="M72 30Q82 25.9 100 25.9" fill="none" stroke="#a9b9f2" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` +
    cut(band, SUN, `<path d="M80 52V72H86V54Z" fill="#fff" opacity=".35"/>`) +
    cut(
      brim,
      NAVY,
      stroke("M62 60.4Q100 69 138 60.4", "#a9b9f2", 1.6, 0.75) +
        stroke("M64 67Q100 78 136 67", NAVY.dark, 2.4, 0.6),
    ) +
    starAt(115, 53, 8.6)
  );
}
function starAt(x: number, y: number, r: number) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.48 : r;
    d += `${i ? "L" : "M"}${n(x + Math.cos(a) * q)} ${n(y + Math.sin(a) * q)}`;
  }
  return `<path d="${d}Z" fill="#fff3c4" stroke="#6a3f12" stroke-width="1.5" stroke-linejoin="round"/>`;
}
/** Six arms of a snowflake. */
function flake(x: number, y: number, r: number, color: string) {
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    const p = (k: number, b = a) =>
      `${n(x + Math.cos(b) * r * k)} ${n(y + Math.sin(b) * r * k)}`;
    d += `M${n(x)} ${n(y)}L${p(1)}M${p(0.95, a - 0.42)}L${p(0.58)}L${p(0.95, a + 0.42)}`;
  }
  return stroke(d, color, 1.7);
}

const fur = (x: number, y: number) => roll(x - 9.4, x + 9.4, y, 1, 3.6, FUR);

/** Lumoth's arms hang where the game's own hands do (creature-design.ts). */
const LUMOTH_ARM = [67, 133];
const knitCuff = (x: number, y: number) =>
  roll(x - 9, x + 9, y, 1, 2.8, { ...FUR, mid: "#fff1dc" });

/** What each wears, by the part it hangs on. */
export const WINTER: Partial<Record<CharacterId, Wear>> = {
  // Master of the rocket: a navy coat with gold buttons and a fur collar.
  cindrake: {
    body:
      cut(
        bodice(31, 163),
        NAVY,
        stroke("M100 126Q98 146 100 168", NAVY.ink, 1.5) +
          stroke(
            "M74 122Q84 140 97 144M126 122Q116 140 103 144",
            "#ffd65b",
            2.2,
          ) +
          stroke("M60 158Q100 168 140 158", "#ffd65b", 3) +
          `<path d="M72 146Q78 149 87 149L86 156Q77 156 71 153Z" fill="${NAVY.dark}" stroke="#ffd65b" stroke-width="1.2"/><path d="M128 146Q122 149 113 149L114 156Q123 156 129 153Z" fill="${NAVY.dark}" stroke="#ffd65b" stroke-width="1.2"/>`,
      ) +
      button(94.4, 149) +
      button(94.4, 157) +
      button(105.6, 149) +
      button(105.6, 157) +
      roll(75, 125, 121, 4, 5.4, FUR),
    armL: sleeve(67, 143, NAVY, fur(67, 143)),
    armR: sleeve(133, 143, NAVY, fur(133, 143)),
    hat: topHat(),
  },
  // A puffer the pink of its party hat, a white hem.
  auralynx: {
    body:
      cut(
        bodice(28, 161),
        BERRY,
        quilt(BERRY, [130, 140, 150]) +
          stroke("M100 118V166", BERRY.ink, 2.4) +
          stroke("M100 118V166", "#ffe1ee", 1.1),
      ) +
      roll(74, 126, 158.6, 2.4, 3.4, FUR) +
      `<path d="M98 131H102L103 138H97Z" fill="#ffd65b" stroke="#6a3f12" stroke-width="1"/>`,
    armL: sleeve(66, 134, BERRY, fur(66, 134), quilt(BERRY, [126], 50, 82)),
    armR: sleeve(134, 134, BERRY, fur(134, 134), quilt(BERRY, [126], 118, 150)),
  },
  // A coral sweater with a snowflake; earmuffs for a moth.
  lumoth: {
    body: cut(
      bodice(28, 162),
      CORAL,
      knit(CORAL, 66, 134, 126, 164) +
        stroke("M64 156Q100 166 136 156", "#fff1dc", 5) +
        stroke("M64 156Q100 166 136 156", CORAL.dark, 0.9, 0.5) +
        flake(100, 151, 6.4, "#fff8ea"),
    ),
    armL: sleeve(LUMOTH_ARM[0], 142, CORAL, knitCuff(LUMOTH_ARM[0], 142)),
    armR: sleeve(LUMOTH_ARM[1], 142, CORAL, knitCuff(LUMOTH_ARM[1], 142)),
    head:
      stroke("M62 82Q64 52 100 51Q136 52 138 82", CORAL.ink, 6.4) +
      stroke("M62 82Q64 52 100 51Q136 52 138 82", CORAL.mid, 3.6) +
      stroke("M68 66Q78 54.6 98 53", "#ffd6c8", 1.2) +
      muff(61.5) +
      muff(138.5),
  },
  // A long knitted scarf, gold on midnight blue, under its wise face.
  mystowl: { body: scarf(27, NAVY, "#ffd65b", 1) },
  // A sun-yellow puffer over the sash.
  tidefin: {
    body:
      cut(
        bodice(26, 160),
        SUN,
        quilt(SUN, [131, 140, 149]) +
          stroke("M100 118V166", SUN.ink, 2.4) +
          stroke("M100 118V166", "#fff6d4", 1.1),
      ) + roll(77, 123, 121, 4, 5, FUR),
    armL: sleeve(69, 142, SUN, fur(69, 142), quilt(SUN, [128, 136], 53, 85)),
    armR: sleeve(
      131,
      142,
      SUN,
      fur(131, 142),
      quilt(SUN, [128, 136], 115, 147),
    ),
  },
  // A green sweater and a red and white scarf.
  coilemur: {
    body:
      cut(
        bodice(28, 162),
        PINE,
        knit(PINE, 66, 134, 126, 164) +
          stroke(
            "M66 148L74 154L82 149L90 155L98 150L106 155L114 150L122 154L130 149L138 154",
            "#fff1dc",
            2.4,
          ) +
          stroke("M62 159Q100 168 138 159", PINE.dark, 4, 0.6),
      ) + scarf(26, CORAL, "#fff6ea", -1),
    armL: sleeve(
      67,
      133,
      PINE,
      roll(58, 76, 133, 1, 2.6, PINE),
      knit(PINE, 54, 80, 121, 133),
    ),
    armR: sleeve(
      133,
      133,
      PINE,
      roll(124, 142, 133, 1, 2.6, PINE),
      knit(PINE, 120, 146, 121, 133),
    ),
  },
};
function muff(x: number) {
  let d = "";
  const k = 11;
  for (let i = 0; i <= k; i++) {
    const a = (i / k) * Math.PI * 2,
      b = ((i - 0.5) / k) * Math.PI * 2;
    const p = `${n(x + Math.cos(a) * 8.6)} ${n(86 + Math.sin(a) * 10.4)}`;
    d += i
      ? `Q${n(x + Math.cos(b) * 11.4)} ${n(86 + Math.sin(b) * 13.2)} ${p}`
      : `M${p}`;
  }
  return `<path d="${d}Z" fill="${FUR.mid}" stroke="${FUR.ink}" stroke-width="1.5"/><ellipse cx="${x - 2}" cy="82" rx="4.4" ry="5" fill="#fff" opacity=".9"/><path d="M${x - 5} 93Q${x + 2} 97 ${x + 6} 91" fill="none" stroke="${FUR.dark}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
}
