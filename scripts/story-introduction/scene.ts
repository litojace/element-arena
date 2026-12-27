/**
 * A chapter's picture: its comic's own backdrop with its two leads on the
 * ground (drawn by the 2.0 rigs). In the game it would be one painted file.
 */
import type { CharacterId } from "../../packages/shared/src/index";
import { creatureSvg } from "../../apps/client/src/creature-design";

const PAINTED = import.meta.glob(
  "../../apps/client/src/story/comic/scenery/painted/*.webp",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
export const painted = (name: string) => {
  const found = Object.entries(PAINTED).find(([path]) =>
    path.endsWith(`/${name}.webp`),
  );
  if (!found) throw new Error(`story-introduction: no picture "${name}"`);
  return found[1];
};

interface Lead {
  who: CharacterId;
  dir: "down" | "left" | "right";
  /** Left or right of the middle (-1, 1); its height, of the picture's. */
  side: -1 | 1;
  tall: number;
}
const SCENES: Record<1 | 2, { layers: string[]; leads: Lead[] }> = {
  1: {
    layers: ["vale-far", "vale-mid"],
    leads: [
      { who: "terradon", dir: "down", side: -1, tall: 88 },
      { who: "wombolder", dir: "down", side: 1, tall: 84 },
    ],
  },
  2: {
    layers: ["shallows-far", "shallows-wide"],
    leads: [
      { who: "glacelle", dir: "down", side: -1, tall: 88 },
      { who: "tidefin", dir: "down", side: 1, tall: 84 },
    ],
  },
};

const leadPictures = new Map<string, string>();
function leadPicture({ who, dir }: Lead) {
  const key = `${who} ${dir}`;
  let url = leadPictures.get(key);
  if (!url) {
    url = URL.createObjectURL(
      new Blob([creatureSvg(who, dir)], { type: "image/svg+xml" }),
    );
    leadPictures.set(key, url);
  }
  return url;
}

export function sceneMarkup(chapter: 1 | 2) {
  const { layers, leads } = SCENES[chapter];
  return `<span class="si-scene" aria-hidden="true">${layers
    .map((l) => `<img src="${painted(l)}" alt="">`)
    .join("")}${leads
    .map(
      (l) =>
        `<span class="si-lead" style="--side:${l.side};--tall:${l.tall}"><img src="${leadPicture(l)}" alt=""></span>`,
    )
    .join("")}</span>`;
}
