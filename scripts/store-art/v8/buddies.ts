/**
 * v8c, "Best buddies": the soft side of the game. One champion on a sunny
 * meadow with the three pets (Sproutling, Quillpup, Shellkin), more pets in
 * other skins out on the hills.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, PAPER, fig, mix, px } from "../v7/kit";
import type { Format } from "../v7/kit";
import { cutBySides, frame, groundShadow, pet, svgLayer } from "./kit";

const HERO: CharacterId = "sunbara";
/** [pet skin, x from the centre, ground above the base, height, flipped], in safe heights. */
type PetSlot = [string, number, number, number, boolean];
/** With the hero, inside the safe area. */
const COMPANIONS: PetSlot[] = [
  ["pet-quillpup-classic", -0.82, 0.0, 0.56, false],
  ["pet-shellkin-classic", 0.86, 0.0, 0.56, true],
  ["pet-sproutling-classic", 0.6, 0.6, 0.4, true],
];
/** Out on the hills, in the auxiliary art. */
const FRIENDS: PetSlot[] = [
  ["pet-sproutling-fairy", -1.55, 0.52, 0.4, false],
  ["pet-quillpup-super", 1.6, 0.16, 0.5, true],
  ["pet-shellkin-lagoon", -1.75, 0.02, 0.52, false],
  ["pet-quillpup-pilot", -2.55, 0.2, 0.46, false],
  ["pet-sproutling-sunflower", 2.4, 0.6, 0.4, true],
  ["pet-shellkin-coral", 2.65, 0.04, 0.5, true],
];
const GRASS = EL("nature");

/** A daisy seen from above: six cream petals round a gold heart. */
function daisy(x: number, y: number, r: number, turn: number) {
  const petals = Array.from({ length: 6 }, (_, k) => {
    const a = ((k * 60 + turn) * Math.PI) / 180;
    return `<circle cx="${(x + Math.cos(a) * r * 0.62).toFixed(0)}" cy="${(y + Math.sin(a) * r * 0.42).toFixed(0)}" r="${(r * 0.42).toFixed(0)}"/>`;
  }).join("");
  return `<g fill="${PAPER}">${petals}</g><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(r * 0.36).toFixed(0)}" ry="${(r * 0.26).toFixed(0)}" fill="${GOLD}"/>`;
}

export function buddies(f: Format) {
  const fr = frame(f);
  const { W, H, S, cx, base } = fr;
  const horizon = base - S * 0.42;
  const parts: string[] = [];
  // The sky: Aura's pale blue into Water's, a low sun behind the hero.
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(circle at ${px(cx)} ${px(horizon - S * 0.1)}, ${mix(GOLD, 35, PAPER)} 0, ${mix(PAPER, 70, EL("aura"))} ${px(S * 0.7)}, transparent ${px(S * 1.7)}),
      linear-gradient(180deg, ${EL("water")} 0, ${EL("aura")} ${px(horizon)})"></div>`);
  const cloud = (x: number, y: number, r: number) =>
    `<g fill="${mix(PAPER, 45, "#fff")}" fill-opacity=".9"><ellipse cx="${x}" cy="${y}" rx="${r * 1.5}" ry="${r * 0.55}"/><circle cx="${x - r * 0.55}" cy="${y - r * 0.3}" r="${r * 0.6}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.75}"/></g>`;
  const hill = (y: number, bend: number, shift: number, fill: string) =>
    `<path d="M${-W * 0.1} ${y + bend} Q${cx + shift} ${y - bend} ${W * 1.1} ${y + bend * 0.8} L${W * 1.1} ${H + 50} L${-W * 0.1} ${H + 50}Z" fill="${fill}"/>`;
  parts.push(
    svgLayer(
      fr,
      1,
      cloud(cx - S * 2.0, horizon - S * 0.75, S * 0.22) +
        cloud(cx + S * 1.9, horizon - S * 0.9, S * 0.26) +
        cloud(cx + S * 0.2, horizon - S * 1.25, S * 0.16) +
        hill(
          horizon - S * 0.02,
          S * 0.2,
          -S * 1.6,
          mix(GRASS, 62, EL("aura")),
        ) +
        hill(horizon + S * 0.1, S * 0.16, S * 1.4, mix(GRASS, 86, PAPER)) +
        `<defs><linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GRASS}"/><stop offset="1" stop-color="${mix(GRASS, 62, INK)}"/></linearGradient></defs>` +
        hill(horizon + S * 0.3, S * 0.1, 0, "url(#meadow)"),
    ),
  );
  // Daisies in the grass: the game's sparkle, cream with a gold heart.
  const flowers: string[] = [];
  for (let i = 0; i < 40; i++) {
    const a = i * 2.399963;
    const x = cx + Math.cos(a) * S * (0.5 + 0.1 * i);
    const y = base + S * 0.12 + (((i * 37) % 100) / 100) * (H - base - S * 0.2);
    const r = S * (0.03 + 0.012 * (i % 3));
    if (x < r * 2 || x > W - r * 2 || y > H - r * 2) continue;
    flowers.push(daisy(x, y, r, i * 29));
  }
  parts.push(svgLayer(fr, 2, flowers.join("")));
  const shadows: string[] = [];
  const place = ([skin, x, up, h, flip]: PetSlot, z: number) => {
    const X = cx + x * S;
    if (cutBySides(fr, X, h * S)) return;
    // A pet off the ground (a Sproutling flies) casts no shadow at its feet.
    if (up < 0.3)
      shadows.push(groundShadow(X, base - up * S, h * S * 1.2, 0.25));
    parts.push(pet(skin, { x: X, y: base - up * S, h: h * S, flip, z }));
  };
  FRIENDS.forEach((p) => place(p, 5));
  shadows.push(groundShadow(cx, base, S * 1.2, 0.28));
  parts.push(
    fig(HERO, {
      x: cx,
      y: base,
      h: S * 1.12,
      mood: "happy",
      edge: "ink",
      weight: 0.011,
      shadow: false,
      z: 7,
    }),
  );
  COMPANIONS.forEach((p) => place(p, 8));
  parts.push(svgLayer(fr, 4, shadows.join("")));
  return parts.join("");
}
