/** How large and of what color the fires in a picture are that somebody holds
 *  or throws, whatever paints them: measured on their own paintings, past the
 *  picture's edge too. For check-fires.mts. */
import type { FireSeen } from "../../../continuity/fire-jumps";
import { newCanvas } from "../../../engine/paint";
import { lands, type Lens } from "./lens";
import type { Laid } from "./room";

/** They are measured this much smaller. */
const SMALLER = 4;

/** Where the corners of its painting land: left top, right top, left foot. */
const cornersOf = (lens: Lens, { corners }: Laid) =>
  [corners[0], corners[1], corners[3]].map((it) => lands(lens, it));

/** All the paintings of one fire together, as one. */
function measured(lens: Lens, pictures: readonly Laid[]) {
  const placed = pictures.map((it) => ({ it, at: cornersOf(lens, it) })),
    all = placed.flatMap(({ at: [a, b, c] }) => [
      ...[a, b, c],
      { x: b.x + c.x - a.x, y: b.y + c.y - a.y },
    ]),
    [left, top] = [
      Math.min(...all.map(({ x }) => x)),
      Math.min(...all.map(({ y }) => y)),
    ],
    wide = Math.ceil((Math.max(...all.map(({ x }) => x)) - left) / SMALLER + 1),
    high = Math.ceil((Math.max(...all.map(({ y }) => y)) - top) / SMALLER + 1),
    { c } = newCanvas(wide, high);
  for (const { it, at } of placed) {
    const [a, b, foot] = at,
      { width, height } = it.art;
    c.setTransform(
      ...([(b.x - a.x) / width, (b.y - a.y) / width] as const),
      ...([(foot.x - a.x) / height, (foot.y - a.y) / height] as const),
      ...([a.x - left, a.y - top] as const),
    );
    c.setTransform(
      new DOMMatrix().scale(1 / SMALLER).multiply(c.getTransform()),
    );
    c.globalAlpha = it.opaque ?? 1;
    c.drawImage(it.art, 0, 0);
  }
  const { data } = c.getImageData(0, 0, wide, high),
    sums = [0, 0, 0, 0];
  for (let i = 0; i < data.length; i += 4) {
    const seen = data[i + 3] / 255;
    for (let k = 0; k < 3; k++) sums[k] += data[i + k] * seen;
    sums[3] += seen;
  }
  const [r, g, b, much] = sums;
  return {
    area: much * SMALLER ** 2,
    color: [r, g, b].map((it) => it / (much || 1)) as [number, number, number],
  };
}

export const firesSeen = (
  lens: Lens,
  pictures: readonly Laid[],
): FireSeen[] => {
  const whose = [...new Set(pictures.map(({ of }) => of ?? "a thing"))];
  return whose.flatMap((of) =>
    (["fire", "glow"] as const).flatMap((what) => {
      const its = pictures.filter(
        (it) => (it.of ?? "a thing") === of && it.burns === what,
      );
      return its.length ? [{ whose: of, what, ...measured(lens, its) }] : [];
    }),
  );
};
