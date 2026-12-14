import type { CharacterId } from "@arena/shared";
import { GLAZE } from "./goldmend-look";

/**
 * What a Goldmend does with a champion's own back (owner, 14 Dec: "Có vài
 * tướng có mai phía sau lưng hoặc cánh ... gắn thêm cánh thiên thần thì ko
 * hợp"): angel wings are for a bare back. A champion with a shell, a
 * boulder, leaf scales or a moss garden on its back keeps it and has it
 * gilded; one with wings of its own has them turned angelic instead of a
 * second set bolted on. Measured backs: BACK_TRAIT in modern-designs.ts.
 *
 *  - "angel": the angel wings (goldmend-wings.ts), one pair at Stage II, two
 *    at Stage III;
 *  - "shell": the back piece gilded, gold feather reliefs on it at Stage III,
 *    and either light wings floating clear behind it at Stage III ("gild")
 *    or small feathered wings tucked out from under its rim ("tucked");
 *  - "own": the champion's own wings in white and gold, feathered, and at
 *    Stage III one small pair of angel wings below them (one pair, then two).
 */
export type GoldmendBack = "angel" | "shell" | "own";

export const GOLDMEND_BACK: Partial<Record<CharacterId, GoldmendBack>> = {
  // A shell or plate on the back (BACK_TRAIT: shell, rock, leaves, moss).
  terradon: "shell",
  wombolder: "shell",
  pangrove: "shell",
  mossloth: "shell",
  // Wings of their own.
  lumoth: "own",
  mystowl: "own",
  cindrake: "own",
  halcyra: "own",
};
/** A champion's back kind (a bare back takes the angel wings). */
export const backKind = (id: CharacterId): GoldmendBack =>
  GOLDMEND_BACK[id] ?? "angel";

/** The two ways a shell takes wings, for the owner to choose. */
export type ShellWings = "gild" | "tucked";
let shellWings: ShellWings = "gild";
/** How shell champions take their wings. */
export const shellOption = () => shellWings;
/** Pick how shell champions take their wings (the review renders compare both). */
export function selectShellWings(option: ShellWings) {
  shellWings = option;
}

/**
 * Feather scallops over the whole canvas (the area a part's mask uses), for
 * a gilded shell or an angelic wing: rows of small arcs, each row offset.
 */
function scallops(step: number, color: string, width: number, opacity: number) {
  let d = "";
  for (let row = 0, y = -60; y < 220; row++, y += step * 0.75)
    for (let x = -40 + (row % 2) * (step / 2); x < 240; x += step)
      d += `M${x} ${+y.toFixed(1)}q${step / 2} ${+(step * 0.6).toFixed(1)} ${step} 0`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
}
const wash = (color: string, opacity: number) =>
  `<rect x="-40" y="-60" width="280" height="280" fill="${color}" fill-opacity="${opacity}"/>`;

/**
 * What goes over the champion's own back piece at a stage, masked to its
 * shape (creature-design.ts): a shell gilded, its gold growing at Stage III
 * into feather reliefs; own wings washed white and edged with gold
 * feathers. Empty for a bare back.
 */
export function backDress(kind: GoldmendBack, stage: number): string {
  if (kind === "angel" || stage < 2) return "";
  const grown = stage >= 3;
  if (kind === "shell")
    return (
      wash(GLAZE.gilt, grown ? 0.42 : 0.26) +
      scallops(
        grown ? 9 : 13,
        GLAZE.giltDark,
        grown ? 1.3 : 1,
        grown ? 0.9 : 0.7,
      ) +
      (grown ? scallops(9, GLAZE.white, 0.6, 0.55) : "")
    );
  return (
    wash(GLAZE.white, grown ? 0.72 : 0.55) +
    scallops(grown ? 8 : 11, GLAZE.gilt, grown ? 1.3 : 1, 0.95)
  );
}
