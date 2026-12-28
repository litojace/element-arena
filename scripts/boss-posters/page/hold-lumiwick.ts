// In the harness page: Lumiwick for its poster. Its rig lays every part as
// before; only its face and its ribbons are told what the poster wants, after
// its temper has settled them.
import type { ExprName } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/eyes";
import type { MouthName } from "../../../apps/client/src/boss-redesign/lumiwick-balloon/mouth";
import type { LumiwickDesign } from "../../../apps/client/src/boss-redesign/lumiwick/design";

export interface HeldLumiwick {
  expr: ExprName;
  mouth: MouthName;
  /** What the battle calls its arms' pose. */
  arms: "rest" | "up" | "sweep";
}
export function holdLumiwick(
  design: LumiwickDesign,
  { expr, mouth, arms }: HeldLumiwick,
): LumiwickDesign {
  const { build } = design,
    { temper } = build;
  if (!temper) throw new Error("holdLumiwick: its design has no temper");
  const still = { from: arms, to: arms, share: 1 };
  return {
    ...design,
    build: {
      ...build,
      temper: {
        ...temper,
        settle(P, c) {
          temper.settle(P, c);
          Object.assign(P, { expr, mouth, arms: { L: still, R: still } });
        },
      },
    },
  };
}
