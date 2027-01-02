/**
 * The water of the Plaza's wishing fountain, which plays over its stone
 * (chapter 4's last panel, chapters 5 and 7 and the finale): each a picture
 * of its own, so a panel says what plays (backdrops/plaza-fountain.ts). The
 * square, its hours, the fountain's bowls and the bench are modeled
 * (scripts/comic-blender/plaza_square).
 */
import { hex, type RGB } from "./brush";
import { falls, FALLS_BOX } from "./plaza-fountain";
import { jet, JET_BOX, jetGlints } from "./plaza-jets";
import type { ScenerySet } from "./scene-picture";

/** The water's colours: a Keeper's roster colour each, or plain. */
const JETS = {
  amber: hex("#ffb13d"),
  teal: hex("#2fd3c0"),
  violet: hex("#8d63ff"),
  lilac: hex("#cf9dff"),
  yellow: hex("#ffe27a"),
  orange: hex("#ff8a4f"),
  spark: hex("#ffd65b"),
  green: hex("#7fcf6a"),
  plain: hex("#a9e4ff"),
} satisfies Record<string, RGB>;

export const PLAZA_SET = {
  id: "plaza",
  pictures: {
    "fountain-falls-a": { ...FALLS_BOX, scale: 1, paint: (c) => falls(c, 0) },
    "fountain-falls-b": { ...FALLS_BOX, scale: 1, paint: (c) => falls(c, 1) },
    "fountain-jet-amber": { ...JET_BOX, paint: (c) => jet(c, JETS.amber) },
    "fountain-jet-teal": { ...JET_BOX, paint: (c) => jet(c, JETS.teal) },
    "fountain-jet-violet": { ...JET_BOX, paint: (c) => jet(c, JETS.violet) },
    "fountain-jet-lilac": { ...JET_BOX, paint: (c) => jet(c, JETS.lilac) },
    "fountain-jet-yellow": { ...JET_BOX, paint: (c) => jet(c, JETS.yellow) },
    "fountain-jet-orange": { ...JET_BOX, paint: (c) => jet(c, JETS.orange) },
    "fountain-jet-spark": { ...JET_BOX, paint: (c) => jet(c, JETS.spark) },
    "fountain-jet-green": { ...JET_BOX, paint: (c) => jet(c, JETS.green) },
    "fountain-jet-plain": { ...JET_BOX, paint: (c) => jet(c, JETS.plain) },
    "fountain-jet-glints": { ...JET_BOX, paint: jetGlints },
  },
} satisfies ScenerySet;
