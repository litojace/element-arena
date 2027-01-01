import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { mix } from "../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, shade, stroke, url } from "../kit";
import { leaf, rootCurl } from "../leaf";
import { HEAD_X, ROUND, SIDE, TURN } from "../sproutling-place";
import type { WornDraw, WornPieces } from "./worn";

/** What Sproutling's Epics wear (the Rares': sproutling.ts). */

/** A point round a ring, `deg` from its face, as far as it shows from here. */
const round = (view: BodyView, deg: number) => {
  const a = ((deg + TURN[view]) * Math.PI) / 180;
  return { out: Math.sin(a), near: Math.cos(a) };
};

/* ------------------------------------------------------------ honeybee */

/** A clear wing from its root: gold veins, lit along its upper edge. */
const wing = (
  p: BodyPaint,
  x: number,
  y: number,
  long: number,
  half: number,
  up: number,
  dir: number,
) => {
  const d = `M0 0C${f(long * 0.1)} ${f(-half * 1.2)} ${f(long * 0.62)} ${f(-half * 1.7)} ${f(long * 0.94)} ${f(-half * 0.7)}C${f(long * 1.06)} ${f(half * 0.1)} ${f(long * 0.84)} ${f(half * 0.95)} ${f(long * 0.5)} ${f(half * 0.8)}C${f(long * 0.24)} ${f(half * 0.7)} ${f(long * 0.08)} ${f(half * 0.4)} 0 0Z`;
  const vein = mix(p.c.body, p.c.accent, 0.35);
  return (
    `<g transform="translate(${x} ${y}) scale(${dir} 1) rotate(${-up})">` +
    fill(d, lit(p.c.trim, 0.3), 0.9) +
    fill(
      `M${f(long * 0.2)} ${f(half * 0.5)}Q${f(long * 0.6)} ${f(half * 0.2)} ${f(long * 0.98)} ${f(-half * 0.3)}C${f(long * 1.02)} ${f(half * 0.2)} ${f(long * 0.84)} ${f(half * 0.95)} ${f(long * 0.5)} ${f(half * 0.8)}Z`,
      mix(p.c.trim, p.c.body, 0.45),
      0.8,
    ) +
    stroke(
      `M${f(long * 0.08)} 0Q${f(long * 0.5)} ${f(-half * 0.5)} ${f(long * 0.88)} ${f(-half * 0.3)}M${f(long * 0.36)} ${f(-half * 0.3)}Q${f(long * 0.5)} ${f(-half * 0.8)} ${f(long * 0.62)} ${f(-half * 0.95)}M${f(long * 0.46)} ${f(-half * 0.35)}Q${f(long * 0.6)} ${f(half * 0.3)} ${f(long * 0.62)} ${f(half * 0.55)}`,
      vein,
      1,
      0.85,
    ) +
    stroke(
      `M${f(long * 0.16)} ${f(-half * 0.8)}Q${f(long * 0.42)} ${f(-half * 1.25)} ${f(long * 0.66)} ${f(-half * 1.08)}`,
      "#fff",
      1.2,
      0.95,
    ) +
    stroke(d, p.line, 1.6) +
    `</g>`
  );
};
const wings = (p: BodyPaint, x: number, y: number, dir: 1 | -1, k = 1) =>
  wing(p, x, y + 3, 23 * k, 6.4, -4, dir) + wing(p, x, y, 32 * k, 8.4, 34, dir);
/** A feeler from the crown, its end a round knob. */
const feeler = (p: BodyPaint, x: number, dir: 1 | -1, k = 1) => {
  const tip = f(x + dir * 15 * k);
  const d = `M${x} 41.4C${f(x + dir * 1)} 34 ${f(x + dir * 7 * k)} 30.4 ${tip} 32.6`;
  return (
    stroke(d, p.line, 3.4) +
    stroke(d, lit(p.c.accent, 0.3), 1.6) +
    `<circle cx="${tip}" cy="33.4" r="3.1" fill="${lit(p.c.accent, 0.24)}" stroke="${p.line}" stroke-width="1.3"/>` +
    oval(tip - 0.9, 32.4, 0.9, 0.7, "#fff", 0.6)
  );
};
/** Its two dark bands, low round it, under its smile in every view. */
const BANDS: Record<BodyView, string> = {
  front: "M16 69Q50 87 84 69V74.6Q50 92 16 74.6ZM16 78Q50 95.6 84 78V88H16Z",
  front3q:
    "M16 74Q44 86.6 84 66V72Q46 92 16 79.4ZM16 83Q46 95.6 84 75.4V88H16Z",
  side: "M16 78Q44 85.6 84 62V68.4Q48 90.6 16 83ZM16 86.6Q52 91 84 71.6V88H16Z",
  back3q: "M16 65Q50 80 84 69V75Q50 86 16 71ZM16 74.6Q50 90 84 78.4V88H16Z",
  back: "M16 66Q50 81 84 66V72Q50 87 16 72ZM16 75.6Q50 91 84 75.6V88H16Z",
};
const beeWings: WornDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const outline = view === "side" ? SIDE : ROUND;
  const clip = p.id("n-bee");
  const x = HEAD_X[view];
  const back =
    view === "front"
      ? wings(p, 34, 57, -1) + wings(p, 66, 57, 1)
      : view === "front3q"
        ? wings(p, 34, 57, -1, 0.72) + wings(p, 66, 56, 1, 0.96)
        : view === "side"
          ? wings(p, 63, 56, 1, 0.96)
          : view === "back3q"
            ? wings(p, 59, 60, 1, 0.94) + wings(p, 48, 60, -1, 1)
            : wings(p, 54.6, 60, 1) + wings(p, 45.4, 60, -1);
  return {
    back,
    backOver: behind || view === "side" ? "body" : undefined,
    on: {
      body:
        `<clipPath id="${clip}"><path d="${outline}"/></clipPath><g clip-path="url(#${clip})">` +
        fill(BANDS[view], lit(p.c.accent, 0.12)) +
        `</g>` +
        stroke(outline, p.line, 2) +
        (view === "back" ? rootCurl(p, 50, 78) : "") +
        (view === "back3q" ? rootCurl(p, 60, 78) : "") +
        (view === "side"
          ? feeler(p, x - 9, -1, 0.9) + feeler(p, x - 3, -1, 0.6)
          : feeler(p, x - 11, -1, view === "front3q" ? 0.8 : 1) +
            feeler(p, x + 11, 1, view === "back3q" ? 0.8 : 1)),
    },
  };
};

/* --------------------------------------------------------- lotus on a pad */

/** A pointed petal from (x, y), standing `turn` degrees off upright. */
const lotusPetal = (
  p: BodyPaint,
  x: number,
  y: number,
  long: number,
  half: number,
  turn: number,
  tone: string,
) => {
  const d = `M0 0C${f(-half * 1.2)} ${f(-long * 0.3)} ${f(-half)} ${f(-long * 0.72)} 0 ${-long}C${f(half)} ${f(-long * 0.72)} ${f(half * 1.2)} ${f(-long * 0.3)} 0 0Z`;
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn})">` +
    fill(d, lit(tone, 0.36)) +
    fill(
      `M0 ${-long}C${f(half * 0.2)} ${f(-long * 0.7)} ${f(half * 0.1)} ${f(-long * 0.3)} 0 0C${f(half * 1.2)} ${f(-long * 0.3)} ${f(half)} ${f(-long * 0.72)} 0 ${-long}Z`,
      tone,
      0.75,
    ) +
    stroke(`M0 ${f(-long * 0.2)}V${f(-long * 0.76)}`, "#fff", 0.8, 0.7) +
    stroke(d, p.line, 1.4) +
    `</g>`
  );
};
const lotusCrown: WornDraw = (p, view) => {
  const x = HEAD_X[view];
  const green = p.c.accent,
    pink = p.c.trim;
  const pad = `M${x - 27} 46.4C${x - 27} 41.6 ${x - 14} 39.6 ${x} 39.6C${x + 14} 39.6 ${x + 27} 41.6 ${x + 27} 46.4C${x + 27.4} 49 ${x + 23} 50 ${x + 19} 51.4Q${x + 15} 53.6 ${x + 9} 52.4Q${x} 54.6 ${x - 9} 52.4Q${x - 15} 53.6 ${x - 19} 51.4C${x - 23} 50 ${x - 27.4} 49 ${x - 27} 46.4Z`;
  const ribs = [-24, -15.6, -5.4, 5.4, 15.6, 24]
    .map(
      (dx) =>
        `M${f(x + dx * 0.4)} 45.6L${f(x + dx * 0.94)} ${f(50.8 - Math.abs(dx) * 0.09)}`,
    )
    .join("");
  return {
    front:
      oval(x, 51.4, 21, 3.4, deep(p.c.body), 0.4) +
      form(
        p,
        "pad",
        pad,
        lit(green, 0.12),
        oval(x, 45.6, 24.6, 4.6, lit(green, 0.4), 0.75) +
          stroke(ribs, lit(green, 0.75), 1, 0.7) +
          shade([x - 4, 43, 25, 9.6], deep(green), 0.5),
        { w: 1.8 },
      ) +
      [-66, 66, -42, 42, -20, 20, 0]
        .map((t) =>
          lotusPetal(p, x, 47, 17.4 - Math.abs(t) * 0.03, 4.4, t, pink),
        )
        .join("") +
      // Its heart, gold.
      oval(x, 41, 7.4, 3, "#ffcf4a") +
      [-5, -2.6, 0, 2.6, 5]
        .map((dx) => oval(x + dx, 38.6 + Math.abs(dx) * 0.2, 1, 1.2, "#fff0a8"))
        .join("") +
      [-78, 78, -48, 48, -17, 17]
        .map((t) =>
          lotusPetal(p, x, 49, 13 - Math.abs(t) * 0.02, 4.6, t, lit(pink, 0.5)),
        )
        .join("") +
      // A bead of the pond on the pad.
      oval(x + 20, 47.4, 1.9, 1.5, "#dff6ff") +
      oval(x + 19.4, 46.8, 0.7, 0.5, "#fff"),
  };
};

/* ------------------------------------------------------------ fairy ring */

/** What grows on the wreath, by degrees round it from its face. */
const RING = [
  [0, "bloom"],
  [32, "cap"],
  [62, "bloom"],
  [92, "small"],
  [122, "bloom"],
  [150, "cap"],
  [180, "small"],
  [210, "bloom"],
  [240, "cap"],
  [270, "small"],
  [300, "bloom"],
  [330, "small"],
] as const;
const bloom = (p: BodyPaint, x: number, y: number, r: number, k: number) =>
  `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)} 1)">` +
  [0, 72, 144, 216, 288]
    .map(
      (a) =>
        `<ellipse cy="${f(-r * 0.62)}" rx="${f(r * 0.5)}" ry="${f(r * 0.56)}" fill="${lit(p.c.trim, 0.3)}" stroke="${p.line}" stroke-width="1" transform="rotate(${a})"/>`,
    )
    .join("") +
  `<circle r="${f(r * 0.4)}" fill="#ffd95e" stroke="${p.line}" stroke-width=".8"/></g>`;
/** A little toadstool of the ring. */
const toadstool = (p: BodyPaint, x: number, y: number, k: number) =>
  `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)} 1)">` +
  `<path d="M-1.7 -1C-1.5 1 -2 3 -2.2 4H2.2C2 3 1.5 1 1.7 -1Z" fill="#fff4de" stroke="${p.line}" stroke-width="1"/>` +
  `<path d="M-4.8 -0.6C-4.8 -5 -2.4 -7 0 -7C2.4 -7 4.8 -5 4.8 -0.6Q0 1 -4.8 -0.6Z" fill="#f0566b" stroke="${p.line}" stroke-width="1.2"/>` +
  oval(-1.8, -3.4, 1, 0.8, "#fff") +
  oval(1.8, -4.6, 0.8, 0.6, "#fff") +
  oval(2.4, -2, 0.7, 0.5, "#fff") +
  `</g>`;
const fairyRing: WornDraw = (p, view) => {
  const x = HEAD_X[view];
  const vine = `M${x - 21.6} 42.6Q${x - 20} 49.8 ${x} 50Q${x + 20} 49.8 ${x + 21.6} 42.6`;
  const bark = mix(p.c.accent, "#7a5230", 0.45);
  const tail = round(view, 180);
  const tx = x + tail.out * 21,
    ty = 44 + Math.max(0, tail.near) * 5.4;
  const ribbon = (dx: number, dy: number, tone: string) => {
    const d = `M${f(tx - 1.4)} ${f(ty)}C${f(tx + dx * 0.2 - 3)} ${f(ty + dy * 0.4)} ${f(tx + dx + 1)} ${f(ty + dy * 0.6)} ${f(tx + dx - 2)} ${f(ty + dy)}L${f(tx + dx + 0.6)} ${f(ty + dy - 2)}L${f(tx + dx + 3)} ${f(ty + dy + 0.4)}C${f(tx + dx + 5)} ${f(ty + dy * 0.6)} ${f(tx + dx * 0.4 + 2)} ${f(ty + dy * 0.4)} ${f(tx + 1.6)} ${f(ty)}Z`;
    return fill(d, tone) + stroke(d, p.line, 1.2);
  };
  const ribbons =
    ribbon(view === "side" ? 9 : 5, 18, mix(p.c.trim, deep(p.c.trim), 0.5)) +
    ribbon(view === "side" ? 4 : -5, 21, p.c.trim);
  const grown = RING.map(([deg, kind]) => ({ ...round(view, deg), kind }))
    .filter(({ near }) => near > -0.05)
    .sort((a, b) => a.near - b.near)
    .map(({ out, near, kind }) => {
      const gx = x + out * 21.6,
        gy = 43 + near * 6;
      const k = 0.6 + 0.4 * near;
      return kind === "bloom"
        ? bloom(p, gx, gy, 5, k)
        : kind === "cap"
          ? toadstool(p, gx, gy - 0.6, k)
          : bloom(p, gx, gy, 3.2, k);
    })
    .join("");
  const greens = [-150, -105, -60, -15, 15, 45, 77, 107, 137, 165, 195, 225]
    .map((deg) => ({ ...round(view, deg), deg }))
    .filter(({ near }) => near > 0.05)
    .map(({ out, near }, i) =>
      leaf(p, f(x + out * 21.6), f(43 + near * 6), {
        long: 7,
        half: 2.1,
        up: i % 2 ? 46 : -30,
        dir: out < 0 ? -1 : 1,
        veins: false,
        w: 1,
      }),
    )
    .join("");
  const shown = tail.near > -0.2;
  return {
    // From in front its ribbons' ends stay behind it.
    front:
      oval(x, 50.6, 17, 2.4, deep(p.c.body), 0.4) +
      stroke(vine, p.line, 5) +
      stroke(vine, bark, 3) +
      stroke(vine, lit(bark, 0.6), 0.8, 0.8) +
      greens +
      (shown ? ribbons : "") +
      grown,
  };
};

/* --------------------------------------------------------- firefly night */

/** The tip of its other leaf, and which way that leaf points. */
const OTHER_TIP: Record<BodyView, [number, number]> = {
  front: [28.2, 15.4],
  front3q: [30.8, 17.6],
  side: [35.6, 18.6],
  back3q: [69.4, 17.6],
  back: [71.8, 15.4],
};
/** The drop's own place (sproutling.ts, TIP), for its glow. */
const OWN_TIP: Record<BodyView, [number, number]> = {
  front: [71.8, 15.4],
  front3q: [69.6, 15.4],
  side: [74.2, 17],
  back3q: [30.6, 15.6],
  back: [28.2, 15.4],
};
/** The lights on its coat, by degrees round it, height and size. */
const LIGHTS = [
  [-24, 46.4, 1.5],
  [0, 43.6, 1.9],
  [24, 46.4, 1.5],
  [84, 56, 1.8],
  [104, 64, 1.4],
  [150, 53, 1.5],
  [180, 48, 2],
  [210, 53, 1.5],
  [256, 64, 1.4],
  [276, 56, 1.8],
] as const;
/** Firefly Night: a light in each drop, warm and wide, and lights on its coat. */
export const fireflyLight: WornDraw = (p, view) => {
  const gold = p.c.trim;
  const glow = (x: number, y: number, r: number) =>
    oval(x, y, r, r, url(p, "glow"));
  const lantern = ([x, y]: [number, number]) => {
    const d = `M${x} ${f(y - 1)}C${f(x + 1)} ${f(y + 3.4)} ${f(x + 5.6)} ${f(y + 6)} ${f(x + 5.6)} ${f(y + 10.4)}C${f(x + 5.6)} ${f(y + 14)} ${f(x + 3)} ${f(y + 16)} ${x} ${f(y + 16)}C${f(x - 3)} ${f(y + 16)} ${f(x - 5.6)} ${f(y + 14)} ${f(x - 5.6)} ${f(y + 10.4)}C${f(x - 5.6)} ${f(y + 6)} ${f(x - 1)} ${f(y + 3.4)} ${x} ${f(y - 1)}Z`;
    return (
      glow(x, y + 9.6, 14) +
      fill(d, mix(gold, p.c.accent, 0.2)) +
      stroke(d, p.line, 1.5) +
      // The firefly's light inside the drop.
      oval(x, y + 10.6, 4.2, 4.4, mix(gold, "#ffb52e", 0.45)) +
      oval(x, y + 10.8, 3, 3.2, "#fff6b8") +
      oval(x - 0.3, y + 11, 1.5, 1.7, "#fff") +
      oval(x - 2.6, y + 7, 0.9, 1.4, "#fff", 0.9, 24)
    );
  };
  const x = HEAD_X[view];
  return {
    front: lantern(OWN_TIP[view]) + lantern(OTHER_TIP[view]),
    on: {
      body: LIGHTS.map(([deg, y, r]) => {
        const { out, near } = round(view, deg);
        if (near < 0.35) return "";
        const half = 10 + (y - 40) * 0.82;
        const lx = x + out * half;
        const k = 0.5 + 0.5 * near;
        return (
          oval(lx, y, r * 2.4 * k, r * 2.3, p.c.accent, 0.4) +
          oval(lx, y, r * k, r, gold) +
          oval(lx, y, r * 0.5 * k, r * 0.5, "#fff")
        );
      }).join(""),
    },
  };
};

export const SPROUTLING_EPIC: WornPieces = {
  "bee-wings": beeWings,
  "lotus-crown": lotusCrown,
  "flower-crown": fairyRing,
};
