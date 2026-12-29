/** In the page: every frame of a clip, and what trembles or jumps in it. For
 *  check-trembles.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { FPS } from "../../../engine/scene";
import { tremblesIn, type SpotAt } from "../../../trembles";
import { openClip } from "./clip-page";

export async function tremblesOf(fonts: FontUrls, shot: number) {
  const clip = await openClip(fonts, shot),
    tracks = new Map<string, SpotAt[]>();
  for (let frame = 0; frame < Math.round(clip.seconds * FPS); frame++) {
    clip.stands(frame / FPS);
    for (const { who, facing, spot, x, y } of clip.lines()) {
      const name = `${who} ${facing}'s ${spot}`;
      if (!tracks.has(name)) tracks.set(name, []);
      tracks.get(name)!.push({ frame, x, y });
    }
  }
  return {
    spots: tracks.size,
    // (All of one figure is one thing to look at: told by its worst spot.)
    seen: [...tracks].flatMap(([name, track]) =>
      tremblesIn(name, track, new Set()).map((it) => ({
        ...it,
        name: `${name.split("'s ")[0]} ${it.name.split(" ").at(-1)}`,
        what: `${name}, ${it.what}`,
      })),
    ),
  };
}
