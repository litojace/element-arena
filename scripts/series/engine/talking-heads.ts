/**
 * Mouths that move. The game draws one mouth a champion; a film needs a few,
 * so each head is drawn again with another in the same place. Where the
 * mouth is comes from the game itself: a beaten champion's head is the same
 * head with a pout for its smile (art/mouths.ts), and the pout says where.
 */
import type { CharacterId } from "@arena/shared";
import {
  rigKey,
  type RigAsset,
} from "../../../apps/client/src/animation/assets";
import { OUTLINE_WEIGHT } from "../../../apps/client/src/art-outline";
import type { Facing } from "../../../apps/client/src/animation/controller";
import {
  creatureSvgRenderer,
  type SkinLook,
} from "../../../apps/client/src/creature-design";
import type { BareHead } from "./speaking-heads";
import { placeAt } from "./svg-place";

/** Shut, shut and not amused, a little open, wide open, a jaw that has dropped, a fright's wobbly
 *  line, a smile nobody believes, one with its lips pressed shut, and one
 *  pressed shut in a temper, its ends down. */
export const MOUTHS = [
  "shut",
  "flat",
  "small",
  "open",
  "agape",
  "eek",
  "sorry",
  "forced",
  "strained",
  "grim",
] as const;
/** And a shout of fear or pain, its corners down: it has no picture here, it is
 *  drawn as speech is (held-mouths.ts), so its jaw goes down with it. And one
 *  with something in it: the head has none then, what goes in draws it. */
export type Mouth = (typeof MOUTHS)[number] | "shout" | "fed";
const SIDES = ["down", "left", "right"] as const;
const SVG = "data:image/svg+xml;base64,";
/** The pout, as art/mouths.ts writes it once its line is thinned
 *  (art-outline.ts): its ends, its middle, its ink. */
const POUT =
  /<path d="M(-?[\d.]+) (-?[\d.]+)Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)" fill="none" stroke="([^"]+)" stroke-width="1\.84" stroke-linecap="round"\/>/;
/** How far the pout's ends are from its middle, in halves of the mouth. */
const POUT_REACH = 0.72;
export const INSIDE = "#4a1b1f";
export const TONGUE = "#ff7d9c";
/** Who has a fang, and where it hangs from the middle of its lip as the game
 *  draws it, in the head's own units: part of its face, so in every mouth. */
const FANGS: Partial<Record<CharacterId, number>> = { cindrake: -2.6 };
const FANG = { half: 1.9, long: 4.6 } as const;
/** How far in from its smile's place a line that isn't one sits from the side,
 *  in the head's own units, where it would run into the jaw's edge there. */
const CLEAR_OF_THE_JAW: Partial<
  Record<Mouth, Partial<Record<CharacterId, number>>>
> = {
  eek: { mossloth: 5, coilemur: 4, shadopus: 6.5, glacelle: 8 },
  flat: { shadopus: 4, glacelle: 6 },
  sorry: { mossloth: 5, coilemur: 2, shadopus: 6, glacelle: 7 },
};
/** Lines as thin as the champions' own. */
const thin = (width: number) => +(width * OUTLINE_WEIGHT).toFixed(2);

/** One mouth about (x, y), `half` as wide as the champion's own smile. */
function drawMouthAt(
  mouth: Mouth,
  x: number,
  y: number,
  half: number,
  ink: string,
  /** Where its fang hangs, if it has one. */
  fang?: number,
) {
  const n = (v: number) => +v.toFixed(2);
  const line = (d: string) =>
    `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${thin(2.2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hole = (w: number, up: number, down: number) =>
    `<path d="M${n(x - w)} ${n(y - up * 0.4)}Q${x} ${n(y - up)} ${n(x + w)} ${n(y - up * 0.4)}Q${n(x + w * 0.95)} ${n(y + down)} ${x} ${n(y + down)}Q${n(x - w * 0.95)} ${n(y + down)} ${n(x - w)} ${n(y - up * 0.4)}Z" fill="${INSIDE}" stroke="${ink}" stroke-width="${thin(1.6)}" stroke-linejoin="round"/>` +
    `<ellipse cx="${x}" cy="${n(y + down * 0.62)}" rx="${n(w * 0.52)}" ry="${n(down * 0.26)}" fill="${TONGUE}" stroke="none"/>`;
  /** Its fang, its roots `lip` under the mouth's own height: everywhere, or
   *  `across` its middle on a lip that isn't level. */
  const withFang = (lip: number | ((across: number) => number)) => {
    if (fang === undefined) return "";
    const under = typeof lip === "number" ? () => lip : lip,
      at = (across: number, down: number) =>
        `${n(x + fang + across)} ${n(y + under(fang + across) + down)}`;
    return `<path d="M${at(-FANG.half, 0)}L${at(-0.2, FANG.long)}L${at(FANG.half, 0)}Z" fill="#fff" stroke="${ink}" stroke-width="${thin(1.1)}" stroke-linejoin="round"/>`;
  };
  const w = Math.min(half, 9);
  if (mouth === "shut")
    return (
      withFang(1) +
      line(
        `M${n(x - w * 0.62)} ${n(y)}Q${x} ${n(y + 2.6)} ${n(x + w * 0.62)} ${n(y)}`,
      )
    );
  if (mouth === "flat")
    return (
      withFang(1) + line(`M${n(x - w * 0.55)} ${n(y + 1)}H${n(x + w * 0.55)}`)
    );
  if (mouth === "grim")
    return (
      withFang(-0.4) +
      line(
        `M${n(x - w * 0.95)} ${n(y + 3)}Q${n(x - w * 0.6)} ${n(y - 0.6)} ${x} ${n(y - 0.6)}T${n(x + w * 0.95)} ${n(y + 3)}`,
      )
    );
  if (mouth === "strained")
    // Too wide and too straight, a crease at each end.
    return (
      withFang(1) +
      line(
        `M${n(x - w * 1.1)} ${n(y - 0.6)}Q${x} ${n(y + 2.6)} ${n(x + w * 1.1)} ${n(y - 0.6)}` +
          [-1, 1]
            .map(
              (side) =>
                `M${n(x + side * w * 0.98)} ${n(y - 2.8)}Q${n(x + side * w * 1.24)} ${n(y - 1)} ${n(x + side * w * 1.16)} ${n(y + 1.2)}`,
            )
            .join(""),
      )
    );
  if (mouth === "sorry") {
    // A small arch: straight, it would be cross from the side.
    const low = 2.4,
      reach = w * 0.5;
    return (
      withFang((across) => low * Math.min(1, (across / reach) ** 2)) +
      line(
        `M${n(x - reach)} ${n(y + low)}Q${x} ${n(y - low)} ${n(x + reach)} ${n(y + low)}`,
      )
    );
  }
  if (mouth === "small") return hole(w * 0.5, 2, 4.2) + withFang(-1.1);
  if (mouth === "open") return hole(w * 0.74, 2.4, 7) + withFang(-1.5);
  if (mouth === "agape") return hole(w * 0.72, 3, 11.5) + withFang(-1.9);
  if (mouth === "forced" && fang !== undefined) {
    // Uneasy: one end hitched up into its cheek, the rest not joining in.
    const at = (across: number, down: number) =>
      `${n(x + w * across)} ${n(y + down)}`;
    return (
      withFang(1.4) +
      line(
        `M${at(-0.85, 0.4)}Q${at(-0.35, 2.6)} ${at(0.1, 1.2)}T${at(0.95, -2.8)}M${at(0.78, -3.6)}Q${at(1.02, -3.2)} ${at(1.12, -1.8)}`,
      )
    );
  }
  if (mouth === "forced") {
    // One end up, one end down, all teeth.
    const at = (across: number, down: number) =>
      `${n(x + w * across)} ${n(y + down)}`;
    return (
      `<path d="M${at(-0.95, 2)}Q${at(-0.3, 1.2)} ${at(0.1, -0.2)}T${at(1, -2.6)}Q${at(0.9, 2.4)} ${at(0.15, 4.4)}T${at(-0.95, 2)}Z" fill="#fffaf0" stroke="${ink}" stroke-width="${thin(1.8)}" stroke-linejoin="round"/>` +
      `<path d="M${at(-0.8, 3)}Q${at(0, 3.2)} ${at(0.92, -0.4)}M${at(-0.4, 1.4)}L${at(-0.36, 4.4)}M${at(0.08, 0)}L${at(0.14, 4.1)}M${at(0.52, -1)}L${at(0.6, 2.6)}" fill="none" stroke="${ink}" stroke-width="${thin(1)}" stroke-linecap="round" stroke-opacity=".7"/>`
    );
  }
  return (
    withFang(0.6) +
    line(
      `M${n(x - w * 0.8)} ${n(y + 1.4)}q${n(w * 0.27)} -3 ${n(w * 0.53)} 0t${n(w * 0.53)} 0t${n(w * 0.53)} 0`,
    )
  );
}

/** How `id` seen from `dir` draws its mouths, given its smile's place. */
const mouthsOf =
  (id: CharacterId, dir: Facing) =>
  (mouth: Mouth, x: number, ...as: [number, number, string, number?]) => {
    const inward = dir === "down" ? 0 : (CLEAR_OF_THE_JAW[mouth]?.[id] ?? 0);
    return drawMouthAt(mouth, x + inward, ...as);
  };

const textureKey = (id: CharacterId, dir: Facing, mouth: Mouth) =>
  `${rigKey(id, dir, "head")}~mouth-${mouth}`;

const bareKey = (id: CharacterId, dir: Facing) =>
  `${rigKey(id, dir, "head")}~bare`;

/** Every mouth of a champion's head, as textures its rig can wear, and the
 *  head without one, for speaking-heads.ts to draw the mouths of speech on. */
export function talkingHeads(
  id: CharacterId,
  own: readonly RigAsset[],
  look: SkinLook | null = null,
) {
  const heads: RigAsset[] = [];
  const bare: BareHead[] = [];
  for (const dir of SIDES) {
    const head = own.find((a) => a.key === rigKey(id, dir, "head"));
    // (A view the game mirrors has no head of its own: the rig lends one.)
    if (!head) continue;
    const box = /viewBox="([^"]+)"/.exec(atob(head.url.slice(SVG.length)))?.[1];
    if (!box) throw new Error(`${head.key}: its drawing names no viewBox`);
    const pouting = creatureSvgRenderer(id, dir, "beaten", look)("head", box);
    const pout = POUT.exec(pouting);
    if (!pout) throw new Error(`${head.key}: no pout where its mouth would be`);
    const [left, end, x, bend] = pout.slice(1, 5).map(Number);
    const ink = pout[7],
      drawMouth = mouthsOf(id, dir);
    const y = end - 3.4;
    if (Math.abs(bend + 2.6 - y) > 0.1)
      throw new Error(`${head.key}: that line is not a pout: ${pout[0]}`);
    const half = (x - left) / POUT_REACH,
      hangs = FANGS[id],
      fang = hangs && dir === "right" ? -hangs : hangs;
    const [boxX, boxY] = box.split(" ").map(Number);
    const asset = {
      ...head,
      key: bareKey(id, dir),
      url: SVG + btoa(pouting.replace(POUT, "")),
    };
    const place = placeAt(pouting, pout.index),
      corner = { x: boxX, y: boxY };
    bare.push({ id, dir, asset, box: corner, place, x, y, half, ink });
    heads.push(asset);
    for (const mouth of MOUTHS)
      heads.push({
        ...head,
        key: textureKey(id, dir, mouth),
        url:
          SVG +
          btoa(pouting.replace(POUT, drawMouth(mouth, x, y, half, ink, fang))),
      });
  }
  return {
    heads,
    /** Each without a mouth: speaking-heads.ts draws those of speech on it. */
    bare,
    keyOf(dir: Facing, mouth: Mouth) {
      const key =
        mouth === "fed" ? bareKey(id, dir) : textureKey(id, dir, mouth);
      return heads.some((h) => h.key === key) ? key : undefined;
    },
  };
}
export type TalkingHeads = ReturnType<typeof talkingHeads>;
