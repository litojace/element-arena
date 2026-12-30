/**
 * Eyes that are half shut every day (Mossloth's), looking up at something: the
 * everyday lid hides where they look. Here it is lifted part of the way, the
 * iris is right under it, and the brow goes up with it. Made from two of the
 * game's own pictures: the same eyes wide open, and the face's own brow.
 */
import type { RigAsset } from "../../../apps/client/src/animation/assets";

const SVG = "data:image/svg+xml;base64,";
const drawnIn = ({ url }: RigAsset) => atob(url.slice(SVG.length));
/** A wide open eye: its oval, then all that is inside it, shifted to look. */
const WIDE =
  /<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)" fill="[^"]+"\/><clipPath id="look[^>]*>.*?<\/clipPath><g clip-path="[^"]+"><g transform="translate\(0 (-[\d.]+)\)">.*?<\/g><\/g>/;
/** The large white light in it, over its iris. */
const LIGHT =
  /<ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)" fill="#ffffff"\/>/;
/** The last thing drawn: the brow. */
const BROW = /<path d="[^"]+" stroke="([^"]+)" stroke-width="3\.4"[^>]*\/>/;

/** How far over the eye's middle the lid's edge is, of its half height
 *  (every day: 0.12; wide open: 1). */
const LID = 0.52;
/** How much further than a wide open eye's it looks up, of its half height. */
const FURTHER = 0.15;
/** Its light, small enough to be whole under the lid: how large, and how much
 *  lower in the eye, of its half height. */
const LIGHTS = { size: 0.6, lower: 0.5 } as const;
/** The brow goes up with it, in art units. */
const BROW_UP = 2.6;
const EDGE = 2.08;

const n = (v: number) => +v.toFixed(2);

export const liftedKey = (eyes: string) => `${eyes}~lifted`;

/** `eyes`: a face's own, looking up; `wide`: the same open all the way. */
export function liftedEyes(eyes: RigAsset, wide: RigAsset): RigAsset {
  const found = WIDE.exec(drawnIn(wide)),
    brow = BROW.exec(drawnIn(eyes));
  if (!found || !brow)
    throw new Error(`${eyes.key}: no eye that looks up in ${wide.key}`);
  const [x, y, rx, ry, up] = found.slice(1).map(Number),
    edge = y - ry * LID,
    half = rx * Math.sqrt(1 - LID * LID);
  const eye = found[0]
    .replace(`translate(0 ${up})`, `translate(0 ${n(up - ry * FURTHER)})`)
    .replace(LIGHT, (_, cx, cy, w, h) => {
      const at = { x: n(+cx), y: n(+cy + ry * LIGHTS.lower) };
      return `<ellipse cx="${at.x}" cy="${at.y}" rx="${n(+w * LIGHTS.size)}" ry="${n(+h * LIGHTS.size)}" fill="#ffffff"/>`;
    });
  const drawn = drawnIn(wide)
    .replace(
      WIDE,
      `<clipPath id="lifted"><rect x="${n(x - rx * 2)}" y="${n(edge)}" width="${n(rx * 4)}" height="${n(ry * 3)}"/></clipPath>` +
        `<g clip-path="url(#lifted)">${eye}</g>` +
        `<path d="M${n(x - half - 0.2)} ${n(edge)}H${n(x + half + 0.2)}" stroke="${brow[1]}" stroke-width="${EDGE}" stroke-linecap="round" fill="none"/>`,
    )
    .replace(BROW, `<g transform="translate(0 ${-BROW_UP})">${brow[0]}</g>`);
  return { ...wide, key: liftedKey(eyes.key), url: SVG + btoa(drawn) };
}
