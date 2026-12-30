/** The game's own tails, measured for the soft chain (soft_tail.py): their
 *  middle line, how thick they are, and how high over the ground they start. */
import { loadFonts, type FontUrls } from "../engine/fonts";
import { GROUND } from "../engine/legs";
import type { Placed } from "../engine/stage";
import type { CharacterId } from "@arena/shared";
import { BODY_ART_IN_RIG, createStudio } from "../engine/studio";
import { createTails } from "../engine/tails";
import { paintTails } from "../engine/tail-art";
import type { Station } from "../engine/tail-chain";
import { drawFigure } from "../engine/figure";
import { paintArms } from "../props/arms";
import { coilAtRest, coilRoot } from "./coil";

const CAST = ["pyranda", "voltkit", "cindrake"] as const,
  COILED = "coilemur";
const VIEWS = ["down", "left", "up"] as const;
const round = (it: number) => Math.round(it * 1000) / 1000;
const pointsOf = (rest: readonly Station[]) =>
  rest.map(({ x, y, half }) => [x, y, half].map(round));

export async function measureDrawn(fonts: FontUrls) {
  await loadFonts(fonts);
  const studio = await createStudio([...CAST, COILED]),
    arms = await paintArms(),
    tails = await createTails(CAST),
    artOf = await paintTails(CAST),
    out: Record<string, object> = {};
  studio.tails = tails;
  for (const facing of VIEWS) {
    studio.figures.draw(1, () => ({
      ...{ facing, mood: "normal", mouth: "own", act: () => {} },
    }));
    for (const id of CAST as readonly CharacterId[]) {
      const p: Placed = {
        ...{ id, x: 300, y: 500, tall: 340 },
        tail: { bends: tails.ownBends(id, facing) },
      };
      tails.drawn.length = 0;
      drawFigure(studio, arms, p);
      const [{ rest, ground }] = tails.drawn;
      out[`${id} ${facing}`] = {
        // How far under its root the ground is when it stands.
        under: round(ground.under),
        // The share of it that lies on the back as drawn.
        still: artOf(id, facing).still,
        points: pointsOf(rest),
      };
    }
    const { spine, still } = coilAtRest(facing),
      { under } = coilRoot(studio, { id: COILED, x: 300, y: 500, tall: 340 });
    out[`${COILED} ${facing}`] = {
      ...{ under: round(under), still, points: pointsOf(spine) },
    };
  }
  return { unit: round(BODY_ART_IN_RIG), ground: GROUND, tails: out };
}
