/** Layer cakes, drawn in cm from the middle of their foot. */
const PEN = "#0d0d0f";
const n = (v: number) => Math.round(v * 100) / 100;

export interface Tier {
  wide: number;
  tall: number;
  sponge: string;
  /** What runs down it from the top. */
  icing: string;
  trim: string;
  wears: "swags" | "stripes" | "berries" | "dots";
}
export interface Cake {
  tiers: readonly Tier[];
  stand?: { wide: number; tall: number; color: string };
  /** What sits on top. */
  top?: "strawberries" | "star";
}
/** We look down on it only a little: how flat its rounds are. */
const FLAT = 0.05;

/** A cylinder's light: from the left, its own shade on the right. */
export const roundLight = (id: string) =>
  `<linearGradient id="${id}"><stop offset="0" stop-color="#5a2a1a" stop-opacity=".2"/><stop offset=".2" stop-color="#fffaf0" stop-opacity=".5"/><stop offset=".45" stop-color="#fffaf0" stop-opacity="0"/><stop offset="1" stop-color="#4a1c22" stop-opacity=".3"/></linearGradient>`;

const drum = (wide: number, foot: number, tall: number) => {
  const r = wide / 2,
    f = wide * FLAT;
  return `M${-r} ${n(foot - tall)}V${n(foot)}A${r} ${n(f)} 0 0 0 ${r} ${n(foot)}V${n(foot - tall)}A${r} ${n(f)} 0 0 0 ${-r} ${n(foot - tall)}Z`;
};
/** How far below a tier's edge its round front is at `x`. */
const sag = (x: number, wide: number) =>
  wide * FLAT * Math.sqrt(Math.max(0, 1 - (2 * x) ** 2 / wide ** 2));

function drips({ wide, tall, icing }: Tier, top: number, seed: number) {
  const r = wide / 2,
    count = Math.max(5, Math.round(wide / 8)),
    step = wide / count;
  let d = `M${-r} ${n(top)}`;
  for (let i = 0; i < count; i++) {
    const x0 = -r + i * step,
      long = tall * (0.16 + 0.24 * Math.abs(Math.sin(i * 2.4 + seed)));
    const y0 = top + sag(x0 + step / 2, wide);
    d += `V${n(y0 + long)}Q${n(x0 + step * 0.36)} ${n(y0 + long + step * 0.62)} ${n(x0 + step * 0.72)} ${n(y0 + long)}V${n(y0 + tall * 0.11)}Q${n(x0 + step * 0.86)} ${n(y0 + tall * 0.05)} ${n(x0 + step)} ${n(y0 + tall * 0.11)}`;
  }
  const f = n(wide * FLAT);
  return `<path d="${d}V${n(top)}A${r} ${f} 0 0 0 ${-r} ${n(top)}Z" fill="${icing}" stroke="${PEN}" stroke-width="1.3" stroke-linejoin="round"/><ellipse cy="${n(top)}" rx="${r}" ry="${f}" fill="${icing}" stroke="${PEN}" stroke-width="1.1"/><ellipse cx="${n(-r * 0.2)}" cy="${n(top - f * 0.15)}" rx="${n(r * 0.6)}" ry="${n(f * 0.5)}" fill="#fff" opacity=".35"/>`;
}
/** Piped cream along a tier's foot. */
function piping(wide: number, foot: number, trim: string) {
  // Smaller dabs on a small cake.
  const size = Math.min(1, Math.max(0.5, wide / 50)),
    count = Math.round(wide / 5.2 / size),
    step = wide / count;
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = -wide / 2 + i * step,
      y = foot + sag(x, wide) - 1.2;
    return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size)})"><path d="M-3.1 1.6Q-3.4 -1.4 -1 -2.2Q-.2 -4 .7 -2.3Q3.4 -1.5 3.1 1.6Q0 3 -3.1 1.6Z" fill="${trim}" stroke="${PEN}" stroke-width=".9"/><path d="M-1.6 -.6Q0 .5 1.7 -.6" fill="none" stroke="#b98a78" stroke-width=".6"/></g>`;
  }).join("");
}
const berry = (x: number, y: number, s: number) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${s})"><path d="M0 5C-5 1 -5.4 -4 -2.6 -5.2C-1 -6 1 -6 2.6 -5.2C5.4 -4 5 1 0 5Z" fill="#e2333f" stroke="${PEN}" stroke-width="1.2"/><path d="M-3 -3.4C-3.6 -1.4 -2.6 .8 -1.6 1.8" stroke="#ff9a94" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M-3.4 -5L-1.2 -4.2L0 -7.4L1.2 -4.2L3.4 -5L1.6 -6.8L0 -6.2L-1.6 -6.8Z" fill="#5da345" stroke="${PEN}" stroke-width=".8"/><g fill="#ffd98a"><circle cx="1.5" cy="-2.2" r=".45"/><circle cx="-.4" cy="-.6" r=".45"/><circle cx="1.6" cy=".9" r=".45"/><circle cx="-.1" cy="2.4" r=".45"/></g></g>`;

function dress({ wide, tall, trim, wears }: Tier, top: number) {
  const r = wide / 2,
    middle = top + tall * 0.66;
  if (wears === "stripes")
    return Array.from({ length: 9 }, (_, i) => {
      // Upright stripes crowd together toward the sides of a round.
      const x = r * 0.96 * Math.sin(((i - 4) / 4.6) * (Math.PI / 2));
      return `<path d="M${n(x)} ${n(top + sag(x, wide))}V${n(top + tall + sag(x, wide))}" stroke="${trim}" stroke-width="${n(3.4 * Math.cos(((i - 4) / 4.6) * 1.4) + 0.6)}" opacity=".85"/>`;
    }).join("");
  if (wears === "berries")
    return [-0.66, -0.24, 0.24, 0.66]
      .map((k) => berry(k * r, middle + sag(k * r, wide), 0.95))
      .join("");
  if (wears === "dots")
    return Array.from({ length: 13 }, (_, i) => {
      const x = r * 0.92 * Math.sin(((i - 6) / 6.6) * (Math.PI / 2));
      return `<circle cx="${n(x)}" cy="${n(middle + (i % 2 ? 4 : -3) + sag(x, wide))}" r="1.7" fill="${trim}" stroke="${PEN}" stroke-width=".6"/>`;
    }).join("");
  return garland(wide, middle - 5, trim);
}
/** Four loops of cream; two neighbors share the knot between them. */
function garland(wide: number, y: number, trim: string) {
  const knots = [-0.9, -0.45, 0, 0.45, 0.9].map((k) => {
    const x = (k * wide) / 2;
    return [n(x), n(y + sag(x, wide))] as const;
  });
  const loops = knots.slice(1).map(([x1, y1], i) => {
    const [x0, y0] = knots[i];
    return `M${x0} ${y0}Q${n((x0 + x1) / 2)} ${n((y0 + y1) / 2 + 13)} ${x1} ${y1}`;
  });
  const d = loops.join("");
  return `<path d="${d}" fill="none" stroke="${PEN}" stroke-width="4.400" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${trim}" stroke-width="3" stroke-linecap="round"/>${knots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="${trim}" stroke="${PEN}" stroke-width=".900"/>`).join("")}`;
}

export function cake({ tiers, stand, top }: Cake): string {
  let foot = 0,
    art = `<defs>${roundLight("cake-round")}</defs>`;
  if (stand) {
    const { wide, tall, color } = stand,
      f = wide * FLAT;
    art += `<path d="M${-wide * 0.24} 0Q${-wide * 0.05} ${-tall * 0.4} ${-wide * 0.06} ${-tall}H${wide * 0.06}Q${wide * 0.05} ${-tall * 0.4} ${wide * 0.24} 0A${wide * 0.24} ${f * 0.5} 0 0 1 ${-wide * 0.24} 0Z" fill="${color}" stroke="${PEN}" stroke-width="1.4"/><path d="M${-wide / 2} ${-tall}V${-tall + 2.6}A${wide / 2} ${f} 0 0 0 ${wide / 2} ${-tall + 2.6}V${-tall}Z" fill="${color}" stroke="${PEN}" stroke-width="1.4"/><ellipse cy="${-tall}" rx="${wide / 2}" ry="${f}" fill="${color}" stroke="${PEN}" stroke-width="1.2"/><path d="M${-wide / 2} ${-tall}V${-tall + 2.6}A${wide / 2} ${f} 0 0 0 ${wide / 2} ${-tall + 2.6}V${-tall}Z" fill="url(#cake-round)"/>`;
    foot = -tall;
  }
  tiers.forEach((tier, i) => {
    const up = foot - tier.tall;
    art += `<path d="${drum(tier.wide, foot, tier.tall)}" fill="${tier.sponge}" stroke="${PEN}" stroke-width="1.6"/>${dress(tier, up)}${drips(tier, up, i * 1.7)}<path d="${drum(tier.wide, foot, tier.tall)}" fill="url(#cake-round)"/>${piping(tier.wide, foot, tier.trim)}`;
    foot = up;
  });
  const last = tiers[tiers.length - 1].wide;
  if (top === "strawberries")
    art += `${berry(-last * 0.24, foot - 4, 1)}${berry(last * 0.24, foot - 4, 1)}${berry(0, foot - 6, 1.35)}`;
  if (top === "star")
    art += `<path d="M0 ${n(foot)}V${n(foot - 7)}" stroke="${PEN}" stroke-width="1.8"/><path transform="translate(0 ${n(foot - 12)})" d="M0 -8L2.3 -2.6L8 -2.2L3.6 1.5L5 7L0 4L-5 7L-3.6 1.5L-8 -2.2L-2.3 -2.6Z" fill="#ffd257" stroke="${PEN}" stroke-width="1.4" stroke-linejoin="round"/>`;
  return art;
}

const pink = {
    sponge: "#ffd3dc",
    icing: "#f27a9b",
    trim: "#fff6ea",
  } as const,
  cream = { sponge: "#fff0d4", icing: "#8a4b2e", trim: "#fff6ea" } as const,
  mint = { sponge: "#d5f1e2", icing: "#fff6ea", trim: "#f27a9b" } as const,
  butter = { sponge: "#ffe39b", icing: "#fff6ea", trim: "#e8893f" } as const;

/** The one Cindrake works behind: 90 wide, 190 tall with its fruit. */
export const GIANT: Cake = {
  stand: { wide: 98, tall: 3, color: "#e0b45e" },
  tiers: [
    { ...pink, ...{ wide: 90, tall: 56, wears: "swags" } },
    { ...cream, ...{ wide: 71, tall: 47, wears: "berries" } },
    { ...pink, ...{ wide: 53, tall: 41, wears: "stripes" } },
    { ...cream, ...{ wide: 36, tall: 32, wears: "dots", trim: "#f27a9b" } },
  ],
  top: "strawberries",
};
/** The plain one that waits for something on top. */
export const BARE: Cake = {
  stand: { wide: 30, tall: 5, color: "#fdf7ea" },
  tiers: [{ ...butter, ...{ wide: 24, tall: 11, wears: "stripes" } }],
};
/** Others, standing about like towers. */
export const TOWERS: readonly Cake[] = [
  {
    stand: { wide: 74, tall: 16, color: "#e9d7bd" },
    tiers: [
      { ...mint, ...{ wide: 62, tall: 36, wears: "swags" } },
      { ...butter, ...{ wide: 46, tall: 32, wears: "stripes" } },
      { ...mint, ...{ wide: 31, tall: 26, wears: "dots" } },
    ],
    top: "star",
  },
  {
    stand: { wide: 62, tall: 22, color: "#d8a85a" },
    tiers: [
      { ...butter, ...{ wide: 50, tall: 30, wears: "berries" } },
      { ...pink, ...{ wide: 35, tall: 26, wears: "dots" } },
    ],
    top: "strawberries",
  },
];
