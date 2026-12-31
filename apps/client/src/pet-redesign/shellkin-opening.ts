import type { BodyPaint, BodyView } from "../pets/pet-bodies";
import { mix } from "../pets/pet-colour";
import { deep, f, fill, form, oval, stroke } from "./kit";
import type { KeptJoints, KeptPart } from "./moves/kept";
import type { PetDesign } from "./registry";
import { rimPaint } from "./shell";
import { HEAD, HEAD_TURNED, seat } from "./shellkin-place";

/**
 * Where Shellkin's head goes in: a dark opening under its shell's rim, with a
 * padded lip. Seen from the front it is right behind its head, which hides it
 * until it draws in; from the side only its lip and a sliver of its dark show
 * past the shell's edge.
 */
interface Opening {
  /** Its middle, and its lip and its dark as parts of the head's outline there. */
  x: number;
  y: number;
  head: string;
  middle: readonly [number, number];
  lip: readonly [number, number];
  dark: readonly [number, number];
}
const FRONT_MIDDLE = [50, 64.5] as const,
  TURNED_MIDDLE = [36, 65.2] as const;
const OPENINGS: Partial<Record<BodyView, Opening>> = {
  front: {
    ...seat("front", ...FRONT_MIDDLE),
    head: HEAD,
    middle: FRONT_MIDDLE,
    lip: [0.87, 0.85],
    dark: [0.75, 0.72],
  },
  front3q: {
    ...seat("turned", ...TURNED_MIDDLE),
    head: HEAD_TURNED,
    middle: TURNED_MIDDLE,
    lip: [0.86, 0.87],
    dark: [0.74, 0.74],
  },
};
/** From the side: its lip's middle, how far it stands out and how high. */
const SIDE = { x: 31.8, y: 68, rx: 7.8, ry: 12.4 };
/** Its near eye there, out in the sliver of dark that shows. */
const EYE_OUT = 3.2;

/** The dark in there: its shell's own color, nearly out, a little lighter low down. */
const night = (p: BodyPaint) => mix(deep(deep(p.c.accent)), "#150d22", 0.5);
const floor = (p: BodyPaint) => mix(night(p), p.c.accent, 0.22);
/** The head's outline at a size, about the opening's middle. */
const sized = (o: Opening, [sx, sy]: readonly [number, number]) =>
  `translate(${o.x} ${o.y}) scale(${sx} ${sy}) translate(${-o.middle[0]} ${-o.middle[1]})`;
/** Two eyes in the dark, wide and bright. */
const glint = (p: BodyPaint, x: number, y: number, k = 1) =>
  oval(x, y, 3.3 * k, 4, "#fff7dc") +
  oval(x + 0.2, y + 0.4, 2 * k, 2.7, p.ink) +
  oval(x - 0.6 * k, y - 0.7, 0.8 * k, 1, "#fff");

export const shellkinKept: NonNullable<PetDesign["kept"]> = (
  p,
  view,
  { shell: make },
): KeptPart[] => {
  const rim = rimPaint(p, make);
  if (view === "side") {
    const { x, y, rx, ry } = SIDE;
    // (Its ends run on under the shell, so no cut edge shows.)
    const ring = `M${x + 9} ${f(y - ry + 2.4)}Q${x + 4} ${f(y - ry)} ${x} ${f(y - ry)}C${f(x - rx * 1.3)} ${f(y - ry)} ${f(x - rx * 1.3)} ${f(y + ry)} ${x} ${f(y + ry)}Q${x + 4} ${f(y + ry)} ${x + 9} ${f(y + ry - 2.4)}Z`;
    return [
      {
        layer: "hollow",
        svg:
          form(p, "hollow-side", ring, rim, "", { w: 1.8 }) +
          fill(
            `M${x} ${f(y - ry + 3.2)}C${f(x - rx * 0.86)} ${f(y - ry + 3.2)} ${f(x - rx * 0.86)} ${f(y + ry - 3.2)} ${x} ${f(y + ry - 3.2)}Z`,
            night(p),
          ),
        over: "tail",
      },
      {
        layer: "peep",
        svg: glint(p, x - EYE_OUT, y - 1.4, 0.46),
        over: "eyesJoy",
      },
    ];
  }
  const o = OPENINGS[view];
  if (!o) return [];
  const turned = view === "front3q";
  const [cx, cy] = o.middle;
  const hole = `<g transform="${sized(o, o.dark)}">${fill(o.head, night(p))}${fill(`M${cx - 14} ${cy + 11}Q${cx} ${cy + 6} ${cx + 14} ${cy + 11}Q${cx} ${cy + 24} ${cx - 14} ${cy + 11}Z`, floor(p), 0.8)}${stroke(o.head, p.line, 1.6)}</g>`;
  return [
    {
      layer: "hollow",
      svg:
        `<g transform="${sized(o, o.lip)}">` +
        fill(o.head, rim) +
        stroke(o.head, p.line, 2.1) +
        `</g>` +
        hole +
        // The lip's own light, on its upper left.
        stroke(
          `M${f(o.x - 11 * (turned ? 0.86 : 1))} ${f(o.y - 8.6)}Q${f(o.x - 6)} ${f(o.y - 13)} ${f(o.x + 1)} ${f(o.y - 13.2)}`,
          "#fff",
          1.2,
          0.5,
        ),
      over: "body",
    },
    // Its whole head, gone dark: it goes where the head goes.
    {
      layer: "shade",
      svg: `<g transform="${sized(o, [1, 1])}">${fill(o.head, night(p))}${stroke(o.head, night(p), 2.3)}</g>`,
      over: "eyesJoy",
    },
    {
      layer: "peep",
      svg: turned
        ? glint(p, o.x - 5.4, o.y + 0.6, 0.8) + glint(p, o.x + 4.4, o.y + 0.6)
        : glint(p, o.x - 5.6, o.y + 0.6) + glint(p, o.x + 5.6, o.y + 0.6),
      over: "shade",
    },
  ];
};

const jointsAt = (o: Opening) => ({
  hollow: { pivot: [o.x, o.y] as [number, number], parent: "body" as const },
  shade: { pivot: [o.x, o.y] as [number, number], parent: "head" as const },
  peep: {
    pivot: [o.x, f(o.y + 0.6)] as [number, number],
    parent: "body" as const,
  },
});
export const SHELLKIN_KEPT: KeptJoints = {
  front: jointsAt(OPENINGS.front!),
  front3q: jointsAt(OPENINGS.front3q!),
  side: {
    hollow: { pivot: [SIDE.x, SIDE.y], parent: "body" },
    peep: { pivot: [SIDE.x - EYE_OUT, SIDE.y - 1.4], parent: "body" },
  },
};
