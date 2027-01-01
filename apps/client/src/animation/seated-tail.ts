/**
 * Glacelle has no legs: its body ends in a tail, and stood on that one point
 * it could only balance. Sitting, its body comes down round on the ground and
 * the tail lies curled beside it, its tip up. Every costume draws its body
 * with the same outline, so the outline alone changes, and what is worn on it
 * stays where it was.
 */
import type { RigAsset } from "./assets";
import type { Facing } from "./controller";

/** Its body's outline in the art (champion-redesign), standing. */
const HANGS = {
  side: "M78 119Q100 110 121 119Q130 144 117 163Q108 174 105 184.2Q103 187.2 101 184.2Q94 175 84 164Q68 146 78 119Z",
  front:
    "M73 119Q100 110 127 119Q136 144 119 163Q107 174 102 184.2Q100 187.2 98 184.2Q93 174 81 163Q64 144 73 119Z",
} as const;
/** The same sitting: from the side the tail lies ahead of it (that is to the
 *  left in the art), from the front and behind to its left side. */
const CURLED = {
  side: "M78 119Q100 110 121 119Q130 144 122 160Q117 171 104 172.4Q86 174.4 68 172.6Q52 170.6 47.6 158.6Q46.6 154.4 50.6 155.4Q58 162.4 70 161.2Q74 160.8 76.6 158Q69 142 78 119Z",
  front:
    "M73 119Q100 110 127 119Q134 140 125.6 157.6Q135 162 143.6 154.8Q148 152.4 148 157Q145.6 171.4 126 173.4Q110 174.8 92 173.4Q79 171.6 74.6 160Q66 142 73 119Z",
} as const;
const mirrored = (outline: string) =>
  outline.replace(
    /([\d.]+) ([\d.]+)/g,
    (_, x: string, y: string) => `${+(200 - +x).toFixed(1)} ${y}`,
  );
const OUTLINES: Record<Facing, readonly [hangs: string, curled: string]> = {
  left: [HANGS.side, CURLED.side],
  right: [HANGS.side, CURLED.side],
  down: [HANGS.front, CURLED.front],
  up: [HANGS.front, mirrored(CURLED.front)],
};
/** The shine down a hanging tail's tip, which would end in the ground. */
const TIP_SHINE = /<path d="M\d+ 168Q[^"]*"[^>]*\/>/;
/** The crop that holds a curled tail either way, art units. */
const HOLDS = { from: 50, to: 150 } as const;
const BODY = /^rig-glacelle-(up|down|left|right)-body/;
const VIEW_BOX = /viewBox="([\d.-]+) ([\d.-]+) ([\d.]+) ([\d.]+)"/;

/** `svg`, what part `a` shows, with its tail curled on the ground; nothing
 *  for a part that is no tailed body. */
export function curledTail(
  a: Pick<RigAsset, "key" | "width" | "originX">,
  svg: string,
): (Pick<RigAsset, "width" | "originX"> & { svg: string }) | undefined {
  const dir = BODY.exec(a.key)?.[1] as Facing | undefined;
  if (!dir) return undefined;
  const [hangs, curled] = OUTLINES[dir];
  const box = VIEW_BOX.exec(svg);
  // (Version 1's body ends in another tail, which stays as it is.)
  if (!box || !svg.includes(hangs)) return undefined;
  const [x, y, w, h] = box.slice(1).map(Number),
    from = Math.min(x, HOLDS.from),
    width = Math.max(x + w, HOLDS.to) - from;
  return {
    svg: svg
      .replaceAll(hangs, curled)
      .replace(TIP_SHINE, "")
      .replace(VIEW_BOX, `viewBox="${from} ${y} ${width} ${h}"`),
    width,
    originX: (a.originX * w + x - from) / width,
  };
}
