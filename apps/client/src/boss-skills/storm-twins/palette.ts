// What the Storm Twins are made of: Fizz's gold current and Crackle's blue,
// and the brass, copper, iron and rubber it runs through. For the sculptures
// and for what is drawn in the fight alike.
export const STORM = {
  /** Fizz, and everything +. */
  gold: [0x8f520c, 0xdd9318, 0xffcf45, 0xfff1b4],
  /** Crackle, and everything −. */
  blue: [0x1b4c92, 0x3a92de, 0x82d0ff, 0xe4f8ff],
  brass: [0x4f2b0d, 0x94621f, 0xdba548, 0xffe7a6],
  copper: [0x571c0e, 0xa84a24, 0xe8854c, 0xffcaa0],
  iron: [0x232c3d, 0x55657d, 0x9fb0c8, 0xeef5fd],
  rubber: [0x11151e, 0x242c3b, 0x3d495e, 0x7989a3],
  cream: 0xfff6dc,
  /** The heart of any current. */
  spark: 0xfcfeff,
  dust: 0x9fb3cc,
  line: 0x0b1020,
} as const;
/** A twin's current, as it is lit: its edge, its body, its light. */
export const currentOf = (blue: boolean) => (blue ? STORM.blue : STORM.gold);
