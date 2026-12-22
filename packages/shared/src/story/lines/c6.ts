/**
 * Chapter 6's lines (lines.ts): Lumiwick's phase, "A Place to Land", and
 * its allies (apps/server/src/story/keepers/lumiwick.ts,
 * a-place-to-land.ts).
 */
export const C6_LINES = {
  /** Pyranda's Chestnut Mortar at the last unlit brazier. */
  c6Delivery: "Pyranda: Special delivery! Sorry!",
  /** Cindrake's Heat Cracks on its own brazier, the others lit. */
  c6Lit: "Cindrake: Brazier? Lit. Obviously.",
  /** "A Place to Land" begins (chapter 6's Keeper, T8). */
  c6NowhereToLand: "It won't land unless there's somewhere to land.",
  /** Cindrake, from its own ring, as Pyranda's gets the most embers. */
  c6TailUp: "Cindrake: Tail up! You've got it!",
  /** As each go's first gale gathers: walking into it keeps you in your ring. */
  c6IntoTheWind: "Cindrake: Walk INTO the wind! Trust me.",
  /** Your ring stood empty: once more. */
  c6Again: "Cindrake: Again. I'm not even warm yet.",
  /** It came down of its own accord: the stage is won. */
  c6Lands: "Lumiwick lands.",
} as const;
