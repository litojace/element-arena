// In the harness page: a boss's parts laid back together as one picture, and
// a second one of where it gives off light.
import { cutBoss } from "../../boss-redesign/page/cut-boss";
import { blank, context } from "../../boss-redesign/page/posed-boss";
import type { TwinsDesign } from "../../../apps/client/src/boss-redesign/twins/design";
import type { PosterPose } from "../poses";
import type { PrismellDesign } from "../../../apps/client/src/boss-redesign/prismell/design";
import { holdPrismell } from "./hold-prismell";
import { holdTwin } from "./hold-twin";

/** The shade the battle draws under a boss: a poster's scene casts its own. */
const SHADE = "ground";
const load = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};
export async function cutWhole(pose: PosterPose) {
  const { held, seen } = pose,
    reshape = held
      ? (design: object) => holdTwin(design as TwinsDesign, held)
      : seen
        ? (design: object) => holdPrismell(design as PrismellDesign, seen)
        : undefined,
    parts = (await cutBoss({ ...pose, reshape })).filter(
      (p) => !p.glows && p.part !== SHADE,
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
