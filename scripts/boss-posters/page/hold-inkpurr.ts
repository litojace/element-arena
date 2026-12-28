// In the harness page: Inkpurr for his poster. His rig still lays every part;
// he only wears two things its attacks never show together: both paws thrown up
// and the round mouth he blows your lanterns out with, under a sly brow.
import type { InkpurrDesign } from "../../../apps/client/src/boss-redesign/inkpurr/design";

export function holdInkpurr(design: InkpurrDesign): InkpurrDesign {
  const { build } = design,
    { temper } = build;
  if (!temper)
    throw new Error("holdInkpurr: this Inkpurr has no temper to pose");
  return {
    ...design,
    build: {
      ...build,
      temper: {
        ...temper,
        settle(pose, cue) {
          temper.settle(pose, cue);
          pose.look = "glare";
          pose.mouth = "o";
        },
      },
    },
  };
}
