import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";

/**
 * The football kits the Plaza's three pitch bots play in: a shirt with short
 * sleeves, shorts, socks and boots, a number on the back. Two sides, told
 * apart by pattern as well as colour. Made up for the game: no club, brand or
 * crest.
 *
 * The cloth is cut from the body itself: every shape a champion's art fills
 * as body, arm or leg is drawn again in cloth, a little roomier, so a kit
 * fits any champion in any view, and a redesigned body too.
 */
export interface FootballKit {
  /** 0 blue, 1 red. */
  side: 0 | 1;
  number: number;
}
/** What a bot in `kit` wears, as the Plaza passes looks about: no skin's id. */
export const kitLook = (kit: FootballKit) => ({
  skin: `football-${kit.side}-${kit.number}`,
  kit,
});
type Layers = Record<CreaturePart, string>;
type Cloth = { light: string; mid: string; dark: string };
export const KIT_CLOTH: readonly [Cloth, Cloth] = [
  { light: "#5f97ff", mid: "#2458d6", dark: "#12307f" },
  { light: "#ff6a5c", mid: "#d3202f", dark: "#7c0f22" },
];
export const KIT_WHITE: Cloth = {
  light: "#ffffff",
  mid: "#f3f1ea",
  dark: "#c3c4d2",
};
const NAVY: Cloth = { light: "#3b4568", mid: "#232a45", dark: "#141829" };
export const KIT_INK = "#1a1a2b";
let DESIGN: "a" | "b" = (globalThis as any).__kitDesign ?? "a";
export const setDesign = (d: "a" | "b") => (DESIGN = d);

/** What a champion's own body shapes are filled with (version 1, then 2.0). */
const BODY_FILL = /fill="url\(#[\w-]+-(?:body|arm[LRN]?|stub\d+)\)"/;
/** What a champion holds, marked in its art: a bot plays with empty hands. */
const HELD = /<g data-held="[^"]*">[\s\S]*?<\/g>/g;
/** The guard of Tidefin's blade lies over its paw, outside that mark. */
const BLADE_GUARD = /<path d="M1\d\d 150h2\dv6H1\d\dZ"[^>]*\/>/g;
const SHAPE = /<(\/?)(g|path|ellipse|circle)\b([^>]*?)(\/?)>/g;
const DEFS = /<(defs|clipPath|mask)\b[^>]*>[\s\S]*?<\/\1>/g;

/** A part's own outline: its body shapes, bare, and the moves they sit under. */
export function bodyShapes(svg: string) {
  const moves: string[] = [];
  let at: string[] | null = null;
  const shapes: string[] = [];
  for (const [, close, tag, attrs, self] of svg
    .replace(DEFS, "")
    .matchAll(SHAPE)) {
    if (tag === "g") {
      if (close) moves.pop();
      else if (!self) moves.push(attrs.match(/transform="([^"]*)"/)?.[1] ?? "");
    } else if (BODY_FILL.test(attrs)) {
      at ??= moves.filter(Boolean);
      const own = attrs.replace(
        /\s(?:fill|stroke|stroke-\w+|opacity|class)="[^"]*"/g,
        "",
      );
      shapes.push(`<${tag}${own}/>`);
    }
  }
  return { shapes: shapes.join(""), moves: at ?? [] };
}

/** Digits as strokes in a 10 by 16 box: a picture can't use a web font. */
const DIGITS: Record<string, string> = {
  "0": "M5 0Q0 0 0 5V11Q0 16 5 16Q10 16 10 11V5Q10 0 5 0Z",
  "1": "M2 3L6 0V16",
  "2": "M0 4Q0 0 5 0Q10 0 10 4.5Q10 7.5 0 16H10",
  "3": "M0 2Q2 0 5 0Q9.5 0 9.5 4Q9.5 7.6 4.5 7.6Q10 7.6 10 12Q10 16 5 16Q1.5 16 0 13.5",
  "4": "M7 16V0L0 11H10",
  "5": "M9.5 0H1.5L.8 7Q2.5 5.8 5 5.8Q10 5.8 10 10.8Q10 16 5 16Q1.5 16 0 13.5",
  "6": "M9 1.5Q7.5 0 5.5 0Q0 0 0 10Q0 16 5 16Q10 16 10 11.2Q10 6.8 5.2 6.8Q1 6.8 0 10",
  "7": "M0 0H10Q5 7 4 16",
  "8": "M5 7.4Q.8 7.4 .8 3.7Q.8 0 5 0Q9.2 0 9.2 3.7Q9.2 7.4 5 7.4Q0 7.4 0 11.7Q0 16 5 16Q10 16 10 11.7Q10 7.4 5 7.4Z",
  "9": "M1 14.5Q2.5 16 4.5 16Q10 16 10 6Q10 0 5 0Q0 0 0 4.8Q0 9.2 4.8 9.2Q9 9.2 10 6",
};
/** A shirt number centred on (x, y), `h` tall, in `color` over a dark edge. */
export function shirtNumber(
  n: number,
  x: number,
  y: number,
  h: number,
  color: string,
  edge: string,
) {
  const k = h / 16,
    digits = String(n).split("");
  const w = digits.length * 10 + (digits.length - 1) * 5;
  const d = digits
    .map(
      (c, i) => `<path transform="translate(${i * 15} 0)" d="${DIGITS[c]}"/>`,
    )
    .join("");
  const lines = (stroke: string, sw: number) =>
    `<g fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;
  return `<g transform="translate(${x - (w * k) / 2} ${y - h / 2}) scale(${k})">${lines(edge, 7.4)}${lines(color, 3.9)}</g>`;
}

const rect = (x: number, y: number, w: number, h: number, fill: string) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="none"/>`;
const line = (d: string, color: string, sw: number, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;

/**
 * Cloth over a part's shapes inside `region` (a path in the art's units):
 * roomier than the body by its own edge, printed with `print`, shaded at the
 * sides and under the folds.
 */
function sew(
  id: string,
  shapes: string,
  region: string,
  cloth: Cloth,
  print: string,
  room = 1.4,
) {
  return (
    `<defs><clipPath id="${id}-cut"><path d="${region}"/></clipPath><clipPath id="${id}-fit">${shapes}</clipPath>` +
    `<linearGradient id="${id}-shade" gradientUnits="userSpaceOnUse" x1="66" y1="112" x2="134" y2="170"><stop stop-color="${cloth.light}"/><stop offset=".34" stop-color="${cloth.mid}"/><stop offset=".72" stop-color="${cloth.mid}"/><stop offset="1" stop-color="${cloth.dark}"/></linearGradient>` +
    // Over the print too: the head's shadow on top, and the side away from the light.
    `<radialGradient id="${id}-fold" gradientUnits="userSpaceOnUse" cx="90" cy="138" r="52"><stop offset=".55" stop-color="#0b1030" stop-opacity="0"/><stop offset="1" stop-color="#0b1030" stop-opacity=".5"/></radialGradient></defs>` +
    `<g clip-path="url(#${id}-cut)"><g fill="${KIT_INK}" stroke="${KIT_INK}" stroke-width="${room + 3.4}">${shapes}</g>` +
    `<g fill="url(#${id}-shade)" stroke="url(#${id}-shade)" stroke-width="${room}">${shapes}</g>` +
    `<g clip-path="url(#${id}-fit)" stroke="none">${print}<path d="M0 60H200V190H0Z" fill="url(#${id}-fold)"/></g></g>`
  );
}

/** The two sides' patterns: shapes tell them apart where colour doesn't. */
function shirtPrint(side: 0 | 1, x: number, back: boolean) {
  if (DESIGN === "a")
    // Blue: upright stripes. Red: hoops. A plain field behind the number.
    return side === 0
      ? [-22, -11, 0, 11, 22]
          .filter((dx) => !back || Math.abs(dx) > 12)
          .map((dx) => rect(x + dx - 2.6, 90, 5.2, 80, KIT_WHITE.mid))
          .join("")
      : [117, 129, 141]
          .map((y) =>
            back
              ? rect(x - 40, y, 27, 5.6, KIT_WHITE.mid) +
                rect(x + 13, y, 27, 5.6, KIT_WHITE.mid)
              : rect(x - 50, y, 100, 5.6, KIT_WHITE.mid),
          )
          .join("");
  // Blue: one band across the chest. Red: a sash from the shoulder.
  if (back) return "";
  return side === 0
    ? rect(x - 50, 127, 100, 9, KIT_WHITE.mid) +
        rect(x - 50, 138, 100, 2, KIT_WHITE.mid)
    : `<path d="M${x - 34} 104L${x - 22} 104L${x + 34} 150L${x + 34} 164Z" fill="${KIT_WHITE.mid}"/>`;
}

/** Dress a drawn champion: its own neck cloth, belt and blade come off. */
export function wearFootballKit(
  layers: Layers,
  kit: FootballKit,
  dir: Facing,
  prefix: string,
) {
  const back = dir === "up",
    // A right view is the left drawing mirrored, and so is what is sewn on it.
    face = dir === "left" || dir === "right" ? -1 : 0;
  const cloth = KIT_CLOTH[kit.side];
  const shorts =
    DESIGN === "a"
      ? kit.side === 0
        ? cloth
        : KIT_WHITE
      : kit.side === 0
        ? KIT_WHITE
        : NAVY;
  const socks = DESIGN === "a" ? cloth : kit.side === 0 ? cloth : cloth;
  layers.scarf = "";
  for (const part of Object.keys(layers) as CreaturePart[])
    layers[part] = layers[part].replace(HELD, "").replace(BLADE_GUARD, "");
  const dress = (part: CreaturePart, svg: (shapes: string) => string) => {
    const { shapes, moves } = bodyShapes(layers[part]);
    if (!shapes) return;
    layers[part] += moves.reduceRight(
      (inner, m) => `<g transform="${m}">${inner}</g>`,
      svg(shapes),
    );
  };
  const id = `${prefix}-kit`;
  const x = 100 + face * 2;
  const HEM = 152,
    LEG = 163;
  dress("body", (s) => {
    const hem = `M${x - 34} ${HEM - 1.5}Q${x} ${HEM + 3} ${x + 34} ${HEM - 1.5}`;
    return (
      sew(
        `${id}-shorts`,
        s,
        "M40 145H160V190H40Z",
        shorts,
        line(`M${x + face * 3} 156V170`, KIT_INK, 1.5, 0.55),
      ) +
      sew(
        `${id}-shirt`,
        s,
        `M40 80H160V${HEM - 1.5}Q${x} ${HEM + 5} 40 ${HEM - 1.5}Z`,
        cloth,
        shirtPrint(kit.side, x, back) +
          line(hem, KIT_INK, 2.2) +
          // Folds falling to the hem.
          line(
            `M${x - 17} 138Q${x - 15} 145 ${x - 18} 151M${x + 17} 138Q${x + 15} 145 ${x + 18} 151`,
            "#000",
            1.8,
            0.16,
          ),
      ) +
      (back
        ? shirtNumber(kit.number, x, 131, 18, "#ffffff", cloth.dark)
        : // A V neck in white rib.
          line(
            `M${x + face * 8 - 13} 113Q${x + face * 8 - 6} 118 ${x + face * 8} 124Q${x + face * 8 + 6} 118 ${x + face * 8 + 13} 113`,
            KIT_INK,
            6.4,
          ) +
          line(
            `M${x + face * 8 - 13} 113Q${x + face * 8 - 6} 118 ${x + face * 8} 124Q${x + face * 8 + 6} 118 ${x + face * 8 + 13} 113`,
            KIT_WHITE.mid,
            3.4,
          ))
    );
  });
  for (const part of ["armL", "armR"] as const)
    dress(part, (s) => {
      const CUFF = 137;
      return sew(
        `${id}-${part}`,
        s,
        `M30 80H170V${CUFF}H30Z`,
        cloth,
        rect(30, CUFF - 5, 140, 5, KIT_WHITE.mid) +
          rect(30, CUFF - 1.7, 140, 1.7, KIT_INK) +
          rect(30, CUFF - 6.4, 140, 1.4, KIT_INK),
      );
    });
  for (const part of ["legL", "legR"] as const)
    dress(
      part,
      (s) =>
        sew(`${id}-${part}-sock`, s, "M40 160H160V168H40Z", socks, "", 0.4) +
        sew(
          `${id}-${part}-boot`,
          s,
          "M40 167H160V190H40Z",
          NAVY,
          rect(40, 167, 120, 1.6, KIT_WHITE.mid),
          0.6,
        ) +
        sew(
          `${id}-${part}`,
          s,
          `M40 130H160V${LEG}H40Z`,
          shorts,
          rect(40, LEG - 1.7, 120, 1.7, KIT_INK),
        ),
    );
}
