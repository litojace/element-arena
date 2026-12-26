import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../creature-design";
import type { GoldmendPiece } from "./goldmend-pieces";
import type { RestyleKind } from "./goldmend-restyle";

/**
 * Each Goldmend's own angel (owner, 14 Dec: "suy nghĩ kĩ tính cách và đặc
 * điểm riêng của từng nhân vật mà thiết kế phong cách thiên thần riêng cho
 * từng tướng"): never one pair of angel wings for all, never wings glued on
 * a champion that has none, never a champion's own wings, shell or back
 * piece taken off. A champion with wings keeps them, restyled; one with a
 * shell or a thing on its back has its angel made of that thing. The brief
 * behind each: docs/goldmend/PROPOSAL.md, "Each champion's angel".
 *
 * From Stage II, by rig part:
 *  - `swap`: new Goldmend pieces in place of a limb that is a wing (Halcyra's
 *    wing-arms, Glacelle's fins as feather flaps: the owner liked both);
 *  - `restyle`: steps on the part's own marked shapes (goldmend-restyle.ts),
 *    each knowing what it adds at Stage II and at Stage III.
 * `back` overrides a part from behind, where it is drawn differently.
 */
export interface GoldmendConcept {
  swap?: Partial<Record<CreaturePart, readonly GoldmendPiece[]>>;
  restyle?: Partial<Record<CreaturePart, readonly RestyleKind[]>>;
  back?: Partial<Record<CreaturePart, readonly RestyleKind[]>>;
}

export const GOLDMEND_CONCEPTS: Partial<Record<CharacterId, GoldmendConcept>> =
  {
    // The porch-light seraph: its own luna-moth wings rimmed in gold, their
    // eye-spots gilded eyes that light at III, its antennae's bulbs two
    // little lanterns.
    lumoth: {
      restyle: {
        wings: ["gild-lobes", "gild-spots"],
        earFar: ["lantern-tips"],
        ears: ["lantern-tips"],
      },
    },
    // The oracle: its own cloak wings rimmed in gold, a constellation of gold
    // stars on each, joined at III.
    mystowl: { restyle: { wings: ["gild-lobes", "constellation"] } },
    // The snow angel: its fins as feathered flaps (owner: "thích cái cánh mà
    // m thay 2 cái vây 1 bên"), nothing more.
    glacelle: { swap: { armL: ["feather-flap"], armR: ["feather-flap"] } },
    // The herald: its drooping wing-arms (owner: "đôi cánh rũ xuống ... khá
    // đẹp"), and from behind, its folded wings the same wing-arms; its swept
    // crest rimmed in gold.
    halcyra: {
      swap: { armL: ["wing-arm"], armR: ["wing-arm"] },
      restyle: { ears: ["gild-crest"], earFar: ["gild-crest"] },
      back: { wings: ["folded-wing-arms"] },
    },
    // The sleeping guardian: its shell's scutes mended in gold, a rose
    // window in the shell at III.
    terradon: {
      restyle: { wings: ["gild-lobes", "gild-seams", "rose-window"] },
    },
    // The stone rolled away: its boulder turned white marble, its cracks
    // mended in gold, a gold sun inlaid in it at III.
    wombolder: { restyle: { wings: ["marble", "gild-seams", "sun-stone"] } },
    // The olive branch: its leaf scales edged and ribbed in gold, on its
    // cap, chest, mantle and tail alike (so its back reads as its front),
    // its tail's tip a plume of little feathers, an olive sprig rising
    // from it at III.
    pangrove: {
      restyle: {
        head: ["gild-scales"],
        body: ["gild-scales"],
        wings: ["gild-scales"],
        tail: ["gild-scales", "tail-plume", "olives"],
      },
      // From behind its tail curls up inside the mantle's layer.
      back: { wings: ["gild-scales", "tail-plume", "olives"] },
    },
    // The lily garden: its moss garden's blooms white lilies, tall lilies
    // rising from it at III.
    mossloth: { restyle: { wings: ["lily-blooms", "lily-stems"] } },
    // The messenger: its own glider membranes rimmed in gold, their
    // lightning veins kept.
    voltkit: { restyle: { wings: ["gild-lobes"] } },
    // The seraph of fire: its own small ember wings rimmed in gold, their
    // lit veins kept.
    cindrake: { restyle: { wings: ["gild-lobes"] } },
    // The font: its gill fronds edged in gold like coral set in a reliquary.
    tidefin: { restyle: { ears: ["gild-lobes"], earFar: ["gild-lobes"] } },
    // The clinging cherub: its gold-ringed tail with a little bell at the
    // tip, its rings lit at III.
    coilemur: { restyle: { tail: ["tail-bell"] } },
    // The meditating saint: its own ring of orbiting crystal shards and its
    // ear-tip crystals, each set in gold, and a crystal star crown on its
    // brow (goldmend-heads.ts); no feathers (the owner's pick, 14 Dec).
    auralynx: {
      restyle: {
        wings: ["gild-lobes"],
        ears: ["crystal-set"],
        earFar: ["crystal-set"],
      },
    },
    // The night watch: a porcelain censer on gold chains (goldmend-held.ts)
    // hung on a cord mended in gold. (Its collar is the Goldmend cuirass's: the
    // costume replaces the scarf layer.)
    duskveil: { restyle: { tail: ["gild-seams"] } },
    // The votive: its burning tail tip a candle flame in a gold cup.
    pyranda: { restyle: { tail: ["votive-cup"] } },
    // The moon herald: a crescent-moon scepter (goldmend-held.ts), a halo of
    // crescents, its tall ears rimmed in gold.
    astrabun: { restyle: { ears: ["gild-lobes"], earFar: ["gild-lobes"] } },
    // The scribe: its tentacle tips dipped in gold ink.
    shadopus: {
      restyle: {
        armL: ["gilt-tips"],
        armR: ["gilt-tips"],
        legL: ["gilt-tips"],
        legR: ["gilt-tips"],
        tail: ["gilt-tips"],
      },
    },
    // The host: its yuzu a little sun from Stage II (goldmend-heads.ts);
    // its towel is the cuirass's collar (the costume replaces the scarf).
  };

/** A champion's concept for a part in a view. */
export function conceptFor(id: CharacterId, back: boolean) {
  const c = GOLDMEND_CONCEPTS[id] ?? {};
  return {
    swap: c.swap ?? {},
    restyle: { ...c.restyle, ...(back ? c.back : {}) },
  };
}
