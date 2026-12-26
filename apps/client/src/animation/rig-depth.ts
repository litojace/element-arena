/**
 * Where a fighter's layers sit among the scene's objects, as offsets from
 * its body's depth (FighterRig.setDepth, battle/scene-draw.ts fighterDepth):
 * what stands behind all it wears (a Mythical's still scene, behind its halo),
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
  scene: -0.101,
  under: -0.1,
  halo: 0.002,
  pet: 0.003,
  front: 0.1,
} as const;

/**
 * A battle pet's depth: by the ground point it stands on, as the fighters
 * and court blocks are (`ground`, e.g. fighterDepth), so a block whose front
 * edge is nearer than the pet's feet draws over it (issue #1431). It never
 * sorts under its own champion's halo (owner, 15 Dec), so it is at least the
 * champion's depth plus the pet's tier; a hair over its ground otherwise.
 */
export function petDepth(
  groundY: number,
  championY: number,
  ground: (y: number) => number,
) {
  return Math.max(ground(groundY) + 1e-6, ground(championY) + RIG_TIER.pet);
}
