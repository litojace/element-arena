// In the harness page: a Storm Twin with the face it puts on for its poster.
// Its rig still lays and draws every part.
import type { TwinsDesign } from "../../../apps/client/src/boss-redesign/twins/design";
import type { TwinStage } from "../../../apps/client/src/boss-redesign/twins/skeleton";
import type { TwinExpr } from "../../../apps/client/src/boss-vector-twins";

export type HeldUmbrella = Pick<TwinExpr, "look" | "mouth">;

export function holdUmbrella(
  design: TwinsDesign,
  face: HeldUmbrella,
): TwinsDesign {
  const { build } = design,
    faced = (stage: TwinStage): TwinStage => ({
      ...stage,
      q: { ...stage.q, ...face, blink: false },
    });
  return {
    ...design,
    build: {
      ...build,
      behind: (stage) => build.behind(faced(stage)),
      over: (stage) => build.over(faced(stage)),
    },
  };
}
