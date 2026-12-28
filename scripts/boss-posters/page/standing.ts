// Where each boss stands in a picture: its place and ways in the scene, and
// the spot of its cutout that rests on the floor, worked out from its pixels
// so nobody floats.
import { context, blank } from "./canvas";
import type { Eye, Picture, Stood, Vec } from "./poster";
import { MOST, type Sheet } from "./sheets";

/** A boss's place, and the ways to its right and top edges. */
export interface Standing {
  at: Vec;
  right: Vec;
  up: Vec;
}
export function stand(
  { at, tall, tilt }: Stood,
  { boss }: Sheet,
  eye: Eye,
): Standing {
  const up = tall / 2,
    right = (up * boss.width) / boss.height,
    a = (tilt * Math.PI) / 180,
    [c, s] = [Math.cos(a), Math.sin(a)],
    flat = eye.right.map((v) => v / Math.hypot(...eye.right)),
    high = eye.up.map((v) => v / Math.hypot(...eye.up));
  // Tilted clockwise on the picture.
  return {
    at,
    right: flat.map((v, k) => (v * c - high[k] * s) * right) as Vec,
    up: flat.map((v, k) => (v * s + high[k] * c) * up) as Vec,
  };
}

/** Its outline is read this coarse: a few hundredths of a unit on any poster. */
const COARSE = 256;
/** From this on a pixel is the boss, not its soft edge. */
const SOLID = 128;
/** Where the cutout is painted: -1 to 1 across it and up it. */
function painted({ boss }: Sheet) {
  const small = blank(COARSE, COARSE),
    c = context(small);
  c.drawImage(boss, 0, 0, COARSE, COARSE);
  const { data } = c.getImageData(0, 0, COARSE, COARSE),
    spots: [across: number, up: number][] = [];
  for (let i = 0; i < COARSE * COARSE; i++)
    if (data[i * 4 + 3] > SOLID)
      spots.push([
        (((i % COARSE) + 0.5) / COARSE) * 2 - 1,
        1 - ((Math.floor(i / COARSE) + 0.5) / COARSE) * 2,
      ]);
  return spots;
}
/** The picture with every boss that `stands` set down on its floor. */
export function grounded(picture: Picture, sheets: Sheet[], eye: Eye): Picture {
  return {
    ...picture,
    bosses: picture.bosses.map((b, i) => {
      if (!b.stands) return b;
      const { floor, foot } = b.stands,
        { right, up } = stand(b, sheets[i], eye),
        spots: [number, number][] = foot
          ? [[0, 1 - 2 * foot.down]]
          : painted(sheets[i]),
        low = spots.reduce(
          (least, [x, y]) => Math.min(least, right[1] * x + up[1] * y),
          Infinity,
        );
      return { ...b, at: [b.at[0], floor - low, b.at[2]] };
    }),
  };
}

/** How many places along its cutout a hem is read at: four to a uniform. */
const HEM = 64;
/** How far its hem hangs under where it stands, along its cutout (of its height). */
function hemOf({ stands }: Stood, sheet: Sheet) {
  const under = new Array<number>(HEM).fill(0),
    foot = stands?.foot;
  if (foot)
    for (const [x, y] of painted(sheet)) {
      const i = Math.floor(((x + 1) / 2) * HEM);
      under[i] = Math.max(under[i], (1 - y) / 2 - foot.down);
    }
  return under;
}
const inFours = (list: number[]) =>
  Array.from({ length: list.length / 4 }, (_, i) =>
    list.slice(i * 4, i * 4 + 4),
  );
/** The bosses' places, as the shaders read them: always MOST. */
export function bossUniforms({ bosses }: Picture, sheets: Sheet[], eye: Eye) {
  if (bosses.length > MOST)
    throw Error(`${bosses.length} cutouts in one picture: the most is ${MOST}`);
  const each = <T>(of: (b: Stood, sheet: Sheet) => T) =>
      Array.from({ length: MOST }, (_, i) => {
        const k = Math.min(i, bosses.length - 1);
        return of(bosses[k], sheets[k]);
      }),
    stood = each((b, sheet) => stand(b, sheet, eye));
  return {
    uBossAt: stood.map((b) => b.at),
    uBossRight: stood.map((b) => b.right),
    uBossUp: stood.map((b) => b.up),
    uBossDeep: each((b) => [b.stands?.foot?.deep ?? 0, 0]),
    uHem: each(hemOf).flatMap(inFours),
  };
}
