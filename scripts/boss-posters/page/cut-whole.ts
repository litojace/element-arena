// In the harness page: a boss's parts laid back together as one picture, and
// a second one of where it gives off light.
import { cutBoss } from "../../boss-redesign/page/cut-boss";
import { blank, context } from "../../boss-redesign/page/posed-boss";
import type { TwinsDesign } from "../../../apps/client/src/boss-redesign/twins/design";
import type { PosterPose } from "../poses";
import type { Face } from "./ram-faces";
import type { CragmuffDesign } from "../../../apps/client/src/boss-redesign/cragmuff/design";
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";
import type { PrismellDesign } from "../../../apps/client/src/boss-redesign/prismell/design";
import { holdCragmuff } from "./hold-cragmuff";
import { holdInkpurr } from "./hold-inkpurr";
import { holdPrismell } from "./hold-prismell";
import { holdTwin } from "./hold-twin";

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
const SEEN: Record<
  string,
  (design: object, down: number, face?: Face) => object
> = {
  grumblecrag: (design, down, face) =>
    holdCragmuff(design as CragmuffDesign, down, face),
  prismatail: (design, down) => holdPrismell(design as PrismellDesign, down),
};
/** What the pose changes in the boss's design before its rig lays it. */
function reshapeFor({ boss, held, seen, face }: PosterPose) {
  if (held) return (design: object) => holdTwin(design as TwinsDesign, held);
  if (boss === "gloomshade")
    return (design: object) => holdInkpurr(design as InkpurrDesign);
  if (!seen) return undefined;
  const hold = SEEN[boss];
  if (!hold) throw new Error(`${boss}: nothing paints it from ${seen} degrees`);
  return (design: object) => hold(design, seen, face);
}
export async function cutWhole(pose: PosterPose) {
  const reshape = reshapeFor(pose),
    parts = (await cutBoss({ ...pose, reshape })).filter(
      (p) => !p.glows && p.part !== SHADE && p.part !== HAZE,
    ),
    shining = new RegExp(pose.shines),
    images = await Promise.all(parts.map((p) => load(p.url))),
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
  return {
    boss: boss.toDataURL(),
    shines: shines.toDataURL(),
    size: [width, height],
  };
}
