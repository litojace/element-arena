/**
 * Sunflower Sovereign's own piece (a Legendary): a round sunflower at the
 * foot of its sprout, a ring of petals round a seeded disc, unlike Lotus
 * Dream's lotus (an Epic) or Aurora Bloom's bloom. It rides the ornament's
 * bone (`accTop`, the rig's "sunturn"): it slowly turns as if to the
 * light, its petals breathing. From behind, its green back.
 */
import type { PetView } from "../pet-art";
import { dark, light } from "../pet-colour";
import { f, turned, type FormPaint, type FormPieces } from "../mythic/kit";

/** Its middle by view (the sprout's foot; art units, before the stand drop). */
export const SUNFLOWER: Record<PetView, [number, number]> = {
  front: [50, 37],
  front3q: [51, 37],
  side: [52, 37],
  back3q: [51, 37],
  back: [50, 37],
};
/**
 * Turned three-quarters or side on, the flower narrows only a little: a
 * sunflower's head turns to the light, so it mostly faces you still (owner,
 * 15 Dec: side on at half its width it looked "bị ép lại dẹp", pressed flat).
 */
const TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.9,
  side: 0.8,
  back3q: 0.9,
  back: 1,
};
/** How far its green back shows past its face when turned (art units). */
const DEPTH = 9;
/**
 * Petals a ring (two rings, the inner offset by half a petal and mostly
 * behind the outer): fewer and a little broader read calmer at Shop size
 * (owner, 15 Dec: "bớt cánh thử"; it was 16).
 */
const PETALS = 11;
/**
 * Drawn this many times its parts: a charm on its head that still reads at
 * Plaza and fight size (owner, 15 Dec: "hơi to nũa": it was 1.4).
 */
const GROW = 1.1;
/** The seed head's florets, laid on the golden angle (a sunflower's spiral). */
const FLORETS = 64;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/**
 * A real sunflower (owner, 15 Dec: "chưa được chân thật và đẹp lắm"): a
 * collar of green sepals behind two rings of slender, pointed, slightly
 * curved golden petals, each shaded from its base and veined, round a seed
 * head whose florets spiral out from a dark middle to a lighter ring at its
 * edge. From behind, its green cup and sepals over its petals' backs.
 */
export function sunflowerCrown(p: FormPaint, view: PetView): FormPieces {
  const { c, line, id } = p;
  const [x, y] = SUNFLOWER[view];
  const back = view === "back" || view === "back3q";
  const green = dark(c.accent, 0.12),
    greenLit = light(c.accent, 0.25);
  const petalGrad = id("sunPetal"),
    innerGrad = id("sunPetalIn"),
    seedGrad = id("sunSeed");
  const defs =
    `<defs>` +
    `<linearGradient id="${petalGrad}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#d9890f"/><stop offset=".35" stop-color="#ffc829"/><stop offset="1" stop-color="#ffe680"/></linearGradient>` +
    `<linearGradient id="${innerGrad}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c8740c"/><stop offset=".4" stop-color="#f7b51f"/><stop offset="1" stop-color="#ffd84a"/></linearGradient>` +
    `<radialGradient id="${seedGrad}"><stop offset="0" stop-color="#2c170a"/><stop offset=".6" stop-color="#4e2c12"/><stop offset="1" stop-color="#6e431c"/></radialGradient>` +
    `</defs>`;
  /** A slender petal pointing up from the ring at `from`, `len` long, turned to `deg`. */
  const petal = (
    deg: number,
    from: number,
    len: number,
    w: number,
    fill: string,
    bend: number,
    ink = line,
    inkW = 0.7,
  ) => {
    const b = y - from,
      t = y - from - len;
    const vein = back
      ? ""
      : `<path d="M${x} ${f(b - 0.6)} Q ${f(x + bend * 0.5)} ${f(b - len * 0.5)} ${f(x + bend * 0.7)} ${f(t + len * 0.28)}" fill="none" stroke="#b8650a" stroke-width=".35" opacity=".7"/>`;
    return (
      `<g transform="rotate(${f(deg)} ${x} ${y})">` +
      `<path d="M${f(x - w * 0.55)} ${f(b)} C ${f(x - w + bend * 0.3)} ${f(b - len * 0.45)} ${f(x - w * 0.35 + bend)} ${f(t + len * 0.2)} ${f(x + bend)} ${f(t)} C ${f(x + w * 0.45 + bend)} ${f(t + len * 0.22)} ${f(x + w + bend * 0.3)} ${f(b - len * 0.45)} ${f(x + w * 0.55)} ${f(b)} Z" fill="${fill}" stroke="${ink}" stroke-width="${inkW}" stroke-linejoin="round"/>` +
      vein +
      `</g>`
    );
  };
  const step = 360 / PETALS;
  // Its collar of sepals, green and pointed, behind its petals.
  const sepals = Array.from({ length: 12 }, (_, i) => {
    const deg = 30 * i + 15;
    return `<g transform="rotate(${deg} ${x} ${y})"><path d="M${f(x - 1.6)} ${f(y - 4.6)} Q ${x} ${f(y - 9.4)} ${f(x + 1.6)} ${f(y - 4.6)} Z" fill="${green}" stroke="${line}" stroke-width=".6" stroke-linejoin="round"/></g>`;
  }).join("");
  const outer = Array.from({ length: PETALS }, (_, i) =>
    petal(
      step * i,
      4.6,
      8.4 + (i % 3) * 0.5,
      2.4,
      `url(#${petalGrad})`,
      i % 2 ? 0.6 : -0.6,
    ),
  ).join("");
  const inner = Array.from({ length: PETALS }, (_, i) =>
    petal(
      step * i + step / 2,
      4.4,
      7 + (i % 2) * 0.4,
      2,
      `url(#${innerGrad})`,
      i % 2 ? -0.4 : 0.4,
      // A lighter line: it lies behind, only its tips between the outer.
      "#9a5a14",
      0.5,
    ),
  ).join("");
  const r = 5.4;
  const face = back
    ? // Its back: a green cup, ribbed, its sepals laid over it.
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${green}" stroke="${line}" stroke-width="1"/>` +
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return `<path d="M${f(x + Math.cos(a) * 1.2)} ${f(y + Math.sin(a) * 1.2)} L ${f(x + Math.cos(a) * (r - 0.6))} ${f(y + Math.sin(a) * (r - 0.6))}" stroke="${greenLit}" stroke-width=".5" stroke-linecap="round"/>`;
      }).join("") +
      `<circle cx="${x}" cy="${y}" r="1.3" fill="${greenLit}"/>`
    : // Its seed head: florets spiralling out on the golden angle, darkest
      // in the middle, a ring of lighter florets at its edge, a rim shadow.
      `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${seedGrad})" stroke="${line}" stroke-width="1"/>` +
      Array.from({ length: FLORETS }, (_, k) => {
        const u = Math.sqrt((k + 0.5) / FLORETS),
          a = k * GOLDEN,
          rr = u * (r - 1.1);
        const fill = u > 0.82 ? "#c99033" : u > 0.55 ? "#7a4a1c" : "#4a2a10";
        return `<circle cx="${f(x + Math.cos(a) * rr)}" cy="${f(y + Math.sin(a) * rr)}" r="${f(0.26 + 0.12 * u)}" fill="${fill}"/>`;
      }).join("") +
      `<circle cx="${x}" cy="${y}" r="${f(r - 0.45)}" fill="none" stroke="#2a1608" stroke-width=".6" opacity=".55"/>` +
      `<path d="M${f(x - 3.2)} ${f(y - 2.6)} Q ${f(x - 1)} ${f(y - 4.2)} ${f(x + 1.8)} ${f(y - 3.6)}" fill="none" stroke="#fff" stroke-width=".55" opacity=".35" stroke-linecap="round"/>`;
  // From behind its sepals lie over its petals' backs.
  const flower = back
    ? outer + inner + sepals + face
    : sepals + inner + outer + face;
  // Turned, its head has thickness: its green back shows past its face on
  // the side away from you (the art faces left, so behind it is +x).
  const turnedBy = 1 - TURN[view];
  const thick =
    !back && turnedBy > 0
      ? `<ellipse cx="${f(x + turnedBy * DEPTH)}" cy="${y}" rx="${f(5.8 + turnedBy * 4)}" ry="6.2" fill="${green}" stroke="${line}" stroke-width=".8"/>`
      : "";
  const grown = `<g transform="translate(${x} ${y}) scale(${GROW}) translate(${-x} ${-y})">${defs + thick + flower}</g>`;
  return { accTop: { over: turned(grown, x, TURN[view]) } };
}
