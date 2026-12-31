/**
 * The three pets' bodies (pet-art.ts puts what they wear on them), drawn
 * with the Plaza backdrop's finish (owner, 4 Dec: "vẽ trau chuốt và chi
 * tiết, sinh động và chân thật hơn"): a dark outline, three tones of
 * shade, a rim light on the shaded side and the texture of what each is
 * made of (a seed's grain, quills banded to cream tips, a tortoise's
 * scutes with growth rings and its scaly legs).
 *
 * The same 100 × 100 box (ground at y = 92) and the same parts as before,
 * so the rig moves them (pet-rig.ts). A Shellkin's legs rise from under
 * its shell: the rim lies over the top of every leg, in its shade (owner:
 * its front legs looked cut off from its body).
 *
 * Every clip path is named by its view: paintPetParts paints every view's
 * parts in one picture.
 */
import type { PetColors } from "../../../../packages/shared/src/pets";
import { dark, light, mix } from "./pet-colour";

/** A Shellkin's belly plate: its belly colour, shaded toward its body. */
const plate = (c: PetColors) => mix(c.belly, c.body, 0.55);

/* ---------------------------------------------------------------- colour */

const f = (n: number) => +n.toFixed(2);
const RAD = Math.PI / 180;

/** What a body is painted with (pet-art.ts's Paint has all of it). */
export interface BodyPaint {
  id: (name: string) => string;
  c: PetColors;
  line: string;
  /** The pupils' and mouth's deep colour. */
  ink: string;
  /** The gleam at the bottom of an eye. */
  iris: string;
  /**
   * What a Shellkin wears painted on its shell (a galaxy: pet-art.ts,
   * `ON_SHELL`), drawn inside the shell's outline, under its head's shade.
   */
  onShell?: string;
  /** Painted for a canvas that draws its Mythical sprites live (mythic/kit.ts FormPaint). */
  live?: boolean;
}
type P = BodyPaint;
export type BodyView = "front" | "front3q" | "side" | "back3q" | "back";
export type BodyLayer =
  | "quills"
  | "tail"
  | "legBL"
  | "legBR"
  | "footL"
  | "footR"
  | "neck"
  | "armL"
  | "armR"
  | "body"
  | "earL"
  | "earR"
  | "head"
  | "eyes"
  | "top";
export type BodyLayers = [BodyLayer, string][];

const u = (p: P, n: string) => `url(#${p.id(n)})`;
/** Squeezed across about x: turned three-quarters round. */
const squeeze = (svg: string, x: number, sx: number) =>
  `<g transform="translate(${x} 0) scale(${sx} 1) translate(${-x} 0)">${svg}</g>`;
/** A quadratic Bézier's point at t. */
const qp = (a: number[], b: number[], c: number[], t: number) => [
  (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
  (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1],
];

/* ------------------------------------------------------------- gradients */

/** The bodies' gradients (pet-art.ts adds them to its own). */
export function bodyDefs(c: PetColors, id: (n: string) => string) {
  const b2 = c.body2 ?? dark(c.body, 0.16);
  const a = c.accent;
  const lin = (name: string, x2: number, y2: number, stops: string) =>
    `<linearGradient id="${id(name)}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops}</linearGradient>`;
  const rad = (
    name: string,
    cx: number,
    cy: number,
    r: number,
    stops: string,
  ) =>
    `<radialGradient id="${id(name)}" cx="${cx}" cy="${cy}" r="${r}">${stops}</radialGradient>`;
  const s = (o: number, col: string, op = 1) =>
    `<stop offset="${o}" stop-color="${col}"${op === 1 ? "" : ` stop-opacity="${op}"`}/>`;
  return (
    rad(
      "seed",
      0.36,
      0.28,
      0.85,
      s(0, light(c.body, 0.5)) +
        s(0.35, light(c.body, 0.14)) +
        s(0.7, c.body) +
        s(1, b2),
    ) +
    rad(
      "seedshade",
      0.3,
      0.25,
      1,
      s(0.55, dark(b2, 0.3), 0) + s(1, dark(b2, 0.3), 0.45),
    ) +
    rad(
      "bellyR",
      0.45,
      0.35,
      0.7,
      s(0, light(c.belly, 0.4)) + s(0.7, c.belly) + s(1, c.belly, 0),
    ) +
    lin("foot", 0, 1, s(0, dark(c.body, 0.05)) + s(1, dark(c.body, 0.22))) +
    lin("fur", 0.3, 1, s(0, light(c.body, 0.26)) + s(0.55, c.body) + s(1, b2)) +
    rad("nose", 0.4, 0.3, 0.8, s(0, "#5a4038") + s(1, "#1e1412")) +
    rad(
      "shell",
      0.38,
      0.22,
      0.9,
      s(0, light(a, 0.42)) +
        s(0.45, light(a, 0.08)) +
        s(0.8, a) +
        s(1, dark(a, 0.22)),
    ) +
    `<radialGradient id="${id("domeglow")}">${s(0, "#fff", 0.35)}${s(1, "#fff", 0)}</radialGradient>` +
    `<linearGradient id="${id("domeshade")}" x1=".2" y1="0" x2=".8" y2="1">${s(0.5, dark(a, 0.4), 0)}${s(1, dark(a, 0.4), 0.4)}</linearGradient>` +
    lin(
      "rimshade",
      0,
      1,
      s(0, "#fff", 0.22) + s(0.35, "#fff", 0) + s(1, dark(a, 0.4), 0.35),
    ) +
    `<radialGradient id="${id("ao")}">${s(0.55, dark(a, 0.6), 0.4)}${s(1, dark(a, 0.6), 0)}</radialGradient>` +
    // a leg: deep in shade where it goes under the shell, lit lower down
    lin(
      "leg",
      0,
      1,
      s(0, dark(c.body, 0.42)) +
        s(0.28, dark(c.body, 0.12)) +
        s(0.6, c.body) +
        s(1, light(c.body, 0.1)),
    ) +
    lin(
      "legfar",
      0,
      1,
      s(0, dark(c.body, 0.55)) +
        s(0.35, dark(c.body, 0.32)) +
        s(1, dark(c.body, 0.2)),
    ) +
    rad(
      "head",
      0.38,
      0.28,
      0.85,
      s(0, light(c.body, 0.3)) + s(0.6, c.body) + s(1, b2),
    ) +
    // The Shellkin's belly plate, seen only from the side: its belly colour
    // shaded toward its body, so on a dark shell it reads as the shell's
    // underside, not a white stripe (owner, 16 Dec).
    lin(
      "plastron",
      0,
      1,
      s(0, dark(plate(c), 0.25)) +
        s(0.45, plate(c)) +
        s(1, dark(plate(c), 0.08)),
    )
  );
}

/* ------------------------------------------------------------ the face */

/* Each species has eyes of its own (owner, 5 Dec 2026: "3 con đều có mắt
 * giống nhau ... mỗi con 1 vẻ"): the Sproutling's dreamy and round, the
 * Quillpup's glossy buttons, the Shellkin's drowsy under a heavy lid. */
/**
 * Sproutling's eyes: big and round, dreamy, nearly all colour, a highlight
 * shaped like a leaf and a dewdrop glint.
 */
function eyeSprout(
  p: P,
  x: number,
  y: number,
  rx: number,
  ry: number,
  g: 1 | -1,
) {
  const lx = x + g * rx * 0.3,
    ly = y - ry * 0.36,
    a = g * -35;
  return (
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${u(p, "eye")}"/>` +
    `<ellipse cx="${x}" cy="${f(y + ry * 0.22)}" rx="${f(rx * 0.86)}" ry="${f(ry * 0.66)}" fill="${p.iris}" opacity=".85"/>` +
    `<ellipse cx="${x}" cy="${f(y + ry * 0.6)}" rx="${f(rx * 0.56)}" ry="${f(ry * 0.22)}" fill="${light(p.iris, 0.5)}" opacity=".6"/>` +
    `<ellipse cx="${x}" cy="${f(y - ry * 0.02)}" rx="${f(rx * 0.42)}" ry="${f(ry * 0.46)}" fill="${p.ink}" opacity=".85"/>` +
    `<path d="M${f(x - rx * 1.04)} ${f(y - ry * 0.08)} Q ${x} ${f(y - ry * 1.32)} ${f(x + rx * 1.04)} ${f(y - ry * 0.08)}" fill="none" stroke="${p.ink}" stroke-width="1.35" stroke-linecap="round"/>` +
    `<g transform="rotate(${a} ${f(lx)} ${f(ly)})"><path d="M${f(lx - rx * 0.56)} ${f(ly)} Q ${f(lx)} ${f(ly - ry * 0.4)} ${f(lx + rx * 0.56)} ${f(ly)} Q ${f(lx)} ${f(ly + ry * 0.4)} ${f(lx - rx * 0.56)} ${f(ly)} Z" fill="#fff"/><path d="M${f(lx - rx * 0.4)} ${f(ly)} L ${f(lx + rx * 0.4)} ${f(ly)}" stroke="${light(p.iris, 0.35)}" stroke-width="${f(rx * 0.08)}" stroke-linecap="round" opacity=".7"/></g>` +
    `<path d="M${f(x - g * rx * 0.38)} ${f(y + ry * 0.2)} q ${f(-rx * 0.16)} ${f(ry * 0.2)} 0 ${f(ry * 0.3)} q ${f(rx * 0.16)} ${f(-ry * 0.1)} 0 ${f(-ry * 0.3)} Z" fill="#fff" opacity=".9"/>`
  );
}
/**
 * Quillpup's eyes: glossy black buttons, as a real hedgehog's, one big
 * glint each, and a tuft of a brow raised at its outer end (`out`): up to
 * something.
 */
function eyeQuill(
  p: P,
  x: number,
  y: number,
  rx: number,
  ry: number,
  g: 1 | -1,
  out: 1 | -1 | 0,
) {
  const bead = mix(p.ink, "#120c0a", 0.6);
  const brow = out
    ? `<path class="pet-brow" d="M${f(x - out * rx * 0.85)} ${f(y - ry * 1.38)} Q ${f(x + out * rx * 0.1)} ${f(y - ry * 2.05)} ${f(x + out * rx * 1.0)} ${f(y - ry * 1.5)}" fill="none" stroke="${p.line}" stroke-width="1.5" stroke-linecap="round"/>`
    : "";
  return (
    `<ellipse cx="${x}" cy="${y}" rx="${f(rx * 1.12)}" ry="${f(ry * 1.08)}" fill="${light(p.c.belly, 0.2)}" opacity=".7"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${bead}"/>` +
    `<ellipse cx="${x}" cy="${f(y + ry * 0.5)}" rx="${f(rx * 0.6)}" ry="${f(ry * 0.26)}" fill="${p.iris}" opacity=".45"/>` +
    `<circle cx="${f(x + g * rx * 0.28)}" cy="${f(y - ry * 0.32)}" r="${f(rx * 0.42)}" fill="#fff"/>` +
    `<circle cx="${f(x - g * rx * 0.36)}" cy="${f(y + ry * 0.36)}" r="${f(rx * 0.16)}" fill="#fff" opacity=".85"/>` +
    brow
  );
}
/**
 * Shellkin's eyes: drowsy and content, a heavy lid over the top third, a
 * star of a glint and a lash at the outer corner (`out`). Chill.
 */
function eyeShell(
  p: P,
  x: number,
  y: number,
  rx: number,
  ry: number,
  g: 1 | -1,
  out: 1 | -1 | 0,
) {
  const y0 = y - ry * 0.22,
    dx = rx * 0.975;
  const sx = x + g * rx * 0.3,
    sy = y + ry * 0.05,
    r = rx * 0.42;
  return (
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${u(p, "eye")}"/>` +
    `<ellipse cx="${x}" cy="${f(y + ry * 0.36)}" rx="${f(rx * 0.8)}" ry="${f(ry * 0.5)}" fill="${p.iris}" opacity=".85"/>` +
    `<ellipse cx="${x}" cy="${f(y + ry * 0.08)}" rx="${f(rx * 0.5)}" ry="${f(ry * 0.5)}" fill="${p.ink}" opacity=".8"/>` +
    `<path d="M${f(sx)} ${f(sy - r)} Q ${f(sx)} ${f(sy)} ${f(sx + r)} ${f(sy)} Q ${f(sx)} ${f(sy)} ${f(sx)} ${f(sy + r)} Q ${f(sx)} ${f(sy)} ${f(sx - r)} ${f(sy)} Q ${f(sx)} ${f(sy)} ${f(sx)} ${f(sy - r)} Z" fill="#fff"/>` +
    `<circle cx="${f(x - g * rx * 0.4)}" cy="${f(y + ry * 0.5)}" r="${f(rx * 0.13)}" fill="#fff" opacity=".85"/>` +
    // The lid: its skin over the top of the eye, a heavy line along its edge.
    `<path d="M${f(x - dx - 0.4)} ${f(y0)} A ${f(rx + 0.4)} ${f(ry + 0.4)} 0 0 1 ${f(x + dx + 0.4)} ${f(y0)} Q ${x} ${f(y0 - ry * 0.3)} ${f(x - dx - 0.4)} ${f(y0)} Z" fill="${u(p, "head")}"/>` +
    `<path d="M${f(x - dx - 0.5)} ${f(y0 + 0.2)} Q ${x} ${f(y0 - ry * 0.3)} ${f(x + dx + 0.5)} ${f(y0 + 0.2)}" fill="none" stroke="${p.ink}" stroke-width="1.7" stroke-linecap="round"/>` +
    (out
      ? `<path d="M${f(x + out * dx)} ${f(y0)} q ${f(out * rx * 0.34)} ${f(-ry * 0.02)} ${f(out * rx * 0.5)} ${f(-ry * 0.2)}" fill="none" stroke="${p.ink}" stroke-width="1.1" stroke-linecap="round"/>`
      : "")
  );
}
/** The eyes: their own layer (they blink, pet-rig.ts). */
const eyes = (...e: string[]) => `<g class="pet-eyes">${e.join("")}</g>`;
/** A rosy cheek with a glint. */
const blush = (p: P, x: number, y: number, s = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${f(4 * s)}" ry="${f(2.3 * s)}" fill="${p.c.cheek}" opacity=".6"/>` +
  [-1.4, 0, 1.4]
    .map(
      (d) =>
        `<path d="M${f(x + d * s - 0.5 * s)} ${f(y + 0.9 * s)} l ${f(0.9 * s)} ${f(-1.8 * s)}" stroke="${dark(p.c.cheek, 0.25)}" stroke-width="${f(0.5 * s)}" stroke-linecap="round" opacity=".55"/>`,
    )
    .join("") +
  `<ellipse cx="${x}" cy="${y}" rx="${f(2 * s)}" ry="${f(1.1 * s)}" fill="${p.c.cheek}" opacity=".5"/>` +
  `<circle cx="${f(x + 1.1 * s)}" cy="${f(y - 0.6 * s)}" r="${f(0.45 * s)}" fill="#fff" opacity=".8"/>`;
/** A cheek seen at the edge, turned away. */
const sliver = (p: P, x: number, y: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="1.2" ry="1.9" fill="${p.c.cheek}" opacity=".55"/>`;
/** Pale claws pointing down (lean < 0: forward, to the left). */
function claws(p: P, xs: number[], y: number, w = 1.25, lean = 0) {
  const nail = light(mix(p.c.body, "#f6ecd6", 0.7), 0.2);
  return xs
    .map(
      (x) =>
        `<path d="M${f(x - w)} ${f(y)} C ${f(x - w + lean * 0.4)} ${f(y + 1.7)} ${f(x - 0.2 + lean)} ${f(y + 2.4)} ${f(x + lean * 0.9)} ${f(y + 2.5)} C ${f(x + 0.4 + lean)} ${f(y + 2.2)} ${f(x + w)} ${f(y + 1.6)} ${f(x + w)} ${f(y)} Z" fill="${nail}" stroke="${p.line}" stroke-width=".6" stroke-linejoin="round"/>`,
    )
    .join("");
}

/* ============================================================ SPROUTLING */

/** One leaf with a turned-up tip, its midrib and veins. */
function leaf(p: P, dir: 1 | -1, x: number, y0: number) {
  const base = [x, y0],
    tip = [x + dir * 18, y0 - 12],
    mid = [x + dir * 9, y0 - 8.4];
  const lower = `C ${tip[0] - dir * 1.2} ${y0 - 4.5} ${x + dir * 7} ${y0 + 2.4} ${x} ${y0} Z`;
  const veins: string[] = [];
  for (const t of [0.28, 0.48, 0.68]) {
    const [vx, vy] = qp(base, mid, tip, t);
    veins.push(
      `M${f(vx)} ${f(vy)} q ${f(dir * 1.2)} -3.4 ${f(dir * 3.4)} -4.4`,
    );
    veins.push(`M${f(vx)} ${f(vy)} q ${f(dir * 2.6)} 1.2 ${f(dir * 4.6)} 1.4`);
  }
  return (
    `<path d="M${x} ${y0} C ${x + dir * 3} ${y0 - 10} ${x + dir * 12} ${y0 - 16.5} ${tip[0]} ${tip[1]} ${lower}" fill="${u(p, "leaf")}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    // its lower half turned from the light
    `<path d="M${x} ${y0} Q ${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]} ${lower}" fill="${dark(p.c.accent, 0.3)}" opacity=".28"/>` +
    `<path d="M${x + dir} ${y0 - 0.6} Q ${mid[0]} ${mid[1]} ${tip[0] - dir * 1.4} ${tip[1] + 0.5}" fill="none" stroke="${light(p.c.accent, 0.55)}" stroke-width="1.1" stroke-linecap="round"/>` +
    `<path d="${veins.join(" ")}" fill="none" stroke="${light(p.c.accent, 0.4)}" stroke-width=".6" stroke-linecap="round" opacity=".85"/>` +
    `<path d="M${x + dir * 3} ${y0 - 6.5} C ${x + dir * 6} ${y0 - 12} ${x + dir * 11} ${y0 - 14.6} ${x + dir * 15} ${y0 - 13.4}" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".45"/>`
  );
}
/**
 * Where each view draws the sprout: its stem's x and how much the view
 * narrows it (a dewdrop worn on a leaf sits by it: pet-art.ts).
 */
export const SPROUT_AT: Record<BodyView, { x: number; k: number }> = {
  front: { x: 50, k: 1 },
  front3q: { x: 50.5, k: 0.8 },
  side: { x: 51.5, k: 1 },
  back3q: { x: 50.5, k: 0.8 },
  back: { x: 50, k: 1 },
};
/** Where its leaves join the stem (lower under a hat). */
export const sproutLeafY = (hat: boolean) => (hat ? 26.5 : 30);
/** The view's sprout, at SPROUT_AT. */
const sproutIn = (p: P, view: BodyView, hat: boolean) => {
  const { x, k } = SPROUT_AT[view];
  const s = sprout(p, x, hat);
  return k === 1 ? s : squeeze(s, x, k);
};
/** The sprout: a stem, two leaves, a bud between, a dewdrop on one. */
function sprout(p: P, x: number, hat: boolean) {
  const { c, line } = p;
  const y0 = sproutLeafY(hat);
  const stem = `M${x} ${hat ? 31 : 37} C ${x - 0.6} ${hat ? 29.4 : 34} ${x + 0.8} ${y0 + 1.4} ${x} ${y0 - 1}`;
  return (
    `<g class="pet-sprout">` +
    `<path d="${stem}" fill="none" stroke="${line}" stroke-width="3.4" stroke-linecap="round"/>` +
    `<path d="${stem}" fill="none" stroke="${dark(c.accent, 0.1)}" stroke-width="2" stroke-linecap="round"/>` +
    leaf(p, -1, x, y0) +
    leaf(p, 1, x, y0) +
    `<path d="M${x} ${y0} C ${x - 2.4} ${y0 - 3} ${x - 1.4} ${y0 - 6.6} ${x} ${y0 - 7.6} C ${x + 1.4} ${y0 - 6.6} ${x + 2.4} ${y0 - 3} ${x} ${y0} Z" fill="${light(c.accent, 0.2)}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M${x - 0.4} ${y0 - 1.6} Q ${x - 0.9} ${y0 - 4.4} ${x} ${y0 - 6.2}" fill="none" stroke="#fff" stroke-width=".6" opacity=".6"/>` +
    `<circle cx="${x + 11}" cy="${y0 - 7.6}" r="1.5" fill="#eaf8ff" fill-opacity=".75" stroke="${dark(c.accent, 0.3)}" stroke-width=".4"/>` +
    `<circle cx="${x + 10.5}" cy="${y0 - 8.1}" r=".5" fill="#fff"/>` +
    `</g>`
  );
}

const ROUND =
  "M50 35 C 70 35 76 52 74.5 64 C 73 78 62.5 85 50 85 C 37.5 85 27 78 25.5 64 C 24 52 30 35 50 35 Z";
const SEED_SIDE =
  "M52 35 C 70 35 74.5 51 73 63.5 C 71.5 77.5 61.5 85 50.5 85 C 39 85 29.5 78.5 27.5 65 C 26 53 33 35 52 35 Z";

export function sproutlingBody(p: P, hat: boolean, view: BodyView): BodyLayers {
  const { c, line } = p;
  const b2 = c.body2 ?? c.body;
  const shade = (col: string) => dark(col, 0.2);
  // An arm is a little leaf with a vein; its root tucks under the body.
  const arm = (x: number, y: number, r: number, fill: string) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M0 -7.2 C 4.6 -5.6 5.4 2.4 0 7.4 C -5.4 2.4 -4.6 -5.6 0 -7.2 Z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M0 -6 Q -.8 1 0 6" fill="none" stroke="${dark(b2, 0.25)}" stroke-width=".6" opacity=".6"/>` +
    `<path d="M-2.4 -3 C -3.4 0 -2.8 3 -1 5" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".5"/>` +
    `</g>`;
  const foot = (x: number, y: number, rx: number, fill: string) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="3.7" fill="${fill}" stroke="${line}" stroke-width="1.5"/>` +
    `<ellipse cx="${x}" cy="${f(y - 1.2)}" rx="${f(rx * 0.55)}" ry="1.1" fill="#fff" opacity=".28"/>` +
    `<path d="M${f(x - rx * 0.36)} ${f(y + 0.6)} v 2 M${x} ${f(y + 1)} v 2.2 M${f(x + rx * 0.36)} ${f(y + 0.6)} v 2" stroke="${line}" stroke-width=".7" stroke-linecap="round" opacity=".45"/>`;
  const farFoot = shade(dark(c.body, 0.12));
  const speckle = (pts: number[][]) =>
    `<g fill="${dark(c.body, 0.3)}" opacity=".22">` +
    pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("") +
    `</g>`;
  /**
   * The seed: its outline, its glow, grain and freckles, what lies on it
   * (`on`: a belly or the seam down its back), its shade and rim light.
   */
  const seed = (
    out: string,
    on: string,
    grain: string,
    rim: string,
    hi: [number, number],
  ) => {
    const clip = p.id(`seed-${view}`);
    return (
      `<clipPath id="${clip}"><path d="${out}"/></clipPath>` +
      `<path d="${out}" fill="${u(p, "seed")}"/>` +
      `<g clip-path="url(#${clip})">` +
      `<path d="${grain}" fill="none" stroke="${dark(c.body, 0.25)}" stroke-width="1" opacity=".16"/>` +
      speckle([
        [35, 50, 0.6],
        [31, 58, 0.5],
        [66, 47, 0.6],
        [70, 56, 0.5],
        [62, 41, 0.45],
        [38, 42, 0.4],
        [29, 66, 0.5],
        [71, 68, 0.55],
        [67, 76, 0.5],
        [33, 75, 0.45],
      ]) +
      on +
      `<path d="${out}" fill="${u(p, "seedshade")}"/>` +
      `<path d="${rim}" fill="none" stroke="${light(c.body, 0.6)}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>` +
      `</g>` +
      `<ellipse cx="${hi[0]}" cy="${hi[1]}" rx="8.4" ry="4.8" fill="#fff" opacity=".42" transform="rotate(-25 ${hi[0]} ${hi[1]})"/>` +
      `<ellipse cx="${f(hi[0] - 2.8)}" cy="${f(hi[1] - 1.4)}" rx="2.8" ry="1.4" fill="#fff" opacity=".8" transform="rotate(-25 ${f(hi[0] - 2.8)} ${f(hi[1] - 1.4)})"/>` +
      `<path d="${out}" fill="none" stroke="${line}" stroke-width="2"/>`
    );
  };
  const belly = (cx: number, cy: number, rx: number, ry: number) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${u(p, "bellyR")}"/>`;
  const smile = (x: number, y: number, w = 3.6) =>
    `<path d="M${f(x - w)} ${y} Q ${x} ${f(y + 4.6)} ${f(x + w)} ${y} Q ${x} ${f(y + 1.4)} ${f(x - w)} ${y} Z" fill="${p.ink}" stroke="${p.ink}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="M${f(x - w * 0.45)} ${f(y + 2)} Q ${x} ${f(y + 3.2)} ${f(x + w * 0.45)} ${f(y + 2)}" fill="none" stroke="${c.cheek}" stroke-width="1" stroke-linecap="round"/>`;
  const knot = (x: number) =>
    `<ellipse cx="${x}" cy="36.6" rx="3" ry="1.3" fill="${dark(c.body, 0.35)}" opacity=".5"/>`;
  const seam = (d: string) =>
    `<path d="${d}" fill="none" stroke="${dark(c.body, 0.3)}" stroke-width="1.4" opacity=".45" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${light(c.body, 0.45)}" stroke-width=".6" opacity=".6" stroke-linecap="round" transform="translate(.9 0)"/>`;

  if (view === "side") {
    // Its face on its left: one eye, one cheek, the smile at its edge.
    const body =
      seed(
        SEED_SIDE,
        belly(40.5, 70, 11, 11.4),
        "M52 37 C 63 44 66 62 58 84 M58 36 C 68 46 70 64 64 82",
        "M70.4 52 C 72.6 60 71.6 70 66 78",
        [42, 44],
      ) +
      knot(51.5) +
      blush(p, 37, 66.2, 0.95) +
      `<path d="M30.6 65.4 Q 32 67.6 34 66.2 Q 32.2 66.6 30.6 65.4 Z" fill="${p.ink}" stroke="${p.ink}" stroke-width="1.1" stroke-linejoin="round"/>`;
    return [
      ["armR", arm(65, 67, -18, shade(b2))],
      ["footR", foot(56.5, 84.4, 5.6, farFoot)],
      ["body", body],
      ["footL", foot(43, 85.4, 6.4, u(p, "foot"))],
      ["armL", arm(51, 68.5, 12, u(p, "seed"))],
      ["eyes", eyes(eyeSprout(p, 35.8, 57.2, 4.6, 5.8, -1))],
      ["top", sproutIn(p, "side", hat)],
    ];
  }
  if (view === "front3q") {
    // Its face turned to its left: the near eye full, the far one narrow
    // by the edge; the near arm and foot in front, the far ones in shade.
    const body =
      seed(
        ROUND,
        belly(40, 69.5, 13, 12),
        "M50 37 C 40 46 36 62 40 84 M56 37 C 66 46 70 62 64 84",
        "M71.6 52 C 74 60 73.2 70 67 79",
        [41, 44],
      ) +
      knot(50.5) +
      blush(p, 50.5, 66, 0.95) +
      sliver(p, 29.4, 62.4) +
      smile(37.2, 65.4, 1.9);
    return [
      ["armL", arm(27.5, 66, 28, shade(b2))],
      ["footL", foot(40, 84.6, 5.2, farFoot)],
      ["body", body],
      ["footR", foot(53.5, 85.2, 6, u(p, "foot"))],
      ["armR", arm(70, 67, -20, u(p, "seed"))],
      [
        "eyes",
        eyes(
          eyeSprout(p, 43.8, 57.4, 5.2, 5.9, -1),
          eyeSprout(p, 30.6, 57.4, 2.8, 5.6, -1),
        ),
      ],
      ["top", sproutIn(p, "front3q", hat)],
    ];
  }
  if (view === "back3q") {
    // Its back, its face turned away to the left: the seed's seam round to
    // the right; the near arm on its body, the far one in shade behind.
    const body =
      seed(
        ROUND,
        `<ellipse cx="60" cy="67" rx="11" ry="12" fill="${light(c.body, 0.14)}" opacity=".45"/>` +
          seam("M50.5 37.5 Q 83 60 51 83"),
        "M50 37 C 40 46 36 62 40 84",
        "M71.6 52 C 74 60 73.2 70 67 79",
        [41, 44],
      ) +
      knot(50.5) +
      sliver(p, 28.6, 63);
    return [
      ["armR", arm(72.5, 66, -28, shade(b2))],
      ["footR", foot(55, 84.6, 5.2, farFoot)],
      ["body", body],
      ["footL", foot(41.5, 85.2, 6, u(p, "foot"))],
      ["armL", arm(31, 67, 18, u(p, "seed"))],
      ["top", sproutIn(p, "back3q", hat)],
    ];
  }
  if (view === "back") {
    // From behind: no face, the seed's seam down its back.
    const body =
      seed(
        ROUND,
        `<ellipse cx="50" cy="67" rx="14" ry="12" fill="${light(c.body, 0.14)}" opacity=".45"/>` +
          seam("M50 38.5 Q 47.6 60 50 83"),
        "M44 37 C 34 46 32 62 37 84 M56 37 C 66 46 68 62 63 84",
        "M71.6 52 C 74 60 73.2 70 67 79",
        [41, 44],
      ) + knot(50);
    return [
      ["footL", foot(42, 85, 5.6, u(p, "foot"))],
      ["footR", foot(58, 85, 5.6, u(p, "foot"))],
      ["armL", arm(25.5, 66, 25, u(p, "seed"))],
      ["armR", arm(74.5, 66, -25, u(p, "seed"))],
      ["body", body],
      ["top", sproutIn(p, "back", hat)],
    ];
  }
  const body =
    seed(
      ROUND,
      belly(50, 69.5, 16, 12.6),
      "M50 37 C 37 46 33 62 38 84 M50 37 C 63 46 67 62 62 84",
      "M71.6 52 C 74 60 73.2 70 67 79",
      [41, 44],
    ) +
    knot(50) +
    blush(p, 37, 66.2) +
    blush(p, 63, 66.2) +
    smile(50, 65, 2.1);
  return [
    ["footL", foot(42, 85, 5.6, u(p, "foot"))],
    ["footR", foot(58, 85, 5.6, u(p, "foot"))],
    ["armL", arm(25.5, 66, 25, u(p, "seed"))],
    ["armR", arm(74.5, 66, -25, u(p, "seed"))],
    ["body", body],
    [
      "eyes",
      eyes(
        eyeSprout(p, 40, 57.6, 5.4, 6, 1),
        eyeSprout(p, 60, 57.6, 5.4, 6, 1),
      ),
    ],
    ["top", sproutIn(p, "front", hat)],
  ];
}

/* ============================================================== QUILLPUP */

/**
 * A mass of quills: one spiky shape (its outline reads at battle size),
 * cream tips on every spike and dark quill strokes inside, as a real
 * hedgehog's banded quills. Closed through its centre, or along `via`.
 */
function quillMass(
  p: P,
  cx: number,
  cy: number,
  a0: number,
  a1: number,
  n: number,
  r0: number,
  r1: number,
  tone: number,
  via?: string,
  coat?: string,
) {
  const pt = (a: number, r: number) => [
    cx + Math.cos(a) * r,
    cy + Math.sin(a) * r,
  ];
  const pts: number[][] = [];
  const tips: { a: number; r: number }[] = [];
  for (let i = 0; i <= 2 * n; i++) {
    const a = a0 + ((a1 - a0) * i) / (2 * n);
    const k = 0.78 + 0.22 * Math.sqrt(Math.min(i, 2 * n - i) / n);
    const wob = 1 + Math.sin(i * 1.7) * 0.04;
    if (i % 2) {
      tips.push({ a, r: r1 * k * wob });
      pts.push(pt(a, r1 * k * wob));
    } else pts.push(pt(a, r0 * k));
  }
  const d =
    (via ? "M" : `M${cx} ${cy} L `) +
    pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ") +
    (via ? ` ${via}` : "") +
    " Z";
  const tip = light(mix(p.c.belly, p.c.accent, 0.2), 0.3);
  const spread = ((a1 - a0) / (2 * n)) * 0.42;
  const caps = tips
    .map(({ a, r }) => {
      const back = r - (r1 - r0) * 0.55;
      const [x1, y1] = pt(a, r),
        [x2, y2] = pt(a - spread, back),
        [x3, y3] = pt(a + spread, back);
      return `<polygon points="${f(x1)},${f(y1)} ${f(x2)},${f(y2)} ${f(x3)},${f(y3)}"/>`;
    })
    .join("");
  const strokes: string[] = [];
  for (let i = 0; i < n * 3; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / (n * 3);
    const rr = r0 * (0.72 + ((i * 7) % 5) * 0.055);
    const [x1, y1] = pt(a, rr - 5),
      [x2, y2] = pt(a, rr + 1.5);
    strokes.push(`M${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)}`);
  }
  const s = strokes.join(" ");
  const fill = `<path d="${d}" fill="${dark(p.c.accent, tone)}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>`;
  if (coat)
    return (
      fill + `<g fill="${tip}">${caps}</g>` + quillCoat(p, d, coat, cx, tone)
    );
  return (
    fill +
    `<path d="${s}" stroke="${dark(p.c.accent, tone + 0.3)}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>` +
    `<path d="${s}" stroke="${light(p.c.accent, 0.35)}" stroke-width=".45" stroke-linecap="round" opacity=".45" transform="translate(.6 .3)"/>` +
    `<g fill="${tip}">${caps}</g>`
  );
}
/**
 * A coat of quills seen from behind, inside `d`: rows of short quills
 * pointing down, each row's cream tips over the row below (the bottom row
 * drawn first), fanning out from the middle.
 */
function quillCoat(p: P, d: string, clip: string, cx: number, tone: number) {
  const tip = light(mix(p.c.belly, p.c.accent, 0.2), 0.3);
  const rows: string[] = [];
  for (let r = 0, y = 63; y >= 20; r++, y -= 4.4) {
    const row: string[] = [],
      tips: string[] = [];
    let i = 0;
    for (let x = 15 + (r % 2) * 2.6 + ((r * 1.7) % 1.3); x <= 85; x += 5.2) {
      // Each its own length, lean and place, so the coat isn't a grid.
      const h = (i * 37 + r * 23) % 7,
        long = 6 + (h - 3) * 0.32,
        jx = (((i * 13 + r * 7) % 5) - 2) * 0.35,
        jy = (((i * 11 + r * 5) % 3) - 1) * 0.45;
      const lean = (x - cx) * 0.1 + (h - 3) * 0.25;
      i++;
      const P = (dx: number, dy: number) =>
        `${f(x + jx + dx + (dy > 0 ? (lean * dy) / 6 : 0))},${f(y + jy + dy)}`;
      row.push(
        `<polygon points="${P(-2.6, -2.4)} ${P(0, long)} ${P(2.6, -2.4)}"/>`,
      );
      tips.push(
        `<polygon points="${P(-0.95, long - 3.4)} ${P(0, long)} ${P(0.95, long - 3.4)}"/>`,
      );
    }
    const shade = dark(p.c.accent, tone - 0.06 + (r % 3) * 0.05);
    rows.push(
      `<g fill="${shade}" stroke="${p.line}" stroke-width=".6" stroke-linejoin="round">${row.join("")}</g>` +
        `<g fill="${tip}">${tips.join("")}</g>`,
    );
  }
  return (
    `<clipPath id="${clip}"><path d="${d}"/></clipPath>` +
    `<g clip-path="url(#${clip})">${rows.join("")}</g>` +
    `<path d="${d}" fill="none" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>`
  );
}
/** Points of a jagged line from `from` to `to` (bowed through `bow`), its teeth `depth` deep toward its left. */
function zig(
  from: number[],
  to: number[],
  bow: number[],
  n: number,
  depth: number,
) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const len = Math.hypot(dx, dy);
  const [nx, ny] = [dy / len, -dx / len];
  const pts: number[][] = [];
  for (let i = 0; i <= 2 * n; i++) {
    const t = i / (2 * n);
    const [x, y] = qp(from, bow, to, t);
    const dd = i % 2 ? -depth * (Math.abs(t - 0.5) < 0.04 ? 1.5 : 1) : 0;
    pts.push([x + nx * dd, y + ny * dd]);
  }
  return pts;
}
/**
 * The quills over the crown of the head, down to a jagged hairline (a peak
 * in its middle), cut to the head's own outline; quill strokes running
 * back from the hairline, away from `rayFrom`.
 */
function quillCap(
  p: P,
  headD: string,
  clip: string,
  from: number[],
  to: number[],
  bow: number[],
  n: number,
  depth: number,
  beyond: string,
  rayFrom: number[],
  helmed = false,
) {
  const outline = `<path d="${headD}" fill="none" stroke="${p.line}" stroke-width="2" stroke-linejoin="round"/>`;
  // Under a helm its hairline is hidden: the helm's own smooth edge meets
  // its fur (LEAD's review, 14 Dec: the jags under Sky Paladin's helm read
  // as a broken eggshell).
  if (helmed) return outline;
  const pts = zig(from, to, bow, n, depth);
  const d =
    "M" +
    pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ") +
    " " +
    beyond +
    " Z";
  const rays: string[] = [];
  for (let i = 0; i < 2 * n; i++) {
    const [x, y] = pts[i + (i % 2 ? 0 : 1)];
    const ax = x - rayFrom[0],
      ay = y - rayFrom[1],
      al = Math.hypot(ax, ay);
    rays.push(
      `M${f(x - (ax / al) * 0.5)} ${f(y - (ay / al) * 0.5)} l ${f((ax / al) * -6.5)} ${f((ay / al) * -6.5)}`,
    );
  }
  const r = rays.join(" ");
  return (
    `<clipPath id="${clip}"><path d="${headD}"/></clipPath>` +
    `<g clip-path="url(#${clip})">` +
    `<path d="${d}" fill="${dark(p.c.accent, 0.04)}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="${r}" stroke="${dark(p.c.accent, 0.38)}" stroke-width=".8" stroke-linecap="round" opacity=".65"/>` +
    `<path d="${r}" stroke="${light(mix(p.c.belly, p.c.accent, 0.2), 0.3)}" stroke-width=".5" stroke-linecap="round" opacity=".55" transform="translate(.7 -.4)"/>` +
    `</g>` +
    outline
  );
}

const QP_HEAD =
  "M50 32.5 C 62.5 32.5 72 40.5 72 51.5 C 72 54 71.6 56 71 57.6 L 73.6 59.4 L 70.4 60.6 L 71.4 63.8 L 68 64 L 67.8 67.2 L 64.6 66.6 C 60.8 69.8 55.8 71.5 50 71.5 C 44.2 71.5 39.2 69.8 35.4 66.6 L 32.2 67.2 L 32 64 L 28.6 63.8 L 29.6 60.6 L 26.4 59.4 L 29 57.6 C 28.4 56 28 54 28 51.5 C 28 40.5 37.5 32.5 50 32.5 Z";
const QP_HEAD_3Q =
  "M51 32.5 C 63 32.5 71.5 40.5 71.5 51.5 C 71.5 54 71.1 56 70.5 57.6 L 72.8 59.6 L 69.6 60.6 L 70.4 63.8 L 67 64 L 66.6 67.2 L 63.6 66.6 C 59.8 69.8 55 71.5 49.5 71.5 C 43.6 71.5 38.8 69.6 35 66.4 L 32.4 66.8 L 32.6 63.6 L 30 62.4 C 29 59 28.5 55.4 28.5 51.5 C 28.5 40.5 38 32.5 51 32.5 Z";
const QP_HEAD_SIDE =
  "M52 33 C 63.5 33 70.5 41.5 70.5 51.5 C 70.5 62.5 62.5 70 51.5 70 C 47.4 70 44 69.2 41 67.6 L 39.4 69.2 L 38.8 66.4 C 35.5 65.6 31 64.4 27 62.2 C 24.6 60.8 24.2 57.6 26 56 C 28 54.4 30.6 53 32.4 50.6 C 33.6 40.5 41 33 52 33 Z";
const QP_HEAD_BACK =
  "M50 32.5 C 62.5 32.5 72 40.5 72 51.5 C 72 60.5 66 68 57 70.6 L 55.4 72.4 L 53 70.8 L 50 72.6 L 47 70.8 L 44.6 72.4 L 43 70.6 C 34 68 28 60.5 28 51.5 C 28 40.5 37.5 32.5 50 32.5 Z";

/**
 * A Quillpup in a view. `helmed`: it wears a helm over its crown (pet-art.ts
 * HELMS), which hides its hairline.
 */
export function quillpupBody(p: P, view: BodyView, helmed = false): BodyLayers {
  const { c, line } = p;
  const mask = mix(c.body, c.belly, 0.5);
  const tip = light(mix(c.belly, c.accent, 0.2), 0.3);
  const fur = (pts: number[][], op = 0.4) =>
    `<g fill="none" stroke="${dark(c.body, 0.35)}" stroke-width=".6" stroke-linecap="round" opacity="${op}">` +
    pts
      .map(
        ([x, y, a]) =>
          `<path d="M${x} ${y} l ${f(Math.sin(a) * 2.2)} ${f(Math.cos(a) * 2.2)}"/>`,
      )
      .join("") +
    `</g>`;
  const paw = (x: number, y: number, r: number, fill: string) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M0 -5 C 3.6 -5 4.3 -1 3.7 2.4 C 3.1 5.6 -3.1 5.6 -3.7 2.4 C -4.3 -1 -3.6 -5 0 -5 Z" fill="${fill}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M-2.6 2.6 C -1.4 3.6 1.4 3.6 2.6 2.6 C 2 4.8 -2 4.8 -2.6 2.6 Z" fill="${light(c.belly, 0.2)}" opacity=".9"/>` +
    `<path d="M-1.2 3.4 v 1.2 M1.2 3.4 v 1.2" stroke="${line}" stroke-width=".6" stroke-linecap="round" opacity=".6"/>` +
    `<path d="M-2.2 -3.2 C -2.8 -1 -2.6 .6 -2 1.8" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".35"/>` +
    `</g>`;
  const foot = (x: number, y: number, rx: number, fill: string) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="3.9" fill="${fill}" stroke="${line}" stroke-width="1.5"/>` +
    `<ellipse cx="${x}" cy="${f(y - 1.3)}" rx="${f(rx * 0.55)}" ry="1.1" fill="#fff" opacity=".22"/>` +
    claws(p, [x - rx * 0.5, x, x + rx * 0.5], y + 1.6, 0.75);
  const farFur = dark(c.body, 0.25);
  const farFoot = dark(light(c.body, 0.08), 0.25);
  const nose = (x: number, y: number, s = 1) =>
    `<path d="M${f(x - 3.4 * s)} ${y} C ${f(x - 3.4 * s)} ${f(y - 2 * s)} ${f(x + 3.4 * s)} ${f(y - 2 * s)} ${f(x + 3.4 * s)} ${y} C ${f(x + 3.4 * s)} ${f(y + 2.1 * s)} ${f(x + 1.4 * s)} ${f(y + 3.3 * s)} ${x} ${f(y + 3.3 * s)} C ${f(x - 1.4 * s)} ${f(y + 3.3 * s)} ${f(x - 3.4 * s)} ${f(y + 2.1 * s)} ${f(x - 3.4 * s)} ${y} Z" fill="${u(p, "nose")}" stroke="#1a1210" stroke-width=".6"/>` +
    `<ellipse cx="${f(x - 1.2 * s)}" cy="${f(y - 0.5 * s)}" rx="${f(1.3 * s)}" ry="${f(0.7 * s)}" fill="#fff" opacity=".75"/>` +
    `<circle cx="${f(x - 1.3 * s)}" cy="${f(y + 1.3 * s)}" r="${f(0.45 * s)}" fill="#000" opacity=".7"/><circle cx="${f(x + 1.3 * s)}" cy="${f(y + 1.3 * s)}" r="${f(0.45 * s)}" fill="#000" opacity=".7"/>`;
  // A round hedgehog ear, fur inside (from behind: its back, no pink).
  const ear = (
    x: number,
    y: number,
    r: number,
    fill: string,
    inner = true,
    sx = 1,
  ) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sx} 1)">` +
    `<path d="M0 -6.8 C 4.6 -6.8 6.2 -2 5.6 2.4 C 5.2 5 -5.2 5 -5.6 2.4 C -6.2 -2 -4.6 -6.8 0 -6.8 Z" fill="${fill}" stroke="${line}" stroke-width="1.6"/>` +
    (inner
      ? `<path d="M0 -4.4 C 3 -4.4 3.8 -1.2 3.4 1.8 C 2.4 3 -2.4 3 -3.4 1.8 C -3.8 -1.2 -3 -4.4 0 -4.4 Z" fill="${mix(c.cheek, c.body, 0.35)}"/>` +
        `<path d="M-1.6 2.4 l .6 -2.4 M0 2.6 l 0 -2.6 M1.6 2.4 l -.6 -2.4" stroke="${light(c.belly, 0.3)}" stroke-width=".55" stroke-linecap="round" opacity=".8"/>`
      : `<path d="M-2.6 -3.6 C -3.6 -1 -3.4 1 -2.6 2.6" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".3"/>`) +
    `</g>`;
  const whiskers = (x: number, y: number, dir: 1 | -1) =>
    `<g fill="none" stroke="${dark(c.body, 0.55)}" stroke-width=".45" stroke-linecap="round" opacity=".55">` +
    `<path d="M${x} ${y} q ${dir * 4} -1.6 ${dir * 8} -1.2"/><path d="M${x} ${y + 1.4} q ${dir * 4} 0 ${dir * 8.4} .8"/><path d="M${x} ${y + 2.8} q ${dir * 3.6} 1.2 ${dir * 7.4} 2.8"/></g>`;
  const fang = (x: number, y: number, s = 1) =>
    `<path d="M${f(x + 0.5 * s)} ${f(y + 1.9 * s)} l ${f(1.5 * s)} ${f(0.3 * s)} l ${f(-0.8 * s)} ${f(1.6 * s)} Z" fill="#fff" stroke="#2a1d18" stroke-width=".4" stroke-linejoin="round"/>`;
  const mouth = (x: number, y: number, s = 1) =>
    `<path d="M${x} ${y} L ${x} ${f(y + 1.6 * s)} M${f(x - 3.4 * s)} ${f(y + 1 * s)} Q ${f(x - 1.6 * s)} ${f(y + 3.4 * s)} ${x} ${f(y + 1.6 * s)} Q ${f(x + 1.6 * s)} ${f(y + 3.4 * s)} ${f(x + 3.4 * s)} ${f(y + 1 * s)}" fill="none" stroke="#2a1d18" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Its round body: fur, and (where it shows) a pale belly fringed with fur.
  const bodyAt = (cx: number, rx: number) =>
    `<path d="M${cx} 64 C ${f(cx + rx * 0.61)} 64 ${cx + rx} 70 ${cx + rx} 77 C ${cx + rx} 84.4 ${f(cx + rx * 0.59)} 90 ${cx} 90 C ${f(cx - rx * 0.59)} 90 ${cx - rx} 84.4 ${cx - rx} 77 C ${cx - rx} 70 ${f(cx - rx * 0.61)} 64 ${cx} 64 Z" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2"/>`;
  const fringe = (cx: number, w: number) => {
    const x0 = cx - w,
      x1 = cx + w,
      step = (2 * w) / 8;
    let top = `M${f(x0)} 74`;
    for (let i = 1; i <= 8; i++)
      top += ` L ${f(x0 + step * i)} ${i % 2 ? 72 : 74}`;
    return `<path d="${top} C ${f(x1 + 1.4)} 77 ${f(x1 + 1)} 82 ${f(x1 - 1)} 85.4 C ${f(cx + w * 0.24)} 88 ${f(cx + 2.6)} 88.6 ${cx} 88.6 C ${f(cx - 2.6)} 88.6 ${f(cx - w * 0.24)} 88 ${f(x0 + 1)} 85.4 C ${f(x0 - 1)} 82 ${f(x0 - 1.4)} 77 ${f(x0)} 74 Z" fill="${u(p, "bellyR")}"/>`;
  };
  const bodyShade = (cx: number) =>
    `<path d="M${cx + 13} 72 C ${cx + 17} 78 ${cx + 15} 85 ${cx + 8} 88.6" fill="none" stroke="${dark(c.body, 0.35)}" stroke-width="1.4" opacity=".3"/>`;
  const headShade = (d: string) =>
    `<path d="${d}" fill="${dark(c.body, 0.35)}" opacity=".28"/>`;
  const shine = (x: number, y: number, rx = 6, r = -14) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="2.6" fill="#fff" opacity=".24" transform="rotate(${r} ${x} ${y})"/>`;
  // From behind, the tail: a little nub of fur low on its back.
  const backTail = (x: number) =>
    `<path d="M${x - 3.4} 84.6 C ${x - 3.8} 81.4 ${x - 1.6} 79.6 ${x} 79.6 C ${x + 1.6} 79.6 ${x + 3.8} 81.4 ${x + 3.4} 84.6 C ${x + 2.4} 86.6 ${x - 2.4} 86.6 ${x - 3.4} 84.6 Z" fill="${u(p, "fur")}" stroke="${line}" stroke-width="1.4"/>` +
    `<path d="M${x - 1.4} 81 l .6 1.6 M${x + 0.8} 80.6 l -.2 1.8" stroke="${dark(c.body, 0.35)}" stroke-width=".6" stroke-linecap="round" opacity=".55"/>`;

  if (view === "side") {
    // In profile: a pointed snout to the left, one eye, the ear among the
    // quills, the quills over its crown and down its back.
    const head =
      `<path d="${QP_HEAD_SIDE}" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M27 57 C 30.6 54.6 33.4 51.6 35.4 47 C 38.6 43.6 44.6 43.6 47.4 47.6 C 49.6 51.6 48.6 58 45.2 62.4 C 43 65.4 39.6 66.6 37 66.2 C 33.4 65.6 29.6 64.2 27 62.2 C 25 60.6 25.2 58.4 27 57 Z" fill="${mask}" opacity=".95"/>` +
      `<ellipse cx="35" cy="61.4" rx="8" ry="3.6" fill="${light(c.belly, 0.25)}" opacity=".9"/>` +
      fur([
        [60, 62, 0.6],
        [64, 58, 0.9],
        [66, 52, 1.4],
        [56, 66, 0.3],
        [47, 66.4, -0.2],
      ]) +
      quillCap(
        p,
        QP_HEAD_SIDE,
        p.id("cap-side"),
        [37, 39],
        [70.5, 61],
        [50, 44],
        6,
        3,
        "L 95 70 L 95 20 L 30 20",
        [80, 30],
        helmed,
      ) +
      headShade(
        "M44 68.6 C 52 70.6 62 68 67.4 60.4 C 64 65.6 57 67.6 50.6 67.4 Z",
      ) +
      nose(25.6, 57.6, 0.6) +
      `<path d="M27.4 61.2 Q 30.6 64.2 35 62.2" fill="none" stroke="#2a1d18" stroke-width="1.3" stroke-linecap="round"/>` +
      whiskers(30.4, 59.4, -1) +
      blush(p, 41.6, 59.6, 0.85);
    const body =
      bodyAt(53, 16.6) +
      `<path d="M38.4 74 L 40.6 72.6 L 41.4 75 L 44 73.6 L 44.6 76.2 L 47.4 75.2 C 51 78 52.2 82 51 86.4 C 47.6 88.8 41.4 87.8 38.6 83.6 C 37 81 37 77 38.4 74 Z" fill="${u(p, "bellyR")}"/>` +
      fur([
        [60, 70, 1.8],
        [64, 76, 2.2],
        [62, 83, 2.6],
        [56, 86.4, 3],
      ]) +
      bodyShade(53);
    return [
      [
        "quills",
        quillMass(p, 55, 53, -112 * RAD, 42 * RAD, 12, 24, 33, 0.16) +
          quillMass(p, 56, 54, -100 * RAD, 34 * RAD, 10, 19, 27.5, 0.02),
      ],
      ["tail", quillMass(p, 64, 80, -45 * RAD, 15 * RAD, 3, 6, 12, 0.08)],
      ["armR", paw(59.5, 77.5, -10, farFur)],
      ["footR", foot(58.4, 88.2, 5.8, farFoot)],
      ["body", body],
      ["footL", foot(44.5, 89, 6.6, u(p, "foot"))],
      ["armL", paw(45, 78.5, 14, u(p, "fur"))],
      ["earR", ear(62.4, 37, 20, farFur, false)],
      ["earL", ear(54, 35, 4, u(p, "fur"))],
      ["head", head],
      ["eyes", eyes(eyeQuill(p, 38.4, 50.4, 2.7, 3.4, -1, 1))],
    ];
  }
  if (view === "front3q") {
    // Its face turned to its left: snout and near eye left of middle, the
    // far eye narrow by the edge; the quills fanning back to the right.
    const head =
      `<path d="${QP_HEAD_3Q}" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M43 41.4 C 50 41.4 55.6 45.6 56.6 51.6 C 57.6 58.6 52.4 66.4 42 67.6 C 34 66.6 30.4 59.6 31.2 52.4 C 32.2 45.6 36.6 41.4 43 41.4 Z" fill="${mask}" opacity=".95"/>` +
      `<ellipse cx="39.4" cy="60.6" rx="8.4" ry="6.6" fill="${light(c.belly, 0.25)}"/>` +
      fur([
        [69, 55, -1.2],
        [67, 60.6, -1.6],
        [61, 66, -2.6],
        [33, 60, 1.6],
      ]) +
      quillCap(
        p,
        QP_HEAD_3Q,
        p.id("cap-front3q"),
        [72, 49],
        [29, 46.6],
        [43, 37.4],
        7,
        3,
        "L 20 20 L 80 20",
        [44, 18],
        helmed,
      ) +
      headShade(
        "M62 69 C 67 66.4 71 61 71.1 54 C 69.2 60.4 64.6 65 56.6 67 Z",
      ) +
      nose(38.6, 57.6, 0.6) +
      mouth(38.6, 59.4, 0.65) +
      fang(38.2, 59.4, 0.75) +
      whiskers(32, 59.6, -1) +
      whiskers(45, 59.8, 1) +
      blush(p, 52, 59, 0.85) +
      sliver(p, 30.6, 55.6);
    const body =
      bodyAt(50.5, 17) +
      fringe(44.5, 8.2) +
      fur([
        [66, 74, -1.6],
        [66.4, 80, -2],
      ]) +
      bodyShade(50.5);
    return [
      [
        "quills",
        quillMass(p, 53, 54, -150 * RAD, 30 * RAD, 13, 25, 33.5, 0.16) +
          quillMass(p, 54, 54, -138 * RAD, 22 * RAD, 11, 21, 28.5, 0.02),
      ],
      ["tail", quillMass(p, 63, 80, -60 * RAD, 0, 3, 6, 12, 0.08)],
      ["armL", paw(35, 78, 22, farFur)],
      ["footL", foot(41.5, 88.6, 5.6, farFoot)],
      ["body", body],
      ["footR", foot(56, 89.2, 6.4, u(p, "foot"))],
      ["armR", paw(52, 78.5, -12, u(p, "fur"))],
      ["earL", ear(33, 39, -32, farFur, true, 0.75)],
      ["earR", ear(67.6, 39.4, 28, u(p, "fur"))],
      ["head", head],
      [
        "eyes",
        eyes(
          eyeQuill(p, 45.4, 50.4, 3.1, 3.7, -1, 1),
          eyeQuill(p, 33.4, 50.4, 1.7, 3.5, -1, -1),
        ),
      ],
    ];
  }
  if (view === "back3q" || view === "back") {
    // From behind: the back of its head under its quills (a fur nape
    // below), its ears at the sides, its tail a tuft up its back.
    const turned = view === "back3q";
    const cx = turned ? 53 : 50;
    const head =
      `<path d="${QP_HEAD_BACK}" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      fur([
        [44, 66, 0.2],
        [50, 67.6, 0],
        [56, 66, -0.2],
        [38, 63, 0.7],
        [62, 63, -0.7],
      ]) +
      `<ellipse cx="50" cy="66" rx="10" ry="3.4" fill="${light(c.body, 0.15)}" opacity=".45"/>` +
      (turned ? sliver(p, 29.4, 58) : "");
    const hairAt = (lift: number) =>
      zig(
        turned ? [72, 60 - lift] : [73, 58 - lift],
        turned ? [29, 56 - lift] : [27, 58 - lift],
        [cx, 66 - lift],
        7,
        3,
      )
        .map(([x, y]) => `L ${f(x)} ${f(y)}`)
        .join(" ");
    // Its coat of quills: rows of quills, one over another.
    const quills = quillMass(
      p,
      cx,
      52,
      160 * RAD,
      380 * RAD,
      15,
      25,
      33.5,
      0.14,
      hairAt(0),
      p.id(`coat-${view}`),
    );
    const body =
      bodyAt(turned ? 50.5 : 50, 17) +
      fur([
        [38, 74, 1.6],
        [37.4, 80, 2],
        [63, 74, -1.6],
        [63.6, 80, -2],
        [50, 80, 0],
        [45, 84, 0.3],
        [55, 84, -0.3],
      ]) +
      shine(turned ? 45 : 44, 72, 5, 0) +
      bodyShade(turned ? 50.5 : 50);
    if (turned)
      return [
        ["armR", paw(64.5, 77, -22, farFur)],
        ["footR", foot(55.5, 88.6, 5.6, farFoot)],
        ["body", body],
        ["footL", foot(42.5, 88.6, 6, u(p, "foot"))],
        ["armL", paw(35.5, 77.5, 20, u(p, "fur"))],
        ["head", head],
        // From behind its quills are its back: its ears (and anything on its
        // head) go under them, only what pokes past them showing (owner,
        // 14 Dec: from behind, nothing of the head covers the back).
        ["earR", ear(60, 36, 14, farFur, false, 0.8)],
        ["earL", ear(31, 41, -30, dark(c.body, 0.06), false)],
        ["quills", quills],
        ["tail", backTail(58)],
      ];
    return [
      ["armL", paw(34.5, 77, 25, u(p, "fur"))],
      ["armR", paw(65.5, 77, -25, u(p, "fur"))],
      ["footL", foot(42, 88.6, 6, u(p, "foot"))],
      ["footR", foot(58, 88.6, 6, u(p, "foot"))],
      ["body", body],
      ["head", head],
      ["earL", ear(31.4, 39.4, -28, dark(c.body, 0.06), false)],
      ["earR", ear(68.6, 39.4, 28, dark(c.body, 0.06), false)],
      ["quills", quills],
      ["tail", backTail(50)],
    ];
  }
  // Its face: a pale mask, a glossy nose, whiskers, the quills starting at
  // its brow and fanning out behind its head.
  const head =
    `<path d="${QP_HEAD}" fill="${u(p, "fur")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="M50 41 C 56.6 41 62.6 44.6 64.4 50.6 C 66.2 57.6 61.4 66.6 50 68 C 38.6 66.6 33.8 57.6 35.6 50.6 C 37.4 44.6 43.4 41 50 41 Z" fill="${mask}" opacity=".95"/>` +
    `<ellipse cx="50" cy="60.6" rx="9.6" ry="6.8" fill="${light(c.belly, 0.25)}"/>` +
    `<path d="M41 62 C 43 66 47 67.6 50 67.6 C 53 67.6 57 66 59 62 C 57 64.6 53.6 65.6 50 65.6 C 46.4 65.6 43 64.6 41 62 Z" fill="${dark(c.belly, 0.25)}" opacity=".35"/>` +
    fur([
      [31, 55, 1.2],
      [33, 60.6, 1.6],
      [69, 55, -1.2],
      [67, 60.6, -1.6],
      [38, 66, 2.6],
      [62, 66, -2.6],
    ]) +
    quillCap(
      p,
      QP_HEAD,
      p.id("cap-front"),
      [73, 47.5],
      [27, 47.5],
      [50, 37.5],
      7,
      3,
      "L 20 20 L 80 20",
      [50, 20],
      helmed,
    ) +
    headShade("M62 69 C 67 66.4 71.4 61 71.6 54 C 69.6 60.4 65 65 57 67 Z") +
    nose(50, 57.6, 0.62) +
    mouth(50, 59.4, 0.7) +
    fang(50, 59.4, 0.8) +
    whiskers(43.4, 59.6, -1) +
    whiskers(56.6, 59.6, 1) +
    blush(p, 37.6, 59.2, 0.9) +
    blush(p, 62.4, 59.2, 0.9);
  const body =
    bodyAt(50, 17) +
    fringe(50, 8.6) +
    fur([
      [36, 74, 1.6],
      [35.4, 80, 2],
      [64, 74, -1.6],
      [64.6, 80, -2],
    ]) +
    bodyShade(50);
  void tip;
  return [
    [
      "quills",
      quillMass(p, 50, 54, Math.PI * 0.94, Math.PI * 2.06, 14, 25, 33.5, 0.16) +
        quillMass(p, 50, 54, Math.PI, Math.PI * 2, 12, 21, 28.5, 0.02),
    ],
    ["tail", quillMass(p, 61, 80, -60 * RAD, 0, 3, 6, 12, 0.08)],
    ["body", body],
    ["footL", foot(42, 88.6, 6, u(p, "foot"))],
    ["footR", foot(58, 88.6, 6, u(p, "foot"))],
    ["armL", paw(39.5, 78.5, 18, u(p, "fur"))],
    ["armR", paw(60.5, 78.5, -18, u(p, "fur"))],
    ["earL", ear(31.4, 39.4, -28, u(p, "fur"))],
    ["earR", ear(68.6, 39.4, 28, u(p, "fur"))],
    ["head", head],
    [
      "eyes",
      eyes(
        eyeQuill(p, 41, 50.4, 3.2, 3.8, 1, -1),
        eyeQuill(p, 59, 50.4, 3.2, 3.8, 1, 1),
      ),
    ],
  ];
}

/* ============================================================== SHELLKIN */

/** Tiny scale arcs on reptile skin. */
function scales(p: P, pts: number[][], op = 0.4) {
  return (
    `<g fill="none" stroke="${dark(p.c.body, 0.45)}" stroke-width=".6" stroke-linecap="round" opacity="${op}">` +
    pts
      .map(([x, y]) => `<path d="M${f(x - 1.4)} ${y} q 1.4 1.4 2.8 0"/>`)
      .join("") +
    `</g>`
  );
}
/** A scute's growth rings: its outline shrunk round its middle. */
function rings(p: P, pts: number[][], cx: number, cy: number) {
  const at = (k: number) =>
    pts
      .map(([x, y]) => `${f(cx + (x - cx) * k)},${f(cy + (y - cy) * k)}`)
      .join(" ");
  const a = p.c.accent;
  return (
    `<polygon points="${at(0.74)}" fill="none" stroke="${dark(a, 0.3)}" stroke-width=".55" stroke-linejoin="round" opacity=".45"/>` +
    `<polygon points="${at(0.56)}" fill="${light(a, 0.1)}" fill-opacity=".35" stroke="${light(a, 0.4)}" stroke-width=".55" stroke-linejoin="round" opacity=".8"/>` +
    `<polygon points="${at(0.33)}" fill="${light(a, 0.28)}" stroke="${dark(a, 0.28)}" stroke-width=".55" stroke-linejoin="round" opacity=".85"/>` +
    `<ellipse cx="${f(cx - 1)}" cy="${f(cy - 1.2)}" rx="1.6" ry=".8" fill="#fff" opacity=".35"/>`
  );
}
interface Scute {
  pts: number[][];
  c: number[];
}
/**
 * A domed shell: its outline with a scalloped rim of `n` plates, the
 * scutes (`regions`) with their grooves and growth rings, the rim's band
 * below `marginLine`, a soft light high on the dome and shade low down.
 */
function shell(
  p: P,
  clip: string,
  top: string,
  x0: number,
  x1: number,
  rimY: number,
  n: number,
  regions: Scute[],
  marginLine: string,
  marginAt: (x: number) => number,
  hi: [number, number, number],
  inside = "",
) {
  const a = p.c.accent;
  const w = (x1 - x0) / n;
  let rim = "";
  for (let i = n; i > 0; i--) {
    const xa = x0 + i * w,
      xb = x0 + (i - 1) * w;
    rim += ` Q ${f((xa + xb) / 2)} ${f(rimY + 3.2)} ${f(xb)} ${f(rimY + 0.4)}`;
  }
  const outline = `M${x0} ${rimY} ${top} L ${x1} ${f(rimY + 0.4)}${rim} Z`;
  const dividers = Array.from({ length: n - 1 }, (_, i) => {
    const x = x0 + (i + 1) * w;
    return `M${f(x)} ${f(marginAt(x))} L ${f(x)} ${f(rimY + 1)}`;
  }).join(" ");
  const polys = regions
    .map(
      (r) => `<polygon points="${r.pts.map((q) => q.join(",")).join(" ")}"/>`,
    )
    .join("");
  const band = `${marginLine} L ${x1 + 4} ${rimY + 6} L ${x0 - 4} ${rimY + 6} Z`;
  return (
    `<clipPath id="${clip}"><path d="${outline}"/></clipPath>` +
    `<path d="${outline}" fill="${u(p, "shell")}"/>` +
    `<g clip-path="url(#${clip})">` +
    `<path d="${band}" fill="${mix(a, p.c.body, 0.28)}" opacity=".75"/>` +
    `<path d="${band}" fill="${u(p, "rimshade")}"/>` +
    regions.map((r) => rings(p, r.pts, r.c[0], r.c[1])).join("") +
    `<g fill="none" stroke="${dark(a, 0.5)}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">${polys}<path d="${marginLine} ${dividers}"/></g>` +
    // each plate's edge catching the light, under its groove
    `<g fill="none" stroke="${light(a, 0.45)}" stroke-width=".5" opacity=".55" transform="translate(.5 .7)">${polys}</g>` +
    `<ellipse cx="${hi[0]}" cy="${hi[1]}" rx="${hi[2]}" ry="${f(hi[2] * 0.48)}" fill="${u(p, "domeglow")}" transform="rotate(-16 ${hi[0]} ${hi[1]})"/>` +
    `<path d="${outline}" fill="${u(p, "domeshade")}"/>` +
    `<ellipse cx="${f(hi[0] - 2)}" cy="${f(hi[1] - 1.5)}" rx="4.6" ry="1.5" fill="#fff" opacity=".55" transform="rotate(-18 ${hi[0]} ${hi[1]})"/>` +
    (p.onShell ?? "") +
    inside +
    `</g>` +
    `<path d="${outline}" fill="none" stroke="${p.line}" stroke-width="2" stroke-linejoin="round"/>`
  );
}
/** A tortoise leg: a scaly column in shade where it goes under the shell, claws at its foot. */
function leg(
  p: P,
  d: string,
  sc: number[][],
  clawXs: number[],
  clawY: number,
  near: boolean,
  lean = 0,
  hi = "",
) {
  return (
    `<path d="${d}" fill="${u(p, near ? "leg" : "legfar")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
    (hi
      ? `<path d="${hi}" fill="none" stroke="${light(p.c.body, 0.55)}" stroke-width="1.1" stroke-linecap="round" opacity="${near ? 0.7 : 0.3}"/>`
      : "") +
    scales(p, sc, near ? 0.45 : 0.3) +
    claws(p, clawXs, clawY, 1.15, lean)
  );
}
/** A front-on leg (column down to a broad foot), `x` its middle, its foot on `ground`. */
function columnLeg(
  p: P,
  x: number,
  top: number,
  ground: number,
  w: number,
  near: boolean,
) {
  const h = ground - top;
  const xl = x - w / 2,
    xr = x + w / 2;
  const d = `M${f(xl + 0.6)} ${top} C ${f(xl + 0.3)} ${f(top + h * 0.33)} ${f(xl - 0.4)} ${f(top + h * 0.62)} ${f(xl - 1.4)} ${f(ground - 6)} C ${f(xl - 2)} ${f(ground - 2.6)} ${f(xl - 0.6)} ${f(ground - 0.8)} ${f(xl + 2.4)} ${f(ground - 0.8)} L ${f(xr - 2.4)} ${f(ground - 0.8)} C ${f(xr + 0.8)} ${f(ground - 1)} ${f(xr + 2.2)} ${f(ground - 2.8)} ${f(xr + 1.6)} ${f(ground - 6)} C ${f(xr + 0.8)} ${f(top + h * 0.62)} ${f(xr + 0.2)} ${f(top + h * 0.33)} ${f(xr - 0.4)} ${top} Z`;
  const rows = [ground - 12, ground - 8.4, ground - 4.8];
  const sc: number[][] = [];
  rows.forEach((y, i) => {
    for (let k = 0; k < 3; k++)
      sc.push([f(xl + 1.8 + k * (w / 3) + (i % 2) * 1.6), f(y)]);
  });
  const n = w > 11 ? 4 : 3;
  const clawXs = Array.from({ length: n }, (_, i) =>
    f(xl + 0.3 + (i + 0.5) * ((w - 0.6) / n)),
  );
  return leg(
    p,
    d,
    near ? sc : sc.slice(3, 6),
    clawXs,
    ground - 2.4,
    near,
    0,
    near
      ? `M${f(xl + 2.2)} ${f(top + 6)} C ${f(xl + 1.8)} ${f(top + h * 0.5)} ${f(xl + 1.2)} ${f(top + h * 0.7)} ${f(xl + 0.2)} ${f(ground - 5.6)}`
      : "",
  );
}
/** A head's plates on its crown, at (x, y). */
const crown = (p: P, x: number, y: number, s = 1) =>
  `<g fill="${light(p.c.body, 0.18)}" stroke="${dark(p.c.body, 0.35)}" stroke-width=".6" opacity=".75" transform="translate(${x} ${y}) scale(${s})">` +
  `<path d="M-4 1.2 L 0 -.2 L 4 1.2 L 3 4.2 L -3 4.2 Z"/><path d="M-8.4 2.8 L -4.4 2 L -3.6 5 L -7.6 6.4 Z"/><path d="M8.4 2.8 L 4.4 2 L 3.6 5 L 7.6 6.4 Z"/></g>`;

// The shell's scutes, from the front (and from behind) and three-quarters round.
const SCUTES_FRONT: Scute[] = [
  {
    pts: [
      [42, 40.5],
      [58, 40.5],
      [63.5, 50.5],
      [58, 60],
      [42, 60],
      [36.5, 50.5],
    ],
    c: [50, 50.3],
  },
  {
    pts: [
      [42, 40.5],
      [36.5, 50.5],
      [42, 60],
      [38.5, 69.5],
      [13, 68],
      [14, 55],
      [22, 44],
      [33, 37.5],
    ],
    c: [28, 55],
  },
  {
    pts: [
      [58, 40.5],
      [63.5, 50.5],
      [58, 60],
      [61.5, 69.5],
      [87, 68],
      [86, 55],
      [78, 44],
      [67, 37.5],
    ],
    c: [72, 55],
  },
  {
    pts: [
      [42, 60],
      [58, 60],
      [61.5, 69.5],
      [38.5, 69.5],
    ],
    c: [50, 65],
  },
];
const SCUTES_3Q: Scute[] = [
  {
    pts: [
      [47.5, 42],
      [62, 42],
      [67, 51.5],
      [62, 61],
      [47.5, 61],
      [42.5, 51.5],
    ],
    c: [55, 51.5],
  },
  {
    pts: [
      [47.5, 42],
      [42.5, 51.5],
      [47.5, 61],
      [43, 70],
      [18, 68.6],
      [19, 56],
      [26, 46],
      [38, 40],
    ],
    c: [32, 56],
  },
  {
    pts: [
      [62, 42],
      [67, 51.5],
      [62, 61],
      [66, 70],
      [89, 68.6],
      [88, 56],
      [81, 46],
      [71, 40],
    ],
    c: [76, 56],
  },
  {
    pts: [
      [47.5, 61],
      [62, 61],
      [66, 70],
      [43, 70],
    ],
    c: [54.5, 65.8],
  },
];
const SCUTES_SIDE: Scute[] = [
  {
    pts: [
      [30, 56],
      [47, 52],
      [47, 41],
      [36, 45],
    ],
    c: [40.5, 49.5],
  },
  {
    pts: [
      [47, 52],
      [72, 52],
      [72, 41],
      [47, 41],
    ],
    c: [59.5, 47.5],
  },
  {
    pts: [
      [72, 52],
      [88, 56],
      [85, 46],
      [72, 41],
    ],
    c: [79, 50],
  },
  {
    pts: [
      [30, 56],
      [40, 53.6],
      [40, 73.4],
      [24, 71.5],
      [25, 60],
    ],
    c: [32.5, 63.5],
  },
  {
    pts: [
      [40, 53.6],
      [47, 52],
      [59.5, 52],
      [59.5, 74.2],
      [40, 73.4],
    ],
    c: [50, 63.3],
  },
  {
    pts: [
      [59.5, 52],
      [72, 52],
      [79, 53.6],
      [79, 73.4],
      [59.5, 74.2],
    ],
    c: [69, 63.3],
  },
  {
    pts: [
      [79, 53.6],
      [88, 56],
      [92, 62],
      [93, 71.5],
      [79, 73.4],
    ],
    c: [86, 63.8],
  },
];

/** The crest of the shell's dome in each drawing (its outline's top). */
const DOME_TOP = { front: 35.5, threeQ: 39.5, side: 41.5 } as const;
/** The middle of a scute's flat top edge. */
function topMiddle(s: Scute) {
  const top = Math.min(...s.pts.map(([, y]) => y));
  const xs = s.pts.filter(([, y]) => y === top).map(([x]) => x);
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}
/**
 * Where a piece stands on the shell in each view (pets/pet-mythic-forms.ts
 * and every piece on the shell): over the middle of its centre scute, on
 * the dome's crest. From the scutes as drawn, so a piece never stands off
 * the centre plate (owner, 14 Dec: a turret off it three-quarters round).
 * From behind the shell is the front's, three-quarters from behind the
 * three-quarters' (shellkinBody).
 */
export const SHELL_CROWN: Record<BodyView, { x: number; y: number }> = {
  front: { x: topMiddle(SCUTES_FRONT[0]!), y: DOME_TOP.front },
  front3q: { x: topMiddle(SCUTES_3Q[0]!), y: DOME_TOP.threeQ },
  side: { x: topMiddle(SCUTES_SIDE[1]!), y: DOME_TOP.side },
  back3q: { x: topMiddle(SCUTES_3Q[0]!), y: DOME_TOP.threeQ },
  back: { x: topMiddle(SCUTES_FRONT[0]!), y: DOME_TOP.front },
};

export function shellkinBody(p: P, view: BodyView): BodyLayers {
  const { c, line } = p;
  const front = (inside = "") =>
    shell(
      p,
      p.id(`shell-${view}`),
      `C 10.5 49 30 ${DOME_TOP.front} 50 ${DOME_TOP.front} C 70 ${DOME_TOP.front} 89.5 49 87.5 76`,
      12.5,
      87.5,
      76,
      9,
      SCUTES_FRONT,
      "M11 68.2 Q 50 75 89 68.2",
      (x) => 68.2 + 3.4 * (1 - ((x - 50) / 39) ** 2),
      [37, 45, 17],
      inside,
    );
  const threeQ = (hi: number, inside = "") =>
    shell(
      p,
      p.id(`shell-${view}`),
      `C 17.5 48 36 ${DOME_TOP.threeQ} 53.5 ${DOME_TOP.threeQ} C 71 ${DOME_TOP.threeQ} 89 48.5 87.5 77`,
      19,
      87.5,
      77,
      9,
      SCUTES_3Q,
      "M17 68.8 Q 53.5 75.6 90 68.8",
      (x) => 68.8 + 3.4 * (1 - ((x - 53.5) / 36.5) ** 2),
      [hi, 46, 16],
      inside,
    );
  // From the front, the head lies over the rim: its shade on the shell
  // (inside the shell's outline).
  const ao = (x: number, y: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="17" ry="10" fill="${u(p, "ao")}"/>`;
  const plastron = (d: string) =>
    `<path d="${d}" fill="${u(p, "plastron")}" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"/>`;
  const headShade = (d: string) =>
    `<path d="${d}" fill="${dark(c.body, 0.3)}" opacity=".3"/>`;
  const shine = (x: number, y: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="4.8" ry="2.2" fill="#fff" opacity=".4" transform="rotate(-20 ${x} ${y})"/>`;
  const tailUnder = (d: string) =>
    `<path d="${d}" fill="${u(p, "leg")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;

  if (view === "side") {
    // A long dome, the head out in front on a wrinkled neck from under the
    // rim, the belly plate between the legs, a pointed tail behind.
    const body =
      plastron("M45 76 L 74 76 L 73 83.4 C 64 84.6 55 84.6 46 83.4 Z") +
      `<path d="M59.5 77 L 59.5 84" stroke="${dark(c.belly, 0.3)}" stroke-width=".8" opacity=".6"/>` +
      shell(
        p,
        p.id("shell-side"),
        `C 25 53 42 ${DOME_TOP.side} 59.5 ${DOME_TOP.side} C 77 ${DOME_TOP.side} 92 54 91 80`,
        25.5,
        91,
        80,
        10,
        SCUTES_SIDE,
        "M24 71.5 Q 58.5 77 93 71.5",
        (x) => 71.5 + 2.7 * (1 - ((x - 58.5) / 33) ** 2),
        [47, 49, 15],
      );
    const neck =
      `<path d="M38 68.5 C 30 66 22 62.5 14 62.5 L 15 73.4 C 22 75.8 30 79.6 38 81 Z" fill="${u(p, "leg")}" stroke="${line}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M30 66 C 28.4 70 28.2 75 29.6 79 L 38 81 L 38 68.5 Z" fill="${dark(c.body, 0.45)}" opacity=".4"/>` +
      `<g fill="none" stroke="${dark(c.body, 0.4)}" stroke-width=".75" stroke-linecap="round" opacity=".55"><path d="M26 64.8 Q 24.4 71 26 77.8"/><path d="M22 63.4 Q 20.6 69.4 22 76"/><path d="M18.4 62.8 Q 17.4 68.6 18.4 74.6"/></g>` +
      `<path d="M16 72 C 21 74.2 25.6 76.4 30 78.2" fill="none" stroke="${light(c.belly, 0.2)}" stroke-width="1.2" opacity=".6"/>`;
    // Its head: a round crown, a short hooked beak, plates on top (drawn
    // at (15, 68), lifted forward to the end of its neck).
    const head =
      `<g transform="translate(13.4 60.5) scale(.92) translate(-15 -68)">` +
      `<path d="M25.6 68 C 25.6 60.5 21 56.4 15 56.4 C 9 56.4 4.8 60.6 4.4 66.4 C 4.2 69 4.4 71.6 5.4 73.6 C 7.2 77.6 11.2 80.6 16 80.6 C 22 80.6 25.6 75.4 25.6 68 Z" fill="${u(p, "head")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      `<g fill="${light(c.body, 0.16)}" stroke="${dark(c.body, 0.35)}" stroke-width=".6" opacity=".75"><path d="M10 60 L 14.6 58 L 19 59.6 L 17.4 63 L 12 63.2 Z"/><path d="M19.4 60.2 L 23.2 62.4 L 22.4 66 L 18 63.6 Z"/><path d="M7 63.4 L 11.4 63.8 L 9.6 66.6 L 6 66.2 Z"/></g>` +
      `<path d="M7.8 62 Q 11.6 60.2 15.4 61.8" fill="none" stroke="${dark(c.body, 0.45)}" stroke-width="1" stroke-linecap="round" opacity=".6"/>` +
      headShade(
        "M16 80.6 C 21.4 80.6 25 76 25.5 70.5 C 23 75.6 19.5 78.4 14 78.6 Z",
      ) +
      `<ellipse cx="12.5" cy="60.2" rx="4.4" ry="2" fill="#fff" opacity=".4" transform="rotate(-18 12.5 60.2)"/>` +
      `<path d="M4.8 71.6 C 6 73.6 8.2 74.2 10.6 73.4" fill="none" stroke="${p.ink}" stroke-width="1.3" stroke-linecap="round"/>` +
      `<path d="M7.2 76.8 C 10 78.4 13.6 78.6 16.6 77.6" fill="none" stroke="${dark(c.body, 0.4)}" stroke-width=".7" opacity=".55"/>` +
      blush(p, 16.4, 66.4, 0.78) +
      `</g>`;
    return [
      [
        "tail",
        tailUnder(
          "M88 76.6 C 92.4 77 95.8 79.4 97.4 82.4 C 93.8 83.2 90.6 82.8 87.6 81.4 Z",
        ),
      ],
      [
        "footR",
        leg(
          p,
          "M43 72 C 42.6 77.6 40.8 82 38.2 85.2 C 36.4 87.4 37.4 89.6 40.6 89.6 L 47.6 89.6 C 50.4 89.4 51.4 87.8 50.6 85.6 C 49.8 81.8 51 77 52 72 Z",
          [
            [45, 80],
            [47.6, 83.4],
          ],
          [39.6, 42.4, 45.2],
          88.4,
          false,
          -0.8,
        ),
      ],
      [
        "legBR",
        leg(
          p,
          "M80.4 75 C 80.4 80 80 83.6 79.6 86 C 79.4 88.4 80.8 89.6 83.6 89.6 L 89 89.6 C 91.2 89.4 92 88.2 91.6 86 C 91.2 83 90.6 79.6 90.4 75 Z",
          [
            [84, 81],
            [86.6, 84.2],
          ],
          [81.8, 84.8, 87.8],
          88.4,
          false,
        ),
      ],
      ["neck", neck],
      [
        "footL",
        leg(
          p,
          "M35 71 C 34.6 77.6 32.6 82.4 29.6 86 C 27.4 88.8 28.4 91.3 32 91.3 L 39.8 91.3 C 42.8 91.1 43.8 89.4 43 87 C 42.2 83 43.6 77.6 44.6 71 Z",
          [
            [37.6, 78.6],
            [40.6, 78],
            [36, 82.4],
            [39.2, 82.2],
            [34.4, 86],
            [37.6, 86.2],
          ],
          [30.6, 33.6, 36.6],
          89.8,
          true,
          -0.9,
          "M37 74 C 36.4 79 34.6 83 32 86.4",
        ),
      ],
      [
        "legBL",
        leg(
          p,
          "M74.4 71 C 74.4 78.4 74 83.6 73.6 87 C 73.4 89.8 75 91.3 78 91.3 L 84.6 91.3 C 87.2 91.1 88.2 89.8 87.8 87.2 C 87.2 83.4 86.6 78 86.4 71 Z",
          [
            [77.6, 78.2],
            [80.8, 78.6],
            [76.8, 82.2],
            [80, 82.6],
            [83.2, 82.4],
            [78.4, 86.2],
            [81.6, 86.4],
          ],
          [75.8, 79.4, 83, 86.2],
          89.8,
          true,
          0,
          "M76.6 74 C 76.6 80 76.2 84.4 75.8 87",
        ),
      ],
      ["body", body],
      ["head", head],
      ["eyes", eyes(eyeShell(p, 10.4, 60, 3.4, 4, -1, -1))],
    ];
  }
  if (view === "front3q") {
    // Three-quarters round: its head out at the front left, the near legs
    // (its right) lower and lit, the far ones in shade; every leg's top
    // under the rim.
    const body = threeQ(42, ao(31, 74));
    const head =
      `<path d="M23.6 76.6 C 24 80 26.8 82.6 31 82.8 C 35.2 82.6 38 80 38.4 76.6 Z" fill="${dark(c.body, 0.18)}" stroke="${line}" stroke-width="1.4"/>` +
      `<path d="M18.6 69.4 C 18.6 61.6 24.2 57 31 57 C 37.8 57 43.4 61.6 43.4 69.4 C 43.4 77 37.8 82 31 82 C 24.2 82 18.6 77 18.6 69.4 Z" fill="${u(p, "head")}" stroke="${line}" stroke-width="2"/>` +
      crown(p, 28.4, 57.2, 0.9) +
      headShade(
        "M38 80.4 C 41.6 78.4 43.4 74 43.4 69.4 C 42.2 74.2 38.8 77.6 32 78.6 Z",
      ) +
      shine(25.4, 61) +
      `<path d="M24.6 75.4 Q 27.4 77.8 30.2 75.6" fill="none" stroke="${p.ink}" stroke-width="1.3" stroke-linecap="round"/>` +
      blush(p, 38.4, 74.4, 0.78) +
      sliver(p, 20.2, 72.6);
    return [
      ["legBL", columnLeg(p, 62.5, 66, 88.4, 10, false)],
      ["footL", columnLeg(p, 24.5, 66, 88.2, 10.6, false)],
      ["legBR", columnLeg(p, 80, 66, 91.2, 12.4, true)],
      ["footR", columnLeg(p, 50, 66, 91.4, 13.4, true)],
      ["body", body],
      ["head", head],
      [
        "eyes",
        eyes(
          eyeShell(p, 33.8, 68.2, 4, 4.6, -1, 1),
          eyeShell(p, 24.2, 68.2, 2.1, 4.3, -1, -1),
        ),
      ],
    ];
  }
  if (view === "back3q") {
    // Its back three-quarters round, its head hidden in front: the near
    // legs (its left) and the tail toward you, under the rim.
    return [
      ["footR", columnLeg(p, 26, 66, 88.2, 10.6, false)],
      ["footL", columnLeg(p, 62, 66, 88.6, 10, false)],
      [
        "tail",
        tailUnder(
          "M67.4 76 C 69 81 72 84.6 74.2 85.6 C 74.8 83.6 74.6 79.6 73.2 76 Z",
        ),
      ],
      ["legBR", columnLeg(p, 47, 66, 91.4, 13.4, true)],
      ["legBL", columnLeg(p, 80.5, 66, 91.2, 12.4, true)],
      ["body", threeQ(46)],
    ];
  }
  if (view === "back") {
    // From behind: the whole shell, its back legs and tail toward you, the
    // front feet peeking out at its sides.
    return [
      ["footL", columnLeg(p, 19.6, 63, 88.6, 10.6, false)],
      ["footR", columnLeg(p, 80.4, 63, 88.6, 10.6, false)],
      [
        "tail",
        tailUnder(
          "M46 76 C 46.6 82 48.8 86.6 50 87.8 C 51.2 86.6 53.4 82 54 76 Z",
        ),
      ],
      ["legBL", columnLeg(p, 33.4, 64, 91.2, 13.6, true)],
      ["legBR", columnLeg(p, 66.6, 64, 91.2, 13.6, true)],
      ["body", front()],
    ];
  }
  // Its face, over the front of its shell; the front legs either side, the
  // back ones peeking out beyond them. Head-on, a tortoise shows chin, neck
  // and feet: no belly plate. Its plate peeked out under the neck as a pale
  // crescent, a white collar on the dark skins (owner, 16 Dec: "Phần cổ con
  // rùa có cái gì màu trắng vậy bỏ dc ko"). The side view keeps it.
  const body = front(ao(50, 74));
  const head =
    `<path d="M42.6 77 C 43 80.6 45.6 83 50 83.2 C 54.4 83 57 80.6 57.4 77 Z" fill="${dark(c.body, 0.18)}" stroke="${line}" stroke-width="1.4"/>` +
    `<path d="M44.4 80.2 Q 50 82.2 55.6 80.2" fill="none" stroke="${dark(c.body, 0.45)}" stroke-width=".7" opacity=".6"/>` +
    `<path d="M36.4 67.6 C 36.4 59.4 42.4 54.6 50 54.6 C 57.6 54.6 63.6 59.4 63.6 67.6 C 63.6 75.8 57.6 81 50 81 C 42.4 81 36.4 75.8 36.4 67.6 Z" fill="${u(p, "head")}" stroke="${line}" stroke-width="2"/>` +
    crown(p, 50, 55.6) +
    headShade(
      "M57 79.6 C 61.4 77.6 63.6 73 63.6 67.6 C 62.4 72.6 58.4 76.6 51 77.6 Z",
    ) +
    shine(44.4, 58.6) +
    `<path d="M46.8 74 Q 50 76.6 53.2 74" fill="none" stroke="${p.ink}" stroke-width="1.3" stroke-linecap="round"/>` +
    `<path d="M44.6 77.2 Q 50 79.4 55.4 77.2" fill="none" stroke="${dark(c.body, 0.4)}" stroke-width=".7" opacity=".5"/>` +
    blush(p, 41, 73.6, 0.8) +
    blush(p, 59, 73.6, 0.8);
  return [
    ["legBL", columnLeg(p, 20, 63, 88.6, 10.6, false)],
    ["legBR", columnLeg(p, 80, 63, 88.6, 10.6, false)],
    ["footL", columnLeg(p, 33.4, 64, 91.2, 13.6, true)],
    ["footR", columnLeg(p, 66.6, 64, 91.2, 13.6, true)],
    ["body", body],
    ["head", head],
    [
      "eyes",
      eyes(
        eyeShell(p, 43.2, 67.2, 4.1, 4.6, 1, -1),
        eyeShell(p, 56.8, 67.2, 4.1, 4.6, 1, 1),
      ),
    ],
  ];
}
