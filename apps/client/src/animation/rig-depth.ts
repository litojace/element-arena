/**
 * Where a fighter's layers sit among the scene's objects, as offsets from
 * its body's depth (FighterRig.setDepth, battle/scene-draw.ts fighterDepth):
 * the ground layer under it, then the body, its back halo, its pet and its
 * other effects in front.
 *
 * A pet always draws above its fighter's halo (owner, 15 Dec: "nhớ là vòng
 * nằm sau pet nha"), so the halo has its own layer just over the body and
 * the pet's tier is just over that. Both stay well under the front effects
 * (a tenth), which still pass over the pet. The steps are a few ground
 * pixels' worth (fighterDepth: 1 per 10,000 px), so fighters standing
 * apart keep their order.
 */
export const RIG_TIER = {
  under: -0.1,
  halo: 0.002,
  pet: 0.003,
  front: 0.1,
} as const;
