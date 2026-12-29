/**
 * The film's own paws and feet beside the game's, for check-paws.mts: drawn
 * alone in a page, and measured point by point.
 */
import { rigAssets } from "../../../apps/client/src/animation/assets";
import { drawBentLeg } from "../props/leg";
import { drawBuiltArm } from "../props/built-arm";
import { RESTING, type Armed } from "./resting";
import { withClosedPaws } from "./closed-paws";
import { BONES } from "./skeleton";

/** Points a rig unit. */
const FINE = 20,
  SIDE = 800;
const sheet = () => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIDE;
  return canvas.getContext("2d", { willReadFrequently: true })!;
};
/** Its points that are solid: how far across they go below `from`. */
function across(c: CanvasRenderingContext2D, from: number) {
  const { data } = c.getImageData(0, 0, SIDE, SIDE);
  let least = SIDE,
    most = 0;
  for (let y = Math.round(from); y < SIDE; y++)
    for (let x = 0; x < SIDE; x++)
      if (data[(y * SIDE + x) * 4 + 3] > 128) {
        least = Math.min(least, x);
        most = Math.max(most, x);
      }
  return (most - least + 1) / FINE;
}
/** How many of its points in a box are like `is` says. */
function count(
  c: CanvasRenderingContext2D,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
  is: (r: number, g: number, b: number) => boolean,
) {
  const { data } = c.getImageData(x0, y0, x1 - x0, y1 - y0);
  let found = 0;
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3] > 250 && is(data[i], data[i + 1], data[i + 2])) found++;
  return found;
}
const light = (r: number, g: number, b: number) => r + g + b;
/** Each of the three: its sizes in rig units, its marks in points. */
export async function measurePaws() {
  const seen = [];
  for (const who of Object.keys(RESTING) as Armed[]) {
    const assets = withClosedPaws(rigAssets(who, null));
    const own = async (part: string) => {
      const asset = assets.find(
        ({ key }) => key === `rig-${who}-left-${part}`,
      )!;
      const image = new Image();
      image.src = asset.url;
      await image.decode();
      // An art unit is half a rig unit.
      const c = sheet(),
        wide = (asset.width * FINE) / 2;
      c.drawImage(image, 20, 20, wide, (wide * image.height) / image.width);
      return { c, drawing: atob(asset.url.split(",")[1]) };
    };
    const film = (kind: "arm" | "leg", long: number) => {
      const c = sheet(),
        at = (y: number) => ({ x: SIDE / 2, y: 100 + y * FINE });
      const limb = {
        ...({ who, size: FINE, lies: "behind" } as const),
        ...{ from: at(0), elbow: at(long / 2), paw: at(long) },
      };
      if (kind === "arm")
        drawBuiltArm(c, {
          ...{ ...limb, at: "left", lean: 0, curls: 1 },
          ...{ wide: RESTING[who].wide * FINE, long: 1, short: 0 },
        });
      else drawBentLeg(c, { ...limb, toes: 0 });
      return { c, end: at(long).y };
    };
    const leg = film("leg", 7.3),
      // (As long as its own, so that what it wears on its wrist is there.)
      arm = film("arm", (BONES[who].upper + BONES[who].fore) / 2),
      mid = SIDE / 2;
    const ink = (r: number, g: number, b: number) => {
      const [R, G, B] = leg.c.getImageData(mid, leg.end + 20, 1, 1).data;
      return light(r, g, b) < light(R, G, B) - 60;
    };
    const pawInk = (r: number, g: number, b: number) => {
      const [R, G, B] = arm.c.getImageData(mid, arm.end + 10, 1, 1).data;
      return light(r, g, b) < light(R, G, B) - 60;
    };
    const ownLeg = await own("legR"),
      ownArm = await own("armR");
    seen.push({
      who,
      foot: across(leg.c, leg.end),
      ownFoot: across(ownLeg.c, 0),
      // (Above the paw's end, clear of its claws.)
      paw: (() => {
        const c = sheet();
        c.drawImage(arm.c.canvas, 0, 0);
        c.clearRect(0, 0, SIDE, arm.end - 30);
        c.clearRect(0, arm.end, SIDE, SIDE);
        return across(c, 0);
      })(),
      ownPaw: RESTING[who].wide,
      footInk: count(
        leg.c,
        [mid - 60, leg.end + 40, mid + 60, leg.end + 88],
        ink,
      ),
      pawInk: count(
        arm.c,
        [mid - 36, arm.end - 5, mid + 36, arm.end + 24],
        pawInk,
      ),
      horn: count(
        arm.c,
        [mid - 120, arm.end + 70, mid + 160, arm.end + 200],
        (r, g, b) => r > 240 && g > 230 && b > 190,
      ),
      ownMarks: {
        foot: ownLeg.drawing.includes("171.5v4.5"),
        claws: ownArm.drawing.includes('stroke="#fff3d8"'),
      },
    });
  }
  return seen;
}
