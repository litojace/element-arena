import type { CharacterId } from "@arena/shared";
import type { PartViews } from "../animation/part-point";
import {
  BACK_WEAPON_LAYER,
  type BackWeapon,
  type WeaponLine,
} from "../champion-redesign/back-weapon";
import { unframed } from "../champion-redesign/frame";
import { TIDEFIN_WEAPON } from "../champion-redesign/plush/back-weapons";
import { SKIN_ART } from "../skins/skin-art";
import { ARM_POSES } from "../champion-redesign/plush/arm-poses";
import { pawSpots } from "../champion-redesign/plush/arm-rest";
import { GRIPS } from "../champion-redesign/plush/mallet-grip";
import type { Follow } from "../fx-kits";
import type { Pt } from "../ultimate-fx/lightning";

/**
 * Where a champion's moves leave its body, as it is posed now: one table for
 * all of them, so new bodies change these numbers and no move. Each point is
 * a rig part and a place in the champion's art as seen from the front
 * (200 across); the rig turns it with the fighter. Where the art from the
 * side or the back isn't the front mirrored, the point has its own place
 * there too (`PartViews`; the side is drawn facing left).
 *
 * The numbers are the art's own units, before its proportions: a place read
 * off a finished picture first has `proportioned` undone.
 * tests/visual/landmarks.spec.ts holds every one to its champion's drawing.
 * Paws are read off the arms as they are drawn (arm-poses.ts), so a new pose
 * takes its moves along.
 */
type Part = Parameters<NonNullable<Follow["part"]>>[0];
type Landmark = readonly [part: Part, x: number, y: number, views?: PartViews];

/** The end of a weapon worn on the back, as its costumes have it. */
function weaponTip(id: CharacterId, { worn, pole }: BackWeapon) {
  const at = (lines: BackWeapon["worn"], end: keyof WeaponLine) => ({
    front: unframed(lines.down[end]),
    side: unframed(lines.left[end]),
    back: unframed(lines.up[end]),
  });
  const { front, ...views } = at(worn, "tip");
  const poles = Object.keys(SKIN_ART).filter(
    (skin) => skin.startsWith(`${id}-`) && SKIN_ART[skin].onPole,
  );
  const skins = Object.fromEntries(
    poles.map((skin) => [skin, at(pole, "tip")] as const),
  );
  return [BACK_WEAPON_LAYER, ...front, { ...views, skins }] as const;
}

const PAWS = {
  voltkit: pawSpots(ARM_POSES.voltkit),
  auralynx: pawSpots(ARM_POSES.auralynx),
  astrabun: pawSpots(ARM_POSES.astrabun),
};

export const LANDMARKS = {
  voltkit: {
    tail: ["tail", 164, 92, { side: [164, 92], back: [36, 92] }],
    pawL: PAWS.voltkit.left,
    pawR: PAWS.voltkit.right,
  },
  tidefin: {
    /**
     * The far end of the blade in its paw (the rig answers for one worn on the
     * back as if it were drawn), or of the pole a costume has there.
     */
    blade: weaponTip("tidefin", TIDEFIN_WEAPON),
    /** The roots of the gills, and between them, where the siphon goes in. */
    gillL: ["ears", 63, 89, { side: [122, 89], back: [63, 89] }],
    gillR: ["ears", 137, 89, { side: [122, 89], back: [137, 89] }],
    nape: ["ears", 100, 97, { side: [122, 97], back: [100, 97] }],
  },
  glacelle: {
    /** The tip of its near fin. */
    fin: ["armR", 168, 124, { side: [153, 126], back: [168, 124] }],
  },
  auralynx: {
    paw: PAWS.auralynx.right,
  },
  mystowl: {
    /** The jewel on its forehead, its third eye. */
    jewel: ["flame", 100, 56, { side: [78, 58] }],
    /** The middle of its body, which hovers. */
    belly: ["body", 100, 142],
  },
  astrabun: {
    // From the side the far paw is behind the belly, and not drawn.
    pawL: PAWS.astrabun.left,
    /** The paw round its little mallet. */
    pawR: [
      "armR",
      ...GRIPS.down,
      { side: GRIPS.left, back: GRIPS.up },
    ],
  },
  // Its snout is long: seen from the side, the mouth is at the tip of it, or
  // on the edge of its jaw for what leaves it downward.
  pangrove: {
    mouth: ["head", 100, 112],
    snout: ["head", 100, 112, { side: [57, 107] }],
    jaw: ["head", 100, 112, { side: [59, 113] }],
  },
  mossloth: {
    /** From behind, what it spits comes up over the top of its head. */
    mouth: ["head", 100, 114, { side: [62, 113], back: [100, 58] }],
  },
  duskveil: { lantern: ["tail", 180, 118] },
  shadopus: { siphon: ["head", 100, 112], hips: ["body", 100, 150] },
  coilemur: { tail: ["tail", 160, 124, { side: [160, 124], back: [40, 124] }] },
  cindrake: {
    crest: ["flame", 102, 44, { side: [104, 44], back: [102, 44] }],
    /** The flame at the tip of its tail. */
    tail: ["tail", 172, 127, { side: [172, 127], back: [28, 127] }],
  },
  /** The flame at the tip. */
  pyranda: { tail: ["tail", 168, 92, { side: [168, 92], back: [32, 92] }] },
  sunbara: {
    yuzu: ["flame", 100, 41.5, { side: [99, 41.5], back: [100, 41.5] }],
  },
} as const satisfies Partial<Record<CharacterId, Record<string, Landmark>>>;
type Landmarks = typeof LANDMARKS;

/** One of a champion's landmarks in the world; none if it isn't drawn. */
export function landmark<C extends keyof Landmarks>(
  at: Follow | undefined,
  champion: C,
  name: keyof Landmarks[C],
): Pt | undefined {
  const [part, x, y, views] = LANDMARKS[champion][name] as Landmark;
  return at?.part?.(part, x, y, views);
}

/** The champions whose moves leave a paw. */
type Pawed = {
  [C in keyof Landmarks]: Landmarks[C] extends { pawL: Landmark } ? C : never;
}[keyof Landmarks];
/**
 * How much further its left paw must reach for a move to leave it (court
 * units). Up and down the court both reach as far, but for their sway: the
 * nearer one alone would change from one frame to the next.
 */
const FURTHER = 12;
/** The paw a champion aims with: its right, or its left if that is nearer. */
export function pawToward(
  at: Follow | undefined,
  champion: Pawed,
  aim: number,
): Pt | undefined {
  const reach = (p: Pt) => p.x * Math.cos(aim) + p.y * Math.sin(aim),
    left = landmark(at, champion, "pawL"),
    right = landmark(at, champion, "pawR");
  if (!left || !right) return left ?? right;
  return reach(left) - reach(right) > FURTHER ? left : right;
}
