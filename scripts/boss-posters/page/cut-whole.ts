// In the harness page: a boss's parts laid back together as one picture, and
// a second one of where it gives off light.
import { cutBoss } from "../../boss-redesign/page/cut-boss";
import { blank, context } from "../../boss-redesign/page/posed-boss";
import type { TwinsDesign } from "../../../apps/client/src/boss-redesign/twins/design";
import type { PosterPose } from "../poses";
import type { CragmuffDesign } from "../../../apps/client/src/boss-redesign/cragmuff/design";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import type { LumiwickDesign } from "../../../apps/client/src/boss-redesign/lumiwick/design";
import type { TidelotlDesign } from "../../../apps/client/src/boss-redesign/tidelotl/design";
import type { PrismellDesign } from "../../../apps/client/src/boss-redesign/prismell/design";
import { evenEdge } from "./even-edge";
import { holdCragmuff } from "./hold-cragmuff";
import { holdLumiwick } from "./hold-lumiwick";
import { holdPrismell } from "./hold-prismell";
import { holdTidelotl } from "./hold-tidelotl";
import { holdUmbrella } from "./hold-umbrella";

/** The shade the battle draws under a boss: a poster's scene casts its own. */
const SHADE = "ground";
/** The haze round Inkpurr's moon: a poster's own light glows for it. */
const HAZE = "moonGlow";
const load = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};
/** A boss whose floor is painted into it, seen from the poster's own height. */
const SEEN: Record<string, (design: object, down: number) => object> = {
  grumblecrag: (design, down) => holdCragmuff(design as CragmuffDesign, down),
  prismatail: (design, down) => holdPrismell(design as PrismellDesign, down),
  tidewyrm: (design, down) => holdTidelotl(design as TidelotlDesign, down),
};
type Reshape = Parameters<typeof cutBoss>[0]["reshape"];
/** What the pose changes in the boss's design before its rig lays it. */
async function reshapeFor({ boss, held, seen, puts }: PosterPose) {
  if (held)
    return (design: object) => holdUmbrella(design as TwinsDesign, held);
  if (puts)
    return (design: object) => holdLumiwick(design as LumiwickDesign, puts);
  if (boss === "gloomshade") {
    // Only when he is cut: his pot is not on every branch yet.
    const { holdInkpurr } = await import("./hold-inkpurr");
    if (!seen)
      throw new Error("gloomshade: say how far down on its pool (seen)");
    return (design: object) => holdInkpurr(design as InkpurrDesign, seen);
  }
  if (!seen) return undefined;
  const hold = SEEN[boss];
  if (!hold) throw new Error(`${boss}: nothing paints it from ${seen} degrees`);
  return (design: object) => hold(design, seen);
}
/** Two pictures of one size, cut to where the first is painted. */
function trimmed(painted: HTMLCanvasElement, other: HTMLCanvasElement) {
  const { width, height } = painted,
    { data } = context(painted).getImageData(0, 0, width, height);
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3]) {
        left = Math.min(left, x);
        right = Math.max(right, x + 1);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y + 1);
      }
  if (right <= left) throw new Error("trimmed: nothing is painted on it");
  return [painted, other].map((from) => {
    const cut = blank(right - left, bottom - top);
    context(cut).drawImage(from, -left, -top);
    return cut;
  });
}
export async function cutWhole(pose: PosterPose) {
  const kept = new RegExp(pose.only ?? ""),
    dropped = pose.without ? new RegExp(pose.without) : undefined;
  const reshape = (await reshapeFor(pose)) as Reshape,
    parts = (await cutBoss({ ...pose, reshape })).filter(
      (p) =>
        !p.glows &&
        p.part !== SHADE &&
        p.part !== HAZE &&
        kept.test(p.part) &&
        !dropped?.test(p.part),
    ),
    shining = new RegExp(pose.shines),
    uneven = pose.uneven ? new RegExp(pose.uneven) : undefined,
    images = await Promise.all(
      parts.map(async (p) => {
        const image = await load(p.url);
        return uneven?.test(p.part) ? evenEdge(image) : image;
      }),
    ),
    { width, height } = images[0],
    boss = blank(width, height),
    shines = blank(width, height);
  context(shines).fillRect(0, 0, width, height);
  images.forEach((image, i) => {
    context(boss).drawImage(image, 0, 0);
    // A part in front darkens the mask where it hides one that shines.
    const own = blank(width, height),
      c = context(own);
    c.drawImage(image, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = shining.test(parts[i].part) ? "#fff" : "#000";
    c.fillRect(0, 0, width, height);
    context(shines).drawImage(own, 0, 0);
  });
  // One part of a boss is small in the whole boss's frame.
  const [own, light] = pose.only
    ? trimmed(boss, shines)
    : ([boss, shines] as const);
  return {
    boss: own.toDataURL(),
    shines: light.toDataURL(),
    size: [own.width, own.height],
  };
}
