/** In the page: the still of a shot. For draw-stills.mts. */
import type { FontUrls } from "../../../engine/fonts";
import { createRoofThings } from "../props/roof-things";
import { createRoofStage } from "../roof-stage";
import { ROOF_SHOTS } from "./all";
import { ALL_SHUT, facesOf, numberIn } from "./shot";

export const stagedShots = () => ROOF_SHOTS.map(({ shot }) => shot);
export async function drawStill(fonts: FontUrls, number: number) {
  const shot = ROOF_SHOTS.find((it) => it.shot === number);
  if (!shot)
    throw new Error(
      `Shot ${number} is not staged: ${stagedShots().join(", ")}`,
    );
  const { who, ...rest } = shot.staged(await createRoofThings()),
    stage = await createRoofStage(
      fonts,
      who.map(({ id }) => id),
      facesOf(who),
      numberIn(shot),
    );
  stage.actors.settle(who);
  return stage
    .picture({
      ...{ ...rest, lens: shot.lens, actors: who },
      state: { ...ALL_SHUT, ...shot.state },
    })
    .canvas.toDataURL("image/jpeg", 0.93);
}
