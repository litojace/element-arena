// The faces Cragmuff's poses ask for (boss-cragmuff.ts), by name: a design
// paints each as a piece of its own.
export const EXPRESSIONS = [
  "idle",
  "glare",
  "wide",
  "hurt",
  "dizzy",
  "closed",
  // The later chapters' faces at rest, and their blink.
  "annoyed",
  "fierce",
  "shut",
] as const;
export type Expression = (typeof EXPRESSIONS)[number];
export const MOUTHS = [
  "pout",
  "grit",
  "roar",
  "wavy",
  "flat",
  "sneer",
  "snarl",
] as const;
export type Mouth = (typeof MOUTHS)[number];
