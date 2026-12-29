/** The ink's colors: near-black with a dark violet sheen, as in episode 1. */
export const INK_LOOK = {
  ...{ body: "#1c1029", rim: "#0d0617" },
  ...{ sheen: "rgba(92,58,140,.55)", gloss: "rgba(214,190,255,.75)" },
  ring: "rgba(150,118,200,.8)",
} as const;
