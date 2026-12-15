/**
 * v8a, "Spotlight": one champion alone in the light on a dark stage, two
 * rivals in their own beams behind, the rest of the arena in shadow. The
 * opposite of v7's bright sticker field: one hero, lit from behind in its
 * element's colour.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, PAPER, el, fig, mix, px, star } from "../v7/kit";
import type { Format } from "../v7/kit";
import { cutBySides, frame, svgLayer, type Frame } from "./kit";

const HERO: CharacterId = "cindrake";
/** [id, x from the centre, feet above the base, height], in safe heights. */
type Slot = [CharacterId, number, number, number];
const RIVALS: Slot[] = [
  ["tidefin", -1, 0.1, 0.84],
  ["voltkit", 1, 0.1, 0.84],
];
/** A rival's widest part (Tidefin's gills), as a share of its height, from its centre. */
const RIVAL_REACH = 0.46;
/** The watchers in the dark, out in the auxiliary art. */
const SHADOWS: Slot[] = [
  ["duskveil", -1.7, 0.2, 0.62],
  ["astrabun", 1.7, 0.2, 0.62],
  ["pangrove", -2.3, 0.14, 0.66],
  ["auralynx", 2.3, 0.14, 0.66],
  ["mystowl", -2.9, 0.2, 0.6],
  ["wombolder", 2.9, 0.2, 0.6],
];
const NIGHT = mix(EL("shadow"), 22, INK);

/** A beam from above the canvas down to a pool on the floor at (x, y). */
function beam(
  fr: Frame,
  id: string,
  x: number,
  y: number,
  r: number,
  c: string,
  o: number,
) {
  const top = -fr.H * 0.05;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${o * 0.25}"/></linearGradient></defs>
    <polygon points="${x - r * 0.22},${top} ${x + r * 0.22},${top} ${x + r},${y} ${x - r},${y}" fill="url(#${id})"/>
    <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="${c}" fill-opacity="${o * 1.6}"/>`;
}

export function spotlight(f: Format) {
  const fr = frame(f);
  const { W, H, S, cx, base } = fr;
  const hero = el(HERO);
  // The rivals stand as far out as the safe area lets them, a little
  // smaller where it is narrow (the search art).
  const rivalScale = Math.min(1, fr.half / 1.25);
  const rivals = RIVALS.map(([id, side, up, h]): Slot => {
    const height = h * rivalScale;
    return [id, side * (fr.half - height * RIVAL_REACH), up, height];
  });
  const horizon = base - S * 0.3;
  const parts: string[] = [];
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(ellipse ${px(S * 2.6)} ${px(S * 1.5)} at ${px(cx)} ${px(base - S * 0.55)}, ${mix(hero, 42, NIGHT)} 0, ${mix(EL("shadow"), 46, INK)} 45%, ${NIGHT} 80%, ${INK} 130%)"></div>`);
  // The floor: darker than the wall, a thin lit line where they meet.
  parts.push(
    svgLayer(
      fr,
      1,
      `<defs><linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(EL("shadow"), 34, INK)}"/><stop offset="1" stop-color="${INK}"/></linearGradient>
       <radialGradient id="pool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${mix(GOLD, 60, hero)}" stop-opacity=".95"/><stop offset=".6" stop-color="${hero}" stop-opacity=".5"/><stop offset="1" stop-color="${hero}" stop-opacity="0"/></radialGradient></defs>
       <rect x="0" y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#floor)"/>
       <line x1="0" y1="${horizon}" x2="${W}" y2="${horizon}" stroke="${mix(EL("shadow"), 70, PAPER)}" stroke-opacity=".35" stroke-width="${S * 0.008}"/>
       <ellipse cx="${cx}" cy="${base - S * 0.02}" rx="${S * 1.05}" ry="${S * 0.2}" fill="url(#pool)"/>`,
    ),
  );
  // The watchers: the game's own champions, dimmed, with a faint edge light.
  SHADOWS.forEach(([id, x, up, h]) => {
    const X = cx + x * S;
    if (cutBySides(fr, X, h * S)) return;
    parts.push(
      fig(id, {
        x: X,
        y: base - up * S,
        h: h * S,
        mood: "focus",
        edge: "rim",
        light: mix(el(id), 55, INK),
        filter: "brightness(.42) saturate(.75)",
        z: 3,
      }),
    );
  });
  // The beams: the hero's wide and warm, the rivals' narrow in their colours.
  parts.push(
    svgLayer(
      fr,
      4,
      rivals
        .map(([id, x, up, h], i) =>
          beam(
            fr,
            `b${i}`,
            cx + x * S,
            base - up * S,
            h * S * 0.42,
            el(id),
            0.2,
          ),
        )
        .join("") +
        beam(
          fr,
          "bh",
          cx,
          base - S * 0.02,
          S * 0.62,
          mix(PAPER, 60, hero),
          0.26,
        ),
    ),
  );
  rivals.forEach(([id, x, up, h]) =>
    parts.push(
      fig(id, {
        x: cx + x * S,
        y: base - up * S,
        h: h * S,
        mood: "focus",
        edge: "rim",
        light: el(id),
        z: 6,
      }),
    ),
  );
  parts.push(
    fig(HERO, {
      x: cx,
      y: base,
      h: S * 1.02,
      mood: "normal",
      edge: "rim",
      light: mix(GOLD, 50, hero),
      z: 8,
    }),
  );
  // Sparks rising in the hero's beam.
  const sparks = Array.from({ length: 12 }, (_, i) => {
    const a = i * 2.399963;
    const r = S * (0.52 + 0.012 * i);
    return star(
      cx + Math.cos(a) * r * 0.78,
      base - S * 0.62 + Math.sin(a) * r * 0.62,
      S * (0.022 + 0.012 * (i % 3)),
      i % 3 ? GOLD : PAPER,
      "spark",
      i * 17,
    );
  }).join("");
  parts.push(svgLayer(fr, 5, sparks));
  return parts.join("");
}
